"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, FileText, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/shared/share-button";
import { PrintButton } from "@/components/shared/print-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import { combineImagesToPdf, formatBytes, MAX_IMAGE_FILE_BYTES } from "@/lib/converters/file-engine";
import { toast } from "sonner";

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
}

interface ImageToPdfConverterViewProps {
  slug: string;
  acceptedInputTypes: string[];
}

export function ImageToPdfConverterView({ slug, acceptedInputTypes }: ImageToPdfConverterViewProps) {
  const [files, setFiles] = useState<QueuedImage[]>([]);
  const [status, setStatus] = useState<"idle" | "generating" | "done" | "error">("idle");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfSize, setPdfSize] = useState(0);
  const pdfUrlRef = useRef<string | null>(null);
  const filesRef = useRef<QueuedImage[]>([]);
  const generationRef = useRef(0);
  const { addRecent } = useRecent();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    pdfUrlRef.current = pdfUrl;
  }, [pdfUrl]);

  useEffect(() => {
    return () => {
      for (const entry of filesRef.current) URL.revokeObjectURL(entry.previewUrl);
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
    };
  }, []);

  function resetOutput() {
    setStatus("idle");
    setPdfUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }

  /** Imperative, not a files-watching effect — lets each mutation (add/remove) trigger exactly one regeneration. */
  async function regenerate(nextFiles: QueuedImage[]) {
    if (nextFiles.length === 0) {
      resetOutput();
      return;
    }
    const generation = ++generationRef.current;
    setStatus("generating");
    try {
      const blob = await combineImagesToPdf(nextFiles.map((f) => f.file));
      if (generation !== generationRef.current) return; // a newer regeneration superseded this one
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
      setPdfSize(blob.size);
      setStatus("done");
    } catch {
      if (generation === generationRef.current) setStatus("error");
    }
  }

  function handleFiles(incoming: File[]) {
    const accepted: QueuedImage[] = [];
    for (const file of incoming) {
      if (!acceptedInputTypes.includes(file.type) && !file.type.startsWith("image/")) {
        toast.error(`${file.name} isn't a supported image type.`);
        continue;
      }
      if (file.size > MAX_IMAGE_FILE_BYTES) {
        toast.error(`${file.name} is larger than ${formatBytes(MAX_IMAGE_FILE_BYTES)} and was skipped.`);
        continue;
      }
      accepted.push({ id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file) });
    }
    if (!accepted.length) return;
    const next = [...files, ...accepted];
    setFiles(next);
    regenerate(next);
  }

  function removeEntry(id: string) {
    const entry = files.find((f) => f.id === id);
    if (entry) URL.revokeObjectURL(entry.previewUrl);
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    regenerate(next);
  }

  function clearAll() {
    for (const entry of files) URL.revokeObjectURL(entry.previewUrl);
    setFiles([]);
    resetOutput();
  }

  function downloadPdf() {
    if (!pdfUrl) return;
    const a = document.createElement("a");
    a.href = pdfUrl;
    a.download = files.length === 1 ? `${files[0].file.name.replace(/\.[^./\\]+$/, "")}.pdf` : "images.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const shareUrl = `${SITE_URL}/converters/${slug}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept={acceptedInputTypes.join(",")}
          onFiles={handleFiles}
          title="Drop images here or click to browse"
          description="Up to 25 MB each. Processed locally, never uploaded."
          formats={["JPG", "PNG", "WEBP", "GIF", "BMP", "AVIF"]}
        />

        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title="Image to PDF Converter" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              {files.length} {files.length === 1 ? "image" : "images"}
              {status === "generating" && (
                <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Generating PDF" />
              )}
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadPdf}
                disabled={status !== "done"}
                className="gap-1.5"
              >
                <Download className="size-3.5" />
                Download PDF{status === "done" && pdfSize ? ` (${formatBytes(pdfSize)})` : ""}
              </Button>
              <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5 text-muted-foreground">
                <Trash2 className="size-3.5" />
                Clear all
              </Button>
            </div>
          </div>

          {status === "error" && (
            <p className="mb-3 flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="size-4" /> Couldn&apos;t generate the PDF. One of the images may be damaged — remove it and try again.
            </p>
          )}

          <ul className="space-y-2">
            {files.map((entry, i) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground">
                  {i + 1}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={entry.previewUrl}
                  alt=""
                  className="size-10 shrink-0 rounded-md border border-border object-cover"
                />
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

          {status === "done" && (
            <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
              <FileText className="size-3.5" /> PDF ready — {files.length} page{files.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
