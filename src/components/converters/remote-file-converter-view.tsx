"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, ServerCrash, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShareButton } from "@/components/shared/share-button";
import { PrintButton } from "@/components/shared/print-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { EmptyState } from "@/components/shared/empty-state";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import { formatBytes, withExtension } from "@/lib/converters/file-engine";
import {
  createConversionJob,
  getJobDownloadUrl,
  isConversionApiConfigured,
  pollJobUntilSettled,
} from "@/lib/converters/conversion-api";
import type { FileFormatOption } from "@/lib/converters/types";
import { toast } from "sonner";

const MAX_UPLOAD_BYTES = 150 * 1024 * 1024;

interface QueuedFile {
  id: string;
  file: File;
  status: "uploading" | "queued" | "processing" | "done" | "error";
  jobId?: string;
  errorMessage?: string;
}

interface RemoteFileConverterViewProps {
  slug: string;
  acceptedExtensions: string[];
  outputFormats: FileFormatOption[];
  /** Pre-selects the output format — used by exact-match landing pages like /docx-to-pdf. */
  initialFormatId?: string;
}

export function RemoteFileConverterView({
  slug,
  acceptedExtensions,
  outputFormats,
  initialFormatId,
}: RemoteFileConverterViewProps) {
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [outputFormatId, setOutputFormatId] = useState(
    outputFormats.find((f) => f.id === initialFormatId)?.id ?? outputFormats[0].id,
  );
  const filesRef = useRef<QueuedFile[]>([]);
  const { addRecent } = useRecent();
  const configured = isConversionApiConfigured();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const outputFormat = outputFormats.find((f) => f.id === outputFormatId) ?? outputFormats[0];
  const acceptAttr = acceptedExtensions.map((ext) => `.${ext}`).join(",");

  async function convertOne(id: string, file: File, format: FileFormatOption) {
    try {
      const jobId = await createConversionJob(file, format.id);
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "queued", jobId } : f)));
      const result = await pollJobUntilSettled(jobId);
      if (result.status === "done") {
        setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "done" } : f)));
      } else {
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, status: "error", errorMessage: result.error ?? "Conversion failed" } : f)),
        );
      }
    } catch (err) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === id
            ? { ...f, status: "error", errorMessage: err instanceof Error ? err.message : "Conversion failed" }
            : f,
        ),
      );
    }
  }

  function handleFiles(incoming: File[]) {
    const accepted: QueuedFile[] = [];
    for (const file of incoming) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!acceptedExtensions.includes(ext)) {
        toast.error(`${file.name} isn't a supported file type.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        toast.error(`${file.name} is larger than ${formatBytes(MAX_UPLOAD_BYTES)} and was skipped.`);
        continue;
      }
      accepted.push({ id: crypto.randomUUID(), file, status: "uploading" });
    }
    if (!accepted.length) return;
    setFiles((prev) => [...prev, ...accepted]);
    for (const entry of accepted) convertOne(entry.id, entry.file, outputFormat);
  }

  function handleFormatChange(nextFormatId: string) {
    setOutputFormatId(nextFormatId);
    const nextFormat = outputFormats.find((f) => f.id === nextFormatId) ?? outputFormats[0];
    if (files.length === 0) return;
    setFiles((prev) => prev.map((f) => ({ ...f, status: "uploading" })));
    for (const entry of files) convertOne(entry.id, entry.file, nextFormat);
  }

  function removeEntry(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function clearAll() {
    setFiles([]);
  }

  function downloadEntry(entry: QueuedFile) {
    if (!entry.jobId) return;
    const a = document.createElement("a");
    a.href = getJobDownloadUrl(entry.jobId);
    a.download = withExtension(entry.file.name, outputFormat.extension);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const shareUrl = `${SITE_URL}/converters/${slug}`;

  if (!configured) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Conversion service is temporarily unavailable"
        description="This tool needs a backend that isn't connected yet. Please check back soon."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept={acceptAttr}
          onFiles={handleFiles}
          title="Drop a file here or click to browse"
          description={`Up to ${formatBytes(MAX_UPLOAD_BYTES)}. Uploaded to our own server, converted, then deleted within an hour.`}
          formats={acceptedExtensions.map((ext) => ext.toUpperCase())}
        />

        <div className="mt-6 space-y-1.5">
          <Label htmlFor="output-format">Convert to</Label>
          <Select value={outputFormatId} onValueChange={(v) => v && handleFormatChange(v)}>
            <SelectTrigger id="output-format" className="w-full sm:w-64">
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

        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title="File Converter" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {files.length} {files.length === 1 ? "file" : "files"}
            </h2>
            <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5 text-muted-foreground">
              <Trash2 className="size-3.5" />
              Clear all
            </Button>
          </div>

          <ul className="space-y-2">
            {files.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{entry.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(entry.file.size)}
                    {entry.status === "uploading" && " — uploading…"}
                    {entry.status === "queued" && " — queued…"}
                    {entry.status === "processing" && " — converting…"}
                    {entry.status === "done" && ` → ${outputFormat.label}`}
                    {entry.status === "error" && (
                      <span className="text-destructive"> — {entry.errorMessage ?? "conversion failed"}</span>
                    )}
                  </p>
                </div>

                {(entry.status === "uploading" || entry.status === "queued" || entry.status === "processing") && (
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
