# AI EdTech Platform

An AI-powered EdTech web application that automatically transforms video and audio files (or YouTube video links) into comprehensive summaries, structured lecture notes, and interactive practice quizzes.

## 🚀 Overview

This full-stack platform utilizes state-of-the-art Speech-to-Text (STT) and Large Language Models (LLMs) to enhance the learning process. Users can upload lecture recordings, tutorials, or input YouTube links, and instantly receive structured educational content.

### Key Features
- **Flexible Inputs:** Support for local audio/video file uploads (up to 500MB) or direct YouTube video URLs.
- **Robust Speech-to-Text (STT):** Local, high-performance transcription powered by `faster-whisper` with automatic language detection and Voice Activity Detection (VAD) filtering.
- **AI-Generated Study Materials:** Leverages Groq API (`llama-3.3-70b-versatile` in JSON mode) to produce structured educational content:
  - **Summary:** Concise, high-level summaries of the lesson.
  - **Lecture Notes:** Clean, topic-by-topic detailed study sheets (displayed in an interactive accordion view).
  - **Practice Quizzes:** Interactive multiple-choice questions with real-time feedback, correct answer verification, and in-depth explanations.
- **Modern Responsive Design:** Single-page frontend built with React, Vite, and Tailwind CSS.

---

## 🛠️ Tech Stack

- **Backend:** FastAPI (Python) + `faster-whisper` + `groq` SDK + `yt-dlp`
- **Frontend:** React 18 + Vite + Tailwind CSS + Axios

---

## ⚙️ Prerequisites

Before running the application, make sure you have the following installed:
1. **Python 3.10+**
2. **Node.js 18+**
3. **FFmpeg** (Must be installed and added to your system `PATH`)
   - **Windows:** Run `winget install ffmpeg` or download from [ffmpeg.org](https://ffmpeg.org/)
   - **macOS:** `brew install ffmpeg`
   - **Linux:** `sudo apt install ffmpeg`
   - *Verify installation:* Run `ffmpeg -version` in your terminal.

---

## 🚀 Quick Start Guide

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **macOS / Linux:**
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Configure environment variables:
   Copy `.env.example` to `.env`:
   - **Windows:**
     ```cmd
     copy .env.example .env
     ```
   - **macOS / Linux:**
     ```bash
     cp .env.example .env
     ```

6. Open the newly created `backend/.env` file and insert your Groq API Key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   WHISPER_MODEL=base
   TEMP_DIR=./temp
   ```

7. Start the backend server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000 --timeout-keep-alive 600
   ```
   *The backend will be live at: `http://localhost:8000`*  
   *Verify API health status at: `http://localhost:8000/api/health`*

---

### 2. Frontend Setup

1. Navigate to the root directory:
   ```bash
   cd ..
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend application will be live at: `http://localhost:5173`*

---

## 📁 Directory Structure

```text
llm/
├── backend/
│   ├── main.py          # FastAPI application, CORS, /api/upload & /api/youtube endpoints
│   ├── services.py      # STT (Whisper) + LLM (Groq) orchestration
│   ├── utils.py         # FFmpeg utilities for audio extraction
│   ├── requirements.txt # Python dependencies
│   ├── .env             # Active environment variables (git-ignored)
│   └── .env.example     # Template environment variables
├── src/
│   ├── App.jsx          # Main frontend entry (orchestrates idle/loading/success/error views)
│   ├── main.jsx
│   ├── index.css        # Global CSS and Tailwind directives
│   └── components/
│       ├── Dropzone.jsx      # Drag-and-drop file upload component
│       ├── LoadingScreen.jsx # Animated spinner screen
│       ├── ResultTabs.jsx    # Tab-based content navigation
│       ├── SummaryTab.jsx    # Renders the study summary
│       ├── LectureTab.jsx    # Renders structured accordion lecture notes
│       └── QuizTab.jsx       # Renders the interactive quiz interface
├── .env                 # Frontend environment configuration (VITE_API_URL)
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## ⚙️ Configuration

### Speech-to-Text (Whisper) Models
You can configure the transcription model size in `backend/.env` via `WHISPER_MODEL`.

| Model Size | Speed | Quality | RAM Required |
| :--- | :--- | :--- | :--- |
| `tiny` | ⚡ Ultra Fast | ★★☆☆☆ | ~1 GB |
| `base` | 🔥 Fast (Recommended) | ★★★☆☆ | ~1 GB |
| `small` | ⏱️ Moderate | ★★★★☆ | ~2 GB |
| `medium` | 🐢 Slow | ★★★★★ | ~5 GB |
| `large-v3` | 🐌 Very Slow | ★★★★★ | ~10 GB |

*Note: The system default is set to run on the **CPU** (configured in `backend/services.py`). If you have a CUDA-compatible GPU, you can change `device="cpu"` to `device="cuda"` in `services.py` for faster processing.*

---

## 🌐 API Reference

### 1. `GET /api/health`
Checks backend and model availability.

**Response:**
```json
{
  "status": "ok",
  "whisper_model": "base",
  "llm": "gemini-2.0-flash"
}
```

### 2. `POST /api/upload`
Uploads and processes local audio or video files.
- **Request Format:** `multipart/form-data`
- **Field Name:** `file`
- **Allowed Formats:** `.mp4`, `.mp3`, `.wav`
- **Max File Size:** 500 MB

### 3. `POST /api/youtube`
Downloads audio from a YouTube video link and processes it.
- **Request Format:** `application/json`
- **Body Schema:**
  ```json
  {
    "url": "https://www.youtube.com/watch?v=..."
  }
  ```

### **Successful Response Structure (200 OK):**
```json
{
  "transcript": "Full transcribed lecture text...",
  "summary": "3-4 sentence concise summary.",
  "lecture_notes": [
    {
      "topic": "First major topic",
      "content": "Detailed explanation of the topic..."
    }
  ],
  "quiz": [
    {
      "question": "Question text?",
      "options": {
        "A": "Option A text",
        "B": "Option B text",
        "C": "Option C text",
        "D": "Option D text"
      },
      "correct_answer": "A",
      "explanation": "Detailed explanation why A is correct."
    }
  ]
}
```

---

## 🔒 Security

- Do not commit your `.env` or `backend/.env` files. They contain sensitive API credentials. The `.gitignore` file has been preset to exclude these.
- When deploying to production, limit the allowed origins in `CORSMiddleware` (configured in `backend/main.py`).

---

## 🛠️ Troubleshooting

### 1. `RuntimeError: Audio extraction failed`
- **Cause:** FFmpeg is missing or not configured in your system environment PATH.
- **Solution:** Verify installation by running `ffmpeg -version` in a command prompt. Make sure to restart your IDE or terminal after installation.

### 2. `RuntimeError: GROQ_API_KEY is not defined`
- **Cause:** Missing API key in `backend/.env`.
- **Solution:** Make sure `backend/.env` exists and contains a valid key under `GROQ_API_KEY`.

### 3. `RuntimeError: CUDA out of memory`
- **Cause:** Running Whisper with a model too large for your GPU.
- **Solution:** In `backend/services.py`, ensure `device="cpu"` is set, or use a smaller `WHISPER_MODEL` (e.g. `base` or `tiny`) in `backend/.env`.
