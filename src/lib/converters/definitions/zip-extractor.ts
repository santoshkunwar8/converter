import { FolderOpen } from "lucide-react";
import type { ConverterDefinition } from "../types";

const zipExtractor: ConverterDefinition = {
  name: "Zip File Extractor",
  slug: "zip-extractor",
  description: "Extract every file from a .zip archive right in your browser — no upload required.",
  shortDescription: "Extract files from a .zip archive in your browser.",
  icon: FolderOpen,
  keywords: ["unzip", "extract zip", "open zip file", "zip extractor", "decompress zip"],
  isNew: true,
  kind: "zip-extract",
  acceptedExtensions: ["zip"],
  faq: [
    {
      question: "Are my files uploaded anywhere?",
      answer: "No. The archive is unpacked entirely in your browser — it never leaves your device.",
    },
    {
      question: "Can I download everything at once?",
      answer: "Yes — a \"Download all\" button downloads every extracted file individually in one click.",
    },
    {
      question: "Are password-protected zips supported?",
      answer: "Not currently — only unencrypted .zip archives can be extracted.",
    },
  ],
  relatedSlugs: ["zip-creator", "document-converter"],
};

export default zipExtractor;
