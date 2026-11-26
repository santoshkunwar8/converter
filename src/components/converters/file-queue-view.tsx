"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, Download, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/shared/share-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import { formatBytes, withExtension } from "@/lib/converters/file-engine";
import { toast } from "sonner";

export interface ProcessedFile {
  blob: Blob;
  extension: string;
  note: string;
}

interface Entry {
  id: string;
  file: File;
  status: "working" | "done" | "error";
  result?: ProcessedFile & { url: string };
}

interface FileQueueViewProps {
  slug: string;
  title: string;
  accept: string;
  maxBytes: number;
  dropTitle: string;
  dropDescription: string;
  formats: string[];
  /** Changing this re-processes every queued file (e.g. a compression level). */
  settingsKey?: string;
  process: (file: File) => Promise<ProcessedFile>;
  /** Extra controls or status shown under the dropzone. */
  children?: ReactNode;
  /** Show the result image as a large preview, on a checkerboard so transparency is visible. */
  previewResult?: boolean;
  /** Shown on a file that couldn't be processed. */
  errorText: string;
}

/** Shared "drop files, process each one locally, download the results" UI. */
export function FileQueueView({
  slug,
  title,
  accept,
  maxBytes,
  dropTitle,
  dropDescription,
  formats,
  settingsKey,
  process,
  children,
  previewResult,
  errorText,
}: FileQueueViewProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const entriesRef = useRef<Entry[]>([]);
  // One file at a time: large images and the model are memory-hungry.
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const latestRunRef = useRef(new Map<string, number>());
  const { addRecent } = useRecent();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  useEffect(() => {
    return () => {
      for (const entry of entriesRef.current) if (entry.result) URL.revokeObjectURL(entry.result.url);
    };
  }, []);

  function enqueue(id: string, file: File) {
    const run = (latestRunRef.current.get(id) ?? 0) + 1;
    latestRunRef.current.set(id, run);
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, status: "working" } : e)));

    queueRef.current = queueRef.current.then(async () => {
      if (latestRunRef.current.get(id) !== run) return; // removed or superseded
      let result: ProcessedFile | null = null;
      try {
        result = await process(file);
      } catch {
        // Shown on the file's row.
      }
      if (latestRunRef.current.get(id) !== run) return;
      const url = result ? URL.createObjectURL(result.blob) : "";
      setEntries((prev) =>
        prev.map((e) => {
          if (e.id !== id) return e;
          if (e.result) URL.revokeObjectURL(e.result.url);
          return result ? { ...e, status: "done", result: { ...result, url } } : { ...e, status: "error", result: undefined };
        }),
      );
    });
  }

  useEffect(() => {
    for (const entry of entriesRef.current) enqueue(entry.id, entry.file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);

  function handleFiles(incoming: File[]) {
    const accepted: Entry[] = [];
    for (const file of incoming) {
      if (!accept.split(",").includes(file.type)) {
        toast.error(`${file.name} isn't a supported file type.`);
      } else if (file.size > maxBytes) {
        toast.error(`${file.name} is larger than ${formatBytes(maxBytes)} and was skipped.`);
      } else {
        accepted.push({ id: crypto.randomUUID(), file, status: "working" });
      }
    }
    setEntries((prev) => [...prev, ...accepted]);
    for (const entry of accepted) enqueue(entry.id, entry.file);
  }

  function remove(ids: string[]) {
    for (const entry of entries) {
      if (!ids.includes(entry.id)) continue;
      latestRunRef.current.delete(entry.id);
      if (entry.result) URL.revokeObjectURL(entry.result.url);
    }
    setEntries((prev) => prev.filter((e) => !ids.includes(e.id)));
  }

  function download(entry: Entry) {
    if (!entry.result) return;
    const a = document.createElement("a");
    a.href = entry.result.url;
    a.download = withExtension(entry.file.name, entry.result.extension);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept={accept}
          onFiles={handleFiles}
          title={dropTitle}
          description={dropDescription}
          formats={formats}
        />
        {children}
        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title={title} url={`${SITE_URL}/converters/${slug}`} />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {entries.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {entries.length} {entries.length === 1 ? "file" : "files"}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => remove(entries.map((e) => e.id))}
              className="gap-1.5 text-muted-foreground"
            >
              <Trash2 className="size-3.5" />
              Clear all
            </Button>
          </div>

          <ul className="space-y-2">
            {entries.map((entry) => (
              <li key={entry.id} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{entry.file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(entry.file.size)}
                      {entry.status === "done" && entry.result && <> → {entry.result.note}</>}
                      {entry.status === "working" && <> — processing…</>}
                      {entry.status === "error" && <span className="text-destructive"> — {errorText}</span>}
                    </p>
                  </div>
                  {entry.status === "working" && (
                    <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-label="Processing" />
                  )}
                  {entry.status === "error" && <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />}
                  {entry.status === "done" && (
                    <Button variant="outline" size="sm" onClick={() => download(entry)} className="gap-1.5">
                      <Download className="size-3.5" />
                      Download
                    </Button>
                  )}
                  <Button variant="ghost" size="icon-sm" onClick={() => remove([entry.id])} aria-label={`Remove ${entry.file.name}`}>
                    <X className="size-3.5" />
                  </Button>
                </div>
                {previewResult && entry.status === "done" && entry.result && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.result.url}
                    alt={`${entry.file.name} without its background`}
                    className="mx-auto mt-3 max-h-80 rounded-md bg-[repeating-conic-gradient(#d4d4d8_0_25%,#fff_0_50%)] bg-[length:20px_20px]"
                  />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
