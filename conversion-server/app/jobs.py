"""In-memory job registry + background worker. Single-process design — fine
for one VPS; would need a real queue (Redis/RQ) if this ever runs multi-instance."""

import asyncio
import os
import shutil
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

from .converters import ConversionError, convert
from .downloader import DownloadError, download_youtube

DATA_DIR = Path(os.environ.get("DATA_DIR", "/data/jobs"))
JOB_TTL_SECONDS = int(os.environ.get("JOB_TTL_SECONDS", "3600"))
MAX_CONCURRENT_JOBS = int(os.environ.get("MAX_CONCURRENT_JOBS", "2"))


@dataclass
class Job:
    id: str
    status: str = "queued"  # queued | processing | done | error
    error: Optional[str] = None
    output_path: Optional[Path] = None
    output_filename: Optional[str] = None
    created_at: float = field(default_factory=time.time)


JOBS: dict[str, Job] = {}
_semaphore = asyncio.Semaphore(MAX_CONCURRENT_JOBS)


async def run_job(job_id: str, input_path: Path, target_format: str, original_name: str) -> None:
    job = JOBS[job_id]
    async with _semaphore:
        job.status = "processing"
        loop = asyncio.get_event_loop()
        try:
            output_dir = input_path.parent
            output_path = await loop.run_in_executor(None, convert, input_path, output_dir, target_format)
            job.output_path = output_path
            job.output_filename = f"{Path(original_name).stem}.{target_format}"
            job.status = "done"
        except ConversionError as e:
            job.status = "error"
            job.error = str(e)
        except Exception:
            job.status = "error"
            job.error = "Unexpected error during conversion"


async def run_url_job(job_id: str, url: str, target_format: str) -> None:
    job = JOBS[job_id]
    async with _semaphore:
        job.status = "processing"
        loop = asyncio.get_event_loop()
        try:
            output_dir = DATA_DIR / job_id
            output_path = await loop.run_in_executor(None, download_youtube, url, output_dir, target_format)
            job.output_path = output_path
            job.output_filename = f"youtube.{target_format}"
            job.status = "done"
        except DownloadError as e:
            job.status = "error"
            job.error = str(e)
        except Exception:
            job.status = "error"
            job.error = "Unexpected error during download"


def remove_leftover_jobs() -> None:
    """Deletes job folders left by a previous run. JOBS lives in memory, so after
    a restart nothing can serve those files and cleanup_loop never sees them."""
    for path in DATA_DIR.iterdir():
        if path.is_dir():
            shutil.rmtree(path, ignore_errors=True)


async def cleanup_loop() -> None:
    while True:
        await asyncio.sleep(600)
        cutoff = time.time() - JOB_TTL_SECONDS
        for job_id in list(JOBS.keys()):
            job = JOBS[job_id]
            if job.created_at < cutoff:
                shutil.rmtree(DATA_DIR / job_id, ignore_errors=True)
                JOBS.pop(job_id, None)
