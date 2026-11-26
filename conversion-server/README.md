# QuickConvo Conversion API

A small FastAPI service wrapping LibreOffice (DOCX/PPTX/XLSX ↔ PDF/ODT/ODP/ODS/TXT),
FFmpeg (audio/video conversion), and yt-dlp (YouTube URL → MP3/MP4) behind
Caddy for automatic HTTPS. Runs entirely on your own VPS — separate from the
Next.js app, which stays on Vercel.

Design: upload a file → get a `job_id` → poll until `status: "done"` → download
the result. Async because document/video conversions can take longer than a
typical HTTP request timeout (especially through Vercel, which proxies nothing
here — the browser calls this API directly).

## What it does *not* do

- No auth on `/jobs` beyond CORS + file-size/type checks — anyone who knows the
  URL can submit a conversion. Fine for a low-traffic tool; if abuse becomes a
  problem, add rate limiting (e.g. a Caddy `rate_limit` directive, or Cloudflare
  in front of the domain). `/url-jobs` (YouTube downloads) already has its own
  per-IP limit (`app/ratelimit.py`) since that endpoint makes the server itself
  fetch and transcode third-party video — a much higher abuse cost than a file
  someone already uploaded.
- `/url-jobs` only accepts `youtube.com`/`youtu.be` URLs (see
  `app/downloader.py`'s `YOUTUBE_URL_RE`) — not a general download proxy for
  yt-dlp's other 1000+ supported sites. YouTube also periodically changes
  things in ways that break yt-dlp; if downloads start failing, try
  `pip install -U yt-dlp` and rebuild before assuming something else broke.
- YouTube blocks most requests from cloud/datacenter IPs (like this VPS)
  with "Sign in to confirm you're not a bot" unless a valid proof-of-origin
  token is attached. The `pot-provider` service in `docker-compose.yml`
  (`brainicism/bgutil-ytdlp-pot-provider`) generates those tokens; `yt-dlp`
  calls in `app/downloader.py` point at it via `POT_PROVIDER_URL`. If
  YouTube changes its bot-detection again, this may need a bump —
  check https://github.com/Brainicism/bgutil-ytdlp-pot-provider for updates
  (keep the `bgutil-ytdlp-pot-provider` pip package version and the Docker
  image version in step with each other, per that repo's docs).
- No persistent storage — job files are deleted automatically after
  `JOB_TTL_SECONDS` (1 hour by default). Nothing is kept longer than that.
- Single-process job queue — fine for one VPS. If you ever need multiple
  server instances, swap `app/jobs.py`'s in-memory dict for Redis/RQ.

## One-time setup on the VPS

These assume Ubuntu/Debian. Contabo VPS's default image is usually one of those.

**1. Point DNS at your VPS.** In your domain's DNS settings, add an A record:

```
api.quickconvo.app  →  <your VPS's IP address>
```

(Use whatever subdomain you want — just keep it consistent with `API_DOMAIN`
in `.env` below.) Wait for it to propagate (`dig api.quickconvo.app` should
return your VPS's IP) before starting Caddy, or it won't be able to get a TLS
certificate from Let's Encrypt.

**2. SSH into the VPS and install Docker:**

```bash
ssh root@<your-vps-ip>

curl -fsSL https://get.docker.com | sh
```

That installs Docker + the `docker compose` plugin in one shot.

**3. Open the firewall** (skip if you don't have `ufw` enabled):

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
```

## Deploying this service

**4. Copy this `conversion-server/` folder to the VPS.** From your local
machine, in the repo root:

```bash
scp -r conversion-server root@<your-vps-ip>:/opt/quickconvo-conversion
```

**5. On the VPS, configure and start it:**

```bash
ssh root@<your-vps-ip>
cd /opt/quickconvo-conversion

cp .env.example .env
nano .env   # fill in your real API_DOMAIN and CORS_ORIGINS

docker compose up -d --build
```

First build takes a few minutes (LibreOffice is a large package). Caddy will
automatically request a Let's Encrypt certificate for `API_DOMAIN` on first
request — make sure DNS is already pointing at this box before this step.

**6. Verify it's live:**

```bash
curl https://api.quickconvo.app/health
# {"status":"ok"}

curl https://api.quickconvo.app/formats
# lists supported input/output extensions
```

## Updating later

```bash
cd /opt/quickconvo-conversion
# copy over any changed files (scp again, or use git)
docker compose up -d --build
```

## Sizing `MAX_CONCURRENT_JOBS`

Set this to roughly your VPS's vCPU count. Both LibreOffice and FFmpeg are
CPU-bound — running more conversions at once than you have cores just makes
every job slower, not faster. Check your VPS's specs with:

```bash
nproc
free -h
```

## API reference

```
POST /jobs
  multipart/form-data: file=<binary>, target_format=<e.g. "pdf">
  -> { "job_id": "...", "status": "queued" }

POST /url-jobs
  application/json: { "url": "https://www.youtube.com/watch?v=...", "target_format": "mp3"|"mp4" }
  -> { "job_id": "...", "status": "queued" }

GET /jobs/{job_id}
  -> { "job_id": "...", "status": "queued"|"processing"|"done"|"error", "error": null | "..." }

GET /jobs/{job_id}/download
  -> the converted file (only once status is "done")

GET /formats
  -> supported input/output extensions per category

GET /health
  -> { "status": "ok" }
```

Once this is deployed and `https://api.quickconvo.app/health` responds, send
the live URL back and the Next.js app's document/media converter tools can be
wired up to call it.
