import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useFBX } from '@react-three/drei'
import * as THREE from 'three'

function SpinningModel({ modelFile }) {
  const fbx = useFBX(modelFile)
  const groupRef = useRef()

  const { scene, center, size } = useMemo(() => {
    const clone = fbx.clone(true)
    const color = new THREE.Color('#C8B08C')
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone()
        child.material.color.copy(color)
        child.material.roughness = 0.85
        child.material.metalness = 0.05
      }
    })
    const box = new THREE.Box3().setFromObject(clone)
    return {
      scene: clone,
      center: box.getCenter(new THREE.Vector3()),
      size: box.getSize(new THREE.Vector3()),
    }
  }, [fbx])

  // Normalise to fit within view
  const scale = useMemo(() => {
    const maxDim = Math.max(size.x, size.y, size.z)
    return 1.8 / Math.max(maxDim, 0.001)
  }, [size])

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.4
    }
  })

  return (
    <group ref={groupRef}>
      <group
        position={[-center.x * scale, -center.y * scale, -center.z * scale]}
        scale={[scale, scale, scale]}
      >
        <primitive object={scene} />
      </group>
    </group>
  )
}

function Fallback() {
  return (
    <mesh>
      <boxGeometry args={[0.8, 0.4, 0.5]} />
      <meshStandardMaterial color="#D4C5B5" />
    </mesh>
  )
}

export default function ProductThumbnail3D({ modelFile }) {
  if (!modelFile) {
    return (
      <div className="w-full h-24 rounded-lg mb-2 bg-gradient-to-br from-king-sand to-king-stone/30 flex items-center justify-center">
        <span className="text-2xl opacity-40">🛋️</span>
      </div>
    )
  }

  return (
    <div className="w-full h-24 rounded-lg mb-2 overflow-hidden bg-gradient-to-br from-king-sand/50 to-king-stone/20">
      <Canvas
        camera={{ position: [2, 1.5, 2], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 3, 2]} intensity={0.5} />
        <Suspense fallback={<Fallback />}>
          <SpinningModel modelFile={modelFile} />
        </Suspense>
      </Canvas>
    </div>
  )
}
