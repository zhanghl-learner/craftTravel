import { Color, DoubleSide, Mesh, MeshBasicMaterial, OrthographicCamera,
  Scene, Vector3, WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const SIZE = 512
const KINDS = ['rockA', 'cliffA', 'ridgeA'] as const
const ANGLES = [0, 45, 90, 135, 270, 'top'] as const
const DIMENSIONS = { rockA: { high: .52, span: 2.5 },
  cliffA: { high: 2.70, span: 5.0 }, ridgeA: { high: 4.90, span: 10.0 } }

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
function iou(a: Mask, b: Mask) {
  let intersection = 0
  for (let index = 0; index < a.pixels.length; index++)
    if (a.pixels[index] && b.pixels[index]) intersection++
  return intersection / Math.max(1, a.area + b.area - intersection)
}

export async function measureRockVolume() {
  const urls = ['/src/p23/assets/rock-v1/rock_v1.glb',
    '/src/p23/assets/rock-v2-g1/rock_v2_g1.glb',
    '/src/p23/assets/rock-v2-1-g1/rock_v2_1_g1.glb']
  const gltfs = await Promise.all(urls.map(async url => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`GLB HTTP ${response.status}`)
    return new GLTFLoader().parseAsync(await response.arrayBuffer(), '')
  }))
  const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(SIZE, SIZE)
  const gl = renderer.getContext(), bytes = new Uint8Array(SIZE * SIZE * 4)
  const scene = new Scene(); scene.background = new Color(0x000000)
  const camera = new OrthographicCamera(-5, 5, 5, -5, .1, 100)
  const white = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide })
  const records = []
  try {
    for (const gltf of gltfs) gltf.scene.updateMatrixWorld(true)
    for (const kind of KINDS) for (const angle of ANGLES) {
      const { high, span } = DIMENSIONS[kind]
      camera.left = -span / 2; camera.right = span / 2
      camera.top = span / 2; camera.bottom = -span / 2
      const target = new Vector3(0, high * .4, 0)
      if (angle === 'top') camera.position.set(.001, 24, .001)
      else {
        const theta = angle * Math.PI / 180
        camera.position.set(Math.sin(theta) * 19, 15, Math.cos(theta) * 19)
      }
      camera.lookAt(target); camera.updateMatrixWorld(); camera.updateProjectionMatrix()
      const masks: Mask[] = []
      for (const gltf of gltfs) {
        const root = gltf.scene.getObjectByName(`${kind}_LOD0`)
        if (!root) throw new Error(`Missing root ${kind}`)
        const shown: Mesh[] = []
        root.traverse(node => {
          if (!(node instanceof Mesh)) return
          const copy = new Mesh(node.geometry, white)
          copy.matrixAutoUpdate = false; copy.matrix.copy(node.matrixWorld)
          scene.add(copy); shown.push(copy)
        })
        renderer.render(scene, camera)
        gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
        masks.push(mask(bytes))
        shown.forEach(copy => scene.remove(copy))
      }
      const [v1, v2, v21] = masks
      records.push({ kind, angle, v1Area: v1.area, v2Area: v2.area, v21Area: v21.area,
        v1Width: v1.width, v2Width: v2.width, v21Width: v21.width,
        v1Height: v1.height, v2Height: v2.height, v21Height: v21.height,
        areaRatioV21V2: v21.area / Math.max(1, v2.area),
        areaRatioV21V1: v21.area / Math.max(1, v1.area),
        iouV21V2: iou(v21, v2), iouV21V1: iou(v21, v1) })
    }
  } finally {
    white.dispose(); renderer.dispose(); renderer.forceContextLoss()
    const geometries = new Set(), materials = new Set(), textures = new Set()
    for (const gltf of gltfs) gltf.scene.traverse(node => {
      if (!(node instanceof Mesh)) return
      geometries.add(node.geometry)
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
        materials.add(material)
        Object.values(material).forEach(value => {
          if (value && typeof value === 'object' && 'isTexture' in value && value.isTexture) textures.add(value)
        })
      }
    })
    geometries.forEach(item => (item as { dispose: () => void }).dispose())
    textures.forEach(item => (item as { dispose: () => void }).dispose())
    materials.forEach(item => (item as { dispose: () => void }).dispose())
  }
  return { size: SIZE, angles: ANGLES, records }
}
