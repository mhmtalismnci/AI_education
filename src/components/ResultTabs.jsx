import { useState } from 'react'
import SummaryTab from './SummaryTab'
import LectureTab from './LectureTab'
import QuizTab from './QuizTab'

const TABS = [
  { id: 'summary',  label: 'Özet',          icon: '📋' },
  { id: 'lecture',  label: 'Konu Anlatımı', icon: '📚' },
  { id: 'quiz',     label: 'Test',           icon: '📝' },
]

export default function ResultTabs({ data, onReset }) {
  const [activeTab, setActiveTab] = useState('summary')

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      {/* Success banner */}
      <div className="flex items-center justify-between mb-8 glass-card px-6 py-4 border-emerald-500/30 bg-emerald-900/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Analiz Tamamlandı!</p>
            <p className="text-slate-400 text-xs">Eğitim materyalleriniz hazır</p>
          </div>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/30 rounded-xl transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Yeni Dosya Yükle
        </button>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 mb-8 p-1.5 glass-card rounded-2xl">
        {TABS.map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl
              font-medium text-sm transition-all duration-250
              ${activeTab === tab.id
                ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-lg shadow-brand-900/50'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
              }
            `}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'summary' && <SummaryTab summary={data.summary} />}
        {activeTab === 'lecture' && <LectureTab lectureNotes={data.lecture_notes} />}
        {activeTab === 'quiz'    && <QuizTab quiz={data.quiz} />}
      </div>
    </div>
  )
}
