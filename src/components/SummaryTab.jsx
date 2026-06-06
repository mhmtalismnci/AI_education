export default function SummaryTab({ summary }) {
  const sentences = summary
    ? summary.split(/(?<=[.!?])\s+/).filter(Boolean)
    : []

  return (
    <div className="animate-slide-up space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 flex items-center justify-center border border-brand-500/30">
          <span className="text-lg">📋</span>
        </div>
        <div>
          <h2 className="text-white font-bold text-xl">Ders Özeti</h2>
          <p className="text-slate-400 text-sm">Yapay zeka tarafından otomatik oluşturuldu</p>
        </div>
      </div>

      <div className="glass-card p-6 space-y-4">
        {sentences.length > 0 ? (
          sentences.map((sentence, i) => (
            <div key={i} className="flex gap-4 items-start group">
              <div className="w-7 h-7 flex-shrink-0 rounded-lg bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-xs font-bold text-brand-400 group-hover:bg-brand-600/40 transition-colors duration-200">
                {i + 1}
              </div>
              <p className="text-slate-200 leading-relaxed pt-0.5">{sentence.trim()}</p>
            </div>
          ))
        ) : (
          <p className="text-slate-400 italic">Özet bulunamadı.</p>
        )}
      </div>

      {/* Word count badge */}
      <div className="flex items-center gap-2">
        <span className="px-3 py-1 bg-brand-600/20 border border-brand-500/30 rounded-full text-xs text-brand-400 font-medium">
          📝 {summary?.split(/\s+/).length ?? 0} kelime
        </span>
        <span className="px-3 py-1 bg-purple-600/20 border border-purple-500/30 rounded-full text-xs text-purple-400 font-medium">
          📄 {sentences.length} cümle
        </span>
      </div>
    </div>
  )
}
