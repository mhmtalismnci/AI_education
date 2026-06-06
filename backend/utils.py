"""
utils.py — FFmpeg yardımcı fonksiyonları
Video dosyalarından ses çıkarmak için kullanılır.
"""
import os
import mimetypes
import logging

import ffmpeg

logger = logging.getLogger(__name__)

# Desteklenen video MIME türleri
VIDEO_MIME_PREFIXES = ("video/",)
AUDIO_EXTENSIONS = {".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac"}


def is_video_file(file_path: str) -> bool:
    """
    Dosyanın video mu ses mi olduğunu uzantı ve MIME türüne göre belirler.

    Args:
        file_path: Kontrol edilecek dosya yolu.

    Returns:
        True ise video, False ise ses dosyası.
    """
    ext = os.path.splitext(file_path)[1].lower()
    if ext in AUDIO_EXTENSIONS:
        return False

    mime_type, _ = mimetypes.guess_type(file_path)
    if mime_type:
        return any(mime_type.startswith(prefix) for prefix in VIDEO_MIME_PREFIXES)

    # MIME türü tespit edilemezse video sayılır ve dönüştürme uygulanır.
    return True


def extract_audio(input_path: str, output_path: str) -> str:
    """
    Video dosyasından 16kHz mono WAV ses çıkarır.

    Args:
        input_path:  Kaynak video dosyasının tam yolu.
        output_path: Oluşturulacak WAV dosyasının tam yolu.

    Returns:
        output_path değerini döndürür.

    Raises:
        RuntimeError: FFmpeg işlemi başarısız olursa.
    """
    logger.info("FFmpeg: '%s' -> '%s'", input_path, output_path)
    try:
        (
            ffmpeg
            .input(input_path)
            .output(
                output_path,
                acodec="pcm_s16le",   # 16-bit PCM WAV
                ac=1,                  # mono
                ar=16000,              # 16 kHz — Whisper için optimal
            )
            .overwrite_output()
            .run(quiet=True)
        )
    except ffmpeg.Error as exc:
        stderr = exc.stderr.decode("utf-8", errors="replace") if exc.stderr else ""
        logger.error("FFmpeg hatası: %s", stderr)
        raise RuntimeError(f"Ses çıkarma başarısız: {stderr}") from exc

    logger.info("Ses çıkarıldı: %s", output_path)
    return output_path
