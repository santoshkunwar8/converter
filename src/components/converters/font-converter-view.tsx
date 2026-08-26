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
import { formatBytes, withExtension } from "@/lib/converters/file-engine";
import { convertFontFile, FONT_INPUT_EXTENSIONS } from "@/lib/converters/font-engine";
import type { FileFormatOption } from "@/lib/converters/types";
import { toast } from "sonner";

interface QueuedFont {
  id: string;
  file: File;
  status: "converting" | "done" | "error";
  resultBlob?: Blob;
  resultUrl?: string;
}

interface FontConverterViewProps {
  slug: string;
  outputFormats: FileFormatOption[];
  /** Pre-selects the output format — used by exact-match landing pages like /ttf-to-woff2. */
  initialFormatId?: string;
}

export function FontConverterView({ slug, outputFormats, initialFormatId }: FontConverterViewProps) {
  const [files, setFiles] = useState<QueuedFont[]>([]);
  const [outputFormatId, setOutputFormatId] = useState(
    outputFormats.find((f) => f.id === initialFormatId)?.id ?? outputFormats[0].id,
  );
  const filesRef = useRef<QueuedFont[]>([]);
  const { addRecent } = useRecent();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      for (const entry of filesRef.current) {
        if (entry.resultUrl) URL.revokeObjectURL(entry.resultUrl);
      }
    };
  }, []);

  const outputFormat = outputFormats.find((f) => f.id === outputFormatId) ?? outputFormats[0];
  const acceptAttr = FONT_INPUT_EXTENSIONS.map((ext) => `.${ext}`).join(",");

  async function convertEntry(id: string, file: File, format: FileFormatOption) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "converting" } : f)));
    try {
      const blob = await convertFontFile(file, format);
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
    const accepted: QueuedFont[] = [];
    for (const file of incoming) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!FONT_INPUT_EXTENSIONS.includes(ext)) {
        toast.error(`${file.name} isn't a supported font type.`);
        continue;
      }
      accepted.push({ id: crypto.randomUUID(), file, status: "converting" });
    }
    if (!accepted.length) return;
    setFiles((prev) => [...prev, ...accepted]);
    for (const entry of accepted) convertEntry(entry.id, entry.file, outputFormat);
  }

  function handleFormatChange(nextFormatId: string) {
    setOutputFormatId(nextFormatId);
    const nextFormat = outputFormats.find((f) => f.id === nextFormatId) ?? outputFormats[0];
    for (const entry of files) convertEntry(entry.id, entry.file, nextFormat);
  }

  function removeEntry(id: string) {
    setFiles((prev) => {
      const entry = prev.find((f) => f.id === id);
      if (entry?.resultUrl) URL.revokeObjectURL(entry.resultUrl);
      return prev.filter((f) => f.id !== id);
    });
  }

  function clearAll() {
    for (const entry of files) {
      if (entry.resultUrl) URL.revokeObjectURL(entry.resultUrl);
    }
    setFiles([]);
  }

  function downloadEntry(entry: QueuedFont) {
    if (!entry.resultUrl) return;
    const a = document.createElement("a");
    a.href = entry.resultUrl;
    a.download = withExtension(entry.file.name, outputFormat.extension);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const doneCount = files.filter((f) => f.status === "done").length;
  const shareUrl = `${SITE_URL}/converters/${slug}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <FileDropzone
          accept={acceptAttr}
          onFiles={handleFiles}
          title="Drop a font file here or click to browse"
          description="Processed locally, never uploaded."
          formats={["TTF", "OTF", "WOFF", "WOFF2"]}
        />

        <div className="mt-6 space-y-1.5">
          <Label htmlFor="output-format">Convert to</Label>
          <Select value={outputFormatId} onValueChange={(v) => v && handleFormatChange(v)}>
            <SelectTrigger id="output-format" className="w-full sm:w-48">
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
          <ShareButton title="Font Converter" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8" data-no-print="true">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {files.length} {files.length === 1 ? "font" : "fonts"}
            </h2>
            {doneCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5 text-muted-foreground">
                <Trash2 className="size-3.5" />
                Clear all
              </Button>
            )}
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
