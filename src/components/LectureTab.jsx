import { useState } from 'react'

function AccordionItem({ topic, content, index, isOpen, onToggle }) {
  return (
    <div className={`
      glass-card overflow-hidden transition-all duration-300
      ${isOpen ? 'border-brand-500/40 shadow-lg shadow-brand-900/20' : 'border-white/10'}
    `}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 p-5 text-left group"
      >
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-gradient-to-br from-brand-600/40 to-purple-600/40 border border-brand-500/40 flex items-center justify-center text-sm font-bold text-brand-400">
            {index + 1}
          </div>
          <span className="text-white font-semibold group-hover:text-brand-300 transition-colors duration-200">
            {topic}
          </span>
        </div>
        <div className={`
          w-7 h-7 flex-shrink-0 rounded-lg flex items-center justify-center
          transition-all duration-300
          ${isOpen
            ? 'bg-brand-600/40 text-brand-300 rotate-180'
            : 'bg-white/10 text-slate-400 group-hover:bg-white/20'
          }
        `}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      <div className={`
        transition-all duration-300 ease-in-out overflow-hidden
        ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}
      `}>
        <div className="px-5 pb-5">
          <div className="ml-12 border-l-2 border-brand-600/30 pl-4">
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">{content}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LectureTab({ lectureNotes }) {
  const [openIndex, setOpenIndex] = useState(0)

  const toggle = (i) => setOpenIndex(prev => prev === i ? null : i)

  if (!lectureNotes || lectureNotes.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <span className="text-4xl">📚</span>
        <p className="mt-3">Konu anlatımı bulunamadı.</p>
      </div>
    )
  }

  return (
    <div className="animate-slide-up space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 flex items-center justify-center border border-brand-500/30">
          <span className="text-lg">📚</span>
        </div>
        <div>
          <h2 className="text-white font-bold text-xl">Konu Anlatımı</h2>
          <p className="text-slate-400 text-sm">{lectureNotes.length} konu başlığı</p>
        </div>
      </div>

      <div className="space-y-3">
        {lectureNotes.map((note, i) => (
          <AccordionItem
            key={i}
            index={i}
            topic={note.topic}
            content={note.content}
            isOpen={openIndex === i}
            onToggle={() => toggle(i)}
          />
        ))}
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={() => setOpenIndex(null)}
          className="px-4 py-2 text-xs text-slate-400 hover:text-white border border-white/10 hover:border-white/30 rounded-lg transition-all duration-200"
        >
          Tümünü Kapat
        </button>
        <button
          onClick={() => setOpenIndex(0)}
          className="px-4 py-2 text-xs text-brand-400 hover:text-white border border-brand-500/30 hover:border-brand-500 rounded-lg transition-all duration-200"
        >
          İlkini Aç
        </button>
      </div>
    </div>
  )
}
