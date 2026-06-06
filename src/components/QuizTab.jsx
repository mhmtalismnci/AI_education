import { useState } from 'react'

const OPTION_KEYS = ['A', 'B', 'C', 'D']

const OPTION_COLORS = {
  correct: 'border-emerald-500/70 bg-emerald-500/10 text-emerald-300',
  wrong: 'border-red-500/70 bg-red-500/10 text-red-300',
  default: 'border-white/15 bg-white/5 text-slate-300 hover:border-brand-500/50 hover:bg-brand-900/30 hover:text-white',
  disabled: 'border-white/10 bg-white/5 text-slate-500 cursor-not-allowed',
}

function QuizQuestion({ question, options, correct_answer, explanation, index, onAnswer }) {
  const [selected, setSelected] = useState(null)

  const handleSelect = (key) => {
    if (selected !== null) return
    setSelected(key)
    onAnswer(key === correct_answer)
  }

  const getOptionStyle = (key) => {
    if (selected === null) return OPTION_COLORS.default
    if (key === correct_answer) return OPTION_COLORS.correct
    if (key === selected) return OPTION_COLORS.wrong
    return OPTION_COLORS.disabled
  }

  const isCorrect = selected !== null && selected === correct_answer

  return (
    <div className="glass-card p-6 space-y-5 animate-slide-up">
      {/* Question header */}
      <div className="flex items-start gap-4">
        <div className={`
          w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center text-sm font-bold transition-colors duration-300
          ${selected === null
            ? 'bg-brand-600/30 border border-brand-500/40 text-brand-400'
            : isCorrect
              ? 'bg-emerald-600/30 border border-emerald-500/50 text-emerald-400'
              : 'bg-red-600/30 border border-red-500/50 text-red-400'
          }
        `}>
          {index + 1}
        </div>
        <p className="text-white font-medium leading-relaxed pt-0.5">{question}</p>
      </div>

      {/* Options */}
      <div className="space-y-2.5 ml-[52px]">
        {OPTION_KEYS.map(key => (
          <button
            key={key}
            onClick={() => handleSelect(key)}
            disabled={selected !== null && key !== correct_answer && key !== selected}
            className={`
              w-full flex items-center gap-3 px-4 py-3 rounded-xl border
              text-left text-sm font-medium transition-all duration-200
              ${getOptionStyle(key)}
            `}
          >
            <span className={`
              w-7 h-7 flex-shrink-0 rounded-lg flex items-center justify-center text-xs font-bold border
              transition-all duration-200
              ${selected === null
                ? 'border-white/20 bg-white/5'
                : key === correct_answer
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                  : key === selected
                    ? 'border-red-500 bg-red-500/20 text-red-300'
                    : 'border-white/10 bg-white/5 text-slate-500'
              }
            `}>
              {key}
            </span>
            <span>{options[key]}</span>
            {selected !== null && key === correct_answer && (
              <span className="ml-auto text-emerald-400 text-base">✓</span>
            )}
            {selected === key && key !== correct_answer && (
              <span className="ml-auto text-red-400 text-base">✗</span>
            )}
          </button>
        ))}
      </div>

      {/* Explanation — revealed after answer */}
      {selected !== null && (
        <div className={`
          ml-[52px] p-4 rounded-xl border transition-all duration-400 animate-slide-up
          ${isCorrect
            ? 'bg-emerald-900/20 border-emerald-500/30'
            : 'bg-amber-900/20 border-amber-500/30'
          }
        `}>
          <div className="flex items-start gap-2">
            <span className="text-base flex-shrink-0">{isCorrect ? '🎉' : '💡'}</span>
            <div>
              <p className={`text-xs font-semibold mb-1 ${isCorrect ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isCorrect ? 'Doğru!' : `Yanlış. Doğru cevap: ${correct_answer}`}
              </p>
              <p className="text-slate-300 text-sm leading-relaxed">{explanation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function QuizTab({ quiz }) {
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)

  const handleAnswer = (index, isCorrect) => {
    setAnswers(prev => ({ ...prev, [index]: isCorrect }))
  }

  const answeredCount = Object.keys(answers).length
  const correctCount = Object.values(answers).filter(Boolean).length
  const totalCount = quiz?.length ?? 0
  const allAnswered = answeredCount === totalCount && totalCount > 0

  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0

  const getScoreColor = () => {
    if (scorePercent >= 80) return 'text-emerald-400'
    if (scorePercent >= 60) return 'text-amber-400'
    return 'text-red-400'
  }

  const handleReset = () => {
    setAnswers({})
    setShowResult(false)
  }

  if (!quiz || quiz.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <span className="text-4xl">📝</span>
        <p className="mt-3">Test soruları bulunamadı.</p>
      </div>
    )
  }

  return (
    <div className="animate-slide-up space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 flex items-center justify-center border border-brand-500/30">
            <span className="text-lg">📝</span>
          </div>
          <div>
            <h2 className="text-white font-bold text-xl">Anlama Testi</h2>
            <p className="text-slate-400 text-sm">{totalCount} soru • {answeredCount} cevaplandı</p>
          </div>
        </div>

        {/* Live score */}
        {answeredCount > 0 && (
          <div className="glass-card px-4 py-2 text-center">
            <p className={`text-xl font-bold ${getScoreColor()}`}>
              {correctCount}/{answeredCount}
            </p>
            <p className="text-slate-400 text-xs">Doğru</p>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full transition-all duration-500"
          style={{ width: `${(answeredCount / totalCount) * 100}%` }}
        />
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {quiz.map((q, i) => (
          <QuizQuestion
            key={i}
            index={i}
            question={q.question}
            options={q.options}
            correct_answer={q.correct_answer}
            explanation={q.explanation}
            onAnswer={(isCorrect) => handleAnswer(i, isCorrect)}
          />
        ))}
      </div>

      {/* Final result */}
      {allAnswered && (
        <div className={`
          animate-slide-up glass-card p-8 text-center border
          ${scorePercent >= 80
            ? 'border-emerald-500/40 bg-emerald-900/10'
            : scorePercent >= 60
              ? 'border-amber-500/40 bg-amber-900/10'
              : 'border-red-500/40 bg-red-900/10'
          }
        `}>
          <div className="text-5xl mb-4">
            {scorePercent >= 80 ? '🏆' : scorePercent >= 60 ? '👍' : '📖'}
          </div>
          <p className={`text-4xl font-bold mb-2 ${getScoreColor()}`}>
            %{scorePercent}
          </p>
          <p className="text-white font-semibold text-lg mb-1">
            {totalCount} sorudan {correctCount} doğru
          </p>
          <p className="text-slate-400 text-sm mb-6">
            {scorePercent >= 80
              ? 'Mükemmel! Konuya hakimsiniz.'
              : scorePercent >= 60
                ? 'İyi iş! Biraz daha pratik yapın.'
                : 'Konu anlatımını tekrar okuyun.'}
          </p>
          <button
            onClick={handleReset}
            className="btn-primary"
          >
            Testi Tekrarla
          </button>
        </div>
      )}
    </div>
  )
}
