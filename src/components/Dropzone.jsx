import { useState, useCallback } from 'react'

const ACCEPTED_TYPES = {
  'video/mp4': '.mp4',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/wave': '.wav',
}
const ACCEPTED_EXTENSIONS = ['.mp4', '.mp3', '.wav']

function FileIcon({ ext }) {
  const icons = {
    '.mp4': '🎬',
    '.mp3': '🎵',
    '.wav': '🎤',
  }
  return <span className="text-4xl">{icons[ext] || '📁'}</span>
}

export default function Dropzone({ onFileAccepted, disabled }) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)

  const validateFile = useCallback((file) => {
    if (!file) return 'Dosya seçilmedi.'
    const ext = '.' + file.name.split('.').pop().toLowerCase()
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      return `"${file.name}" desteklenmiyor. Kabul edilen: ${ACCEPTED_EXTENSIONS.join(', ')}`
    }
    if (file.size > 500 * 1024 * 1024) {
      return 'Dosya boyutu 500 MB\'ı aşıyor.'
    }
    return null
  }, [])

  const handleFile = useCallback((file) => {
    const err = validateFile(file)
    if (err) {
      setError(err)
      setSelectedFile(null)
      return
    }
    setError('')
    setSelectedFile(file)
    onFileAccepted(file)
  }, [validateFile, onFileAccepted])

  const onDragOver = (e) => {
    e.preventDefault()
    if (!disabled) setIsDragging(true)
  }
  const onDragLeave = () => setIsDragging(false)
  const onDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }
  const onInputChange = (e) => {
    const file = e.target.files[0]
    handleFile(file)
    e.target.value = ''
  }

  const ext = selectedFile ? '.' + selectedFile.name.split('.').pop().toLowerCase() : null

  return (
    <div className="w-full max-w-2xl mx-auto">
      <label
        htmlFor="file-input"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`
          relative flex flex-col items-center justify-center
          w-full min-h-[280px] rounded-3xl border-2 border-dashed
          cursor-pointer transition-all duration-300 group
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${isDragging
            ? 'border-brand-400 bg-brand-950/60 shadow-xl shadow-brand-500/20 scale-[1.02]'
            : 'border-white/20 bg-white/5 hover:border-brand-500/60 hover:bg-brand-950/30 hover:shadow-lg hover:shadow-brand-900/30'
          }
        `}
      >
        {/* Glow effect */}
        <div className={`
          absolute inset-0 rounded-3xl transition-opacity duration-300
          bg-gradient-to-br from-brand-600/10 to-purple-600/10
          ${isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
        `} />

        <div className="relative z-10 flex flex-col items-center gap-4 p-8 text-center">
          {selectedFile ? (
            <>
              <FileIcon ext={ext} />
              <div>
                <p className="text-white font-semibold text-lg">{selectedFile.name}</p>
                <p className="text-slate-400 text-sm mt-1">
                  {(selectedFile.size / 1024 / 1024).toFixed(1)} MB
                </p>
              </div>
              {!disabled && (
                <p className="text-brand-400 text-sm font-medium">
                  Değiştirmek için tıkla veya sürükle
                </p>
              )}
            </>
          ) : (
            <>
              <div className={`
                w-20 h-20 rounded-2xl flex items-center justify-center
                bg-gradient-to-br from-brand-600/30 to-purple-600/30
                border border-brand-500/30 transition-transform duration-300
                ${isDragging ? 'scale-110' : 'group-hover:scale-105'}
              `}>
                <svg className="w-10 h-10 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>

              <div>
                <p className="text-white font-semibold text-lg">
                  {isDragging ? 'Bırakabilirsiniz!' : 'Dosyayı buraya sürükleyin'}
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  veya <span className="text-brand-400 font-medium">tıklayarak seçin</span>
                </p>
              </div>

              <div className="flex gap-2 flex-wrap justify-center">
                {ACCEPTED_EXTENSIONS.map(ext => (
                  <span key={ext} className="px-3 py-1 bg-white/10 rounded-full text-xs text-slate-300 font-mono">
                    {ext}
                  </span>
                ))}
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs text-slate-300">
                  maks. 500 MB
                </span>
              </div>
            </>
          )}
        </div>

        <input
          id="file-input"
          type="file"
          accept=".mp4,.mp3,.wav,audio/*,video/mp4"
          className="hidden"
          onChange={onInputChange}
          disabled={disabled}
        />
      </label>

      {error && (
        <div className="mt-3 flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl animate-fade-in">
          <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
    </div>
  )
}
