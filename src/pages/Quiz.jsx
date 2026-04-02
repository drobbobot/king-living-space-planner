import { useState } from 'react'
import { useStore } from '../stores/useStore'
import { quizQuestions, generateProfile } from '../data/quiz'
import { ArrowRight, ArrowLeft, Sparkles, SkipForward } from 'lucide-react'

export default function Quiz() {
  const { setQuizAnswer, setQuizProfile, setQuizCompleted, setPage } = useStore()
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})

  const question = quizQuestions[currentQ]
  const isLast = currentQ === quizQuestions.length - 1
  const selected = answers[question?.id]

  const handleSelect = (optionId) => {
    const newAnswers = { ...answers, [question.id]: optionId }
    setAnswers(newAnswers)
    setQuizAnswer(question.id, optionId)
  }

  const handleNext = () => {
    if (isLast) {
      const profile = generateProfile(answers)
      setQuizProfile(profile)
      setQuizCompleted(true)
      setPage('planner')
    } else {
      setCurrentQ(prev => prev + 1)
    }
  }

  const handleSkip = () => {
    setQuizProfile(generateProfile({}))
    setQuizCompleted(true)
    setPage('planner')
  }

  return (
    <div className="h-full flex flex-col items-center justify-center bg-king-bg px-6">
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => currentQ > 0 ? setCurrentQ(prev => prev - 1) : setPage('roomSetup')}
            className="flex items-center gap-1 text-sm text-king-accent hover:text-king-dark cursor-pointer"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button
            onClick={handleSkip}
            className="flex items-center gap-1 text-sm text-king-warm hover:text-king-accent cursor-pointer"
          >
            Skip quiz <SkipForward size={14} />
          </button>
        </div>

        {/* Progress */}
        <div className="flex gap-1.5 mb-8">
          {quizQuestions.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${
                i < currentQ ? 'bg-king-accent' : i === currentQ ? 'bg-king-dark' : 'bg-king-stone'
              }`}
            />
          ))}
        </div>

        {/* Question */}
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={20} className="text-king-gold" />
          <span className="text-xs text-king-accent uppercase tracking-wider">Know You</span>
        </div>
        <h2 className="text-2xl font-light text-king-dark mb-6">{question.title}</h2>

        {/* Options */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {question.options.map(opt => (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              className={`flex flex-col items-center gap-3 p-5 rounded-xl border text-center cursor-pointer transition-all ${
                selected === opt.id
                  ? 'border-king-accent bg-king-sand shadow-sm scale-[1.02]'
                  : 'border-king-stone bg-white hover:border-king-warm hover:shadow-sm'
              }`}
            >
              <span className="text-3xl">{opt.emoji}</span>
              <span className="text-sm font-medium text-king-dark">{opt.label}</span>
              <span className="text-xs text-king-accent leading-relaxed">{opt.description}</span>
            </button>
          ))}
        </div>

        {/* Next */}
        <button
          onClick={handleNext}
          disabled={!selected}
          className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg font-medium transition-all cursor-pointer ${
            selected
              ? 'bg-king-dark text-white hover:bg-king-navy'
              : 'bg-king-stone text-king-warm cursor-not-allowed'
          }`}
        >
          {isLast ? 'See My Profile' : 'Next'}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}
