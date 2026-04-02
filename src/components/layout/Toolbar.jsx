import { Undo2, Redo2, Eye, Box, FileText, PanelLeft } from 'lucide-react'
import { useStore } from '../../stores/useStore'

export default function Toolbar() {
  const viewMode = useStore(s => s.viewMode)
  const setViewMode = useStore(s => s.setViewMode)
  const undo = useStore(s => s.undo)
  const redo = useStore(s => s.redo)
  const catalogOpen = useStore(s => s.ui.catalogOpen)
  const toggleCatalog = useStore(s => s.toggleCatalog)
  const generateQuote = useStore(s => s.generateQuote)
  const setPage = useStore(s => s.setPage)

  return (
    <div className="h-14 bg-white border-b border-king-stone flex items-center justify-between px-4 md:px-6 gap-4 shrink-0">
      {/* Left: Logo */}
      <button onClick={() => setPage('welcome')} className="flex flex-col min-w-fit cursor-pointer">
        <span className="text-base md:text-lg font-light tracking-tight text-king-dark">
          KING <span className="font-semibold">LIVING</span>
        </span>
        <span className="text-[10px] text-king-accent tracking-[0.2em] uppercase">Space Planner</span>
      </button>

      {/* Center: View Toggle */}
      <div className="flex items-center gap-1 bg-king-bg rounded-full p-0.5">
        <button
          onClick={() => setViewMode('3d')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
            viewMode === '3d'
              ? 'bg-white text-king-dark shadow-sm'
              : 'text-king-warm hover:text-king-charcoal'
          }`}
        >
          <Box size={14} />
          3D
        </button>
        <button
          onClick={() => setViewMode('2d')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
            viewMode === '2d'
              ? 'bg-white text-king-dark shadow-sm'
              : 'text-king-warm hover:text-king-charcoal'
          }`}
        >
          <Eye size={14} />
          2D
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1 md:gap-2">
        <button
          onClick={undo}
          className="p-2 text-king-warm hover:text-king-dark hover:bg-king-bg rounded-lg transition-colors cursor-pointer"
          title="Undo"
        >
          <Undo2 size={16} />
        </button>
        <button
          onClick={redo}
          className="p-2 text-king-warm hover:text-king-dark hover:bg-king-bg rounded-lg transition-colors cursor-pointer"
          title="Redo"
        >
          <Redo2 size={16} />
        </button>
        <button
          onClick={toggleCatalog}
          className={`hidden md:flex px-3 py-1.5 rounded-lg text-xs font-medium transition-all items-center gap-1.5 cursor-pointer ${
            catalogOpen
              ? 'bg-king-bg text-king-dark'
              : 'text-king-warm hover:text-king-dark hover:bg-king-bg'
          }`}
        >
          <PanelLeft size={14} />
          Catalog
        </button>
        <button
          onClick={generateQuote}
          className="px-3 md:px-4 py-1.5 bg-king-dark text-white rounded-lg text-xs font-medium hover:bg-king-navy transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <FileText size={14} />
          <span className="hidden sm:inline">Quote</span>
        </button>
      </div>
    </div>
  )
}
