/**
 * Background removal with an on-device segmentation model — the photo never
 * leaves the browser. The model (ormbg, Apache-2.0) is downloaded from Hugging
 * Face on first use and cached by the browser. Loaded lazily so the library
 * only costs visitors who actually use this tool.
 */
const MODEL_ID = "onnx-community/ormbg-ONNX";

type Remover = (input: Blob) => Promise<unknown>;

let removerPromise: Promise<Remover> | null = null;

async function createRemover(onProgress: (percent: number) => void): Promise<Remover> {
  const { pipeline } = await import("@huggingface/transformers");
  const remover = await pipeline("background-removal", MODEL_ID, {
    dtype: "q8",
    progress_callback: (info) => {
      if (info.status === "progress" && info.file.endsWith(".onnx")) onProgress(Math.round(info.progress));
    },
  });
  return remover as unknown as Remover;
}

export async function removeBackground(file: File, onProgress: (percent: number) => void): Promise<Blob> {
  removerPromise ??= createRemover(onProgress).catch((error) => {
    removerPromise = null; // allow a retry, e.g. after a dropped connection
    throw error;
  });
  const remover = await removerPromise;
  const output = await remover(file);
  const image = (Array.isArray(output) ? output[0] : output) as { toBlob: (type: string) => Promise<Blob> };
  return image.toBlob("image/png");
}
