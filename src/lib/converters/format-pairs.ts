/**
 * Curated high-search-volume "convert X to Y" pairs, one exact-match landing
 * page each (see /converters/[slug]/[pair]/page.tsx) — e.g. "mp4 to mp3
 * converter" ranks far better on its own page than on the general
 * "Video & Audio Converter" page. `toFormatId` must match a FileFormatOption
 * id in that converter's `outputFormats`.
 */
export interface FormatPair {
  /** URL segment, e.g. "jpg-to-png". */
  slug: string;
  /** Display label for the source format, e.g. "JPG". */
  fromLabel: string;
  toFormatId: string;
}

export const FORMAT_PAIRS: Record<string, FormatPair[]> = {
  "image-format": [
    { slug: "jpg-to-png", fromLabel: "JPG", toFormatId: "png" },
    { slug: "png-to-jpg", fromLabel: "PNG", toFormatId: "jpeg" },
    { slug: "jpg-to-webp", fromLabel: "JPG", toFormatId: "webp" },
    { slug: "webp-to-jpg", fromLabel: "WebP", toFormatId: "jpeg" },
    { slug: "png-to-webp", fromLabel: "PNG", toFormatId: "webp" },
    { slug: "webp-to-png", fromLabel: "WebP", toFormatId: "png" },
    { slug: "png-to-ico", fromLabel: "PNG", toFormatId: "ico" },
    { slug: "svg-to-png", fromLabel: "SVG", toFormatId: "png" },
  ],
  "video-audio-converter": [
    { slug: "mp4-to-mp3", fromLabel: "MP4", toFormatId: "mp3" },
    { slug: "mp4-to-gif", fromLabel: "MP4", toFormatId: "gif" },
    { slug: "mov-to-mp4", fromLabel: "MOV", toFormatId: "mp4" },
    { slug: "wav-to-mp3", fromLabel: "WAV", toFormatId: "mp3" },
    { slug: "mp4-to-wav", fromLabel: "MP4", toFormatId: "wav" },
    { slug: "webm-to-mp4", fromLabel: "WebM", toFormatId: "mp4" },
  ],
  "document-converter": [
    { slug: "docx-to-pdf", fromLabel: "DOCX", toFormatId: "pdf" },
    { slug: "pdf-to-docx", fromLabel: "PDF", toFormatId: "docx" },
    { slug: "pptx-to-pdf", fromLabel: "PPTX", toFormatId: "pdf" },
    { slug: "xlsx-to-pdf", fromLabel: "XLSX", toFormatId: "pdf" },
    { slug: "csv-to-xlsx", fromLabel: "CSV", toFormatId: "xlsx" },
  ],
  "font-converter": [
    { slug: "ttf-to-woff2", fromLabel: "TTF", toFormatId: "woff2" },
    { slug: "woff-to-ttf", fromLabel: "WOFF", toFormatId: "ttf" },
    { slug: "otf-to-ttf", fromLabel: "OTF", toFormatId: "ttf" },
  ],
  "youtube-video-downloader": [
    { slug: "youtube-to-mp3", fromLabel: "YouTube", toFormatId: "mp3" },
    { slug: "youtube-to-mp4", fromLabel: "YouTube", toFormatId: "mp4" },
  ],
};

export function getFormatPair(converterSlug: string, pairSlug: string): FormatPair | undefined {
  return FORMAT_PAIRS[converterSlug]?.find((p) => p.slug === pairSlug);
}

/** Strips a trailing "(video)"/"(audio)" qualifier some FileFormatOption labels carry, for cleaner page copy. */
export function cleanFormatLabel(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*$/, "");
}
