import { Download } from "lucide-react";
import type { ConverterDefinition, FileFormatOption } from "../types";

const OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "mp3", label: "MP3 (audio)", mimeType: "audio/mpeg", extension: "mp3" },
  { id: "mp4", label: "MP4 (video, up to 1080p)", mimeType: "video/mp4", extension: "mp4" },
];

const youtubeConverter: ConverterDefinition = {
  name: "YouTube Video Downloader",
  slug: "youtube-video-downloader",
  description:
    "Free YouTube video downloader — paste a link to save it as MP3 (audio) or MP4 (video, up to 1080p). No software, no sign-up.",
  shortDescription: "Download YouTube videos as MP3 or MP4 — paste a link, pick a format.",
  icon: Download,
  keywords: [
    "youtube video downloader",
    "youtube downloader",
    "youtube to mp3",
    "youtube to mp4",
    "youtube mp3 converter",
    "youtube mp4 converter",
    "download youtube video",
    "download youtube videos",
    "free youtube downloader",
    "yt downloader",
    "yt to mp3",
    "save youtube video",
    "online youtube downloader",
  ],
  isNew: true,
  isPopular: true,
  kind: "url-download",
  platformLabel: "YouTube",
  outputFormats: OUTPUT_FORMATS,
  seo: {
    title: "YouTube Video Downloader — Save as MP3 or MP4 Free",
    description:
      "Download YouTube videos free as MP3 or MP4. Paste a link, pick a format, and save — no software or sign-up required.",
    keywords: [
      "youtube video downloader",
      "youtube downloader online",
      "download youtube video",
      "youtube to mp3 converter",
      "youtube to mp4 converter",
      "free youtube downloader",
    ],
  },
  faq: [
    {
      question: "Is this YouTube downloader free?",
      answer: "Yes — pasting a link and downloading it as MP3 or MP4 is completely free, with no sign-up, no software install, and no watermark on the result.",
    },
    {
      question: "Is it legal to download YouTube videos this way?",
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
