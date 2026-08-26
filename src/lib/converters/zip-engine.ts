import { unzipSync, zipSync, type Zippable } from "fflate";

/** Browsers stall on very large in-memory zip operations — cap total input size. */
export const MAX_ZIP_INPUT_BYTES = 200 * 1024 * 1024;

/** Bundles multiple files into a single .zip — runs entirely in the browser. */
export async function createZip(files: File[]): Promise<Blob> {
  const entries: Zippable = {};
  const usedNames = new Set<string>();

  for (const file of files) {
    let name = file.name;
    let i = 2;
    while (usedNames.has(name)) {
      const dot = file.name.lastIndexOf(".");
      name = dot === -1 ? `${file.name} (${i})` : `${file.name.slice(0, dot)} (${i})${file.name.slice(dot)}`;
      i++;
    }
    usedNames.add(name);
    entries[name] = new Uint8Array(await file.arrayBuffer());
  }

  const zipped = zipSync(entries, { level: 6 });
  return new Blob([zipped], { type: "application/zip" });
}

export interface ExtractedFile {
  name: string;
  blob: Blob;
}

/** Extracts every file inside a .zip — runs entirely in the browser. */
export async function extractZip(file: File): Promise<ExtractedFile[]> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const unzipped = unzipSync(bytes);

  return Object.entries(unzipped)
    .filter(([name]) => !name.endsWith("/")) // skip directory entries
    .map(([name, data]) => ({ name, blob: new Blob([new Uint8Array(data)]) }));
}
