"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShareButton } from "@/components/shared/share-button";
import { PrintButton } from "@/components/shared/print-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { EmptyState } from "@/components/shared/empty-state";
import { useRecent } from "@/hooks/use-recent";
import { SITE_URL } from "@/lib/constants";
import { withExtension } from "@/lib/converters/file-engine";
import {
  createUrlConversionJob,
  getJobDownloadUrl,
  isConversionApiConfigured,
  pollJobUntilSettled,
} from "@/lib/converters/conversion-api";
import type { FileFormatOption } from "@/lib/converters/types";
import { toast } from "sonner";

type Status = "idle" | "queued" | "processing" | "done" | "error";

interface UrlDownloadConverterViewProps {
  slug: string;
  platformLabel: string;
  outputFormats: FileFormatOption[];
  /** Pre-selects the output format — used by exact-match landing pages like /youtube-to-mp3. */
  initialFormatId?: string;
}

export function UrlDownloadConverterView({
  slug,
  platformLabel,
  outputFormats,
  initialFormatId,
}: UrlDownloadConverterViewProps) {
  const [url, setUrl] = useState("");
  const [outputFormatId, setOutputFormatId] = useState(
    outputFormats.find((f) => f.id === initialFormatId)?.id ?? outputFormats[0].id,
  );
  const [status, setStatus] = useState<Status>("idle");
  const [jobId, setJobId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { addRecent } = useRecent();
  const configured = isConversionApiConfigured();

  useEffect(() => {
    addRecent(slug, "converter");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const outputFormat = outputFormats.find((f) => f.id === outputFormatId) ?? outputFormats[0];

  async function handleConvert() {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error(`Paste a ${platformLabel} link first.`);
      return;
    }

    setStatus("queued");
    setErrorMessage(null);
    setJobId(null);

    try {
      const id = await createUrlConversionJob(trimmed, outputFormat.id);
      setJobId(id);
      setStatus("processing");
      const result = await pollJobUntilSettled(id);
      if (result.status === "done") {
        setStatus("done");
      } else {
        setStatus("error");
        setErrorMessage(result.error ?? "Conversion failed");
      }
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Conversion failed");
    }
  }

  function handleDownload() {
    if (!jobId) return;
    const a = document.createElement("a");
    a.href = getJobDownloadUrl(jobId);
    a.download = withExtension(`${platformLabel.toLowerCase()}-video`, outputFormat.extension);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const shareUrl = `${SITE_URL}/converters/${slug}`;
  const busy = status === "queued" || status === "processing";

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
        <div className="space-y-1.5">
          <Label htmlFor="video-url">{platformLabel} link</Label>
          <Input
            id="video-url"
            type="url"
            inputMode="url"
            placeholder={`https://www.${platformLabel.toLowerCase()}.com/watch?v=...`}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={busy}
          />
          <p className="text-xs text-muted-foreground">
            Only convert videos you own the rights to, or that are otherwise licensed for reuse.
          </p>
        </div>

        <div className="mt-6 space-y-1.5">
          <Label htmlFor="output-format">Convert to</Label>
          <Select value={outputFormatId} onValueChange={(v) => v && setOutputFormatId(v)} disabled={busy}>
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

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={handleConvert} disabled={busy || !url.trim()} className="gap-1.5">
            {busy && <Loader2 className="size-4 animate-spin" />}
            {status === "queued" ? "Queued…" : status === "processing" ? "Converting…" : "Convert"}
          </Button>

          {status === "done" && (
            <>
              <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
              <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
                <Download className="size-3.5" />
                Download {outputFormat.label}
              </Button>
            </>
          )}

          {status === "error" && (
            <span className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {errorMessage ?? "Conversion failed"}
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2" data-no-print="true">
          <ShareButton title="File Converter" url={shareUrl} />
          <PrintButton />
          <FavoriteButton toolSlug={slug} toolType="converter" variant="full" />
        </div>
      </div>
    </div>
  );
}
