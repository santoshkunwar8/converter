"""Wraps LibreOffice and FFmpeg subprocess calls for document/media conversion."""

import subprocess
from pathlib import Path

OFFICE_EXTENSIONS = {"doc", "docx", "odt", "rtf", "ppt", "pptx", "odp", "xls", "xlsx", "ods", "txt", "csv"}
OFFICE_OUTPUT_FORMATS = {"pdf", "docx", "odt", "pptx", "odp", "xlsx", "ods", "txt", "csv"}

AUDIO_EXTENSIONS = {"mp3", "wav", "aac", "flac", "ogg", "m4a", "wma"}
VIDEO_EXTENSIONS = {"mp4", "mov", "avi", "mkv", "webm", "flv", "wmv", "m4v", "gif"}
MEDIA_EXTENSIONS = AUDIO_EXTENSIONS | VIDEO_EXTENSIONS
MEDIA_OUTPUT_FORMATS = MEDIA_EXTENSIONS

# HEIC/HEIF (iPhone photos) need libheif's heif-convert CLI — FFmpeg's default
# build has no HEIF decoder, and browsers other than Safari can't decode it either.
HEIC_EXTENSIONS = {"heic", "heif"}
HEIC_OUTPUT_FORMATS = {"jpg", "png"}


class ConversionError(Exception):
    pass


def convert_office(input_path: Path, output_dir: Path, target_format: str) -> Path:
    result = subprocess.run(
        [
            "soffice",
            "--headless",
            "--norestore",
            "--convert-to",
            target_format,
            "--outdir",
            str(output_dir),
            str(input_path),
        ],
        capture_output=True,
        text=True,
        timeout=180,
    )
    if result.returncode != 0:
        raise ConversionError(f"LibreOffice failed: {result.stderr[-2000:]}")
    produced = output_dir / f"{input_path.stem}.{target_format}"
    if not produced.exists():
        raise ConversionError("LibreOffice did not produce an output file")
    return produced


def convert_media(input_path: Path, output_dir: Path, target_format: str) -> Path:
    output_path = output_dir / f"{input_path.stem}.{target_format}"
    input_ext = input_path.suffix.lstrip(".").lower()

    if target_format == "gif" and input_ext != "gif":
        # Two-pass palette generation — a naive single-pass GIF encode looks
        # noticeably banded/dithered; this is the standard ffmpeg fix for it.
        cmd = [
            "ffmpeg",
            "-y",
            "-i",
            str(input_path),
            "-filter_complex",
            "[0:v] fps=12,scale=480:-1:flags=lanczos,split [a][b];[a] palettegen [p];[b][p] paletteuse",
            str(output_path),
        ]
    else:
        cmd = ["ffmpeg", "-y", "-i", str(input_path)]
        if target_format in AUDIO_EXTENSIONS and input_ext in VIDEO_EXTENSIONS:
            cmd += ["-vn"]  # extracting audio from a video — drop the video track
        cmd += [str(output_path)]

    result = subprocess.run(cmd, capture_output=True, text=True, timeout=900)
    if result.returncode != 0:
        raise ConversionError(f"FFmpeg failed: {result.stderr[-2000:]}")
    if not output_path.exists():
        raise ConversionError("FFmpeg did not produce an output file")
    return output_path


def convert_heic(input_path: Path, output_dir: Path, target_format: str) -> Path:
    output_path = output_dir / f"{input_path.stem}.{target_format}"
    result = subprocess.run(
        ["heif-convert", str(input_path), str(output_path)],
        capture_output=True,
        text=True,
        timeout=60,
    )
    if result.returncode != 0:
        raise ConversionError(f"HEIC conversion failed: {result.stderr[-2000:]}")
    if not output_path.exists():
        raise ConversionError("heif-convert did not produce an output file")
    return output_path


def convert(input_path: Path, output_dir: Path, target_format: str) -> Path:
    ext = input_path.suffix.lstrip(".").lower()
    target_format = target_format.lower().lstrip(".")

    if ext in OFFICE_EXTENSIONS and target_format in OFFICE_OUTPUT_FORMATS:
        return convert_office(input_path, output_dir, target_format)
    if ext in HEIC_EXTENSIONS and target_format in HEIC_OUTPUT_FORMATS:
        return convert_heic(input_path, output_dir, target_format)
    if ext in MEDIA_EXTENSIONS and target_format in MEDIA_OUTPUT_FORMATS:
        return convert_media(input_path, output_dir, target_format)

    raise ConversionError(f"Unsupported conversion: .{ext} -> .{target_format}")
