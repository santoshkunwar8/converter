import type { ToolSummary } from "@/types";
import { converters } from "./registry.generated";
import type { ConverterDefinition } from "./types";

const bySlug = new Map<string, ConverterDefinition>();
for (const def of converters) {
  if (bySlug.has(def.slug)) {
    throw new Error(`Duplicate converter slug: "${def.slug}"`);
  }
  bySlug.set(def.slug, def);
}

export function getAllConverters(): ConverterDefinition[] {
  return converters;
}

const FILE_CONVERTER_KINDS = new Set<ConverterDefinition["kind"]>([
  "file",
  "file-combine",
  "remote-file",
  "font",
  "zip-create",
  "zip-extract",
  "compress",
  "background-remove",
]);

/** True for any converter whose UI is a file transformation, not numeric/visual math. Excludes
 * `"url-download"` (see `isDownloaderConverter`) — those are grouped on their own, not lumped in
 * with "upload a file you already have" tools, since the input is a link, not a file. */
export function isFileConverter(def: ConverterDefinition): boolean {
  return FILE_CONVERTER_KINDS.has(def.kind);
}

/** True for converters whose input is a URL to fetch (e.g. YouTube video -> MP3/MP4), not a file
 * the user already has. Kept separate from `isFileConverter` — its own listing page/nav entry. */
export function isDownloaderConverter(def: ConverterDefinition): boolean {
  return def.kind === "url-download";
}

export function getConverterBySlug(slug: string): ConverterDefinition | undefined {
  return bySlug.get(slug);
}

export function getPopularConverters(limit = 8): ConverterDefinition[] {
  return converters.filter((c) => c.isPopular).slice(0, limit);
}

export function getRecentlyAddedConverters(limit = 8): ConverterDefinition[] {
  return converters.filter((c) => c.isNew).slice(0, limit);
}

export function getRelatedConverters(def: ConverterDefinition, limit = 4): ConverterDefinition[] {
  const related = def.relatedSlugs
    .map((slug) => bySlug.get(slug))
    .filter((c): c is ConverterDefinition => Boolean(c));
  return related.slice(0, limit);
}

export function toToolSummary(def: ConverterDefinition): ToolSummary {
  return {
    type: "converter",
    slug: def.slug,
    name: def.name,
    shortDescription: def.shortDescription,
    category: "converters",
    icon: def.icon,
    keywords: def.keywords,
    isNew: def.isNew,
    isPopular: def.isPopular,
  };
}
