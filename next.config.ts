import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The YouTube downloader was retired; send its old addresses to tools that work.
  async redirects() {
    return [
      {
        source: "/converters/youtube-video-downloader/youtube-to-mp3",
        destination: "/converters/video-audio-converter/mp4-to-mp3",
        permanent: true,
      },
      {
        source: "/converters/youtube-video-downloader/:path*",
        destination: "/converters/video-audio-converter",
        permanent: true,
      },
      { source: "/converters/downloaders", destination: "/converters/files", permanent: true },
    ];
  },
};

export default nextConfig;
