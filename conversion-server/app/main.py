import asyncio
import os
import shutil
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from .converters import (
    HEIC_EXTENSIONS,
    HEIC_OUTPUT_FORMATS,
    MEDIA_EXTENSIONS,
    MEDIA_OUTPUT_FORMATS,
    OFFICE_EXTENSIONS,
    OFFICE_OUTPUT_FORMATS,
)
from .downloader import DOWNLOAD_FORMATS, is_youtube_url
from .jobs import DATA_DIR, JOBS, Job, cleanup_loop, remove_leftover_jobs, run_job, run_url_job
from .ratelimit import is_rate_limited

MAX_UPLOAD_BYTES = int(os.environ.get("MAX_UPLOAD_MB", "40")) * 1024 * 1024
CORS_ORIGINS = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    remove_leftover_jobs()
    task = asyncio.create_task(cleanup_loop())
    yield
    task.cancel()


app = FastAPI(title="QuickConvo Conversion API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS or ["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/formats")
def formats():
    return {
        "office": {"inputs": sorted(OFFICE_EXTENSIONS), "outputs": sorted(OFFICE_OUTPUT_FORMATS)},
        "media": {"inputs": sorted(MEDIA_EXTENSIONS), "outputs": sorted(MEDIA_OUTPUT_FORMATS)},
        "heic": {"inputs": sorted(HEIC_EXTENSIONS), "outputs": sorted(HEIC_OUTPUT_FORMATS)},
    }


@app.post("/jobs")
async def create_job(file: UploadFile = File(...), target_format: str = Form(...)):
    ext = Path(file.filename or "").suffix.lstrip(".").lower()
    if ext not in (OFFICE_EXTENSIONS | MEDIA_EXTENSIONS | HEIC_EXTENSIONS):
        raise HTTPException(400, f"Unsupported input file type: .{ext}")

    target_format = target_format.lower().lstrip(".")
    if ext in OFFICE_EXTENSIONS:
        valid_targets = OFFICE_OUTPUT_FORMATS
    elif ext in HEIC_EXTENSIONS:
        valid_targets = HEIC_OUTPUT_FORMATS
    else:
        valid_targets = MEDIA_OUTPUT_FORMATS
    if target_format not in valid_targets:
        raise HTTPException(400, f"Unsupported target format: .{target_format}")

    job_id = str(uuid.uuid4())
    job_dir = DATA_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    input_path = job_dir / (file.filename or "input")
    size = 0
    try:
        with open(input_path, "wb") as f:
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)
                if size > MAX_UPLOAD_BYTES:
                    raise HTTPException(413, "File too large")
                f.write(chunk)
    except HTTPException:
        shutil.rmtree(job_dir, ignore_errors=True)
        raise

    JOBS[job_id] = Job(id=job_id)
    asyncio.create_task(run_job(job_id, input_path, target_format, file.filename or "output"))
    return {"job_id": job_id, "status": "queued"}


class UrlJobRequest(BaseModel):
    url: str
    target_format: str


@app.post("/url-jobs")
async def create_url_job(request: UrlJobRequest, http_request: Request):
    client_ip = http_request.client.host if http_request.client else "unknown"
    if is_rate_limited(client_ip):
        raise HTTPException(429, "Too many requests — please wait a minute and try again.")

    target_format = request.target_format.lower().lstrip(".")
    if target_format not in DOWNLOAD_FORMATS:
        raise HTTPException(400, f"Unsupported target format: .{target_format}")

    if not is_youtube_url(request.url):
        raise HTTPException(400, "Only YouTube URLs are supported.")

    job_id = str(uuid.uuid4())
    job_dir = DATA_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    JOBS[job_id] = Job(id=job_id)
    asyncio.create_task(run_url_job(job_id, request.url, target_format))
    return {"job_id": job_id, "status": "queued"}


@app.get("/jobs/{job_id}")
def job_status(job_id: str):
    job = JOBS.get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return {"job_id": job.id, "status": job.status, "error": job.error}


@app.get("/jobs/{job_id}/download")
def job_download(job_id: str):
    job = JOBS.get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    if job.status != "done" or not job.output_path:
        raise HTTPException(409, "Job not finished")
    return FileResponse(job.output_path, filename=job.output_filename)
