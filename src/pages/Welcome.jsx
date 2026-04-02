import { useStore } from '../stores/useStore'
import { ArrowRight, Ruler, Palette, MessageSquare } from 'lucide-react'

export default function Welcome() {
  const setPage = useStore(s => s.setPage)

  return (
    <div className="h-full flex flex-col items-center justify-center bg-king-bg px-6">
      <div className="max-w-lg w-full text-center">
        {/* Logo */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-light tracking-tight text-king-dark">
            KING <span className="font-semibold">LIVING</span>
          </h1>
          <p className="text-king-accent text-sm tracking-[0.3em] mt-1 uppercase">Space Planner</p>
        </div>

        {/* Hero text */}
        <h2 className="text-2xl md:text-3xl font-light text-king-charcoal leading-relaxed mb-4">
          Design your space with confidence
        </h2>
        <p className="text-king-accent text-base leading-relaxed mb-12 max-w-md mx-auto">
          Visualise the legendary Jasper sofa in your room. Configure, customise, and connect with our design experts.
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {[
            { icon: Ruler, label: 'Plan Your Room' },
            { icon: Palette, label: 'Configure Jasper' },
            { icon: MessageSquare, label: 'Expert Guidance' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-king-stone text-sm text-king-charcoal">
              <Icon size={16} className="text-king-accent" />
              {label}
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => setPage('roomSetup')}
          className="inline-flex items-center gap-2 px-8 py-4 bg-king-dark text-white rounded-lg text-base font-medium hover:bg-king-navy transition-colors cursor-pointer"
        >
          Start Creating
          <ArrowRight size={18} />
        </button>

        <p className="mt-6 text-xs text-king-warm">
          No account needed. Your design stays private.
        </p>
      </div>

      {/* King Difference subtle footer */}
      <div className="absolute bottom-8 flex gap-8 text-xs text-king-warm">
        <span>25 Year Steel Frame Warranty</span>
        <span className="hidden md:inline">|</span>
        <span className="hidden md:inline">Australian Designed</span>
        <span className="hidden md:inline">|</span>
        <span className="hidden md:inline">Modular & Recoverable</span>
      </div>
    </div>
  )
}
