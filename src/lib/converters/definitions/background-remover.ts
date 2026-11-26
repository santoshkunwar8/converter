import { Eraser } from "lucide-react";
import type { ConverterDefinition } from "../types";

const backgroundRemover: ConverterDefinition = {
  name: "Background Remover",
  slug: "background-remover",
  description: "Remove the background from a photo and download a transparent PNG — free, and processed on your own device.",
  shortDescription: "Remove photo backgrounds on your device.",
  icon: Eraser,
  keywords: ["background remover", "remove background", "remove bg", "transparent png", "photo background eraser"],
  kind: "background-remove",
  isPopular: true,
  isNew: true,
  faq: [
    {
      question: "Are my photos uploaded to a server?",
      answer:
        "No. The AI model runs in your browser. The model itself is downloaded from Hugging Face the first time, but your photos stay on your device.",
    },
    {
      question: "Why is the first image slow?",
      answer: "The AI model files (about 50 MB) have to download first; your browser then caches them. Speed after that depends on your device.",
    },
    {
      question: "Which photos work best?",
      answer: "Photos of people with a clear subject work best. Fine hair, glass and busy backgrounds may need touching up.",
    },
  ],
  relatedSlugs: ["file-compressor", "image-format", "image-to-pdf"],
};

export default backgroundRemover;
