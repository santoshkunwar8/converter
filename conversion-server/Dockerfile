FROM python:3.12-slim

# libreoffice-{writer,calc,impress}: DOCX/PPTX/XLSX/CSV <-> PDF/ODT/ODP/ODS/TXT
# conversion — deliberately not the full `libreoffice` metapackage, which also
# pulls in Base (Java + HSQLDB), Draw, Math, and language packs we never use
# and don't have disk budget for on a small box.
# ffmpeg: audio/video conversion, including video -> GIF.
# libheif-examples: provides heif-convert, for HEIC/HEIF (iPhone photos) -> JPG/PNG.
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer \
    libreoffice-calc \
    libreoffice-impress \
    ffmpeg \
    libheif-examples \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

ENV DATA_DIR=/data/jobs
VOLUME /data

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
