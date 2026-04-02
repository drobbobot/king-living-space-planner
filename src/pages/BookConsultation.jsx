import { useState } from 'react'
import { useStore } from '../stores/useStore'
import { STORES } from '../data/stores'
import { ArrowLeft, MapPin, Clock, CheckCircle, Calendar } from 'lucide-react'

export default function BookConsultation() {
  const setPage = useStore(s => s.setPage)
  const [selectedStore, setSelectedStore] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [booked, setBooked] = useState(false)

  const store = STORES.find(s => s.id === selectedStore)

  const handleBook = () => {
    setBooked(true)
  }

  if (booked) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-king-bg px-6">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 bg-king-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-king-success" />
          </div>
          <h1 className="text-2xl font-light text-king-dark mb-3">Consultation Booked</h1>
          <p className="text-sm text-king-accent mb-2">
            {store?.name} · {selectedSlot}
          </p>
          <p className="text-sm text-king-accent mb-8">
            We'll have your design ready when you arrive. A confirmation has been sent to your email.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setPage('planner')}
              className="px-6 py-3 bg-king-dark text-white rounded-lg font-medium hover:bg-king-navy cursor-pointer"
            >
              Back to Planner
            </button>
            <button
              onClick={() => setPage('consultant')}
              className="px-6 py-3 border border-king-stone text-king-dark rounded-lg font-medium hover:bg-king-sand cursor-pointer"
            >
              View Consultant Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto bg-king-bg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <button onClick={() => setPage('quote')} className="flex items-center gap-1 text-sm text-king-accent mb-6 hover:text-king-dark cursor-pointer">
          <ArrowLeft size={16} /> Back to Quote
        </button>

        <h1 className="text-2xl font-light text-king-dark mb-2">Book a Consultation</h1>
        <p className="text-sm text-king-accent mb-8">
          Meet with a King Living design expert. They'll have your design ready to discuss.
        </p>

        {/* Store selection */}
        <h2 className="text-sm font-medium text-king-dark mb-3">Select a showroom</h2>
        <div className="grid gap-3 mb-8">
          {STORES.map(s => (
            <button
              key={s.id}
              onClick={() => { setSelectedStore(s.id); setSelectedSlot(null) }}
              className={`flex items-start gap-3 p-4 rounded-xl border text-left cursor-pointer transition-all ${
                selectedStore === s.id
                  ? 'border-king-accent bg-king-sand'
                  : 'border-king-stone bg-white hover:border-king-warm'
              }`}
            >
              <MapPin size={18} className="text-king-accent mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-king-dark">{s.name}</p>
                <p className="text-xs text-king-accent mt-0.5">{s.address}</p>
                <p className="text-xs text-king-warm mt-0.5">{s.hours}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Time slots */}
        {store && (
          <>
            <h2 className="text-sm font-medium text-king-dark mb-3">
              <Calendar size={14} className="inline mr-1" />
              Available times at {store.name}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-8">
              {store.slots.map(slot => (
                <button
                  key={slot}
                  onClick={() => setSelectedSlot(slot)}
                  className={`px-3 py-2.5 rounded-lg border text-sm text-center cursor-pointer ${
                    selectedSlot === slot
                      ? 'border-king-accent bg-king-sand text-king-dark font-medium'
                      : 'border-king-stone bg-white text-king-charcoal hover:border-king-warm'
                  }`}
                >
                  <Clock size={12} className="inline mr-1" />
                  {slot}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Confirm */}
        <button
          onClick={handleBook}
          disabled={!selectedStore || !selectedSlot}
          className={`w-full py-3.5 rounded-lg font-medium cursor-pointer ${
            selectedStore && selectedSlot
              ? 'bg-king-dark text-white hover:bg-king-navy'
              : 'bg-king-stone text-king-warm cursor-not-allowed'
          }`}
        >
          Confirm Booking
        </button>
      </div>
    </div>
  )
}
