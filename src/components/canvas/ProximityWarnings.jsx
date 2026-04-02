import { useMemo } from 'react'
import { useStore } from '../../stores/useStore'
import { getProductById } from '../../data/products'

// Red zone rendered as a flat plane on the floor between a furniture edge and a wall/item
function RedZone({ position, width, depth, opacity }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial color="#C45B4A" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

export default function ProximityWarnings() {
  const furniture = useStore(s => s.furniture)
  const room = useStore(s => s.room)
  const showWarnings = useStore(s => s.ui.showProximityWarnings)

  const zones = useMemo(() => {
    if (!showWarnings || furniture.length === 0) return []

    const roomW = room.width
    const roomD = room.depth
    const result = []
    const dangerThreshold = 0.3 // red zone when < 30cm from wall
    const warnThreshold = 0.6  // lighter zone when < 60cm
    const y = 0.005

    furniture.forEach((item) => {
      const product = getProductById(item.productId)
      if (!product) return

      const pw = product.width / 1000
      const pd = product.depth / 1000
      const rot = item.rotation || 0

      // For simplicity, use axis-aligned bounding after rotation
      const cos = Math.abs(Math.cos(rot))
      const sin = Math.abs(Math.sin(rot))
      const effectiveW = pw * cos + pd * sin
      const effectiveD = pw * sin + pd * cos

      const cx = item.position.x + pw / 2
      const cz = item.position.z + pd / 2

      // Wall distances from furniture edges (approximate for rotated items)
      const leftDist = cx - effectiveW / 2
      const rightDist = roomW - (cx + effectiveW / 2)
      const frontDist = cz - effectiveD / 2
      const backDist = roomD - (cz + effectiveD / 2)

      const getOpacity = (dist) => {
        if (dist < 0) return 0.35
        if (dist < dangerThreshold) return 0.3
        if (dist < warnThreshold) return 0.15
        return 0
      }

      // Left wall zone
      if (leftDist < warnThreshold) {
        const zoneW = Math.max(0.02, Math.min(cx - effectiveW / 2, warnThreshold))
        result.push({
          id: `${item.id}-left`,
          position: [zoneW / 2, y, cz],
          width: zoneW,
          depth: effectiveD + 0.1,
          opacity: getOpacity(leftDist),
        })
      }

      // Right wall zone
      if (rightDist < warnThreshold) {
        const edgeX = cx + effectiveW / 2
        const zoneW = Math.max(0.02, Math.min(roomW - edgeX, warnThreshold))
        result.push({
          id: `${item.id}-right`,
          position: [edgeX + zoneW / 2, y, cz],
          width: zoneW,
          depth: effectiveD + 0.1,
          opacity: getOpacity(rightDist),
        })
      }

      // Front wall zone (z=0)
      if (frontDist < warnThreshold) {
        const zoneD = Math.max(0.02, Math.min(cz - effectiveD / 2, warnThreshold))
        result.push({
          id: `${item.id}-front`,
          position: [cx, y, zoneD / 2],
          width: effectiveW + 0.1,
          depth: zoneD,
          opacity: getOpacity(frontDist),
        })
      }

      // Back wall zone (z=roomD)
      if (backDist < warnThreshold) {
        const edgeZ = cz + effectiveD / 2
        const zoneD = Math.max(0.02, Math.min(roomD - edgeZ, warnThreshold))
        result.push({
          id: `${item.id}-back`,
          position: [cx, y, edgeZ + zoneD / 2],
          width: effectiveW + 0.1,
          depth: zoneD,
          opacity: getOpacity(backDist),
        })
      }

      // Overlapping furniture — red zone under the overlapping item
      furniture.forEach(other => {
        if (other.id <= item.id) return
        const otherProduct = getProductById(other.productId)
        if (!otherProduct) return
        const opw = otherProduct.width / 1000
        const opd = otherProduct.depth / 1000

        const ocx = other.position.x + opw / 2
        const ocz = other.position.z + opd / 2
        const dist = Math.sqrt((cx - ocx) ** 2 + (cz - ocz) ** 2)
        const minSafe = (effectiveW + opw) / 2 * 0.6

        if (dist < minSafe) {
          const midX = (cx + ocx) / 2
          const midZ = (cz + ocz) / 2
          const overlapSize = Math.max(0.3, minSafe - dist)
          result.push({
            id: `${item.id}-${other.id}`,
            position: [midX, y, midZ],
            width: overlapSize,
            depth: overlapSize,
            opacity: 0.3,
          })
        }
      })
    })

    return result
  }, [furniture, room, showWarnings])

  if (zones.length === 0) return null

  return (
    <group>
      {zones.map(z => (
        <RedZone key={z.id} position={z.position} width={z.width} depth={z.depth} opacity={z.opacity} />
      ))}
    </group>
  )
}
