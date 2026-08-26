import { Image as ImageIcon } from "lucide-react";
import type { ConverterDefinition, FileFormatOption } from "../types";

// Keep in sync with conversion-server/app/converters.py's HEIC_EXTENSIONS / HEIC_OUTPUT_FORMATS.
const ACCEPTED_EXTENSIONS = ["heic", "heif"];

const OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "jpg", label: "JPG", mimeType: "image/jpeg", extension: "jpg" },
  { id: "png", label: "PNG", mimeType: "image/png", extension: "png" },
];

const heicConverter: ConverterDefinition = {
  name: "HEIC to JPG Converter",
  slug: "heic-converter",
  description:
    "Convert iPhone HEIC/HEIF photos to JPG or PNG so they open and share properly everywhere.",
  shortDescription: "Convert iPhone HEIC photos to JPG or PNG.",
  icon: ImageIcon,
  keywords: [
    "heic to jpg",
    "heic to png",
    "heic converter",
    "iphone photo converter",
    "heif to jpg",
    "convert heic",
  ],
  isNew: true,
  kind: "remote-file",
  acceptedExtensions: ACCEPTED_EXTENSIONS,
  outputFormats: OUTPUT_FORMATS,
  faq: [
    {
      question: "Why won't my iPhone photo open on Windows or in other apps?",
      answer:
        "iPhones save photos as HEIC by default, a format many apps and older Windows versions don't support. Converting to JPG or PNG fixes that.",
    },
    {
      question: "Are my photos uploaded anywhere?",
      answer:
        "Yes — HEIC decoding needs a real image library that doesn't run in most browsers, so your photo is uploaded to our own server, converted, and deleted automatically within an hour. It's never shared with a third party.",
    },
    {
      question: "Does converting lose photo quality?",
      answer: "Converting to PNG is lossless. Converting to JPG uses standard JPEG compression — quality loss is minimal and not visible at normal viewing sizes.",
    },
  ],
  relatedSlugs: ["image-format", "image-to-pdf"],
};

export default heicConverter;
