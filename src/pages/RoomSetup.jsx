import { useState } from 'react'
import { useStore } from '../stores/useStore'
import { ArrowRight, ArrowLeft, Home, Maximize } from 'lucide-react'

const ROOM_TYPES = [
  { id: 'living', label: 'Living Room', icon: '🛋️' },
  { id: 'openPlan', label: 'Open Plan', icon: '🏠' },
  { id: 'media', label: 'Media Room', icon: '📺' },
  { id: 'study', label: 'Study', icon: '📚' },
]

export default function RoomSetup() {
  const { room, setRoom, setPage } = useStore()
  const [width, setWidth] = useState(room.width)
  const [depth, setDepth] = useState(room.depth)
  const [height, setHeight] = useState(room.height)
  const [roomType, setRoomType] = useState(room.roomType)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (width < 2 || width > 20) e.width = 'Width must be 2–20m'
    if (depth < 2 || depth > 20) e.depth = 'Depth must be 2–20m'
    if (height < 2 || height > 5) e.height = 'Height must be 2–5m'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleCreate = () => {
    if (!validate()) return
    setRoom({ width, depth, height, roomType })
    setPage('quiz')
  }

  const NumberInput = ({ label, value, onChange, unit, error, min, max, step = 0.1 }) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-king-charcoal">{label}</label>
      <div className="flex items-center gap-2">
        <div className={`flex-1 flex items-center border rounded-lg px-3 py-2.5 bg-white ${error ? 'border-king-danger' : 'border-king-stone'} focus-within:border-king-accent`}>
          <input
            type="number"
            value={value}
            onChange={e => onChange(parseFloat(e.target.value) || 0)}
            min={min}
            max={max}
            step={step}
            className="w-full outline-none text-base text-king-dark bg-transparent"
          />
          <span className="text-sm text-king-warm ml-2">{unit}</span>
        </div>
      </div>
      {error && <p className="text-xs text-king-danger">{error}</p>}
    </div>
  )

  return (
    <div className="h-full flex flex-col items-center justify-center bg-king-bg px-6">
      <div className="max-w-md w-full">
        {/* Back */}
        <button onClick={() => setPage('welcome')} className="flex items-center gap-1 text-sm text-king-accent mb-8 hover:text-king-dark cursor-pointer">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="flex items-center gap-3 mb-2">
          <Maximize size={24} className="text-king-accent" />
          <h1 className="text-2xl font-light text-king-dark">Set Up Your Room</h1>
        </div>
        <p className="text-sm text-king-accent mb-8">Enter your room dimensions. Don't worry, you can adjust later.</p>

        {/* Room type */}
        <div className="mb-6">
          <label className="text-sm font-medium text-king-charcoal mb-2 block">Room Type</label>
          <div className="grid grid-cols-2 gap-2">
            {ROOM_TYPES.map(t => (
              <button
                key={t.id}
                onClick={() => setRoomType(t.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-sm cursor-pointer ${
                  roomType === t.id
                    ? 'border-king-accent bg-king-sand text-king-dark font-medium'
                    : 'border-king-stone bg-white text-king-charcoal hover:border-king-warm'
                }`}
              >
                <span>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dimensions */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <NumberInput label="Width" value={width} onChange={setWidth} unit="m" error={errors.width} min={2} max={20} />
          <NumberInput label="Depth" value={depth} onChange={setDepth} unit="m" error={errors.depth} min={2} max={20} />
          <NumberInput label="Height" value={height} onChange={setHeight} unit="m" error={errors.height} min={2} max={5} />
        </div>

        {/* Preview hint */}
        <div className="bg-white border border-king-stone rounded-lg p-4 mb-8 flex items-center gap-3">
          <Home size={20} className="text-king-accent shrink-0" />
          <p className="text-sm text-king-accent">
            Your room: <span className="text-king-dark font-medium">{width}m × {depth}m × {height}m</span> — that's {(width * depth).toFixed(1)}m² of space to work with.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleCreate}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-king-dark text-white rounded-lg font-medium hover:bg-king-navy transition-colors cursor-pointer"
          >
            Create My Room
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
