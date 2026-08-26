import { FileStack } from "lucide-react";
import type { ConverterDefinition, FileFormatOption } from "../types";

// Keep in sync with conversion-server/app/converters.py's OFFICE_EXTENSIONS / OFFICE_OUTPUT_FORMATS.
const ACCEPTED_EXTENSIONS = ["doc", "docx", "odt", "rtf", "ppt", "pptx", "odp", "xls", "xlsx", "ods", "txt", "csv"];

const OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "pdf", label: "PDF", mimeType: "application/pdf", extension: "pdf" },
  {
    id: "docx",
    label: "Word (DOCX)",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: "docx",
  },
  { id: "odt", label: "OpenDocument Text (ODT)", mimeType: "application/vnd.oasis.opendocument.text", extension: "odt" },
  {
    id: "pptx",
    label: "PowerPoint (PPTX)",
    mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    extension: "pptx",
  },
  {
    id: "odp",
    label: "OpenDocument Presentation (ODP)",
    mimeType: "application/vnd.oasis.opendocument.presentation",
    extension: "odp",
  },
  {
    id: "xlsx",
    label: "Excel (XLSX)",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    extension: "xlsx",
  },
  {
    id: "ods",
    label: "OpenDocument Spreadsheet (ODS)",
    mimeType: "application/vnd.oasis.opendocument.spreadsheet",
    extension: "ods",
  },
  { id: "txt", label: "Plain Text (TXT)", mimeType: "text/plain", extension: "txt" },
  { id: "csv", label: "CSV", mimeType: "text/csv", extension: "csv" },
];

const documentConverter: ConverterDefinition = {
  name: "Document Converter",
  slug: "document-converter",
  description:
    "Convert Word, PowerPoint, Excel, and OpenDocument files to PDF or between each other — DOCX to PDF, PDF to DOCX, and more.",
  shortDescription: "Convert Word, PowerPoint, and Excel files to PDF and back.",
  icon: FileStack,
  keywords: [
    "docx to pdf",
    "pdf to docx",
    "word to pdf",
    "pdf to word",
    "pptx to pdf",
    "xlsx to pdf",
    "csv to xlsx",
    "xlsx to csv",
    "document converter",
    "office file converter",
  ],
  isNew: true,
  kind: "remote-file",
  acceptedExtensions: ACCEPTED_EXTENSIONS,
  outputFormats: OUTPUT_FORMATS,
  faq: [
    {
      question: "Are my documents uploaded anywhere?",
      answer:
        "Yes — unlike our image tools, document conversion needs a real office suite (LibreOffice) to run correctly, so your file is uploaded to our own server, converted, and then deleted automatically within an hour. It's never shared with a third party.",
    },
    {
      question: "How accurate is the conversion?",
      answer:
        "Formatting is generally well preserved for DOCX/PPTX/XLSX to PDF. Converting PDF back into an editable format (like DOCX) is inherently less exact, since PDFs don't store structural document data — expect to do some manual cleanup for complex layouts.",
    },
    {
      question: "Is there a file size limit?",
      answer: "Yes, very large files may be rejected — if a conversion fails, try a smaller or simpler file.",
    },
  ],
  relatedSlugs: ["image-to-pdf", "video-audio-converter"],
};

export default documentConverter;
