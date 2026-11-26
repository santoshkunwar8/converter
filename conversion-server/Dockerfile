FROM python:3.12-slim

# libreoffice-{writer,calc,impress}: DOCX/PPTX/XLSX/CSV <-> PDF/ODT/ODP/ODS/TXT
# conversion — deliberately not the full `libreoffice` metapackage, which also
# pulls in Base (Java + HSQLDB), Draw, Math, and language packs we never use
# and don't have disk budget for on a small box.
# ffmpeg: audio/video conversion, including video -> GIF.
# libheif-examples: provides heif-convert, for HEIC/HEIF (iPhone photos) -> JPG/PNG.
# Kept as its own RUN/layer (unchanged from before) so it stays cached on
# rebuild — a small box can't afford to redownload/reinstall ~800MB of
# LibreOffice every time an unrelated later layer changes.
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer \
    libreoffice-calc \
    libreoffice-impress \
    ffmpeg \
    libheif-examples \
    && rm -rf /var/lib/apt/lists/*

# curl/unzip: fetch and install the Deno binary below. Separate layer from the
# LibreOffice install above for the same cache-reuse reason.
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# yt-dlp needs a local JS runtime to run YouTube's player-challenge JS as part
# of its bot-detection flow — without one, extraction fails with "Sign in to
# confirm you're not a bot" even with a valid PO token. Deno is yt-dlp's
# default/recommended runtime for this.
RUN curl -fsSL -o /tmp/deno.zip https://github.com/denoland/deno/releases/latest/download/deno-x86_64-unknown-linux-gnu.zip \
    && unzip -q /tmp/deno.zip -d /usr/local/bin \
    && chmod +x /usr/local/bin/deno \
    && rm /tmp/deno.zip

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

ENV DATA_DIR=/data/jobs
VOLUME /data

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
