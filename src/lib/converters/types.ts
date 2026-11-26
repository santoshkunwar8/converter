import type { LucideIcon } from "lucide-react";
import type { FaqItem, SeoOverrides } from "@/types";

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
}

interface ConverterBase {
  name: string;
  /** URL segment, unique within converters. */
  slug: string;
  description: string;
  shortDescription: string;
  icon: LucideIcon;
  keywords: string[];
  faq: FaqItem[];
  /** Slugs of other converters to surface as "related". */
  relatedSlugs: string[];
  seo?: SeoOverrides;
  isPopular?: boolean;
  isNew?: boolean;
}

/** The common case: a fixed set of units on a shared numeric scale, rendered by ConverterShell. */
export interface NumericConverterDefinition extends ConverterBase {
  kind: "numeric";
  units: UnitDefinition[];
  defaultFromUnit: string;
  defaultToUnit: string;
  convert: (value: number, from: string, to: string) => number;
}

/**
 * For converters whose input/output isn't a single numeric base (e.g. Color:
 * hex/RGB/HSL). Rendered by a dedicated component instead of ConverterShell.
 */
export interface VisualConverterDefinition extends ConverterBase {
  kind: "visual";
}

export interface CurrencyRates {
  /** The currency every rate in `rates` is expressed against (1 unit of base). */
  base: string;
  /** Currency code -> how many of that currency equal 1 unit of `base`. */
  rates: Record<string, number>;
  /** ISO date the rates were last updated, as reported by the data source. */
  date: string;
}

/**
 * For Currency: rates come from a live, periodically-revalidated external
 * source rather than a fixed table, so there's no static `convert` function —
 * only a server-side `fetchRates`. Rendered by CurrencyConverterShell, which
 * receives the fetched rates as a prop and does the arithmetic client-side.
 */
export interface CurrencyConverterDefinition extends ConverterBase {
  kind: "currency";
  units: UnitDefinition[];
  defaultFromUnit: string;
  defaultToUnit: string;
  /** Server-only. Call from a Server Component/page, never from client code. */
  fetchRates: () => Promise<CurrencyRates>;
}

export interface FileFormatOption {
  id: string;
  label: string;
  mimeType: string;
  extension: string;
}

/**
 * For converters that transform an uploaded file entirely client-side (e.g.
 * image format conversion via Canvas) rather than compute a numeric result.
 * Rendered by a dedicated component instead of ConverterShell. No `convert`
 * function here — the transformation logic lives in that component/a shared
 * engine module, mirroring how Color's math lives in ColorConverterView.
 */
export interface FileConverterDefinition extends ConverterBase {
  kind: "file";
  acceptedInputTypes: string[];
  outputFormats: FileFormatOption[];
}

/**
 * For converters that combine several uploaded files into a single output
 * file (e.g. Image to PDF: many images -> one PDF), as opposed to `"file"`
 * which converts each input independently into its own output.
 */
export interface FileCombineConverterDefinition extends ConverterBase {
  kind: "file-combine";
  acceptedInputTypes: string[];
  outputFormat: FileFormatOption;
}

/**
 * For conversions that can't run in the browser (DOCX/PPTX/XLSX <-> PDF via
 * LibreOffice, audio/video via FFmpeg) — each file is uploaded to a
 * self-hosted conversion API (see /conversion-server) as an async job, polled
 * until done, then downloaded. Extensions (not MIME types) gate accepted
 * input, since office-document MIME types are unreliable across browsers/OS.
 */
export interface RemoteFileConverterDefinition extends ConverterBase {
  kind: "remote-file";
  acceptedExtensions: string[];
  outputFormats: FileFormatOption[];
}

/**
 * For font format conversion (TTF/OTF/WOFF/WOFF2) via fonteditor-core —
 * client-side like `"file"`, but a distinct kind since it's rendered by its
 * own view (no quality slider or thumbnail preview) and gates input by
 * extension rather than MIME type (font MIME types are unreliable).
 */
export interface FontConverterDefinition extends ConverterBase {
  kind: "font";
  outputFormats: FileFormatOption[];
}

/** For Zip File Creator: any files -> one .zip. Its own kind (not `"file-combine"`, which is Image to PDF's pdf-lib-specific shape) since it accepts any file type and always outputs .zip. */
export interface ZipCreateConverterDefinition extends ConverterBase {
  kind: "zip-create";
}

/** For Zip File Extractor: one .zip -> every file inside it — the inverse of `"zip-create"`. */
export interface ZipExtractConverterDefinition extends ConverterBase {
  kind: "zip-extract";
  acceptedExtensions: string[];
}

/**
 * For converters whose input is a URL rather than a file the user already
 * has (e.g. YouTube video -> MP3/MP4). Like `"remote-file"`, each request is
 * an async job on the self-hosted conversion API, polled until done, then
 * downloaded — but the server does the fetching, so it POSTs JSON to
 * `/url-jobs` instead of uploading a file to `/jobs`.
 */
export interface UrlDownloadConverterDefinition extends ConverterBase {
  kind: "url-download";
  /** e.g. "YouTube" — used in UI copy (placeholder text, disclaimers). */
  platformLabel: string;
  outputFormats: FileFormatOption[];
}

/** For File Compressor: images and PDFs -> smaller files, client-side. */
export interface CompressConverterDefinition extends ConverterBase {
  kind: "compress";
}

/** For Background Remover: photo -> transparent PNG, using an on-device model. */
export interface BackgroundRemoveConverterDefinition extends ConverterBase {
  kind: "background-remove";
}

export type ConverterDefinition =
  | NumericConverterDefinition
  | VisualConverterDefinition
  | CurrencyConverterDefinition
  | FileConverterDefinition
  | FileCombineConverterDefinition
  | RemoteFileConverterDefinition
  | FontConverterDefinition
  | ZipCreateConverterDefinition
  | ZipExtractConverterDefinition
  | UrlDownloadConverterDefinition
  | CompressConverterDefinition
  | BackgroundRemoveConverterDefinition;
