"""
services.py — STT ve LLM iş mantığı

Adım 1: Temp dosyaya kaydet
Adım 2: Video ise FFmpeg ile WAV'a çevir
Adım 3: faster-whisper ile transkript üret
Adım 4: Groq LLM ile eğitim materyali üret
"""
import json
import logging
import os
import textwrap
from typing import Any

from groq import Groq
from faster_whisper import WhisperModel

import yt_dlp
from utils import extract_audio, is_video_file

logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────
# Whisper model — uygulama başında bir kez yüklenir
# ──────────────────────────────────────────────
_whisper_model: WhisperModel | None = None


def get_whisper_model() -> WhisperModel:
    """Singleton Whisper modeli döndürür (ilk çağrıda yükler)."""
    global _whisper_model  # noqa: PLW0603
    if _whisper_model is None:
        model_size = os.getenv("WHISPER_MODEL", "base")
        logger.info("Whisper modeli yükleniyor: %s", model_size)
        _whisper_model = WhisperModel(
            model_size,
            device="cpu",        # GPU varsa "cuda" yapın
            compute_type="int8", # CPU için int8 daha hızlı
        )
        logger.info("Whisper modeli hazır.")
    return _whisper_model


# ──────────────────────────────────────────────
# Adım 3: Transkripsiyon
# ──────────────────────────────────────────────
def transcribe_audio(wav_path: str) -> str:
    """
    WAV dosyasını faster-whisper ile metne çevirir.

    Segment bazlı işleme yaparak bellek kullanımını minimize eder.

    Args:
        wav_path: Transkripte edilecek WAV dosyasının yolu.

    Returns:
        Tam transkript metni.
    """
    logger.info("Transkripsiyon başlıyor: %s", wav_path)
    model = get_whisper_model()

    segments, info = model.transcribe(
        wav_path,
        beam_size=5,
        language=None,           # Otomatik dil tespiti
        vad_filter=True,         # Sessiz bölümleri atla
        vad_parameters={"min_silence_duration_ms": 500},
    )

    logger.info(
        "Tespit edilen dil: %s (güven: %.2f)",
        info.language,
        info.language_probability,
    )

    # Segmentleri teker teker birleştir (bellek dostu)
    transcript_parts: list[str] = []
    for segment in segments:
        transcript_parts.append(segment.text.strip())

    transcript = " ".join(transcript_parts)
    logger.info(
        "Transkripsiyon tamamlandı. Kelime sayısı: ~%d",
        len(transcript.split()),
    )
    return transcript


# ──────────────────────────────────────────────
# Adım 4: Groq LLM eğitim materyali üretimi
# ──────────────────────────────────────────────
_SYSTEM_INSTRUCTION = textwrap.dedent("""
    Sen bir uzman eğitim içeriği üreticisisin.
    Kullanıcıdan bir ders transkripti alacaksın ve KESİNLİKLE
    aşağıdaki JSON şemasına uygun, başka hiçbir şey içermeyen
    saf bir JSON nesnesi döndüreceksin.

    JSON Şeması:
    {
      "summary": "<3-4 cümlelik özet>",
      "lecture_notes": [
        { "topic": "<ana başlık>", "content": "<detaylı içerik>" }
      ],
      "quiz": [
        {
          "question": "<soru metni>",
          "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
          "correct_answer": "<A|B|C|D>",
          "explanation": "<açıklama>"
        }
      ]
    }

    Kurallar:
    - summary: Tam olarak 3-4 cümle, transkriptin dilinde yaz.
    - lecture_notes: En az 3, en fazla 8 konu başlığı.
    - quiz: Tam olarak 5 çoktan seçmeli soru.
    - Yanıt YALNIZCA geçerli JSON içermelidir. Açıklama veya markdown EKLEME.
""").strip()


def generate_learning_material(transcript: str) -> dict[str, Any]:
    """
    Transkripti Groq API'ye göndererek eğitim materyali üretir.

    Args:
        transcript: faster-whisper ile elde edilmiş transkript metni.

    Returns:
        Özet, konu anlatımı ve test içeren sözlük.

    Raises:
        ValueError: Groq geçersiz JSON döndürürse.
        RuntimeError: API hatası oluşursa.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key.startswith("your"):
        raise RuntimeError(
            "GROQ_API_KEY tanımlı değil. backend/.env dosyasını kontrol edin."
        )

    # Transkript çok uzunsa token limitini aşmamak için kısalt (~12.000 kelime)
    max_words = 12_000
    words = transcript.split()
    if len(words) > max_words:
        logger.warning(
            "Transkript %d kelime; %d kelimeye kırpıldı.", len(words), max_words
        )
        transcript = " ".join(words[:max_words]) + " [...]"

    user_message = (
        "Aşağıdaki ders transkriptinden eğitim materyali üret:\n\n"
        + transcript
    )

    logger.info("Groq API isteği gönderiliyor (llama-3.3-70b-versatile)...")
    try:
        client = Groq(api_key=api_key)
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": _SYSTEM_INSTRUCTION},
                {"role": "user", "content": user_message},
            ],
            temperature=0.4,
            max_tokens=4096,
            response_format={"type": "json_object"},  # JSON modu zorla
        )
    except Exception as exc:
        logger.error("Groq API hatası: %s", exc)
        raise RuntimeError(f"LLM isteği başarısız: {exc}") from exc

    raw = response.choices[0].message.content or ""
    logger.info("Groq yanıtı alındı. Uzunluk: %d karakter.", len(raw))

    # Bazen ```json ... ``` bloğu döndürebilir — temizle
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.split("```", 2)[-1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.rsplit("```", 1)[0].strip()

    try:
        result: dict[str, Any] = json.loads(raw)
    except json.JSONDecodeError as exc:
        logger.error("JSON parse hatası. Ham yanıt:\n%s", raw[:500])
        raise ValueError(f"Groq geçersiz JSON döndürdü: {exc}") from exc

    return result


# ──────────────────────────────────────────────
# YouTube Yardımı
# ──────────────────────────────────────────────
def download_youtube_audio(url: str, temp_dir: str) -> str:
    """
    YouTube URL'sinden en iyi ses kalitesini indirir ve path döner.
    """
    logger.info("YouTube videosu indiriliyor: %s", url)
    
    # Dosya adını benzersiz yapmak için uuid veya timestamp gerekebilir
    # yt-dlp şablonu ile yönetiyoruz.
    output_template = os.path.join(temp_dir, "%(id)s.%(ext)s")
    
    ydl_opts = {
        'format': 'bestaudio/best',
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'outtmpl': output_template,
        'quiet': True,
        'no_warnings': True,
        'noplaylist': True,
        'nocheckcertificate': True,
        # YouTube bot engellemesini aşmak için bazı ayarlar
        'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Info çek ve indir
            info = ydl.extract_info(url, download=True)
            # prepare_filename orijinal indirilen dosyayı söyler
            filename = ydl.prepare_filename(info)
            # Post-processor çalıştığı için uzantı mp3 oldu
            audio_path = os.path.splitext(filename)[0] + ".mp3"
            
            if not os.path.exists(audio_path):
                # Bazı durumlarda .m4a kalmış olabilir mi kontrol et
                if os.path.exists(filename):
                    audio_path = filename
                else:
                    raise RuntimeError("YouTube ses dosyası indirilemedi.")
                
            logger.info("YouTube ses dosyası hazır: %s", audio_path)
            return audio_path
    except Exception as exc:
        logger.error("YouTube indirme hatası: %s", exc)
        raise ValueError(f"YouTube videosu indirilemedi. Link hatalı olabilir veya video kısıtlıdır. Hata: {str(exc)}")


# ──────────────────────────────────────────────
# Ana işlem hattı (pipeline)
# ──────────────────────────────────────────────
def process_file(file_path: str, temp_dir: str) -> dict[str, Any]:
    """
    Yüklenen dosyayı tam işlem hattından geçirir.

    1. Video veya MP3 ise WAV'a çevir (Whisper uyumluluğu için)
    2. Transkripsiyon
    3. LLM ile eğitim materyali üret

    Args:
        file_path: Temp klasörüne kaydedilmiş dosyanın yolu.
        temp_dir:  Geçici dosyaların bulunduğu klasör.

    Returns:
        {transcript, summary, lecture_notes, quiz} içeren sözlük.
    """
    # Adım 2: Ses/Video ise her zaman optimize edilmiş WAV'a çevir
    # Whisper .mp3 veya .mp4 de kabul eder ama 16k mono WAV en hızlı ve hatasızdır.
    base = os.path.splitext(os.path.basename(file_path))[0]
    wav_path = os.path.join(temp_dir, f"{base}_processed.wav")
    
    try:
        extract_audio(file_path, wav_path)
    except Exception as exc:
        logger.error("Ses dönüştürme hatası: %s", exc)
        # Eğer dönüştürme başarısız olursa ve dosya zaten bir ses formatıysa, orijinali dene
        if not is_video_file(file_path):
            logger.warning("Dönüştürme başarısız, orijinal dosya ile devam ediliyor.")
            wav_path = file_path
        else:
            raise RuntimeError(f"Video dosyası işlenemedi: {exc}")

    # Adım 3: Transkripsiyon
    try:
        transcript = transcribe_audio(wav_path)
    finally:
        # Geçici WAV dosyasını temizle (eğert yeni oluşturulduysa)
        if wav_path != file_path and os.path.exists(wav_path):
            try:
                os.remove(wav_path)
                logger.debug("Temp WAV silindi: %s", wav_path)
            except Exception:
                pass

    if not transcript.strip():
        raise ValueError(
            "Transkript boş döndü. Dosyada konuşma içeriği bulunamadı."
        )

    # Adım 4: Groq LLM
    material = generate_learning_material(transcript)

    return {
        "transcript": transcript,
        **material,
    }
