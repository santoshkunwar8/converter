import { FileImage } from "lucide-react";
import type { ConverterDefinition } from "../types";
import { IMAGE_INPUT_TYPES, IMAGE_OUTPUT_FORMATS } from "../file-engine";

const imageFormat: ConverterDefinition = {
  name: "Image Format Converter",
  slug: "image-format",
  description:
    "Convert images between JPG, PNG, WebP, BMP, and ICO right in your browser — batch convert multiple files, adjust quality, and download instantly.",
  shortDescription: "Convert JPG, PNG, WebP, BMP, and ICO images in your browser — no upload required.",
  icon: FileImage,
  keywords: [
    "image converter",
    "jpg to png",
    "png to jpg",
    "jpeg to webp",
    "webp to jpg",
    "webp to png",
    "png to ico",
    "favicon converter",
    "image to bmp",
    "svg to png",
    "svg to jpg",
    "convert image format",
    "image format converter",
  ],
  isNew: true,
  kind: "file",
  acceptedInputTypes: IMAGE_INPUT_TYPES,
  outputFormats: IMAGE_OUTPUT_FORMATS,
  faq: [
    {
      question: "Are my images uploaded to a server?",
      answer:
        "No. Conversion happens entirely in your browser using the Canvas API — your files never leave your device.",
    },
    {
      question: "What formats are supported?",
      answer:
        "You can upload JPG, PNG, WebP, GIF, BMP, AVIF, or SVG images, and convert them to JPG, PNG, WebP, BMP, or ICO (favicon format).",
    },
    {
      question: "Can I convert multiple images at once?",
      answer: "Yes — drop or select several files and they'll all convert to your chosen format together.",
    },
    {
      question: "Why does JPEG have a quality slider but PNG doesn't?",
      answer:
        "PNG is lossless, so there's no quality trade-off to make. JPEG and WebP use lossy compression, so lowering quality reduces file size at the cost of some detail.",
    },
    {
      question: "Can I use this to make a favicon?",
      answer:
        "Yes — convert any image to ICO and it's ready to use as favicon.ico. Images larger than 256×256 are automatically scaled down to fit.",
    },
  ],
  relatedSlugs: ["color", "digital-storage", "image-to-pdf"],
};

export default imageFormat;
