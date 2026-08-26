"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShareButton } from "@/components/shared/share-button";
import { PrintButton } from "@/components/shared/print-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import {
  convertImageFile,
  formatBytes,
  MAX_IMAGE_FILE_BYTES,
  withExtension,
} from "@/lib/converters/file-engine";
import type { FileFormatOption } from "@/lib/converters/types";
import { toast } from "sonner";

interface QueuedFile {
  id: string;
  file: File;
  previewUrl: string;
  status: "converting" | "done" | "error";
  resultBlob?: Blob;
  resultUrl?: string;
}

interface ImageFormatConverterViewProps {
  slug: string;
  acceptedInputTypes: string[];
  outputFormats: FileFormatOption[];
  /** Pre-selects the output format — used by exact-match landing pages like /jpg-to-png. */
  initialFormatId?: string;
}

export function ImageFormatConverterView({
  slug,
  acceptedInputTypes,
  outputFormats,
  initialFormatId,
}: ImageFormatConverterViewProps) {
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [outputFormatId, setOutputFormatId] = useState(
    outputFormats.find((f) => f.id === initialFormatId)?.id ?? outputFormats[0].id,
  );
  const [quality, setQuality] = useState(0.9);
  const filesRef = useRef<QueuedFile[]>([]);
  const { addRecent } = useRecent();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  // Revoke every object URL still outstanding when the tool unmounts.
  useEffect(() => {
    return () => {
      for (const entry of filesRef.current) {
        URL.revokeObjectURL(entry.previewUrl);
        if (entry.resultUrl) URL.revokeObjectURL(entry.resultUrl);
      }
    };
  }, []);

  const outputFormat = outputFormats.find((f) => f.id === outputFormatId) ?? outputFormats[0];
  const supportsQuality = outputFormat.id === "jpeg" || outputFormat.id === "webp";

  async function convertEntry(id: string, file: File, format: FileFormatOption, q: number) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "converting" } : f)));
    try {
      const blob = await convertImageFile(file, format, q);
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== id) return f;
          if (f.resultUrl) URL.revokeObjectURL(f.resultUrl);
          return { ...f, status: "done", resultBlob: blob, resultUrl: URL.createObjectURL(blob) };
        }),
      );
    } catch {
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "error" } : f)));
    }
  }

  function handleFiles(incoming: File[]) {
    const accepted: QueuedFile[] = [];
    for (const file of incoming) {
      if (!acceptedInputTypes.includes(file.type) && !file.type.startsWith("image/")) {
        toast.error(`${file.name} isn't a supported image type.`);
        continue;
      }
      if (file.size > MAX_IMAGE_FILE_BYTES) {
        toast.error(`${file.name} is larger than ${formatBytes(MAX_IMAGE_FILE_BYTES)} and was skipped.`);
        continue;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        status: "converting",
      });
    }
    if (!accepted.length) return;
    setFiles((prev) => [...prev, ...accepted]);
    for (const entry of accepted) convertEntry(entry.id, entry.file, outputFormat, quality);
  }

  // Re-encode every queued file when the target format changes.
  useEffect(() => {
    for (const entry of filesRef.current) convertEntry(entry.id, entry.file, outputFormat, quality);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outputFormatId]);

  // Re-encode with a short debounce while the quality slider is being dragged.
  useEffect(() => {
    if (!supportsQuality || filesRef.current.length === 0) return;
    const timer = setTimeout(() => {
      for (const entry of filesRef.current) convertEntry(entry.id, entry.file, outputFormat, quality);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality]);

  function removeEntry(id: string) {
    setFiles((prev) => {
      const entry = prev.find((f) => f.id === id);
      if (entry) {
        URL.revokeObjectURL(entry.previewUrl);
        if (entry.resultUrl) URL.revokeObjectURL(entry.resultUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  }

  function clearAll() {
    for (const entry of files) {
      URL.revokeObjectURL(entry.previewUrl);
      if (entry.resultUrl) URL.revokeObjectURL(entry.resultUrl);
    }
    setFiles([]);
  }

  function downloadEntry(entry: QueuedFile) {
    if (!entry.resultUrl) return;
    const a = document.createElement("a");
    a.href = entry.resultUrl;
    a.download = withExtension(entry.file.name, outputFormat.extension);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadAll() {
    const done = files.filter((f) => f.status === "done" && f.resultUrl);
    done.forEach((entry, i) => setTimeout(() => downloadEntry(entry), i * 150));
  }

  const doneCount = files.filter((f) => f.status === "done").length;
  const shareUrl = `${SITE_URL}/converters/${slug}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept={acceptedInputTypes.join(",")}
          onFiles={handleFiles}
          title="Drop images here or click to browse"
          description="Up to 25 MB each. Processed locally, never uploaded."
          formats={["JPG", "PNG", "WEBP", "GIF", "BMP", "AVIF", "SVG"]}
        />

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="output-format">Convert to</Label>
            <Select value={outputFormatId} onValueChange={(v) => v && setOutputFormatId(v)}>
              <SelectTrigger id="output-format" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {outputFormats.map((format) => (
                  <SelectItem key={format.id} value={format.id}>
                    {format.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {supportsQuality && (
            <div className="space-y-1.5">
              <Label htmlFor="quality">Quality — {Math.round(quality * 100)}%</Label>
              <input
                id="quality"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="h-9 w-full accent-primary"
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title="Image Format Converter" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {files.length} {files.length === 1 ? "image" : "images"}
            </h2>
            <div className="flex gap-2">
              {doneCount > 0 && (
                <Button variant="outline" size="sm" onClick={downloadAll} className="gap-1.5">
                  <Download className="size-3.5" />
                  Download all
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5 text-muted-foreground">
                <Trash2 className="size-3.5" />
                Clear all
              </Button>
            </div>
          </div>

          <ul className="space-y-2">
            {files.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={entry.previewUrl}
                  alt=""
                  className="size-10 shrink-0 rounded-md border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{entry.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(entry.file.size)}
                    {entry.status === "done" && entry.resultBlob && (
                      <> → {formatBytes(entry.resultBlob.size)} {outputFormat.label}</>
                    )}
                    {entry.status === "error" && <span className="text-destructive"> — conversion failed</span>}
                  </p>
                </div>

                {entry.status === "converting" && (
                  <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-label="Converting" />
                )}
                {entry.status === "done" && (
                  <>
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => downloadEntry(entry)}
                      aria-label={`Download ${entry.file.name}`}
                    >
                      <Download className="size-3.5" />
                    </Button>
                  </>
                )}
                {entry.status === "error" && (
                  <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeEntry(entry.id)}
                  aria-label={`Remove ${entry.file.name}`}
                >
                  <X className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
