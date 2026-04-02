import { useState } from 'react'
import { X } from 'lucide-react'
import { useStore } from '../../stores/useStore'

export default function StyleProfileBanner() {
  const [dismissed, setDismissed] = useState(false)
  const quiz = useStore(s => s.quiz)

  if (!quiz.completed || dismissed || !quiz.profile) {
    return null;
  }

  const { emoji, name, description } = quiz.profile;

  return (
    <div className="bg-king-sand border-b border-king-stone px-6 py-2 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{emoji}</span>
        <div>
          <p className="text-sm font-semibold text-king-dark">{name}</p>
          <p className="text-xs text-king-stone line-clamp-1">{description}</p>
        </div>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="p-1 text-king-stone hover:text-king-dark hover:bg-white rounded transition-colors"
        title="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
