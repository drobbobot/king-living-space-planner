import * as THREE from 'three'
import { FBXLoader } from 'three-stdlib'

const cache = new Map()
const pending = new Map()

let renderer = null

function getRenderer() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(2)
  }
  return renderer
}

/**
 * Render an FBX model from top-down (orthographic) and return a data URL.
 * Results are cached by a composite key of modelFile + fabricColor.
 */
export function renderTopDown(modelFile, fabricColor, productDims) {
  const key = `${modelFile}|${fabricColor}`
  if (cache.has(key)) return cache.get(key)
  if (pending.has(key)) return pending.get(key)

  const promise = new Promise((resolve) => {
    const loader = new FBXLoader()
    loader.load(
      modelFile,
      (fbx) => {
        const pw = productDims.w
        const pd = productDims.d
        const ph = productDims.h

        // Normalise model to product dimensions
        const box = new THREE.Box3().setFromObject(fbx)
        const size = box.getSize(new THREE.Vector3())
        const sx = pw / Math.max(size.x, 0.001)
        const sy = ph / Math.max(size.y, 0.001)
        const sz = pd / Math.max(size.z, 0.001)
        const s = Math.min(sx, sy, sz)
        const center = box.getCenter(new THREE.Vector3())

        // Replace all materials with a clean MeshStandardMaterial using the fabric colour.
        // FBX models may have embedded dark textures that override color — strip them.
        const baseColor = new THREE.Color(fabricColor)
        const hsl = {}
        baseColor.getHSL(hsl)
        const viewColor = new THREE.Color().setHSL(hsl.h, hsl.s * 0.6, Math.max(0.45, Math.min(hsl.l + 0.2, 0.75)))
        fbx.traverse((child) => {
          if (child.isMesh) {
            child.material = new THREE.MeshStandardMaterial({
              color: viewColor,
              roughness: 0.5,
              metalness: 0.0,
            })
          }
        })

        // Scene
        const scene = new THREE.Scene()
        const group = new THREE.Group()
        group.position.set(
          pw / 2 - center.x * s,
          -box.min.y * s,
          pd / 2 - center.z * s,
        )
        group.scale.set(s, s, s)
        group.add(fbx)
        scene.add(group)

        // Compute actual world-space bounding box of the positioned/scaled group
        group.updateMatrixWorld(true)
        const worldBox = new THREE.Box3().setFromObject(group)
        const worldSize = worldBox.getSize(new THREE.Vector3())
        const worldCenter = worldBox.getCenter(new THREE.Vector3())

        // Lighting — bright for clear top-down visibility
        scene.add(new THREE.AmbientLight(0xffffff, 1.5))
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.0)
        dirLight.position.set(worldCenter.x, ph * 5, worldCenter.z)
        scene.add(dirLight)
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.4)
        fillLight.position.set(-pw, ph * 3, -pd)
        scene.add(fillLight)

        // Top-down orthographic camera — sized to actual model bounds
        const pad = 0.08
        const camW = worldSize.x + pad * 2
        const camD = worldSize.z + pad * 2
        const camera = new THREE.OrthographicCamera(
          -camW / 2, camW / 2,
          camD / 2, -camD / 2,
          0.01, worldSize.y + 10,
        )
        // Look straight down from above center
        camera.position.set(worldCenter.x, worldBox.max.y + 5, worldCenter.z)
        camera.up.set(0, 0, -1)
        camera.lookAt(worldCenter.x, 0, worldCenter.z)
        camera.updateProjectionMatrix()

        // Render
        const r = getRenderer()
        const res = 512
        const aspect = camW / camD
        const rw = aspect >= 1 ? res : Math.round(res * aspect)
        const rh = aspect >= 1 ? Math.round(res / aspect) : res
        r.setSize(rw, rh)
        r.setClearColor(0x000000, 0)
        r.render(scene, camera)

        const dataUrl = r.domElement.toDataURL('image/png')
        cache.set(key, dataUrl)
        pending.delete(key)

        // Dispose
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose()
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose())
            else obj.material.dispose()
          }
        })

        resolve(dataUrl)
      },
      undefined,
      () => {
        pending.delete(key)
        resolve(null)
      },
    )
  })

  pending.set(key, promise)
  return promise
}
