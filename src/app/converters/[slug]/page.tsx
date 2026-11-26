import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAllConverters,
  getConverterBySlug,
  getRelatedConverters,
  toToolSummary,
} from "@/lib/converters/registry";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { buildMetadata } from "@/lib/seo";
import { getToolHref } from "@/lib/routes";
import { softwareApplicationJsonLd } from "@/lib/schema";
import { FORMAT_PAIRS, cleanFormatLabel } from "@/lib/converters/format-pairs";
import { JsonLd } from "@/components/shared/json-ld";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ConverterShell } from "@/components/converters/converter-shell";
import { ColorConverterView } from "@/components/converters/color-converter-view";
import { CurrencyConverterShell } from "@/components/converters/currency-converter-shell";
import { ImageFormatConverterView } from "@/components/converters/image-format-converter-view";
import { ImageToPdfConverterView } from "@/components/converters/image-to-pdf-converter-view";
import { RemoteFileConverterView } from "@/components/converters/remote-file-converter-view";
import { UrlDownloadConverterView } from "@/components/converters/url-download-converter-view";
import { FontConverterView } from "@/components/converters/font-converter-view";
import { ZipCreatorView } from "@/components/converters/zip-creator-view";
import { ZipExtractorView } from "@/components/converters/zip-extractor-view";
import { FileCompressorView } from "@/components/converters/file-compressor-view";
import { BackgroundRemoverView } from "@/components/converters/background-remover-view";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { RelatedTools } from "@/components/shared/related-tools";
import { EmptyState } from "@/components/shared/empty-state";
import { CloudOff } from "lucide-react";
import type { CurrencyRates } from "@/lib/converters/types";

interface PageParams {
  slug: string;
}

export function generateStaticParams(): PageParams[] {
  return getAllConverters().map((conv) => ({ slug: conv.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const conv = getConverterBySlug(slug);
  if (!conv) return {};

  return buildMetadata({
    title: conv.seo?.title ?? conv.name,
    description: conv.seo?.description ?? conv.description,
    keywords: conv.seo?.keywords ?? conv.keywords,
    path: getToolHref({ type: "converter", slug: conv.slug, category: "converters" }),
  });
}

export default async function ConverterPage({ params }: { params: Promise<PageParams> }) {
  const { slug } = await params;
  const conv = getConverterBySlug(slug);
  if (!conv) notFound();

  const categoryDef = CATEGORIES.converters;
  const related = getRelatedConverters(conv).map(toToolSummary);
  const path = getToolHref({ type: "converter", slug: conv.slug, category: "converters" });

  let rates: CurrencyRates | null = null;
  let ratesUnavailable = false;
  if (conv.kind === "currency") {
    try {
      rates = await conv.fetchRates();
    } catch {
      ratesUnavailable = true;
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd
        data={softwareApplicationJsonLd({
          name: conv.name,
          description: conv.description,
          path,
          category: "converter",
        })}
      />

      <Breadcrumbs
        items={[
          { name: "Converters", path: "/converters" },
          { name: conv.name, path },
        ]}
      />

      <div className="mt-4 flex items-start gap-4">
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${categoryDef.gradient}`}
        >
          <conv.icon className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{conv.name}</h1>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">{conv.description}</p>
        </div>
      </div>

      <div className="mt-8">
        {conv.kind === "numeric" ? (
          <ConverterShell
            slug={conv.slug}
            units={conv.units}
            defaultFromUnit={conv.defaultFromUnit}
            defaultToUnit={conv.defaultToUnit}
          />
        ) : conv.kind === "currency" ? (
          ratesUnavailable || !rates ? (
            <EmptyState
              icon={CloudOff}
              title="Exchange rates are temporarily unavailable"
              description="Our rate provider isn't responding right now. Please try again in a few minutes."
            />
          ) : (
            <CurrencyConverterShell
              slug={conv.slug}
              units={conv.units}
              defaultFromUnit={conv.defaultFromUnit}
              defaultToUnit={conv.defaultToUnit}
              rates={rates}
            />
          )
        ) : conv.kind === "file" ? (
          <ImageFormatConverterView
            slug={conv.slug}
            acceptedInputTypes={conv.acceptedInputTypes}
            outputFormats={conv.outputFormats}
          />
        ) : conv.kind === "file-combine" ? (
          <ImageToPdfConverterView slug={conv.slug} acceptedInputTypes={conv.acceptedInputTypes} />
        ) : conv.kind === "remote-file" ? (
          <RemoteFileConverterView
            slug={conv.slug}
            acceptedExtensions={conv.acceptedExtensions}
            outputFormats={conv.outputFormats}
          />
        ) : conv.kind === "url-download" ? (
          <UrlDownloadConverterView slug={conv.slug} platformLabel={conv.platformLabel} outputFormats={conv.outputFormats} />
        ) : conv.kind === "font" ? (
          <FontConverterView slug={conv.slug} outputFormats={conv.outputFormats} />
        ) : conv.kind === "zip-create" ? (
          <ZipCreatorView slug={conv.slug} />
        ) : conv.kind === "zip-extract" ? (
          <ZipExtractorView slug={conv.slug} />
        ) : conv.kind === "compress" ? (
          <FileCompressorView slug={conv.slug} />
        ) : conv.kind === "background-remove" ? (
          <BackgroundRemoverView slug={conv.slug} />
        ) : (
          <ColorConverterView slug={conv.slug} />
        )}
      </div>

      {FORMAT_PAIRS[conv.slug] && FORMAT_PAIRS[conv.slug].length > 0 && "outputFormats" in conv && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">Popular conversions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {FORMAT_PAIRS[conv.slug].map((pair) => {
              const toFormat = conv.outputFormats.find((f) => f.id === pair.toFormatId);
              if (!toFormat) return null;
              return (
                <Link
                  key={pair.slug}
                  href={`/converters/${conv.slug}/${pair.slug}`}
                  className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {pair.fromLabel} to {cleanFormatLabel(toFormat.label)}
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
