import { useMemo } from 'react'
import { useStore } from '../stores/useStore'
import { getProductById, FABRIC_COLLECTIONS } from '../data/products'
import { ArrowLeft, Share2, Calendar, Download, CheckCircle } from 'lucide-react'

export default function QuoteSummary() {
  const { furniture, quiz, room, setPage } = useStore()

  const quoteItems = useMemo(() => {
    return furniture.map(item => {
      const product = getProductById(item.productId)
      if (!product) return null
      const fabricCollection = FABRIC_COLLECTIONS.find(c =>
        c.fabrics.some(f => f.id === item.config?.fabric)
      )
      const fabric = fabricCollection?.fabrics.find(f => f.id === item.config?.fabric)
      const fabricSurcharge = fabricCollection?.pricePerModule || 0
      const moduleCount = product.modules?.length || 1
      const totalFabricCost = fabricSurcharge * moduleCount
      const itemTotal = product.basePrice + totalFabricCost

      return {
        ...item,
        product,
        fabricName: fabric ? `${fabricCollection.name} — ${fabric.name}` : 'Standard',
        fabricSurcharge: totalFabricCost,
        total: itemTotal,
      }
    }).filter(Boolean)
  }, [furniture])

  const grandTotal = quoteItems.reduce((sum, item) => sum + item.total, 0)

  return (
    <div className="h-full overflow-y-auto bg-king-bg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Header */}
        <button onClick={() => setPage('planner')} className="flex items-center gap-1 text-sm text-king-accent mb-6 hover:text-king-dark cursor-pointer">
          <ArrowLeft size={16} /> Back to Planner
        </button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-light text-king-dark">Your Design Quote</h1>
            <p className="text-sm text-king-accent mt-1">
              {quoteItems.length} item{quoteItems.length !== 1 ? 's' : ''} · {room.width}m × {room.depth}m {room.roomType} room
            </p>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle size={20} className="text-king-success" />
            <span className="text-sm text-king-success font-medium">Quote Ready</span>
          </div>
        </div>

        {/* Style profile */}
        {quiz.profile && (
          <div className="bg-king-sand rounded-lg p-4 mb-6 flex items-center gap-3">
            <span className="text-2xl">{quiz.profile.emoji}</span>
            <div>
              <p className="text-sm font-medium text-king-dark">{quiz.profile.name}</p>
              <p className="text-xs text-king-accent">{quiz.profile.description}</p>
            </div>
          </div>
        )}

        {/* Quote items */}
        <div className="bg-white rounded-xl border border-king-stone overflow-hidden mb-6">
          <div className="px-4 py-3 bg-king-sand border-b border-king-stone">
            <h3 className="text-sm font-medium text-king-dark">Items</h3>
          </div>
          {quoteItems.length === 0 ? (
            <div className="px-4 py-8 text-center text-king-warm text-sm">
              No items in your design yet. Go back to add furniture.
            </div>
          ) : (
            <div className="divide-y divide-king-stone">
              {quoteItems.map((item, i) => (
                <div key={item.id} className="px-4 py-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-king-dark">{item.product.name}</h4>
                      <p className="text-xs text-king-accent mt-1">
                        {item.product.width}mm × {item.product.depth}mm · {item.fabricName}
                      </p>
                      {item.config?.timber && (
                        <p className="text-xs text-king-accent">Timber: {item.config.timber}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-king-dark">${item.total.toLocaleString()}</p>
                      {item.fabricSurcharge > 0 && (
                        <p className="text-xs text-king-accent">incl. ${item.fabricSurcharge} fabric</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Total */}
          <div className="px-4 py-4 bg-king-sand border-t border-king-stone flex justify-between items-center">
            <span className="text-sm font-medium text-king-dark">Estimated Total</span>
            <span className="text-lg font-semibold text-king-dark">${grandTotal.toLocaleString()}</span>
          </div>
        </div>

        {/* Delivery estimate */}
        <div className="bg-white rounded-xl border border-king-stone p-4 mb-6">
          <h3 className="text-sm font-medium text-king-dark mb-2">Estimated Delivery</h3>
          <p className="text-sm text-king-accent">
            Metro delivery: <span className="text-king-dark font-medium">8–10 weeks</span> from order confirmation.
            Made to order with your selected finishes.
          </p>
        </div>

        {/* King Difference */}
        <div className="bg-white rounded-xl border border-king-stone p-4 mb-8">
          <h3 className="text-sm font-medium text-king-dark mb-3">Included with every King piece</h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '25 Year Warranty', desc: 'Steel frame guarantee' },
              { label: 'Removable Covers', desc: 'Replace or recover anytime' },
              { label: 'Modular Design', desc: 'Reconfigure as life changes' },
            ].map(item => (
              <div key={item.label} className="text-center">
                <p className="text-xs font-medium text-king-dark">{item.label}</p>
                <p className="text-xs text-king-accent mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setPage('booking')}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-king-dark text-white rounded-lg font-medium hover:bg-king-navy cursor-pointer"
          >
            <Calendar size={18} />
            Book a Consultation
          </button>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href)
              alert('Design link copied to clipboard')
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-king-stone bg-white text-king-dark rounded-lg font-medium hover:bg-king-sand cursor-pointer"
          >
            <Share2 size={18} />
            Share Design
          </button>
        </div>
      </div>
    </div>
  )
}
