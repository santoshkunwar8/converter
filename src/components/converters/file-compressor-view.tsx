"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileQueueView } from "@/components/converters/file-queue-view";
import { COMPRESS_ACCEPT, compressFile, MAX_COMPRESS_FILE_BYTES, type CompressLevel } from "@/lib/converters/compress-engine";
import { formatBytes } from "@/lib/converters/file-engine";

const LEVEL_LABELS: Record<CompressLevel, string> = {
  light: "Light — best quality",
  balanced: "Balanced",
  strong: "Strong — smallest file",
};

export function FileCompressorView({ slug }: { slug: string }) {
  const [level, setLevel] = useState<CompressLevel>("balanced");

  return (
    <FileQueueView
      slug={slug}
      title="File Compressor"
      accept={COMPRESS_ACCEPT}
      maxBytes={MAX_COMPRESS_FILE_BYTES}
      dropTitle="Drop images or PDFs here or click to browse"
      dropDescription={`Up to ${formatBytes(MAX_COMPRESS_FILE_BYTES)} each. Processed locally, never uploaded.`}
      formats={["JPG", "PNG", "WEBP", "PDF"]}
      settingsKey={level}
      errorText="couldn't read this file. It may be damaged or password-protected."
      process={async (file) => {
        const result = await compressFile(file, level);
        const saved = Math.round((1 - result.blob.size / file.size) * 100);
        return {
          blob: result.blob,
          extension: result.extension,
          note: result.reduced
            ? `${formatBytes(result.blob.size)} (${saved}% smaller, ${result.extension.toUpperCase()})`
            : "already well compressed, left unchanged",
        };
      }}
    >
      <div className="mt-6 max-w-xs space-y-1.5">
        <Label htmlFor="compress-level">Compression</Label>
        <Select value={level} onValueChange={(v) => v && setLevel(v as CompressLevel)}>
          <SelectTrigger id="compress-level" className="w-full">
            <SelectValue>{LEVEL_LABELS[level]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(LEVEL_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </FileQueueView>
  );
}
