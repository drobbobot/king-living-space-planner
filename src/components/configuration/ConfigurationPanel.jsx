import { useState, useMemo } from 'react'
import { Trash2, ChevronDown, RotateCw } from 'lucide-react'
import { useStore } from '../../stores/useStore'
import { getProductById, FABRIC_COLLECTIONS, TIMBER_FINISHES, FEET_OPTIONS, MODULES } from '../../data/products'

const KING_DIFFERENCE = [
  { title: 'Steel Frame', description: 'Built to last 25+ years with our signature steel frame construction.', icon: '🔒' },
  { title: 'Removable Covers', description: 'Covers are removable and replaceable — your sofa evolves with you.', icon: '♻️' },
  { title: 'Modular Design', description: 'Every module connects seamlessly — reconfigure as your life changes.', icon: '🧩' },
]

function Section({ title, expanded, onToggle, children }) {
  return (
    <div className="border-b border-king-stone last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-king-bg transition-colors cursor-pointer"
      >
        <h3 className="font-medium text-sm text-king-dark">{title}</h3>
        <ChevronDown
          size={16}
          className={`text-king-warm transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {children}
        </div>
      )}
    </div>
  )
}

export default function ConfigurationPanel() {
  const [sections, setSections] = useState({
    modules: true,
    materials: true,
    pricing: true,
    difference: false,
  })

  const selectedItem = useStore(s => s.selectedItem)
  const furniture = useStore(s => s.furniture)
  const updateFurnitureConfig = useStore(s => s.updateFurnitureConfig)
  const updateFurnitureRotation = useStore(s => s.updateFurnitureRotation)
  const removeFurniture = useStore(s => s.removeFurniture)

  const item = useMemo(() => {
    if (!selectedItem) return null
    return furniture.find(f => f.id === selectedItem)
  }, [selectedItem, furniture])

  const product = useMemo(() => {
    if (!item) return null
    return getProductById(item.productId)
  }, [item])

  // Find current fabric details
  const fabricInfo = useMemo(() => {
    if (!item?.config?.fabric) return null
    for (const collection of FABRIC_COLLECTIONS) {
      const fabric = collection.fabrics.find(f => f.id === item.config.fabric)
      if (fabric) return { collection, fabric }
    }
    return null
  }, [item?.config?.fabric])

  // Calculate pricing
  const pricing = useMemo(() => {
    if (!product) return { base: 0, fabricSurcharge: 0, total: 0 }
    const base = product.basePrice
    const moduleCount = product.modules?.length || 1
    const fabricSurcharge = fabricInfo ? fabricInfo.collection.pricePerModule * moduleCount : 0
    return { base, fabricSurcharge, total: base + fabricSurcharge }
  }, [product, fabricInfo])

  if (!item || !product) return null

  const toggle = (s) => setSections(prev => ({ ...prev, [s]: !prev[s] }))

  const handleRotate = () => {
    updateFurnitureRotation(item.id, (item.rotation || 0) + Math.PI / 4)
  }

  // Get current selected collection for expanded swatch view
  const [selectedCollection, setSelectedCollection] = useState(null)

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-king-stone">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-sm text-king-dark">{product.name}</h2>
            <p className="text-xs text-king-warm mt-0.5">{product.description}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleRotate}
              className="p-2 text-king-warm hover:text-king-dark hover:bg-king-bg rounded-lg transition-colors cursor-pointer"
              title="Rotate 45°"
            >
              <RotateCw size={16} />
            </button>
            <button
              onClick={() => removeFurniture(item.id)}
              className="p-2 text-king-danger hover:bg-king-bg rounded-lg transition-colors cursor-pointer"
              title="Remove item"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Module Info */}
        {product.modules && (
          <Section title="Modules" expanded={sections.modules} onToggle={() => toggle('modules')}>
            <div className="flex flex-wrap gap-1.5">
              {product.modules.map((modId, idx) => {
                const mod = MODULES.find(m => m.id === modId)
                return (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-king-sand text-king-dark rounded-full text-xs font-medium"
                  >
                    {mod?.name || modId}
                  </span>
                )
              })}
            </div>
            <p className="text-xs text-king-warm">
              {product.width}mm W × {product.depth}mm D × {product.height}mm H
            </p>
          </Section>
        )}

        {/* Materials & Finish */}
        <Section title="Material & Finish" expanded={sections.materials} onToggle={() => toggle('materials')}>
          <div className="space-y-4">
            {/* Fabric Collections */}
            <div>
              <label className="block text-xs font-medium text-king-charcoal mb-2 uppercase tracking-wider">
                Fabric Collection
              </label>
              <div className="space-y-1.5">
                {FABRIC_COLLECTIONS.map(collection => {
                  const isActive = fabricInfo?.collection.id === collection.id
                  const isExpanded = selectedCollection === collection.id
                  return (
                    <div key={collection.id}>
                      <button
                        onClick={() => setSelectedCollection(isExpanded ? null : collection.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-king-sand border border-king-accent'
                            : 'bg-white border border-king-stone hover:border-king-warm'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {collection.fabrics.slice(0, 4).map(f => (
                              <div
                                key={f.id}
                                className="w-5 h-5 rounded-full border border-white"
                                style={{ backgroundColor: f.color }}
                              />
                            ))}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-king-dark">{collection.name}</p>
                            <p className="text-[10px] text-king-warm">+${collection.pricePerModule}/module</p>
                          </div>
                        </div>
                        <ChevronDown size={14} className={`text-king-warm transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Expanded swatches */}
                      {isExpanded && (
                        <div className="grid grid-cols-4 gap-1.5 mt-2 ml-2">
                          {collection.fabrics.map(fabric => {
                            const isSel = item.config.fabric === fabric.id
                            return (
                              <button
                                key={fabric.id}
                                onClick={() => updateFurnitureConfig(item.id, { fabric: fabric.id })}
                                className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all cursor-pointer ${
                                  isSel ? 'ring-2 ring-king-accent bg-king-sand' : 'hover:bg-king-bg'
                                }`}
                              >
                                <div
                                  className={`w-7 h-7 rounded-full border-2 ${isSel ? 'border-king-accent' : 'border-king-stone'}`}
                                  style={{ backgroundColor: fabric.color }}
                                />
                                <span className="text-[10px] text-king-charcoal text-center leading-tight">
                                  {fabric.name}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              {fabricInfo && (
                <p className="text-xs text-king-accent mt-2">
                  Selected: {fabricInfo.collection.name} — {fabricInfo.fabric.name}
                </p>
              )}
            </div>

            {/* Timber Finishes */}
            <div>
              <label className="block text-xs font-medium text-king-charcoal mb-2 uppercase tracking-wider">
                Timber Finish
              </label>
              <div className="flex gap-2">
                {TIMBER_FINISHES.map(finish => {
                  const isSel = item.config.timber === finish.id
                  return (
                    <button
                      key={finish.id}
                      onClick={() => updateFurnitureConfig(item.id, { timber: finish.id })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                        isSel
                          ? 'bg-king-sand border border-king-accent text-king-dark font-medium'
                          : 'bg-white border border-king-stone text-king-charcoal hover:border-king-warm'
                      }`}
                    >
                      <div
                        className="w-4 h-4 rounded-full border border-king-stone"
                        style={{ backgroundColor: finish.color }}
                      />
                      <span className="text-xs">{finish.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Feet Options */}
            <div>
              <label className="block text-xs font-medium text-king-charcoal mb-2 uppercase tracking-wider">
                Feet
              </label>
              <div className="flex gap-2">
                {FEET_OPTIONS.map(feet => {
                  const isSel = item.config.feet === feet.id
                  return (
                    <button
                      key={feet.id}
                      onClick={() => updateFurnitureConfig(item.id, { feet: feet.id })}
                      className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        isSel
                          ? 'bg-king-dark text-white'
                          : 'bg-white border border-king-stone text-king-charcoal hover:border-king-warm'
                      }`}
                    >
                      {feet.name}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </Section>

        {/* Pricing */}
        <Section title="Pricing" expanded={sections.pricing} onToggle={() => toggle('pricing')}>
          <div className="bg-white rounded-lg border border-king-stone p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-king-warm">Base Price</span>
              <span className="font-medium text-king-dark">${pricing.base.toLocaleString()}</span>
            </div>
            {pricing.fabricSurcharge > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-king-warm">Fabric Surcharge</span>
                <span className="font-medium text-king-dark">+${pricing.fabricSurcharge.toLocaleString()}</span>
              </div>
            )}
            <div className="border-t border-king-stone pt-2 flex justify-between">
              <span className="text-sm font-semibold text-king-dark">Total</span>
              <span className="text-lg font-bold text-king-accent">${pricing.total.toLocaleString()}</span>
            </div>
          </div>
        </Section>

        {/* King Difference */}
        <Section title="The King Difference" expanded={sections.difference} onToggle={() => toggle('difference')}>
          <div className="space-y-2">
            {KING_DIFFERENCE.map((feature, idx) => (
              <div key={idx} className="p-3 bg-white rounded-lg border border-king-stone">
                <div className="flex items-start gap-2">
                  <span className="text-lg">{feature.icon}</span>
                  <div>
                    <h4 className="font-medium text-king-dark text-xs">{feature.title}</h4>
                    <p className="text-[11px] text-king-warm leading-relaxed mt-0.5">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}
