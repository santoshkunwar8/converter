import { FileVideo } from "lucide-react";
import type { ConverterDefinition, FileFormatOption } from "../types";

// Keep in sync with conversion-server/app/converters.py's MEDIA_EXTENSIONS / MEDIA_OUTPUT_FORMATS.
const ACCEPTED_EXTENSIONS = [
  "mp4",
  "mov",
  "avi",
  "mkv",
  "webm",
  "flv",
  "wmv",
  "m4v",
  "gif",
  "mp3",
  "wav",
  "aac",
  "flac",
  "ogg",
  "m4a",
  "wma",
];

const OUTPUT_FORMATS: FileFormatOption[] = [
  { id: "mp4", label: "MP4 (video)", mimeType: "video/mp4", extension: "mp4" },
  { id: "mov", label: "MOV (video)", mimeType: "video/quicktime", extension: "mov" },
  { id: "avi", label: "AVI (video)", mimeType: "video/x-msvideo", extension: "avi" },
  { id: "mkv", label: "MKV (video)", mimeType: "video/x-matroska", extension: "mkv" },
  { id: "webm", label: "WebM (video)", mimeType: "video/webm", extension: "webm" },
  { id: "flv", label: "FLV (video)", mimeType: "video/x-flv", extension: "flv" },
  { id: "wmv", label: "WMV (video)", mimeType: "video/x-ms-wmv", extension: "wmv" },
  { id: "m4v", label: "M4V (video)", mimeType: "video/x-m4v", extension: "m4v" },
  { id: "gif", label: "GIF (animated)", mimeType: "image/gif", extension: "gif" },
  { id: "mp3", label: "MP3 (audio)", mimeType: "audio/mpeg", extension: "mp3" },
  { id: "wav", label: "WAV (audio)", mimeType: "audio/wav", extension: "wav" },
  { id: "aac", label: "AAC (audio)", mimeType: "audio/aac", extension: "aac" },
  { id: "flac", label: "FLAC (audio)", mimeType: "audio/flac", extension: "flac" },
  { id: "ogg", label: "OGG (audio)", mimeType: "audio/ogg", extension: "ogg" },
  { id: "m4a", label: "M4A (audio)", mimeType: "audio/mp4", extension: "m4a" },
  { id: "wma", label: "WMA (audio)", mimeType: "audio/x-ms-wma", extension: "wma" },
];

const videoAudioConverter: ConverterDefinition = {
  name: "Video & Audio Converter",
  slug: "video-audio-converter",
  description:
    "Convert video and audio files between formats — MP4 to MP3, MOV to MP4, WAV to MP3, and more. Also extracts audio from any video.",
  shortDescription: "Convert video and audio files — MP4 to MP3, MOV to MP4, and more.",
  icon: FileVideo,
  keywords: [
    "mp4 to mp3",
    "video to mp3",
    "mov to mp4",
    "video converter",
    "audio converter",
    "wav to mp3",
    "convert video format",
    "extract audio from video",
    "video to gif",
    "mp4 to gif",
    "gif maker",
  ],
  isNew: true,
  kind: "remote-file",
  acceptedExtensions: ACCEPTED_EXTENSIONS,
  outputFormats: OUTPUT_FORMATS,
  faq: [
    {
      question: "Are my videos uploaded anywhere?",
      answer:
        "Yes — video and audio conversion needs real transcoding software (FFmpeg) to run at usable speed, so your file is uploaded to our own server, converted, and deleted automatically within an hour. It's never shared with a third party.",
    },
    {
      question: "Can I convert a video to just audio?",
      answer: "Yes — upload a video and pick any audio format (MP3, WAV, AAC, etc.) as the output; the video track is dropped automatically.",
    },
    {
      question: "How long does conversion take?",
      answer: "Depends on the file's length and resolution — a few seconds for audio, up to a few minutes for longer videos.",
    },
    {
      question: "Why is my GIF lower resolution than the source video?",
      answer:
        "GIFs are automatically capped at 480px wide and 12fps — larger animated GIFs get huge very quickly with no real quality benefit, so this keeps file sizes reasonable.",
    },
  ],
  relatedSlugs: ["document-converter", "image-to-pdf", "youtube-video-downloader"],
};

export default videoAudioConverter;
