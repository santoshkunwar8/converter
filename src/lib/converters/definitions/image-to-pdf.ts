import { FileText } from "lucide-react";
import type { ConverterDefinition } from "../types";
import { IMAGE_INPUT_TYPES } from "../file-engine";

const imageToPdf: ConverterDefinition = {
  name: "Image to PDF Converter",
  slug: "image-to-pdf",
  description:
    "Combine JPG, PNG, or WebP images into a single PDF right in your browser — reorder-free batch upload, one image per page, download instantly.",
  shortDescription: "Combine images into a single PDF, right in your browser.",
  icon: FileText,
  keywords: [
    "image to pdf",
    "jpg to pdf",
    "png to pdf",
    "photo to pdf",
    "convert images to pdf",
    "combine images into pdf",
  ],
  isNew: true,
  kind: "file-combine",
  acceptedInputTypes: IMAGE_INPUT_TYPES,
  outputFormat: { id: "pdf", label: "PDF", mimeType: "application/pdf", extension: "pdf" },
  faq: [
    {
      question: "Are my images uploaded to a server?",
      answer:
        "No. The PDF is built entirely in your browser using pdf-lib — your files never leave your device.",
    },
    {
      question: "How are multiple images arranged in the PDF?",
      answer: "Each image becomes its own page, in the order you added them, sized to that image's dimensions.",
    },
    {
      question: "Can I remove an image before generating the PDF?",
      answer: "Yes — remove any file from the queue and the PDF regenerates automatically.",
    },
  ],
  relatedSlugs: ["image-format", "document-converter"],
};

export default imageToPdf;
