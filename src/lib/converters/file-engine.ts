import { PDFDocument } from "pdf-lib";
import type { FileFormatOption } from "./types";

export const IMAGE_INPUT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/avif",
  "image/svg+xml",
];

export const IMAGE_OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "png", label: "PNG", mimeType: "image/png", extension: "png" },
  { id: "jpeg", label: "JPEG", mimeType: "image/jpeg", extension: "jpg" },
  { id: "webp", label: "WebP", mimeType: "image/webp", extension: "webp" },
  { id: "bmp", label: "BMP", mimeType: "image/bmp", extension: "bmp" },
  { id: "ico", label: "ICO (favicon)", mimeType: "image/x-icon", extension: "ico" },
];

/** Browsers refuse to decode/encode arbitrarily large images without stalling the tab. */
export const MAX_IMAGE_FILE_BYTES = 25 * 1024 * 1024;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unitIndex]}`;
}

export function withExtension(filename: string, extension: string): string {
  const base = filename.replace(/\.[^./\\]+$/, "");
  return `${base}.${extension}`;
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Encoding failed"))), mimeType, quality);
  });
}

/** Hand-rolled 24-bit BMP encoder — canvas.toBlob doesn't support image/bmp in any browser. */
function encodeBmp(canvas: HTMLCanvasElement): Blob {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  const { width, height } = canvas;
  const pixels = ctx.getImageData(0, 0, width, height).data;

  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;

  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  bytes[0] = 0x42; // 'B'
  bytes[1] = 0x4d; // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true); // pixel data offset

  view.setUint32(14, 40, true); // BITMAPINFOHEADER size
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // positive height = bottom-up row order
  view.setUint16(26, 1, true); // color planes
  view.setUint16(28, 24, true); // bits per pixel
  view.setUint32(34, pixelArraySize, true);

  let offset = 54;
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      bytes[offset++] = pixels[i + 2]; // B
      bytes[offset++] = pixels[i + 1]; // G
      bytes[offset++] = pixels[i]; // R
    }
    offset += rowSize - width * 3; // row padding to a 4-byte boundary
  }

  return new Blob([buffer], { type: "image/bmp" });
}

/**
 * Hand-rolled ICO encoder — wraps a PNG (the modern, universally-supported
 * ICO entry format since Windows Vista) in a minimal ICONDIR container.
 * canvas.toBlob has no image/x-icon support in any browser.
 */
async function encodeIco(canvas: HTMLCanvasElement): Promise<Blob> {
  const maxDim = Math.max(canvas.width, canvas.height);
  let source = canvas;
  if (maxDim > 256) {
    // The ICO directory's width/height fields are single bytes (0 = 256), so
    // dimensions above that can't be represented — downscale to fit.
    const scale = 256 / maxDim;
    const resized = document.createElement("canvas");
    resized.width = Math.round(canvas.width * scale);
    resized.height = Math.round(canvas.height * scale);
    resized.getContext("2d")?.drawImage(canvas, 0, 0, resized.width, resized.height);
    source = resized;
  }

  const pngBlob = await canvasToBlob(source, "image/png");
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

  const dataOffset = 22; // 6-byte ICONDIR + 16-byte ICONDIRENTRY
  const buffer = new ArrayBuffer(dataOffset + pngBytes.length);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  view.setUint16(2, 1, true); // ICONDIR.type — 1 = icon
  view.setUint16(4, 1, true); // ICONDIR.count — 1 image

  bytes[6] = source.width >= 256 ? 0 : source.width; // ICONDIRENTRY.width
  bytes[7] = source.height >= 256 ? 0 : source.height; // ICONDIRENTRY.height
  view.setUint16(10, 1, true); // color planes
  view.setUint16(12, 32, true); // bits per pixel
  view.setUint32(14, pngBytes.length, true); // image data size
  view.setUint32(18, dataOffset, true); // image data offset

  bytes.set(pngBytes, dataOffset);
  return new Blob([buffer], { type: "image/x-icon" });
}

/**
 * An SVG with no explicit width/height and no viewBox rasterizes to a blank
 * or oddly-sized bitmap in most browsers — stamp in dimensions before decoding.
 */
async function normalizeSvgForRasterization(file: File): Promise<Blob | File> {
  const text = await file.text();
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const svg = doc.documentElement;
  if (svg.nodeName !== "svg") return file; // malformed — let createImageBitmap surface the error

  if (!svg.hasAttribute("width") || !svg.hasAttribute("height")) {
    const viewBox = svg.getAttribute("viewBox");
    const fromViewBox = viewBox?.trim().split(/[\s,]+/).map(Number);
    const [width, height] =
      fromViewBox?.length === 4 && fromViewBox.every((n) => !Number.isNaN(n))
        ? [fromViewBox[2], fromViewBox[3]]
        : [512, 512];
    if (!svg.hasAttribute("width")) svg.setAttribute("width", String(width));
    if (!svg.hasAttribute("height")) svg.setAttribute("height", String(height));
  }

  return new Blob([new XMLSerializer().serializeToString(doc)], { type: "image/svg+xml" });
}

/**
 * Decodes an image file and re-encodes it as `format` via an off-DOM canvas —
 * runs entirely in the browser, the file never leaves the device.
 */
/** Chromium's createImageBitmap can't decode an SVG Blob directly — <img> can. */
function loadSvgAsImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode SVG"));
    };
    img.src = url;
  });
}

export async function convertImageFile(
  file: File,
  format: FileFormatOption,
  quality: number,
): Promise<Blob> {
  const isSvg = file.type === "image/svg+xml";
  const source: CanvasImageSource = isSvg
    ? await loadSvgAsImage(await normalizeSvgForRasterization(file))
    : await createImageBitmap(file);
  try {
    const width = isSvg ? (source as HTMLImageElement).naturalWidth : (source as ImageBitmap).width;
    const height = isSvg ? (source as HTMLImageElement).naturalHeight : (source as ImageBitmap).height;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");

    // JPEG and BMP have no alpha channel — flatten onto white so transparent
    // pixels don't turn black.
    if (format.id === "jpeg" || format.id === "bmp") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(source, 0, 0);

    if (format.id === "bmp") return encodeBmp(canvas);
    if (format.id === "ico") return await encodeIco(canvas);
    return await canvasToBlob(canvas, format.mimeType, format.id === "png" ? undefined : quality);
  } finally {
    if (isSvg) URL.revokeObjectURL((source as HTMLImageElement).src);
    else (source as ImageBitmap).close();
  }
}

/**
 * Combines one or more images into a single multi-page PDF (one image per
 * page, sized to the image's own aspect ratio) — entirely client-side via
 * pdf-lib, no server round trip.
 */
export async function combineImagesToPdf(files: File[]): Promise<Blob> {
  const pdf = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const isPng = file.type === "image/png";
    const embedded = isPng ? await pdf.embedPng(bytes) : await pdf.embedJpg(await toJpegBytes(file));
    const page = pdf.addPage([embedded.width, embedded.height]);
    page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
  }

  const pdfBytes = await pdf.save();
  return new Blob([Uint8Array.from(pdfBytes)], { type: "application/pdf" });
}

/** pdf-lib only embeds PNG and JPEG — re-encode any other input format as JPEG via canvas. */
async function toJpegBytes(file: File): Promise<ArrayBuffer> {
  if (file.type === "image/jpeg") return file.arrayBuffer();
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    return blob.arrayBuffer();
  } finally {
    bitmap.close();
  }
}
