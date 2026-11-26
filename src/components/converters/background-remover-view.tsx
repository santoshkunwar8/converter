"use client";

import { useState } from "react";
import { FileQueueView } from "@/components/converters/file-queue-view";
import { removeBackground } from "@/lib/converters/background-engine";
import { formatBytes, MAX_IMAGE_FILE_BYTES } from "@/lib/converters/file-engine";

export function BackgroundRemoverView({ slug }: { slug: string }) {
  const [download, setDownload] = useState<number | null>(null);

  return (
    <FileQueueView
      slug={slug}
      title="Background Remover"
      accept="image/jpeg,image/png,image/webp"
      maxBytes={MAX_IMAGE_FILE_BYTES}
      dropTitle="Drop photos here or click to browse"
      dropDescription={`Up to ${formatBytes(MAX_IMAGE_FILE_BYTES)} each. Processed on your device, never uploaded.`}
      formats={["JPG", "PNG", "WEBP"]}
      previewResult
      errorText="couldn't process this photo. Check your connection, or try another image."
      process={async (file) => {
        const blob = await removeBackground(file, setDownload);
        return { blob, extension: "png", note: `${formatBytes(blob.size)} transparent PNG` };
      }}
    >
      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {download !== null && download < 100
          ? `Downloading the AI model… ${download}% (first time only)`
          : "The first image downloads about 50 MB of AI model files, so it can take a few minutes on a slow connection."}
      </p>
    </FileQueueView>
  );
}
