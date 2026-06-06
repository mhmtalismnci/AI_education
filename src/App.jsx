import { useState, useCallback } from 'react'
import axios from 'axios'
import Dropzone from './components/Dropzone'
import LoadingScreen from './components/LoadingScreen'
import ResultTabs from './components/ResultTabs'

const API_URL = import.meta.env.VITE_API_URL || ''

// States: 'idle' | 'loading' | 'success' | 'error'

export default function App() {
  const [state, setState] = useState('idle')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')

  const handleFileAccepted = useCallback(async (file) => {
    setState('loading')
    setError('')
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 600_000, // 10 dakika
      })
      setResult(response.data)
      setState('success')
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        err.message ||
        'Bilinmeyen bir hata oluştu.'
      setError(detail)
      setState('error')
    }
  }, [])

  const handleYoutubeSubmit = useCallback(async (e) => {
    e.preventDefault()
    if (!youtubeUrl) return

    setState('loading')
    setError('')
    setResult(null)

    try {
      const response = await axios.post(`${API_URL}/api/youtube`, {
        url: youtubeUrl
      }, {
        timeout: 600_000, // 10 dakika
      })
      setResult(response.data)
      setState('success')
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        err.message ||
        'Bilinmeyen bir hata oluştu.'
      setError(detail)
      setState('error')
    }
  }, [youtubeUrl])

  const handleReset = useCallback(() => {
    setState('idle')
    setResult(null)
    setError('')
  }, [])

  return (
    <div className="min-h-screen bg-[#0a0b1a] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-brand-700/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-purple-700/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-brand-900/5 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600/20 border border-brand-500/30 rounded-full text-brand-400 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
            Yapay Zeka Destekli Eğitim
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold mb-4 leading-tight">
            <span className="text-white">Ders Videolarını </span>
            <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Eğitim Materyaline
            </span>
            <span className="text-white"> Dönüştür</span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Video veya ses dosyanızı yükleyin. Yapay zeka saniyeler içinde
            <strong className="text-slate-300"> özet</strong>,{' '}
            <strong className="text-slate-300">konu anlatımı</strong> ve{' '}
            <strong className="text-slate-300">interaktif test</strong> üretsin.
          </p>

          {/* Feature badges */}
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {[
              { icon: '🎙️', label: 'Whisper STT' },
              { icon: '🧠', label: 'GPT-4o mini' },
              { icon: '📊', label: 'Otomatik Test' },
              { icon: '🌍', label: 'Çoklu Dil' },
            ].map(({ icon, label }) => (
              <span key={label} className="flex items-center gap-1.5 px-3 py-1.5 glass-card text-sm text-slate-300">
                <span>{icon}</span>
                <span>{label}</span>
              </span>
            ))}
          </div>
        </header>

        {/* Main content */}
        <main>
          {state === 'idle' && (
            <div className="animate-fade-in">
              <Dropzone
                onFileAccepted={handleFileAccepted}
                disabled={false}
              />
              
              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-[1px] bg-white/10" />
                <span className="text-slate-500 text-sm font-medium">VEYA LİNK İLE DEVAM ET</span>
                <div className="flex-1 h-[1px] bg-white/10" />
              </div>

              <div className="max-w-2xl mx-auto">
                <form onSubmit={handleYoutubeSubmit} className="flex gap-3">
                  <input
                    type="text"
                    placeholder="YouTube Video Linki Yapıştırın (örn: https://youtube.com/watch?v=...)"
                    className="input-primary"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                  />
                  <button 
                    type="submit" 
                    className="btn-primary whitespace-nowrap"
                    disabled={!youtubeUrl}
                  >
                    Dersi İşle
                  </button>
                </form>
              </div>
              <p className="text-center text-slate-500 text-sm mt-6">
                Dosya yüklendikten sonra analiz otomatik başlar
              </p>
            </div>
          )}

          {state === 'loading' && <LoadingScreen />}

          {state === 'success' && result && (
            <ResultTabs data={result} onReset={handleReset} />
          )}

          {state === 'error' && (
            <div className="max-w-2xl mx-auto animate-slide-up">
              <div className="glass-card p-8 text-center border-red-500/30 bg-red-900/10">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-white font-bold text-xl mb-2">İşlem Başarısız</h3>
                <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto leading-relaxed">{error}</p>
                <button onClick={handleReset} className="btn-primary">
                  Tekrar Dene
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="text-center mt-16 text-slate-600 text-sm">
          <p>AI EdTech Platform • faster-whisper + OpenAI GPT-4o mini</p>
        </footer>
      </div>
    </div>
  )
}
