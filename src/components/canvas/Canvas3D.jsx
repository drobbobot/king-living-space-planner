import { Suspense, useRef, useMemo, createContext, useContext, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Text, PerspectiveCamera, useFBX, Billboard, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../../stores/useStore'
import { getProductById, FABRIC_COLLECTIONS, JASPER_PACKAGES } from '../../data/products'
import ProximityWarnings from './ProximityWarnings'

// Shared ref so FurnitureItem can disable OrbitControls during drag
const ControlsContext = createContext(null)

// ---------------------------------------------------------------------------
// Wall fade helpers
// ---------------------------------------------------------------------------

function smoothFade(distance, halfExtent) {
  if (distance <= 0) return 0
  const t = Math.min(distance / halfExtent, 1)
  return t * t * (3 - 2 * t) // smoothstep
}

function applyFade(mat, fade) {
  if (!mat) return
  const target = 1.0 - fade * 0.9 // 1.0 → 0.1
  mat.opacity += (target - mat.opacity) * 0.1
  mat.transparent = mat.opacity < 0.99
  mat.depthWrite = mat.opacity >= 0.99
}

// ---------------------------------------------------------------------------
// Room (floor, grid, walls with auto-fade)
// ---------------------------------------------------------------------------

function Room() {
  const room = useStore(s => s.room)
  const w = room.width
  const d = room.depth
  const h = room.height

  const frontRef = useRef() // z = 0
  const backRef = useRef()  // z = d
  const leftRef = useRef()  // x = 0
  const rightRef = useRef() // x = w

  useFrame(({ camera }) => {
    const cx = w / 2
    const cz = d / 2
    applyFade(frontRef.current, smoothFade(cz - camera.position.z, cz))
    applyFade(backRef.current, smoothFade(camera.position.z - cz, cz))
    applyFade(leftRef.current, smoothFade(cx - camera.position.x, cx))
    applyFade(rightRef.current, smoothFade(camera.position.x - cx, cx))
  })

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2, 0, d / 2]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#f0ede8" />
      </mesh>
      {/* Grid */}
      <gridHelper args={[Math.max(w, d), Math.max(w, d) * 2, '#e0dcd6', '#e8e4de']} position={[w / 2, 0.001, d / 2]} />

      {/* Front wall (z=0) */}
      <mesh position={[w / 2, h / 2, 0]} receiveShadow>
        <boxGeometry args={[w, h, 0.05]} />
        <meshStandardMaterial ref={frontRef} color="#e8e4de" transparent />
      </mesh>
      {/* Left wall (x=0) */}
      <mesh position={[0, h / 2, d / 2]} receiveShadow>
        <boxGeometry args={[0.05, h, d]} />
        <meshStandardMaterial ref={leftRef} color="#ddd8d2" transparent />
      </mesh>
      {/* Right wall (x=w) */}
      <mesh position={[w, h / 2, d / 2]} receiveShadow>
        <boxGeometry args={[0.05, h, d]} />
        <meshStandardMaterial ref={rightRef} color="#ddd8d2" transparent />
      </mesh>
      {/* Back wall (z=d) */}
      <mesh position={[w / 2, h / 2, d]} receiveShadow>
        <boxGeometry args={[w, h, 0.05]} />
        <meshStandardMaterial ref={backRef} color="#d8d4ce" transparent />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// FBX model loader
// ---------------------------------------------------------------------------

function FBXModel({ modelFile, fabricColor, productDims }) {
  const fbx = useFBX(modelFile)

  // Compute normalisation scale & offset so model matches product dimensions
  const { scale, offset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(fbx)
    const size = box.getSize(new THREE.Vector3())
    const sx = productDims.w / Math.max(size.x, 0.001)
    const sy = productDims.h / Math.max(size.y, 0.001)
    const sz = productDims.d / Math.max(size.z, 0.001)
    const s = Math.min(sx, sy, sz)
    const center = box.getCenter(new THREE.Vector3())
    return {
      scale: s,
      offset: new THREE.Vector3(
        productDims.w / 2 - center.x * s,
        -box.min.y * s,
        productDims.d / 2 - center.z * s,
      ),
    }
  }, [fbx, productDims])

  // Create a deep clone with fabric colour baked into materials.
  // useMemo ensures a new clone is only created when fbx or fabricColor changes,
  // avoiding the <Clone deep /> problem where fresh materials reset every render.
  const coloredScene = useMemo(() => {
    const clone = fbx.clone(true)
    const color = new THREE.Color(fabricColor)
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone()
        child.material.color.copy(color)
        child.material.roughness = 0.85
        child.material.metalness = 0.05
        child.castShadow = true
        child.receiveShadow = true
      }
    })
    return clone
  }, [fbx, fabricColor])

  return (
    <group position={offset} scale={[scale, scale, scale]}>
      <primitive object={coloredScene} />
    </group>
  )
}

// ---------------------------------------------------------------------------
// Rotation handle — drag to rotate, snaps to 45°
// ---------------------------------------------------------------------------

function RotationHandle({ itemId, pw, pd, ph, centerWorldX, centerWorldZ }) {
  const updateFurnitureRotation = useStore(s => s.updateFurnitureRotation)
  const _saveHistory = useStore(s => s._saveHistory)
  const controlsRef = useContext(ControlsContext)
  const { camera, raycaster } = useThree()

  const dragState = useRef({
    dragging: false,
    startAngle: 0,
    startRotation: 0,
    plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  })

  // No line geometry needed — using filled ring arc instead

  const getAngleFromPointer = useCallback((e) => {
    const intersect = new THREE.Vector3()
    e.ray.intersectPlane(dragState.current.plane, intersect)
    if (!intersect) return null
    return Math.atan2(intersect.x - centerWorldX, intersect.z - centerWorldZ)
  }, [centerWorldX, centerWorldZ])

  const onPointerDown = useCallback((e) => {
    e.stopPropagation()
    const item = useStore.getState().furniture.find(f => f.id === itemId)
    if (!item) return
    const angle = getAngleFromPointer(e)
    if (angle === null) return
    _saveHistory()
    dragState.current.dragging = true
    dragState.current.startAngle = angle
    dragState.current.startRotation = item.rotation || 0
    if (controlsRef?.current) controlsRef.current.enabled = false
    e.target.setPointerCapture(e.pointerId)
  }, [itemId, getAngleFromPointer, _saveHistory, controlsRef])

  const onPointerMove = useCallback((e) => {
    if (!dragState.current.dragging) return
    e.stopPropagation()
    const angle = getAngleFromPointer(e)
    if (angle === null) return
    const delta = angle - dragState.current.startAngle
    const raw = dragState.current.startRotation + delta
    // Snap to nearest 45°
    const snapped = Math.round(raw / (Math.PI / 4)) * (Math.PI / 4)
    updateFurnitureRotation(itemId, snapped)
  }, [itemId, getAngleFromPointer, updateFurnitureRotation])

  const onPointerUp = useCallback(() => {
    dragState.current.dragging = false
    if (controlsRef?.current) controlsRef.current.enabled = true
  }, [controlsRef])

  return (
    <group position={[pw / 2, ph + 0.45, pd / 2]}>
      {/* Invisible sphere as 3D drag target */}
      <mesh
        renderOrder={100}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {/* DOM-based rotation icon — always visible */}
      <Html center style={{ pointerEvents: 'none' }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'rgba(255,255,255,0.95)',
          border: '2px solid #C4A265',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
          cursor: 'grab', pointerEvents: 'none',
          userSelect: 'none',
        }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 3a7 7 0 0 1 6.06 3.5" stroke="#8B7355" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <polygon points="17.5,5 15.2,7.8 14.8,4.5" fill="#8B7355" />
            <path d="M10 17a7 7 0 0 1-6.06-3.5" stroke="#8B7355" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <polygon points="2.5,15 4.8,12.2 5.2,15.5" fill="#8B7355" />
          </svg>
        </div>
      </Html>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Furniture item (FBX model with box-geometry fallback)
// ---------------------------------------------------------------------------

function FurnitureItem({ item }) {
  const product = getProductById(item.productId)
  const selectedItem = useStore(s => s.selectedItem)
  const selectItem = useStore(s => s.selectItem)
  const updateFurniturePosition = useStore(s => s.updateFurniturePosition)
  const _saveHistory = useStore(s => s._saveHistory)
  const controlsRef = useContext(ControlsContext)
  const isSelected = selectedItem === item.id

  if (!product) return null

  const pw = product.width / 1000
  const pd = product.depth / 1000
  const ph = product.height / 1000

  // Drag state
  const dragInfo = useRef({ dragging: false, plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0) })

  const onPointerDown = (e) => {
    e.stopPropagation()
    selectItem(item.id)
    _saveHistory()
    dragInfo.current.dragging = true
    if (controlsRef?.current) controlsRef.current.enabled = false
    e.target.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!dragInfo.current.dragging) return
    e.stopPropagation()
    const intersect = new THREE.Vector3()
    e.ray.intersectPlane(dragInfo.current.plane, intersect)
    if (intersect) {
      // Pointer hits at center of sofa; store expects corner position
      updateFurniturePosition(item.id, {
        x: Math.round(intersect.x * 20) / 20 - pw / 2,
        y: 0,
        z: Math.round(intersect.z * 20) / 20 - pd / 2,
      })
    }
  }

  const onPointerUp = () => {
    dragInfo.current.dragging = false
    if (controlsRef?.current) controlsRef.current.enabled = true
  }

  // Resolve fabric colour
  let fabricColor = '#8B8B8B'
  if (item.config?.fabric) {
    for (const collection of FABRIC_COLLECTIONS) {
      const fabric = collection.fabrics.find(f => f.id === item.config.fabric)
      if (fabric) { fabricColor = fabric.color; break }
    }
  }

  // World-space center of the sofa (for rotation handle angle calc)
  const centerWorldX = item.position.x + pw / 2
  const centerWorldZ = item.position.z + pd / 2

  return (
    <group
      position={[centerWorldX, 0, centerWorldZ]}
      rotation={[0, item.rotation || 0, 0]}
    >
      {/* Inner group offset so children are in local corner-origin coords */}
      <group position={[-pw / 2, 0, -pd / 2]}>
        {/* Invisible interaction proxy — always present for click / drag */}
        <mesh
          position={[pw / 2, ph / 2, pd / 2]}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          <boxGeometry args={[pw, ph, pd]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        {product.modelFile ? (
          /* Real FBX model */
          <FBXModel
            modelFile={product.modelFile}
            fabricColor={fabricColor}
            productDims={{ w: pw, h: ph, d: pd }}
          />
        ) : (
          /* Box-geometry fallback for modules without a model */
          <>
            <mesh position={[pw / 2, ph / 2, pd / 2]} castShadow receiveShadow>
              <boxGeometry args={[pw, ph, pd]} />
              <meshStandardMaterial color={isSelected ? '#8B7355' : fabricColor} roughness={0.85} metalness={0.05} />
            </mesh>
            <mesh position={[pw / 2, ph - 0.05, pd / 2]} castShadow>
              <boxGeometry args={[pw - 0.08, 0.15, pd - 0.08]} />
              <meshStandardMaterial color={isSelected ? '#9B8365' : fabricColor} roughness={0.92} metalness={0.02} />
            </mesh>
          </>
        )}

        {/* Selection wireframe */}
        {isSelected && (
          <mesh position={[pw / 2, ph / 2, pd / 2]}>
            <boxGeometry args={[pw + 0.02, ph + 0.02, pd + 0.02]} />
            <meshBasicMaterial color="#C4A265" wireframe />
          </mesh>
        )}
        {/* Label */}
        {isSelected && (
          <Text position={[pw / 2, ph + 0.18, pd / 2]} fontSize={0.12} color="#2C2C2C" anchorX="center">
            {product.name}
          </Text>
        )}
        {/* Rotation handle — drag to rotate */}
        {isSelected && (
          <RotationHandle
            itemId={item.id}
            pw={pw} pd={pd} ph={ph}
            centerWorldX={centerWorldX}
            centerWorldZ={centerWorldZ}
          />
        )}
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Empty-state hint
// ---------------------------------------------------------------------------

function EmptyState() {
  const room = useStore(s => s.room)
  return (
    <Text
      position={[room.width / 2, 0.5, room.depth / 2]}
      fontSize={0.18}
      color="#B0A898"
      anchorX="center"
      anchorY="middle"
    >
      Drag a sofa from the catalog to get started
    </Text>
  )
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

function Scene() {
  const room = useStore(s => s.room)
  const furniture = useStore(s => s.furniture)
  const selectItem = useStore(s => s.selectItem)
  const controlsRef = useRef()

  return (
    <ControlsContext.Provider value={controlsRef}>
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[room.width, room.height * 1.5, room.depth * 0.3]}
        intensity={0.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[room.width / 2, room.height - 0.3, room.depth / 2]} intensity={0.3} />

      <PerspectiveCamera
        makeDefault
        position={[room.width * 0.8, room.height * 0.8, room.depth * 1.2]}
        fov={45}
      />
      <OrbitControls
        ref={controlsRef}
        target={[room.width / 2, 0.3, room.depth / 2]}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={1}
        maxDistance={15}
        enableDamping
      />

      <Room />

      <Suspense fallback={null}>
        {furniture.length === 0 ? <EmptyState /> : (
          furniture.map(item => <FurnitureItem key={item.id} item={item} />)
        )}
      </Suspense>

      <ProximityWarnings />

      {/* Click on floor to deselect */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[room.width / 2, -0.001, room.depth / 2]}
        onPointerDown={(e) => { e.stopPropagation(); selectItem(null) }}
        visible={false}
      >
        <planeGeometry args={[room.width + 2, room.depth + 2]} />
        <meshBasicMaterial />
      </mesh>
    </ControlsContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// Canvas wrapper
// ---------------------------------------------------------------------------

export default function Canvas3D() {
  return (
    <Canvas shadows gl={{ antialias: true }} style={{ background: '#fafaf8' }}>
      <Scene />
    </Canvas>
  )
}

// Preload FBX models
JASPER_PACKAGES.forEach(p => { if (p.modelFile) useFBX.preload(p.modelFile) })
