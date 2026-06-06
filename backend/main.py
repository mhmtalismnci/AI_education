"""
main.py — FastAPI uygulama giriş noktası

Endpointler:
  GET  /api/health   → Sağlık kontrolü
  POST /api/upload   → Dosya yükleme ve işleme
"""
import logging
import os
import uuid
from contextlib import asynccontextmanager

import aiofiles
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

# .env dosyasını yükle
load_dotenv()

from services import get_whisper_model, process_file, download_youtube_audio  # noqa: E402

# ──────────────────────────────────────────────
# Logging ayarları
# ──────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s — %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────
# Geçici dosya klasörü
# ──────────────────────────────────────────────
TEMP_DIR = os.getenv("TEMP_DIR", "./temp")
os.makedirs(TEMP_DIR, exist_ok=True)

# ──────────────────────────────────────────────
# Kabul edilen dosya türleri
# ──────────────────────────────────────────────
ALLOWED_CONTENT_TYPES = {
    "video/mp4",
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
}
ALLOWED_EXTENSIONS = {".mp4", ".mp3", ".wav"}
MAX_FILE_SIZE_MB = 500
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024


# ──────────────────────────────────────────────
# Lifespan: Whisper'ı uygulama başlangıcında yükle
# ──────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Uygulama başlatılıyor — Whisper modeli ön yükleniyor...")
    get_whisper_model()
    logger.info("Uygulama hazır.")
    yield
    logger.info("Uygulama kapatılıyor.")


# ──────────────────────────────────────────────
# FastAPI uygulaması
# ──────────────────────────────────────────────
app = FastAPI(
    title="AI EdTech Platform API",
    description="Video/ses dosyalarını Gemini + Whisper ile eğitim materyaline dönüştürür.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────────────
# Yardımcı: Geçici dosyayı sil
# ──────────────────────────────────────────────
def _cleanup(*paths: str) -> None:
    for path in paths:
        try:
            if path and os.path.exists(path):
                os.remove(path)
                logger.debug("Temp dosya silindi: %s", path)
        except OSError as exc:
            logger.warning("Temp dosya silinemedi '%s': %s", path, exc)


# ──────────────────────────────────────────────
# GET /api/health
# ──────────────────────────────────────────────
@app.get("/api/health", tags=["System"])
async def health_check():
    """Servis sağlık kontrolü."""
    return {
        "status": "ok",
        "whisper_model": os.getenv("WHISPER_MODEL", "base"),
        "llm": "gemini-2.0-flash",
    }


# ──────────────────────────────────────────────
# Pydantic Modelleri
# ──────────────────────────────────────────────
class YouTubeRequest(BaseModel):
    url: str


# ──────────────────────────────────────────────
# POST /api/upload
# ──────────────────────────────────────────────
@app.post("/api/upload", tags=["Processing"])
async def upload_file(file: UploadFile = File(...)):
    """
    Ses veya video dosyasını alır, işler ve eğitim materyali döndürür.

    Kabul edilen formatlar: .mp4, .mp3, .wav
    Maksimum dosya boyutu: 500 MB
    """
    # ── Doğrulama ──────────────────────────────
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Desteklenmeyen dosya türü: '{ext}'. "
                   f"Kabul edilenler: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # ── Adım 1: Temp dosyaya kaydet ────────────
    unique_id = uuid.uuid4().hex[:8]
    temp_filename = f"{unique_id}{ext}"
    temp_path = os.path.join(TEMP_DIR, temp_filename)

    logger.info("Dosya kaydediliyor: %s", temp_path)
    total_bytes = 0
    chunk_size = 1024 * 1024  # 1 MB parçalar

    try:
        async with aiofiles.open(temp_path, "wb") as f:
            while True:
                chunk = await file.read(chunk_size)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > MAX_FILE_SIZE_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"Dosya boyutu {MAX_FILE_SIZE_MB} MB limitini aşıyor.",
                    )
                await f.write(chunk)

        logger.info(
            "Dosya kaydedildi: %s (%.1f MB)",
            temp_path,
            total_bytes / 1024 / 1024,
        )

        # ── Adım 2-4: İşlem hattı ──────────────
        result = process_file(temp_path, TEMP_DIR)
        return result

    except HTTPException:
        raise
    except (ValueError, RuntimeError) as exc:
        logger.error("İşlem hatası: %s", exc)
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Beklenmeyen hata: %s", exc)
        raise HTTPException(
            status_code=500,
            detail="Sunucu hatası oluştu. Lütfen tekrar deneyin.",
        ) from exc


# ──────────────────────────────────────────────
# POST /api/youtube
# ──────────────────────────────────────────────
@app.post("/api/youtube", tags=["Processing"])
async def process_youtube(request: YouTubeRequest):
    """
    YouTube URL'sini alır, sesi indirir ve eğitim materyali üretir.
    """
    url = request.url
    if not url or "youtube.com" not in url and "youtu.be" not in url:
        raise HTTPException(status_code=400, detail="Geçerli bir YouTube linki giriniz.")

    audio_path = None
    try:
        # Adım 1: YouTube'dan sesi indir
        audio_path = download_youtube_audio(url, TEMP_DIR)
        
        # Adım 2-4: Mevcut pipeline'ı kullan
        result = process_file(audio_path, TEMP_DIR)
        return result

    except ValueError as exc:
        logger.error("YouTube işlem hatası: %s", exc)
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.exception("Beklenmeyen hata: %s", exc)
        raise HTTPException(
            status_code=500,
            detail="YouTube videosu işlenirken bir hata oluştu."
        )
    finally:
        if audio_path:
            _cleanup(audio_path)
