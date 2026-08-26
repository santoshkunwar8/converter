import { getConverterBySlug } from "@/lib/converters/registry";
import { getFormatPair, cleanFormatLabel } from "@/lib/converters/format-pairs";
import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;
export const alt = "Converter preview image";

export default async function Image({ params }: { params: Promise<{ slug: string; pair: string }> }) {
  const { slug, pair: pairSlug } = await params;
  const conv = getConverterBySlug(slug);
  const pair = getFormatPair(slug, pairSlug);
  const toFormat = pair && conv && "outputFormats" in conv ? conv.outputFormats.find((f) => f.id === pair.toFormatId) : undefined;

  const title = pair && toFormat ? `${pair.fromLabel} to ${cleanFormatLabel(toFormat.label)}` : (conv?.name ?? "Converter");

  return renderOgImage({
    eyebrow: "Converter",
    title,
    description: "Free, instant, no sign-up.",
  });
}
