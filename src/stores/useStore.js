import { create } from 'zustand'
import { getProductById } from '../data/products'

// Find a position that keeps the item at least `gap` metres from walls and other furniture
function findSafePosition(product, room, existingFurniture, gap = 0.1) {
  const pw = product.width / 1000
  const pd = product.depth / 1000

  // Check if a candidate position collides with existing furniture
  const collides = (x, z) => {
    for (const f of existingFurniture) {
      const op = getProductById(f.productId)
      if (!op) continue
      const opw = op.width / 1000
      const opd = op.depth / 1000
      // Axis-aligned overlap check with gap
      const overlapX = x < f.position.x + opw + gap && x + pw + gap > f.position.x
      const overlapZ = z < f.position.z + opd + gap && z + pd + gap > f.position.z
      if (overlapX && overlapZ) return true
    }
    return false
  }

  // Try centre of room first
  const cx = (room.width - pw) / 2
  const cz = (room.depth - pd) / 2
  if (!collides(cx, cz)) return { x: Math.round(cx * 20) / 20, z: Math.round(cz * 20) / 20 }

  // Scan positions on a grid, starting near the centre and spiralling out
  const step = 0.25
  for (let r = 1; r < 40; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue // only perimeter
        const x = cx + dx * step
        const z = cz + dz * step
        // Must be inside room with gap from walls
        if (x < gap || z < gap || x + pw > room.width - gap || z + pd > room.depth - gap) continue
        if (!collides(x, z)) return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 }
      }
    }
  }

  // Fallback — gap from walls
  return { x: gap, z: gap }
}

export const useStore = create((set, get) => ({
  // Room
  room: { width: 5, depth: 4, height: 2.7, roomType: 'living' },
  setRoom: (room) => set(s => ({ room: { ...s.room, ...room } })),

  // Furniture
  furniture: [],
  addFurniture: (product) => {
    const { room, furniture } = get()
    const pos = findSafePosition(product, room, furniture)
    set(s => ({
      furniture: [...s.furniture, {
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: product.id,
        position: { x: pos.x, y: 0, z: pos.z },
        rotation: 0,
        config: { fabric: null, timber: 'timber-oak', feet: 'feet-standard' },
      }],
    }))
  },
  removeFurniture: (id) => set(s => ({
    furniture: s.furniture.filter(f => f.id !== id),
    selectedItem: s.selectedItem === id ? null : s.selectedItem,
  })),
  updateFurniturePosition: (id, position) => set(s => ({
    furniture: s.furniture.map(f => f.id === id ? { ...f, position } : f),
  })),
  updateFurnitureRotation: (id, rotation) => set(s => ({
    furniture: s.furniture.map(f => f.id === id ? { ...f, rotation } : f),
  })),
  updateFurnitureConfig: (id, config) => set(s => ({
    furniture: s.furniture.map(f => f.id === id ? { ...f, config: { ...f.config, ...config } } : f),
  })),

  // Selection
  selectedItem: null,
  selectItem: (id) => set(s => ({
    selectedItem: id,
    ui: { ...s.ui, catalogOpen: id ? false : true },
  })),

  // View
  viewMode: '3d',
  setViewMode: (mode) => set({ viewMode: mode }),

  // Quiz
  quiz: { answers: {}, profile: null, completed: false },
  setQuizAnswer: (qId, optId) => set(s => ({
    quiz: { ...s.quiz, answers: { ...s.quiz.answers, [qId]: optId } },
  })),
  setQuizProfile: (profile) => set(s => ({ quiz: { ...s.quiz, profile } })),
  setQuizCompleted: (completed) => set(s => ({ quiz: { ...s.quiz, completed } })),

  // UI
  ui: { currentPage: 'welcome', catalogOpen: true, configOpen: false, showProximityWarnings: true },
  setPage: (page) => set(s => ({ ui: { ...s.ui, currentPage: page } })),
  toggleCatalog: () => set(s => ({ ui: { ...s.ui, catalogOpen: !s.ui.catalogOpen } })),
  toggleProximityWarnings: () => set(s => ({ ui: { ...s.ui, showProximityWarnings: !s.ui.showProximityWarnings } })),

  // Undo/Redo
  _history: [],
  _future: [],
  _saveHistory: () => {
    const { furniture, _history } = get()
    set({ _history: [..._history.slice(-29), JSON.parse(JSON.stringify(furniture))], _future: [] })
  },
  undo: () => {
    const { _history, furniture, _future } = get()
    if (_history.length === 0) return
    const prev = _history[_history.length - 1]
    set({ furniture: prev, _history: _history.slice(0, -1), _future: [JSON.parse(JSON.stringify(furniture)), ..._future] })
  },
  redo: () => {
    const { _future, furniture, _history } = get()
    if (_future.length === 0) return
    const next = _future[0]
    set({ furniture: next, _future: _future.slice(1), _history: [..._history, JSON.parse(JSON.stringify(furniture))] })
  },

  // Quote
  generateQuote: () => {
    const s = get()
    set({ ui: { ...s.ui, currentPage: 'quote' } })
  },
}))

export default useStore
