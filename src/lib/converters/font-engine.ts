import { Font, woff2 } from "fonteditor-core";
import type { FileFormatOption } from "./types";

export const FONT_INPUT_EXTENSIONS = ["ttf", "otf", "woff", "woff2"];

export const FONT_OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "ttf", label: "TTF", mimeType: "font/ttf", extension: "ttf" },
  { id: "otf", label: "OTF", mimeType: "font/otf", extension: "otf" },
  { id: "woff", label: "WOFF", mimeType: "font/woff", extension: "woff" },
  { id: "woff2", label: "WOFF2", mimeType: "font/woff2", extension: "woff2" },
];

type FontType = "ttf" | "otf" | "woff" | "woff2";

function toFontType(ext: string): FontType {
  if (ext === "ttf" || ext === "otf" || ext === "woff" || ext === "woff2") return ext;
  throw new Error(`Unsupported font type: .${ext}`);
}

// The woff2 codec is a ~700KB WASM module — only fetch it when a job actually needs it.
let woff2InitPromise: Promise<unknown> | null = null;
function ensureWoff2Loaded(): Promise<unknown> {
  if (!woff2InitPromise) woff2InitPromise = woff2.init("/wasm/woff2.wasm");
  return woff2InitPromise;
}

/** Re-encodes a font file into `format` via fonteditor-core — runs entirely in the browser. */
export async function convertFontFile(file: File, format: FileFormatOption): Promise<Blob> {
  const inputExt = file.name.split(".").pop()?.toLowerCase() ?? "";
  const inputType = toFontType(inputExt);
  const outputType = toFontType(format.id);

  if (inputType === "woff2" || outputType === "woff2") {
    await ensureWoff2Loaded();
  }

  const buffer = await file.arrayBuffer();
  const font = Font.create(buffer, { type: inputType });
  const output = font.write({ type: outputType, toBuffer: false }) as ArrayBuffer;
  return new Blob([output], { type: format.mimeType });
}
