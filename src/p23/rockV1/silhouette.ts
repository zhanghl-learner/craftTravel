import { Color, DoubleSide, Mesh, MeshBasicMaterial, OrthographicCamera, Scene,
  Vector3, WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const SIZE = 512
const KINDS = ['rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB'] as const
const ANGLES = [0, 45, 90, 135]
type Mask = { pixels: Uint8Array; area: number; width: number; height: number }

function mask(bytes: Uint8Array): Mask {
  const pixels = new Uint8Array(SIZE * SIZE)
  let minX = SIZE, minY = SIZE, maxX = -1, maxY = -1, area = 0
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const index = y * SIZE + x
    if (bytes[index * 4] < 128) continue
    pixels[index] = 1; area++
    minX = Math.min(minX, x); maxX = Math.max(maxX, x)
    minY = Math.min(minY, y); maxY = Math.max(maxY, y)
  }
  return { pixels, area, width: maxX < minX ? 0 : maxX - minX + 1,
    height: maxY < minY ? 0 : maxY - minY + 1 }
}

function iou(first: Mask, second: Mask) {
  let intersection = 0
  for (let index = 0; index < first.pixels.length; index++)
    if (first.pixels[index] && second.pixels[index]) intersection++
  return intersection / Math.max(1, first.area + second.area - intersection)
}

export async function measureRockSilhouettes(url = '/src/p23/assets/rock-v1/rock_v1.glb') {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`GLB HTTP ${response.status}`)
  const gltf = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '')
  const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(SIZE, SIZE)
  const gl = renderer.getContext()
  const bytes = new Uint8Array(SIZE * SIZE * 4)
  const scene = new Scene(); scene.background = new Color(0x000000)
  const camera = new OrthographicCamera(-6, 6, 6, -6, .1, 100)
  const material = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide })
  const records = []
  gltf.scene.updateMatrixWorld(true)
  try {
    for (const kind of KINDS) for (const angle of ANGLES) {
      const theta = angle * Math.PI / 180
      camera.position.set(Math.sin(theta) * 17, 14, Math.cos(theta) * 17)
      camera.lookAt(new Vector3(0, 2.5, 0)); camera.updateMatrixWorld(); camera.updateProjectionMatrix()
      const masks: Mask[] = []
      for (const lod of [0, 1, 2]) {
        const root = gltf.scene.getObjectByName(`${kind}_LOD${lod}`)
        let source: Mesh | null = null
        root?.traverse(node => { if (node instanceof Mesh) source = node })
        if (!source) throw new Error(`Missing ${kind}_LOD${lod}`)
        const template = source as Mesh
        const mesh = new Mesh(template.geometry, material)
        mesh.matrixAutoUpdate = false; mesh.matrix.copy(template.matrixWorld)
        scene.add(mesh); renderer.render(scene, camera)
        gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
        masks.push(mask(bytes)); scene.remove(mesh)
      }
      const base = masks[0]
      for (const [lod, current] of masks.entries()) records.push({ kind, angle, lod,
        width: current.width, height: current.height, area: current.area,
        widthRatio: current.width / Math.max(1, base.width),
        heightRatio: current.height / Math.max(1, base.height),
        areaRatio: current.area / Math.max(1, base.area), iou: iou(base, current) })
    }
  } finally {
    material.dispose(); renderer.dispose(); renderer.forceContextLoss()
    gltf.scene.traverse(node => {
      if (!(node instanceof Mesh)) return
      node.geometry.dispose()
      for (const item of Array.isArray(node.material) ? node.material : [node.material]) item.dispose()
    })
  }
  return { size: SIZE, angles: ANGLES, records }
}
