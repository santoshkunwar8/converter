"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/shared/share-button";
import { PrintButton } from "@/components/shared/print-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import { formatBytes } from "@/lib/converters/file-engine";
import { extractZip, type ExtractedFile } from "@/lib/converters/zip-engine";
import { toast } from "sonner";

interface ExtractedEntry extends ExtractedFile {
  id: string;
  url: string;
}

export function ZipExtractorView({ slug }: { slug: string }) {
  const [archiveName, setArchiveName] = useState<string | null>(null);
  const [entries, setEntries] = useState<ExtractedEntry[]>([]);
  const [status, setStatus] = useState<"idle" | "extracting" | "done" | "error">("idle");
  const entriesRef = useRef<ExtractedEntry[]>([]);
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
      for (const entry of entriesRef.current) URL.revokeObjectURL(entry.url);
    };
  }, []);

  function reset() {
    for (const entry of entries) URL.revokeObjectURL(entry.url);
    setEntries([]);
    setArchiveName(null);
    setStatus("idle");
  }

  async function handleFiles(incoming: File[]) {
    const file = incoming[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".zip")) {
      toast.error(`${file.name} isn't a .zip file.`);
      return;
    }
    for (const entry of entries) URL.revokeObjectURL(entry.url);
    setEntries([]);
    setArchiveName(file.name);
    setStatus("extracting");

    try {
      const extracted = await extractZip(file);
      if (extracted.length === 0) {
        setStatus("error");
        toast.error("That archive appears to be empty.");
        return;
      }
      setEntries(
        extracted.map((e) => ({ id: crypto.randomUUID(), name: e.name, blob: e.blob, url: URL.createObjectURL(e.blob) })),
      );
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  function downloadEntry(entry: ExtractedEntry) {
    const a = document.createElement("a");
    a.href = entry.url;
    a.download = entry.name.split("/").pop() || entry.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadAll() {
    entries.forEach((entry, i) => setTimeout(() => downloadEntry(entry), i * 150));
  }

  const shareUrl = `${SITE_URL}/converters/${slug}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept=".zip"
          multiple={false}
          onFiles={handleFiles}
          title="Drop a .zip file here or click to browse"
          description="Processed locally, never uploaded."
          formats={["ZIP"]}
        />

        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title="Zip File Extractor" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {status === "extracting" && (
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-soft sm:p-8">
          <Loader2 className="size-4 animate-spin" /> Extracting {archiveName}…
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-6 text-sm text-destructive shadow-soft sm:p-8">
          <AlertCircle className="size-4" /> Couldn&apos;t extract that archive — it may be corrupted or password-protected.
        </div>
      )}

      {status === "done" && entries.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {entries.length} {entries.length === 1 ? "file" : "files"}
            </h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadAll} className="gap-1.5">
                <Download className="size-3.5" />
                Download all
              </Button>
              <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground">
                <Trash2 className="size-3.5" />
                Clear
              </Button>
            </div>
          </div>

          <ul className="space-y-2">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{entry.name}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(entry.blob.size)}</p>
                </div>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => downloadEntry(entry)}
                  aria-label={`Download ${entry.name}`}
                >
                  <Download className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
