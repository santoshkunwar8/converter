/**
 * File compression, entirely in the browser — nothing is uploaded. Images are
 * re-encoded via canvas; PDFs have their embedded JPEG images re-encoded, which
 * leaves text and vector content untouched.
 */
import { PDFArray, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from "pdf-lib";

export const MAX_COMPRESS_FILE_BYTES = 50 * 1024 * 1024;
export const COMPRESS_ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";

export type CompressLevel = "light" | "balanced" | "strong";

const LEVELS: Record<CompressLevel, { quality: number; maxPdfImageSide: number }> = {
  light: { quality: 0.85, maxPdfImageSide: 2400 },
  balanced: { quality: 0.7, maxPdfImageSide: 1800 },
  strong: { quality: 0.5, maxPdfImageSide: 1200 },
};

export interface CompressResult {
  blob: Blob;
  extension: string;
  /** False when re-encoding didn't help, so `blob` is the original file. */
  reduced: boolean;
}

async function encode(bitmap: ImageBitmap, mimeType: string, quality: number, scale = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encoding failed"))), mimeType, quality),
  );
  return { blob, width: canvas.width, height: canvas.height };
}

async function compressImage(file: File, level: CompressLevel): Promise<CompressResult> {
  // PNG is lossless, so it only shrinks meaningfully as WebP (which keeps transparency).
  const mimeType = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const bitmap = await createImageBitmap(file);
  try {
    const { blob } = await encode(bitmap, mimeType, LEVELS[level].quality);
    // Browsers that can't encode WebP silently return PNG.
    if (blob.type !== mimeType || blob.size >= file.size) return unchanged(file);
    return { blob, extension: mimeType === "image/jpeg" ? "jpg" : "webp", reduced: true };
  } finally {
    bitmap.close();
  }
}

function unchanged(file: File): CompressResult {
  return { blob: file, extension: file.name.split(".").pop() ?? "", reduced: false };
}

/** Only plain RGB/grayscale JPEGs are safe to redraw — CMYK, indexed etc. are left alone. */
function isRecompressible(pdf: PDFDocument, stream: PDFRawStream): boolean {
  const { dict } = stream;
  if (dict.get(PDFName.of("Subtype")) !== PDFName.of("Image")) return false;
  if (dict.get(PDFName.of("Filter")) !== PDFName.of("DCTDecode")) return false;
  if (dict.has(PDFName.of("Decode")) || dict.has(PDFName.of("Mask"))) return false;

  const colorSpace = dict.lookup(PDFName.of("ColorSpace"));
  if (colorSpace === PDFName.of("DeviceRGB") || colorSpace === PDFName.of("DeviceGray")) return true;
  if (colorSpace instanceof PDFArray && colorSpace.get(0) === PDFName.of("ICCBased")) {
    const profile = pdf.context.lookup(colorSpace.get(1) as PDFRef);
    if (profile instanceof PDFRawStream) {
      const channels = profile.dict.lookup(PDFName.of("N"));
      return channels instanceof PDFNumber && (channels.asNumber() === 3 || channels.asNumber() === 1);
    }
  }
  return false;
}

async function compressPdf(file: File, level: CompressLevel): Promise<CompressResult> {
  const { quality, maxPdfImageSide } = LEVELS[level];
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });

  for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream) || !isRecompressible(pdf, object)) continue;
    let bitmap: ImageBitmap;
    try {
      bitmap = await createImageBitmap(new Blob([Uint8Array.from(object.contents)], { type: "image/jpeg" }), {
        imageOrientation: "none", // PDF viewers ignore EXIF rotation, so we must too
      });
    } catch {
      continue;
    }
    try {
      const scale = Math.min(1, maxPdfImageSide / Math.max(bitmap.width, bitmap.height));
      const { blob, width, height } = await encode(bitmap, "image/jpeg", quality, scale);
      if (blob.size >= object.contents.length) continue;

      const dict = object.dict.clone(pdf.context);
      dict.set(PDFName.of("Width"), PDFNumber.of(width));
      dict.set(PDFName.of("Height"), PDFNumber.of(height));
      dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB")); // canvas always writes RGB
      dict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
      dict.set(PDFName.of("Length"), PDFNumber.of(blob.size));
      pdf.context.assign(ref, PDFRawStream.of(dict, new Uint8Array(await blob.arrayBuffer())));
    } finally {
      bitmap.close();
    }
  }

  const bytes = await pdf.save();
  if (bytes.length >= file.size) return unchanged(file);
  return { blob: new Blob([Uint8Array.from(bytes)], { type: "application/pdf" }), extension: "pdf", reduced: true };
}

export function compressFile(file: File, level: CompressLevel): Promise<CompressResult> {
  return file.type === "application/pdf" ? compressPdf(file, level) : compressImage(file, level);
}
