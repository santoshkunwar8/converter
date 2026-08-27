"""Minimal in-process per-IP rate limiter.

Only applied to /url-jobs: unlike file upload, that endpoint makes the
*server* fetch and transcode someone else's video, so its abuse cost per
request is much higher — worth a limit even before reaching Caddy/Cloudflare.
Single-process design, same caveat as jobs.py's in-memory queue: fine for one
VPS, would need a shared store (Redis) behind multiple instances.
"""

import os
import time
from collections import defaultdict, deque

RATE_LIMIT_MAX_REQUESTS = int(os.environ.get("URL_JOBS_RATE_LIMIT_MAX", "5"))
RATE_LIMIT_WINDOW_SECONDS = int(os.environ.get("URL_JOBS_RATE_LIMIT_WINDOW", "60"))

_requests: dict[str, deque[float]] = defaultdict(deque)


def is_rate_limited(client_ip: str) -> bool:
    now = time.time()
    window_start = now - RATE_LIMIT_WINDOW_SECONDS
    timestamps = _requests[client_ip]

    while timestamps and timestamps[0] < window_start:
        timestamps.popleft()

    if len(timestamps) >= RATE_LIMIT_MAX_REQUESTS:
        return True

    timestamps.append(now)
    return False
