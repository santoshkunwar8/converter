"""Wraps yt-dlp for YouTube URL -> MP3/MP4 downloads.

Deliberately narrower than yt-dlp's own capabilities: yt-dlp supports 1000+
sites, but this only allows YouTube URLs (see YOUTUBE_URL_RE) — anything
broader would turn this endpoint into a general-purpose fetch proxy, which is
both a bigger abuse surface and outside what this app has scoped itself to.
"""

import json
import os
import re
import subprocess
from pathlib import Path

YOUTUBE_URL_RE = re.compile(
    r"^https?://(www\.|m\.)?(youtube\.com/(watch\?v=|shorts/)|youtu\.be/)",
    re.IGNORECASE,
)

MAX_DURATION_SECONDS = int(os.environ.get("MAX_DURATION_SECONDS", "3600"))
DOWNLOAD_FORMATS = {"mp3", "mp4"}

# Without a PO token, YouTube blocks most requests from cloud/datacenter IPs
# with "Sign in to confirm you're not a bot" — this points yt-dlp's
# bgutil-ytdlp-pot-provider plugin at the sidecar in docker-compose.yml.
POT_PROVIDER_URL = os.environ.get("POT_PROVIDER_URL", "http://127.0.0.1:4416")
POT_PROVIDER_ARGS = ["--extractor-args", f"youtubepot-bgutilhttp:base_url={POT_PROVIDER_URL}"]


class DownloadError(Exception):
    pass


def is_youtube_url(url: str) -> bool:
    return bool(YOUTUBE_URL_RE.match(url))


def check_downloadable(url: str) -> None:
    """Probes duration/liveness before committing to a real download, so an
    hour-plus video or a livestream is rejected quickly instead of tying up
    a job slot for the full MAX_CONCURRENT_JOBS timeout."""
    result = subprocess.run(
        ["yt-dlp", *POT_PROVIDER_ARGS, "--dump-single-json", "--no-warnings", "--skip-download", "--no-playlist", url],
        capture_output=True,
        text=True,
        timeout=60,
    )
    if result.returncode != 0:
        raise DownloadError(f"Couldn't read that video: {result.stderr[-500:]}")

    try:
        info = json.loads(result.stdout)
    except json.JSONDecodeError:
        raise DownloadError("Couldn't read that video's metadata.")

    if info.get("is_live"):
        raise DownloadError("Live streams can't be converted.")

    duration = info.get("duration")
    if duration and duration > MAX_DURATION_SECONDS:
        raise DownloadError(f"Video is longer than the {MAX_DURATION_SECONDS // 60}-minute limit.")


def download_youtube(url: str, output_dir: Path, target_format: str) -> Path:
    if target_format not in DOWNLOAD_FORMATS:
        raise DownloadError(f"Unsupported target format: {target_format}")

    check_downloadable(url)

    outtmpl = str(output_dir / "output.%(ext)s")
    if target_format == "mp3":
        cmd = [
            "yt-dlp",
            *POT_PROVIDER_ARGS,
            "--no-playlist",
            "-x",
            "--audio-format",
            "mp3",
            "-o",
            outtmpl,
            url,
        ]
    else:
        cmd = [
            "yt-dlp",
            *POT_PROVIDER_ARGS,
            "--no-playlist",
            "-f",
            "bv*[height<=1080]+ba/b[height<=1080]",
            "--merge-output-format",
            "mp4",
            "-o",
            outtmpl,
            url,
        ]

    result = subprocess.run(cmd, capture_output=True, text=True, timeout=1200)
    if result.returncode != 0:
        raise DownloadError(f"Download failed: {result.stderr[-2000:]}")

    output_path = output_dir / f"output.{target_format}"
    if not output_path.exists():
        raise DownloadError("yt-dlp did not produce an output file")
    return output_path
