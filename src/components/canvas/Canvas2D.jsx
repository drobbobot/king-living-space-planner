import { useRef, useEffect, useState } from 'react'
import { useStore } from '../../stores/useStore'
import { getProductById, FABRIC_COLLECTIONS } from '../../data/products'
import { renderTopDown } from '../../utils/topDownRenderer'

export default function Canvas2D() {
  const svgRef = useRef(null)
  const [scale, setScale] = useState(100)
  const [offset, setOffset] = useState({ x: 50, y: 50 })
  const [draggedItem, setDraggedItem] = useState(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [topDownImages, setTopDownImages] = useState({})

  const room = useStore(s => s.room)
  const furniture = useStore(s => s.furniture)
  const selectedItem = useStore(s => s.selectedItem)
  const viewMode = useStore(s => s.viewMode)
  const ui = useStore(s => s.ui)
  const selectItem = useStore(s => s.selectItem)
  const updateFurniturePosition = useStore(s => s.updateFurniturePosition)

  // Generate top-down images for furniture with 3D models
  useEffect(() => {
    furniture.forEach(item => {
      const product = getProductById(item.productId)
      if (!product?.modelFile) return
      let fabricColor = '#8B8B8B'
      if (item.config?.fabric) {
        for (const collection of FABRIC_COLLECTIONS) {
          const fabric = collection.fabrics.find(f => f.id === item.config.fabric)
          if (fabric) { fabricColor = fabric.color; break }
        }
      }
      const key = `${product.modelFile}|${fabricColor}`
      if (topDownImages[key]) return
      const dims = { w: product.width / 1000, d: product.depth / 1000, h: (product.height || 800) / 1000 }
      const result = renderTopDown(product.modelFile, fabricColor, dims)
      if (typeof result === 'string') {
        setTopDownImages(prev => ({ ...prev, [key]: result }))
      } else if (result?.then) {
        result.then(url => {
          if (url) setTopDownImages(prev => ({ ...prev, [key]: url }))
        })
      }
    })
  }, [furniture, topDownImages])

  // Room dimensions are already in meters
  const roomW = room.width
  const roomD = room.depth

  // Recalculate scale when room or container changes
  useEffect(() => {
    if (!svgRef.current) return
    const recalc = () => {
      const el = svgRef.current
      if (!el) return
      const padding = 60
      const scaleX = (el.clientWidth - padding * 2) / roomW
      const scaleY = (el.clientHeight - padding * 2) / roomD
      const s = Math.min(scaleX, scaleY)
      setScale(s)
      setOffset({
        x: (el.clientWidth - roomW * s) / 2,
        y: (el.clientHeight - roomD * s) / 2,
      })
    }
    recalc()
    const ro = new ResizeObserver(recalc)
    ro.observe(svgRef.current)
    return () => ro.disconnect()
  }, [roomW, roomD])

  if (viewMode !== '2d') return null

  const worldToScreen = (x, z) => ({
    x: offset.x + x * scale,
    y: offset.y + z * scale,
  })

  const screenToWorld = (sx, sy) => ({
    x: (sx - offset.x) / scale,
    z: (sy - offset.y) / scale,
  })

  const getProductDims = (item) => {
    const p = getProductById(item.productId)
    if (!p) return { w: 0.8, d: 0.8 }
    return { w: p.width / 1000, d: p.depth / 1000 }
  }

  const getProximityColor = (dist) => {
    if (dist < 0.6) return '#C45B4A'
    if (dist < 1.2) return '#D4A017'
    return '#4A7C59'
  }

  // Drag handlers
  const onMouseDown = (e) => {
    const itemId = e.target.dataset?.itemId
    if (!itemId) { selectItem(null); return }
    const rect = svgRef.current.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const item = furniture.find(f => f.id === itemId)
    if (!item) return
    const sp = worldToScreen(item.position.x, item.position.z)
    setDragOffset({ x: sx - sp.x, y: sy - sp.y })
    setDraggedItem(itemId)
    selectItem(itemId)
  }

  const onMouseMove = (e) => {
    if (!draggedItem || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const wp = screenToWorld(sx - dragOffset.x, sy - dragOffset.y)
    const cx = Math.max(0, Math.min(roomW, wp.x))
    const cz = Math.max(0, Math.min(roomD, wp.z))
    updateFurniturePosition(draggedItem, { x: Math.round(cx * 20) / 20, y: 0, z: Math.round(cz * 20) / 20 })
  }

  const onMouseUp = () => setDraggedItem(null)

  return (
    <div className="w-full h-full bg-white flex flex-col">
      <div className="p-3 border-b border-king-stone">
        <span className="text-sm font-medium text-king-charcoal">Floor Plan</span>
        <span className="text-xs text-king-warm ml-2">{roomW.toFixed(1)}m × {roomD.toFixed(1)}m</span>
      </div>

      <div className="flex-1 overflow-hidden">
        <svg
          ref={svgRef}
          className="w-full h-full select-none"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          style={{ cursor: draggedItem ? 'grabbing' : 'default' }}
        >
          {/* Grid */}
          <defs>
            <pattern id="grid2d" width={0.5 * scale} height={0.5 * scale} patternUnits="userSpaceOnUse"
              x={offset.x} y={offset.y}>
              <path d={`M ${0.5 * scale} 0 L 0 0 0 ${0.5 * scale}`} fill="none" stroke="#e8e4de" strokeWidth="0.5" />
            </pattern>
          </defs>

          {/* Room fill with grid */}
          <rect x={offset.x} y={offset.y} width={roomW * scale} height={roomD * scale} fill="url(#grid2d)" />

          {/* Room walls */}
          <rect x={offset.x} y={offset.y} width={roomW * scale} height={roomD * scale}
            fill="none" stroke="#2C2C2C" strokeWidth="2" />

          {/* Dimension labels */}
          <text x={offset.x + (roomW * scale) / 2} y={offset.y - 8} textAnchor="middle"
            fontSize="11" fill="#8B7355" fontFamily="Inter, sans-serif">{roomW.toFixed(1)}m</text>
          <text x={offset.x - 8} y={offset.y + (roomD * scale) / 2}
            textAnchor="end" dominantBaseline="middle"
            fontSize="11" fill="#8B7355" fontFamily="Inter, sans-serif">{roomD.toFixed(1)}m</text>

          {/* Proximity lines */}
          {ui.showProximityWarnings && furniture.map(item => {
            const dims = getProductDims(item)
            const sp = worldToScreen(item.position.x, item.position.z)
            const wallDists = {
              left: item.position.x,
              right: roomW - item.position.x - dims.w,
              top: item.position.z,
              bottom: roomD - item.position.z - dims.d,
            }

            return Object.entries(wallDists).map(([side, dist]) => {
              if (dist > 1.5) return null
              const color = getProximityColor(dist)
              let x1, y1, x2, y2
              if (side === 'left') { x1 = sp.x; y1 = sp.y + dims.d * scale / 2; x2 = offset.x; y2 = y1 }
              else if (side === 'right') { x1 = sp.x + dims.w * scale; y1 = sp.y + dims.d * scale / 2; x2 = offset.x + roomW * scale; y2 = y1 }
              else if (side === 'top') { x1 = sp.x + dims.w * scale / 2; y1 = sp.y; x2 = x1; y2 = offset.y }
              else { x1 = sp.x + dims.w * scale / 2; y1 = sp.y + dims.d * scale; x2 = x1; y2 = offset.y + roomD * scale }
              return (
                <g key={`${item.id}-${side}`}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={color} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
                  <text x={(x1 + x2) / 2 + (side === 'left' || side === 'right' ? 0 : 10)}
                    y={(y1 + y2) / 2 + (side === 'top' || side === 'bottom' ? 0 : -6)}
                    fontSize="9" fill={color} textAnchor="middle" dominantBaseline="middle"
                    fontFamily="Inter, sans-serif" fontWeight="600">
                    {dist.toFixed(1)}m
                  </text>
                </g>
              )
            })
          })}

          {/* Furniture */}
          {furniture.map(item => {
            const dims = getProductDims(item)
            const sp = worldToScreen(item.position.x, item.position.z)
            const sw = dims.w * scale
            const sh = dims.d * scale
            const isSel = selectedItem === item.id
            const product = getProductById(item.productId)
            const rotation = (item.rotation || 0) * (180 / Math.PI)

            // Look up top-down image
            let imgKey = null
            if (product?.modelFile) {
              let fabricColor = '#8B8B8B'
              if (item.config?.fabric) {
                for (const collection of FABRIC_COLLECTIONS) {
                  const fabric = collection.fabrics.find(f => f.id === item.config.fabric)
                  if (fabric) { fabricColor = fabric.color; break }
                }
              }
              imgKey = `${product.modelFile}|${fabricColor}`
            }
            const topDownImg = imgKey ? topDownImages[imgKey] : null
            const cx = sp.x + sw / 2
            const cy = sp.y + sh / 2

            return (
              <g key={item.id} transform={`rotate(${rotation} ${cx} ${cy})`}>
                {isSel && (
                  <rect x={sp.x - 3} y={sp.y - 3} width={sw + 6} height={sh + 6}
                    fill="none" stroke="#C4A265" strokeWidth="2" rx="2" />
                )}
                {topDownImg ? (
                  <>
                    <image
                      data-item-id={item.id}
                      href={topDownImg}
                      x={sp.x} y={sp.y} width={sw} height={sh}
                      preserveAspectRatio="xMidYMid meet"
                      style={{ cursor: 'grab' }}
                    />
                    {/* Invisible rect for drag target (image events can be unreliable) */}
                    <rect
                      data-item-id={item.id}
                      x={sp.x} y={sp.y} width={sw} height={sh}
                      fill="transparent"
                      style={{ cursor: 'grab' }}
                    />
                  </>
                ) : (
                  <>
                    <rect
                      data-item-id={item.id}
                      x={sp.x} y={sp.y} width={sw} height={sh}
                      fill={isSel ? '#8B7355' : '#6B6B6B'}
                      stroke={isSel ? '#C4A265' : '#4A4A4A'}
                      strokeWidth={isSel ? 2 : 1}
                      opacity="0.85" rx="2"
                      style={{ cursor: 'grab' }}
                    />
                    <rect x={sp.x + 4} y={sp.y + 4} width={sw - 8} height={sh - 8}
                      fill="none" stroke={isSel ? '#C4A265' : '#888'} strokeWidth="0.5" rx="1"
                      pointerEvents="none" opacity="0.5" />
                  </>
                )}
                {!topDownImg && (
                  <text x={cx} y={cy}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={Math.min(10, sw / 8)} fill="white" pointerEvents="none"
                    fontFamily="Inter, sans-serif" fontWeight="600">
                    {product?.name || 'Item'}
                  </text>
                )}
              </g>
            )
          })}

          {/* Empty state */}
          {furniture.length === 0 && (
            <text x={offset.x + (roomW * scale) / 2} y={offset.y + (roomD * scale) / 2}
              textAnchor="middle" dominantBaseline="middle"
              fontSize="14" fill="#B0A898" fontFamily="Inter, sans-serif">
              Add furniture from the catalog
            </text>
          )}
        </svg>
      </div>
    </div>
  )
}
