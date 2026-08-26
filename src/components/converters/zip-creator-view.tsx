"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/shared/share-button";
import { PrintButton } from "@/components/shared/print-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import { formatBytes } from "@/lib/converters/file-engine";
import { createZip, MAX_ZIP_INPUT_BYTES } from "@/lib/converters/zip-engine";
import { toast } from "sonner";

interface QueuedFile {
  id: string;
  file: File;
}

export function ZipCreatorView({ slug }: { slug: string }) {
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [status, setStatus] = useState<"idle" | "generating" | "done" | "error">("idle");
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipSize, setZipSize] = useState(0);
  const zipUrlRef = useRef<string | null>(null);
  const generationRef = useRef(0);
  const { addRecent } = useRecent();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    zipUrlRef.current = zipUrl;
  }, [zipUrl]);

  useEffect(() => {
    return () => {
      if (zipUrlRef.current) URL.revokeObjectURL(zipUrlRef.current);
    };
  }, []);

  function resetOutput() {
    setStatus("idle");
    setZipUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }

  async function regenerate(nextFiles: QueuedFile[]) {
    if (nextFiles.length === 0) {
      resetOutput();
      return;
    }
    const generation = ++generationRef.current;
    setStatus("generating");
    try {
      const blob = await createZip(nextFiles.map((f) => f.file));
      if (generation !== generationRef.current) return;
      setZipUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
      setZipSize(blob.size);
      setStatus("done");
    } catch {
      if (generation === generationRef.current) setStatus("error");
    }
  }

  function handleFiles(incoming: File[]) {
    const currentTotal = files.reduce((sum, f) => sum + f.file.size, 0);
    const accepted: QueuedFile[] = [];
    let runningTotal = currentTotal;

    for (const file of incoming) {
      if (runningTotal + file.size > MAX_ZIP_INPUT_BYTES) {
        toast.error(`${file.name} would exceed the ${formatBytes(MAX_ZIP_INPUT_BYTES)} total limit and was skipped.`);
        continue;
      }
      runningTotal += file.size;
      accepted.push({ id: crypto.randomUUID(), file });
    }
    if (!accepted.length) return;
    const next = [...files, ...accepted];
    setFiles(next);
    regenerate(next);
  }

  function removeEntry(id: string) {
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    regenerate(next);
  }

  function clearAll() {
    setFiles([]);
    resetOutput();
  }

  function downloadZip() {
    if (!zipUrl) return;
    const a = document.createElement("a");
    a.href = zipUrl;
    a.download = "archive.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const shareUrl = `${SITE_URL}/converters/${slug}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept=""
          onFiles={handleFiles}
          title="Drop files here or click to browse"
          description={`Any file type, up to ${formatBytes(MAX_ZIP_INPUT_BYTES)} total. Processed locally, never uploaded.`}
        />

        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title="Zip File Creator" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              {files.length} {files.length === 1 ? "file" : "files"}
              {status === "generating" && (
                <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Generating zip" />
              )}
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadZip}
                disabled={status !== "done"}
                className="gap-1.5"
              >
                <Download className="size-3.5" />
                Download ZIP{status === "done" && zipSize ? ` (${formatBytes(zipSize)})` : ""}
              </Button>
              <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5 text-muted-foreground">
                <Trash2 className="size-3.5" />
                Clear all
              </Button>
            </div>
          </div>

          {status === "error" && (
            <p className="mb-3 flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="size-4" /> Couldn&apos;t create the zip. Try removing the largest file.
            </p>
          )}

          <ul className="space-y-2">
            {files.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{entry.file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(entry.file.size)}</p>
                </div>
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
