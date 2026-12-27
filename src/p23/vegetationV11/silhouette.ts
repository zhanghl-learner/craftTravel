import {
  Color, DoubleSide, Mesh, MeshBasicMaterial, OrthographicCamera, Scene,
  ShaderMaterial, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

type Mask = { pixels: Uint8Array; area: number; width: number; height: number }
const SIZE = 512
const KINDS = ['pine', 'broadleaf', 'blossom', 'shrub'] as const
const ANGLES = [0, 45, 90, 135]

function measureMask(bytes: Uint8Array): Mask {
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

function overlap(first: Mask, second: Mask) {
  let intersection = 0
  for (let index = 0; index < first.pixels.length; index++)
    if (first.pixels[index] && second.pixels[index]) intersection++
  return intersection / Math.max(1, first.area + second.area - intersection)
}

export async function measureSilhouettes(url = '/src/p23/assets/vegetation-v1-1/vegetation_v1_1.glb') {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`GLB HTTP ${response.status}`)
  const gltf = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '')
  const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(SIZE, SIZE)
  const gl = renderer.getContext()
  const pixels = new Uint8Array(SIZE * SIZE * 4)
  const scene = new Scene(); scene.background = new Color(0x000000)
  const camera = new OrthographicCamera(-3, 3, 3, -3, .1, 100)
  const whole = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide })
  const crown = new ShaderMaterial({ side: DoubleSide, uniforms: {
    low: { value: 0 }, high: { value: 0 }, shrub: { value: false },
  }, vertexShader: 'varying vec2 paperUv; void main(){ paperUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `varying vec2 paperUv; uniform float low; uniform float high; uniform bool shrub;
    void main(){ float band=floor((1.0-paperUv.y)*12.0);
      if(shrub){if(!(band==4.0||band==5.0||band==10.0))discard;}
      else if(band<low||band>high)discard;
      gl_FragColor=vec4(1.0); }` })
  const records = []
  gltf.scene.updateMatrixWorld(true)
  try {
    for (const kind of KINDS) for (const angle of ANGLES) {
      const theta = angle * Math.PI / 180
      camera.position.set(Math.sin(theta) * 6, 5.9, Math.cos(theta) * 6)
      camera.lookAt(new Vector3(0, 1, 0)); camera.updateMatrixWorld(); camera.updateProjectionMatrix()
      const modes = ['crown', 'whole'] as const
      for (const mode of modes) {
        const masks: Mask[] = []
        for (const lod of [0, 1, 2]) {
          const root = gltf.scene.getObjectByName(`${kind}_LOD${lod}`)
          let source: Mesh | null = null
          root?.traverse(node => { if (node instanceof Mesh) source = node })
          if (!source) throw new Error(`Missing ${kind}_LOD${lod}`)
          const template = source as Mesh
          const material = mode === 'whole' ? whole : crown
          if (mode === 'crown') {
            crown.uniforms.shrub.value = kind === 'shrub'
            crown.uniforms.low.value = kind === 'pine' ? 0 : kind === 'broadleaf' ? 3 : 6
            crown.uniforms.high.value = kind === 'pine' ? 2 : kind === 'broadleaf' ? 5 : 8
          }
          const mesh = new Mesh(template.geometry, material)
          mesh.matrixAutoUpdate = false; mesh.matrix.copy(template.matrixWorld)
          scene.add(mesh); renderer.render(scene, camera)
          gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
          masks.push(measureMask(pixels))
          scene.remove(mesh)
        }
        const base = masks[0]
        for (const [lod, mask] of masks.entries()) records.push({ kind, angle, mode, lod,
          width: mask.width, height: mask.height, area: mask.area,
          widthRatio: mask.width / Math.max(1, base.width),
          heightRatio: mask.height / Math.max(1, base.height),
          areaRatio: mask.area / Math.max(1, base.area),
          iou: overlap(base, mask) })
      }
    }
  } finally {
    whole.dispose(); crown.dispose(); renderer.dispose(); renderer.forceContextLoss()
    gltf.scene.traverse(node => {
      if (node instanceof Mesh) {
        node.geometry.dispose()
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) material.dispose()
      }
    })
  }
  return { size: SIZE, angles: ANGLES, records }
}
