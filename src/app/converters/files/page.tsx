import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Download } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ToolCard } from "@/components/shared/tool-card";
import { EmptyState } from "@/components/shared/empty-state";
import { getAllConverters, isFileConverter, isDownloaderConverter, toToolSummary } from "@/lib/converters/registry";
import { buildMetadata } from "@/lib/seo";
import { itemListJsonLd } from "@/lib/schema";
import { JsonLd } from "@/components/shared/json-ld";
import { getToolHref } from "@/lib/routes";

export const metadata: Metadata = buildMetadata({
  title: "File Converters",
  description:
    "Convert images, documents, fonts, video, audio, and zip archives — most run entirely in your browser, nothing uploaded.",
  path: "/converters/files",
});

export default function FileConvertersListPage() {
  const tools = getAllConverters().filter(isFileConverter).map(toToolSummary);
  const downloaderToolCount = getAllConverters().filter(isDownloaderConverter).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={itemListJsonLd(tools.map((tool) => ({ name: tool.name, path: getToolHref(tool) })))} />
      <Breadcrumbs items={[{ name: "Converters", path: "/converters" }, { name: "File Converters", path: "/converters/files" }]} />

      <h1 className="mt-4 text-3xl font-bold tracking-tight">File Converters</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Convert images, documents, fonts, video, audio, and zip archives. Most tools run entirely
        in your browser and never upload your files — the few that need a real server for it
        (documents, video/audio, HEIC photos) say so on their own page.
      </p>

      <Link
        href="/converters/downloaders"
        className="group mt-6 flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-600 text-white">
          <Download className="size-5" />
        </span>
        <div className="flex-1">
          <p className="font-semibold group-hover:text-primary">Looking for a video downloader instead?</p>
          <p className="text-sm text-muted-foreground">
            Paste a link instead of uploading a file — YouTube and more, {downloaderToolCount} tool
            {downloaderToolCount === 1 ? "" : "s"}.
          </p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </Link>

      <div className="mt-8">
        {tools.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <EmptyState title="No file converters yet" description="Check back soon." />
        )}
      </div>
    </div>
  );
}
