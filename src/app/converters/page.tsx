import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Files, Download } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ToolCard } from "@/components/shared/tool-card";
import { EmptyState } from "@/components/shared/empty-state";
import { getAllConverters, isFileConverter, isDownloaderConverter, toToolSummary } from "@/lib/converters/registry";
import { buildMetadata } from "@/lib/seo";
import { itemListJsonLd } from "@/lib/schema";
import { JsonLd } from "@/components/shared/json-ld";
import { getToolHref } from "@/lib/routes";

export const metadata: Metadata = buildMetadata({
  title: "All Converters",
  description: "Browse every unit converter — length, weight, temperature, area, volume, speed, and more.",
  path: "/converters",
});

export default function ConvertersListPage() {
  const allConverters = getAllConverters();
  const unitTools = allConverters.filter((c) => !isFileConverter(c) && !isDownloaderConverter(c)).map(toToolSummary);
  const fileToolCount = allConverters.filter(isFileConverter).length;
  const downloaderToolCount = allConverters.filter(isDownloaderConverter).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={itemListJsonLd(unitTools.map((tool) => ({ name: tool.name, path: getToolHref(tool) })))} />
      <Breadcrumbs items={[{ name: "Converters", path: "/converters" }]} />

      <h1 className="mt-4 text-3xl font-bold tracking-tight">All Converters</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Convert between units of length, weight, temperature, area, volume, and more.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/converters/files"
          className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white">
            <Files className="size-5" />
          </span>
          <div className="flex-1">
            <p className="font-semibold group-hover:text-primary">Looking for file converters?</p>
            <p className="text-sm text-muted-foreground">
              Images, documents, fonts, video &amp; audio, and zip archives — {fileToolCount} tools.
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>

        <Link
          href="/converters/downloaders"
          className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white">
            <Download className="size-5" />
          </span>
          <div className="flex-1">
            <p className="font-semibold group-hover:text-primary">Looking for a video downloader?</p>
            <p className="text-sm text-muted-foreground">
              YouTube to MP3/MP4, and more — {downloaderToolCount} tool{downloaderToolCount === 1 ? "" : "s"}.
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-8">
        {unitTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {unitTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <EmptyState title="No converters yet" description="Check back soon." />
        )}
      </div>
    </div>
  );
}
