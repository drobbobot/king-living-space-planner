import { useState, useMemo } from 'react'
import { Search, Plus } from 'lucide-react'
import { useStore } from '../../stores/useStore'
import { JASPER_PACKAGES, MODULES } from '../../data/products'
import ProductThumbnail3D from './ProductThumbnail3D'

const TABS = ['Packages', 'Modules']

export default function ProductCatalog({ onSelect }) {
  const [activeTab, setActiveTab] = useState('Packages')
  const [searchQuery, setSearchQuery] = useState('')
  const addFurniture = useStore(s => s.addFurniture)
  const _saveHistory = useStore(s => s._saveHistory)

  const products = useMemo(() => {
    let items = activeTab === 'Packages' ? JASPER_PACKAGES : MODULES

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      items = items.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      )
    }

    return items
  }, [activeTab, searchQuery])

  const handleAdd = (product) => {
    _saveHistory()
    // addFurniture expects a product object with an `id` field — it handles positioning internally
    addFurniture(product)
    onSelect?.()
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Search */}
      <div className="p-3 border-b border-king-stone">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-king-warm" />
          <input
            type="text"
            placeholder="Search Jasper..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-king-stone rounded-lg text-sm focus:outline-none focus:border-king-accent bg-king-bg"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-king-stone px-3">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === tab
                ? 'text-king-dark border-king-accent'
                : 'text-king-warm hover:text-king-charcoal border-transparent'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Products */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {products.length > 0 ? (
          products.map(product => (
            <div
              key={product.id}
              className="border border-king-stone rounded-lg p-3 hover:border-king-warm transition-all"
            >
              {/* Product 3D thumbnail */}
              <ProductThumbnail3D modelFile={product.modelFile} />

              <h3 className="font-medium text-king-dark text-sm">{product.name}</h3>
              <p className="text-[11px] text-king-warm mt-0.5 leading-relaxed">{product.description}</p>

              {/* Dimensions */}
              <p className="text-[10px] text-king-warm mt-1">
                {product.width}mm × {product.depth}mm
              </p>

              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-semibold text-king-accent">
                  From ${product.basePrice.toLocaleString()}
                </span>
                <button
                  onClick={() => handleAdd(product)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-king-dark text-white rounded-lg text-xs font-medium hover:bg-king-navy transition-colors cursor-pointer"
                >
                  <Plus size={12} />
                  Add
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-king-warm text-sm">No products found</p>
          </div>
        )}
      </div>
    </div>
  )
}
