import { Minimize2 } from "lucide-react";
import type { ConverterDefinition } from "../types";

const fileCompressor: ConverterDefinition = {
  name: "File Compressor",
  slug: "file-compressor",
  description: "Reduce the size of JPG, PNG, WebP images and PDF files right in your browser — no upload, no sign-up.",
  shortDescription: "Compress images and PDFs in your browser.",
  icon: Minimize2,
  keywords: ["file compressor", "compress image", "compress pdf", "reduce file size", "image compressor", "pdf compressor"],
  kind: "compress",
  isPopular: true,
  isNew: true,
  faq: [
    {
      question: "Are my files uploaded anywhere?",
      answer: "No. Compression happens entirely in your browser — your files never leave your device.",
    },
    {
      question: "Why did my PNG become a WebP?",
      answer:
        "PNG is lossless and can't be shrunk much. WebP keeps transparency and is usually far smaller. If it isn't smaller, you get your original file back.",
    },
    {
      question: "Why did my PDF barely shrink?",
      answer:
        "The tool recompresses JPEG photos inside a PDF and leaves text and drawings untouched. PDFs that are mostly text, or use other image types, have little to gain.",
    },
  ],
  relatedSlugs: ["image-format", "background-remover", "image-to-pdf", "zip-creator"],
};

export default fileCompressor;
