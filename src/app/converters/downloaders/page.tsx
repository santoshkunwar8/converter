import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Files } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ToolCard } from "@/components/shared/tool-card";
import { EmptyState } from "@/components/shared/empty-state";
import { getAllConverters, isDownloaderConverter, isFileConverter, toToolSummary } from "@/lib/converters/registry";
import { buildMetadata } from "@/lib/seo";
import { itemListJsonLd } from "@/lib/schema";
import { JsonLd } from "@/components/shared/json-ld";
import { getToolHref } from "@/lib/routes";

export const metadata: Metadata = buildMetadata({
  title: "Video Downloaders",
  description: "Download videos from YouTube and more as MP3 or MP4 — paste a link, pick a format, done.",
  path: "/converters/downloaders",
});

export default function DownloadersListPage() {
  const tools = getAllConverters().filter(isDownloaderConverter).map(toToolSummary);
  const fileToolCount = getAllConverters().filter(isFileConverter).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={itemListJsonLd(tools.map((tool) => ({ name: tool.name, path: getToolHref(tool) })))} />
      <Breadcrumbs items={[{ name: "Converters", path: "/converters" }, { name: "Downloaders", path: "/converters/downloaders" }]} />

      <h1 className="mt-4 text-3xl font-bold tracking-tight">Video Downloaders</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Paste a video link and download it as MP3 or MP4 — no software, no sign-up. These tools
        fetch the video for you; you don&apos;t upload anything, unlike a file converter.
      </p>

      <Link
        href="/converters/files"
        className="group mt-6 flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white">
          <Files className="size-5" />
        </span>
        <div className="flex-1">
          <p className="font-semibold group-hover:text-primary">Already have a file to convert?</p>
          <p className="text-sm text-muted-foreground">
            Images, documents, fonts, video &amp; audio, and zip archives — {fileToolCount} tools.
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
          <EmptyState title="No downloaders yet" description="Check back soon." />
        )}
      </div>
    </div>
  );
}
