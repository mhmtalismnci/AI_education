import { useEffect, useState } from 'react'

const STEPS = [
  { icon: '📤', label: 'Dosya yükleniyor...' },
  { icon: '🔊', label: 'Ses çıkarılıyor...' },
  { icon: '🎙️', label: 'Yapay zeka konuşmaları dinliyor...' },
  { icon: '🧠', label: 'Eğitim materyalleri oluşturuluyor...' },
  { icon: '✨', label: 'Son rötuşlar yapılıyor...' },
]

export default function LoadingScreen() {
  const [stepIndex, setStepIndex] = useState(0)
  const [dots, setDots] = useState('')

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setStepIndex(i => (i + 1) % STEPS.length)
    }, 4000)
    const dotTimer = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.')
    }, 500)
    return () => {
      clearInterval(stepTimer)
      clearInterval(dotTimer)
    }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-10 animate-fade-in">
      {/* Spinner */}
      <div className="relative w-32 h-32">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-brand-900" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-500 border-r-purple-500 animate-spin" />
        {/* Inner ring */}
        <div className="absolute inset-4 rounded-full border-4 border-transparent border-b-brand-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.2s' }} />
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-400 to-purple-400 animate-pulse-slow" />
        </div>
        {/* Orbiting dots */}
        <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-brand-400" />
        </div>
        <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rounded-full bg-purple-400" />
        </div>
      </div>

      {/* Step text */}
      <div className="text-center space-y-3">
        <div key={stepIndex} className="animate-slide-up">
          <p className="text-2xl">{STEPS[stepIndex].icon}</p>
          <p className="text-white font-semibold text-lg mt-2">
            {STEPS[stepIndex].label}<span className="text-brand-400">{dots}</span>
          </p>
        </div>
        <p className="text-slate-400 text-sm max-w-sm mx-auto">
          Yapay zeka videonuzu analiz ediyor, bu işlem birkaç dakika sürebilir.
          Lütfen sayfadan ayrılmayın.
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full transition-all duration-1000"
          style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      {/* Steps indicators */}
      <div className="flex gap-2">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i === stepIndex
                ? 'bg-brand-400 scale-125'
                : i < stepIndex
                ? 'bg-brand-700'
                : 'bg-white/20'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
