import { useState } from 'react'
import { useStore } from '../stores/useStore'
import Canvas3D from '../components/canvas/Canvas3D'
import Canvas2D from '../components/canvas/Canvas2D'
import ProductCatalog from '../components/catalog/ProductCatalog'
import ConfigurationPanel from '../components/configuration/ConfigurationPanel'
import Toolbar from '../components/layout/Toolbar'
import StyleProfileBanner from '../components/common/StyleProfileBanner'
import { Menu, X } from 'lucide-react'

export default function Planner() {
  const { viewMode, ui, selectedItem, toggleCatalog } = useStore()
  const [mobilePanel, setMobilePanel] = useState(null) // 'catalog' | 'config' | null

  return (
    <div className="h-full flex flex-col bg-king-bg">
      {/* Top toolbar */}
      <Toolbar />

      {/* Style profile banner */}
      <StyleProfileBanner />

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Canvas area — always fills entire width */}
        <div className="flex-1 relative">
          {/* Catalog sidebar — desktop overlay */}
          {ui.catalogOpen && (
            <div className="hidden md:flex flex-col w-72 absolute left-0 top-0 bottom-0 z-20 border-r border-king-stone bg-white shadow-lg overflow-y-auto">
              <ProductCatalog />
            </div>
          )}
          {viewMode === '3d' ? <Canvas3D /> : <Canvas2D />}

          {/* Mobile FAB for catalog */}
          <button
            onClick={() => setMobilePanel(mobilePanel === 'catalog' ? null : 'catalog')}
            className="md:hidden absolute bottom-20 left-4 z-20 w-12 h-12 bg-king-dark text-white rounded-full flex items-center justify-center shadow-lg cursor-pointer"
          >
            {mobilePanel === 'catalog' ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Configuration panel — desktop (overlay so canvas doesn't resize) */}
        {selectedItem && (
          <div className="hidden md:flex flex-col w-80 absolute right-0 top-0 bottom-0 z-20 border-l border-king-stone bg-white overflow-y-auto overflow-x-hidden shadow-lg">
            <ConfigurationPanel />
          </div>
        )}

        {/* Mobile bottom sheet — catalog */}
        {mobilePanel === 'catalog' && (
          <div className="md:hidden absolute inset-x-0 bottom-0 z-30 bg-white border-t border-king-stone rounded-t-2xl shadow-2xl max-h-[60vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white px-4 py-3 border-b border-king-stone flex items-center justify-between">
              <h3 className="font-medium text-king-dark">Products</h3>
              <button onClick={() => setMobilePanel(null)} className="text-king-accent cursor-pointer"><X size={20} /></button>
            </div>
            <ProductCatalog onSelect={() => setMobilePanel(null)} />
          </div>
        )}

        {/* Mobile bottom sheet — config */}
        {selectedItem && mobilePanel !== 'catalog' && (
          <div className="md:hidden absolute inset-x-0 bottom-0 z-30 bg-white border-t border-king-stone rounded-t-2xl shadow-2xl max-h-[70vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-4 py-3 border-b border-king-stone flex items-center justify-between">
              <h3 className="font-medium text-king-dark">Configure</h3>
              <button onClick={() => useStore.getState().selectItem(null)} className="text-king-accent cursor-pointer"><X size={20} /></button>
            </div>
            <ConfigurationPanel />
          </div>
        )}
      </div>
    </div>
  )
}
