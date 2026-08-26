import { FolderArchive } from "lucide-react";
import type { ConverterDefinition } from "../types";

const zipCreator: ConverterDefinition = {
  name: "Zip File Creator",
  slug: "zip-creator",
  description: "Bundle multiple files into a single .zip archive right in your browser — no upload required.",
  shortDescription: "Bundle multiple files into a .zip archive in your browser.",
  icon: FolderArchive,
  keywords: ["zip files", "create zip", "make a zip file", "bundle files", "compress files to zip"],
  isNew: true,
  kind: "zip-create",
  faq: [
    {
      question: "Are my files uploaded anywhere?",
      answer: "No. The zip archive is built entirely in your browser — your files never leave your device.",
    },
    {
      question: "Is there a size limit?",
      answer: "Yes — very large batches can stall the browser tab, so total input is capped at 200 MB.",
    },
    {
      question: "Are subfolders supported?",
      answer: "Not yet — every file is added to the root of the archive, without folder structure.",
    },
  ],
  relatedSlugs: ["zip-extractor", "image-to-pdf"],
};

export default zipCreator;
