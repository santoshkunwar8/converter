import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getConverterBySlug, getRelatedConverters, toToolSummary } from "@/lib/converters/registry";
import { FORMAT_PAIRS, getFormatPair, cleanFormatLabel } from "@/lib/converters/format-pairs";
import { CATEGORIES } from "@/lib/categories";
import { buildMetadata } from "@/lib/seo";
import { getToolHref } from "@/lib/routes";
import { softwareApplicationJsonLd, howToJsonLd } from "@/lib/schema";
import { JsonLd } from "@/components/shared/json-ld";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ImageFormatConverterView } from "@/components/converters/image-format-converter-view";
import { RemoteFileConverterView } from "@/components/converters/remote-file-converter-view";
import { UrlDownloadConverterView } from "@/components/converters/url-download-converter-view";
import { FontConverterView } from "@/components/converters/font-converter-view";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { RelatedTools } from "@/components/shared/related-tools";

interface PageParams {
  slug: string;
  pair: string;
}

export function generateStaticParams(): PageParams[] {
  return Object.entries(FORMAT_PAIRS).flatMap(([slug, pairs]) => pairs.map((p) => ({ slug, pair: p.slug })));
}

function resolve(slug: string, pairSlug: string) {
  const conv = getConverterBySlug(slug);
  const pair = getFormatPair(slug, pairSlug);
  if (!conv || !pair || !("outputFormats" in conv)) return null;
  const toFormat = conv.outputFormats.find((f) => f.id === pair.toFormatId);
  if (!toFormat) return null;
  return { conv, pair, toLabel: cleanFormatLabel(toFormat.label) };
}

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const { slug, pair: pairSlug } = await params;
  const resolved = resolve(slug, pairSlug);
  if (!resolved) return {};
  const { conv, pair, toLabel } = resolved;

  const runsLocally = conv.kind === "file" || conv.kind === "font";
  const isUrlDownload = conv.kind === "url-download";
  const title = isUrlDownload
    ? `${pair.fromLabel} to ${toLabel} Converter — Free ${pair.fromLabel} Downloader`
    : `${pair.fromLabel} to ${toLabel} Converter — Free Online, No Upload Limits`;
  const description = isUrlDownload
    ? `Download ${pair.fromLabel} videos as ${toLabel} for free — paste a link, no sign-up or software required.`
    : runsLocally
      ? `Convert ${pair.fromLabel} to ${toLabel} instantly, free, right in your browser. No sign-up, no watermark, nothing ever uploaded.`
      : `Convert ${pair.fromLabel} to ${toLabel} online for free — fast and accurate, no sign-up required.`;

  return buildMetadata({
    title,
    description,
    keywords: [
      `${pair.fromLabel.toLowerCase()} to ${toLabel.toLowerCase()}`,
      `convert ${pair.fromLabel.toLowerCase()} to ${toLabel.toLowerCase()}`,
      `${pair.fromLabel.toLowerCase()} to ${toLabel.toLowerCase()} converter`,
      `${pair.fromLabel.toLowerCase()} to ${toLabel.toLowerCase()} online`,
      ...(isUrlDownload ? [`${pair.fromLabel.toLowerCase()} ${toLabel.toLowerCase()} downloader`] : []),
      ...conv.keywords,
    ],
    path: `/converters/${slug}/${pairSlug}`,
  });
}

export default async function FormatPairPage({ params }: { params: Promise<PageParams> }) {
  const { slug, pair: pairSlug } = await params;
  const resolved = resolve(slug, pairSlug);
  if (!resolved) notFound();
  const { conv, pair, toLabel } = resolved;

  const categoryDef = CATEGORIES.converters;
  const path = `/converters/${slug}/${pairSlug}`;
  const related = getRelatedConverters(conv).map(toToolSummary);
  const siblingPairs = (FORMAT_PAIRS[slug] ?? []).filter((p) => p.slug !== pairSlug);
  const runsLocally = conv.kind === "file" || conv.kind === "font";
  const isUrlDownload = conv.kind === "url-download";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd
        data={softwareApplicationJsonLd({
          name: `${pair.fromLabel} to ${toLabel} Converter`,
          description: isUrlDownload
            ? `Download ${pair.fromLabel} videos as ${toLabel} for free.`
            : `Convert ${pair.fromLabel} files to ${toLabel} for free.`,
          path,
          category: "converter",
        })}
      />
      <JsonLd
        data={howToJsonLd(
          isUrlDownload
            ? {
                name: `How to download ${pair.fromLabel} videos as ${toLabel}`,
                description: `Step-by-step: saving a ${pair.fromLabel} video as ${toLabel} with QuickConvo.`,
                steps: [
                  { name: `Paste the ${pair.fromLabel} link`, text: `Copy a ${pair.fromLabel} video URL and paste it into the box on this page.` },
                  { name: "Choose the output format", text: "The target format is already selected for you on this page." },
                  { name: "Download the result", text: "Once it's ready, click Download to save the file." },
                ],
              }
            : {
                name: `How to convert ${pair.fromLabel} to ${toLabel}`,
                description: `Step-by-step: converting a ${pair.fromLabel} file to ${toLabel} with QuickConvo.`,
              },
        )}
      />

      <Breadcrumbs
        items={[
          { name: "Converters", path: "/converters" },
          { name: conv.name, path: getToolHref({ type: "converter", slug: conv.slug, category: "converters" }) },
          { name: `${pair.fromLabel} to ${toLabel}`, path },
        ]}
      />

      <div className="mt-4 flex items-start gap-4">
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${categoryDef.gradient}`}
        >
          <conv.icon className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {pair.fromLabel} to {toLabel} Converter
          </h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            {isUrlDownload
              ? `Download ${pair.fromLabel} videos as ${toLabel} for free — paste a link, no sign-up or software required.`
              : `Convert ${pair.fromLabel} to ${toLabel} for free — ${
                  runsLocally
                    ? "runs entirely in your browser, nothing is ever uploaded."
                    : "fast, accurate conversion, no sign-up required."
                }`}
          </p>
        </div>
      </div>

      <div className="mt-8">
        {conv.kind === "file" ? (
          <ImageFormatConverterView
            slug={conv.slug}
            acceptedInputTypes={conv.acceptedInputTypes}
            outputFormats={conv.outputFormats}
            initialFormatId={pair.toFormatId}
          />
        ) : conv.kind === "remote-file" ? (
          <RemoteFileConverterView
            slug={conv.slug}
            acceptedExtensions={conv.acceptedExtensions}
            outputFormats={conv.outputFormats}
            initialFormatId={pair.toFormatId}
          />
        ) : conv.kind === "font" ? (
          <FontConverterView slug={conv.slug} outputFormats={conv.outputFormats} initialFormatId={pair.toFormatId} />
        ) : conv.kind === "url-download" ? (
          <UrlDownloadConverterView
            slug={conv.slug}
            platformLabel={conv.platformLabel}
            outputFormats={conv.outputFormats}
            initialFormatId={pair.toFormatId}
          />
        ) : null}
      </div>

      {siblingPairs.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">Other {conv.name} conversions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {siblingPairs.map((p) => {
              const label = "outputFormats" in conv ? conv.outputFormats.find((f) => f.id === p.toFormatId) : undefined;
              return (
                <Link
                  key={p.slug}
                  href={`/converters/${slug}/${p.slug}`}
                  className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {p.fromLabel} to {label ? cleanFormatLabel(label.label) : p.toFormatId}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-10 space-y-6">
        <FaqAccordion faqs={conv.faq} />
        <RelatedTools tools={related} title="Related converters" />
      </div>
    </div>
  );
}
