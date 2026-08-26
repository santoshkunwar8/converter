import { Type } from "lucide-react";
import type { ConverterDefinition } from "../types";
import { FONT_OUTPUT_FORMATS } from "../font-engine";

const fontConverter: ConverterDefinition = {
  name: "Font Converter",
  slug: "font-converter",
  description:
    "Convert font files between TTF, OTF, WOFF, and WOFF2 right in your browser — no upload required.",
  shortDescription: "Convert TTF, OTF, WOFF, and WOFF2 fonts in your browser.",
  icon: Type,
  keywords: [
    "font converter",
    "ttf to woff2",
    "otf to ttf",
    "woff to ttf",
    "ttf to woff",
    "convert font format",
    "web font converter",
  ],
  isNew: true,
  kind: "font",
  outputFormats: FONT_OUTPUT_FORMATS,
  faq: [
    {
      question: "Are my font files uploaded to a server?",
      answer: "No. Conversion runs entirely in your browser — your files never leave your device.",
    },
    {
      question: "What's the difference between WOFF and WOFF2?",
      answer:
        "WOFF2 compresses significantly better than WOFF, so it's the modern default for web fonts. WOFF still has slightly broader legacy browser support.",
    },
    {
      question: "Will glyph hinting or kerning be preserved?",
      answer: "The conversion preserves glyph outlines faithfully; fine hinting instructions are not carried over, which is standard for web font conversion and has no visible effect in modern browsers.",
    },
  ],
  relatedSlugs: ["typography"],
};

export default fontConverter;
