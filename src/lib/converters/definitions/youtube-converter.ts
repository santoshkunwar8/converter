import { Download } from "lucide-react";
import type { ConverterDefinition, FileFormatOption } from "../types";

const OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "mp3", label: "MP3 (audio)", mimeType: "audio/mpeg", extension: "mp3" },
  { id: "mp4", label: "MP4 (video, up to 1080p)", mimeType: "video/mp4", extension: "mp4" },
];

const youtubeConverter: ConverterDefinition = {
  name: "YouTube to MP3/MP4 Converter",
  slug: "youtube-converter",
  description:
    "Paste a YouTube link and download it as an MP3 or MP4 — video capped at 1080p to keep conversions fast.",
  shortDescription: "Paste a YouTube link, download it as MP3 or MP4.",
  icon: Download,
  keywords: [
    "youtube to mp3",
    "youtube to mp4",
    "youtube converter",
    "youtube downloader",
    "youtube video downloader",
    "yt to mp3",
    "download youtube video",
  ],
  isNew: true,
  kind: "url-download",
  platformLabel: "YouTube",
  outputFormats: OUTPUT_FORMATS,
  faq: [
    {
      question: "Is it legal to convert YouTube videos this way?",
      answer:
        "Only convert videos you own the rights to, or that are otherwise licensed for download and reuse (e.g. Creative Commons, or your own channel's content). Downloading copyrighted videos without permission can violate YouTube's Terms of Service and copyright law — this tool doesn't grant any rights to content you don't already have.",
    },
    {
      question: "Why did my conversion fail?",
      answer:
        "A few reasons: the video is private, age-restricted, a live stream, or longer than the length limit this tool enforces to keep conversions fast for everyone. Public, non-live videos work best.",
    },
    {
      question: "Why is MP4 capped at 1080p?",
      answer: "It keeps download and conversion time predictable — most YouTube videos look great at 1080p, and it avoids very large, slow downloads.",
    },
    {
      question: "Is my link or the video stored anywhere?",
      answer: "The converted file is deleted from our server automatically within an hour. We don't keep a record of what you converted.",
    },
  ],
  relatedSlugs: ["video-audio-converter"],
};

export default youtubeConverter;
