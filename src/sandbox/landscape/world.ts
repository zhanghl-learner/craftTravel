import * as THREE from 'three'
import { ResourceBag } from '../scene/resources'
import { createTraveler, type TravelerModel } from '../scene/traveler'
import type { LandscapeAssetBundle } from './assets'
import { buildLandscapeArtDirection } from './artDirection'
import {
  LANDSCAPE_BRIDGE,
  LANDSCAPE_PATHS,
  LANDSCAPE_TEMPLE,
  WATER_COURSE,
  bridgeHeight,
  createLandscapeGrid,
  sampleLandscapeTerrain,
  selectLandscapeLod,
  selectSpatialLandscapeLod,
  waterAt,
  type LandscapeAssetId,
  type LandscapeCurvePoint,
  type LandscapeGrid,
  type LandscapePlan,
  type VegetationInstance,
  type VegetationBand,
  type SpatialLandscapeLodView,
} from './plan'

interface LandscapeTextures {
  readonly grass: THREE.CanvasTexture
  readonly paver: THREE.CanvasTexture
  readonly stone: THREE.CanvasTexture
  readonly ripple: THREE.CanvasTexture
  readonly cascade: THREE.CanvasTexture
  readonly blob: THREE.CanvasTexture
}

interface LodGroup {
  readonly key: string
  readonly band: VegetationBand
  readonly meshes: readonly { readonly level: VegetationBand; readonly mesh: THREE.InstancedMesh }[]
  current: VegetationBand
  readonly items: readonly VegetationInstance[]
  readonly dynamic: boolean
  readonly assignments: Uint8Array | null
  readonly scratch: Uint8Array | null
}

export interface LandscapeWorld {
  readonly grid: LandscapeGrid
  readonly root: THREE.Group
  readonly terrain: THREE.Mesh
  readonly bridgeDeck: THREE.Mesh
  readonly temple: THREE.Group
  readonly templeGroups: LandscapeAssetBundle['groups']
  readonly traveler: TravelerModel
  readonly pickTargets: readonly THREE.Object3D[]
  readonly textures: LandscapeTextures
  readonly totals: {
    readonly trees: number
    readonly shrubs: number
    readonly flowers: number
    readonly grass: number
    readonly rocks: number
    readonly lanterns: number
    readonly instances: number
  }
  updateVisuals(elapsedSeconds: number, dtSeconds: number, viewSize: number, context: SpatialLandscapeLodView): void
  refreshVisibility(viewSize: number, context?: SpatialLandscapeLodView): void
  visibleGeometrySummary(viewSize: number): { readonly lodCounts: readonly number[]; readonly submittedTriangles: number }
  dispose(): void
}

function seeded(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

function makeCanvasTexture(
  bag: ResourceBag,
  size: readonly [number, number],
  paint: (context: CanvasRenderingContext2D, width: number, height: number) => void,
  repeat: readonly [number, number] = [1, 1],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = size[0]
  canvas.height = size[1]
  const context = canvas.getContext('2d')
  if (!context) throw new Error('2D canvas is unavailable for landscape texture generation')
  paint(context, size[0], size[1])
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeat[0], repeat[1])
  texture.anisotropy = 4
  texture.needsUpdate = true
  return bag.track(texture)
}

function createTextures(bag: ResourceBag): LandscapeTextures {
  const grass = makeCanvasTexture(bag, [256, 256], (ctx, width, height) => {
    const random = seeded(112)
    ctx.fillStyle = '#d1ddb4'
    ctx.fillRect(0, 0, width, height)
    for (let index = 0; index < 1600; index++) {
      const x = random() * width
      const y = random() * height
      const light = random() > 0.48
      ctx.strokeStyle = light ? 'rgba(244,245,197,0.16)' : 'rgba(68,112,65,0.11)'
      ctx.lineWidth = 0.7 + random() * 1.2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (random() - 0.5) * 2, y + 2 + random() * 8)
      ctx.stroke()
    }
  }, [10, 10])

  const paver = makeCanvasTexture(bag, [256, 256], (ctx, width, height) => {
    const random = seeded(214)
    ctx.fillStyle = '#d9c7a7'
    ctx.fillRect(0, 0, width, height)
    const columns = 4
    const rows = 4
    const cellW = width / columns
    const cellH = height / rows
    for (let row = 0; row < rows; row++) {
      const offset = row % 2 ? cellW / 2 : 0
      for (let column = -1; column <= columns; column++) {
        const x = column * cellW + offset
        const y = row * cellH
        const shade = 205 + Math.floor(random() * 28)
        ctx.fillStyle = `rgb(${shade + 8}, ${shade - 8}, ${shade - 35})`
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4)
        ctx.strokeStyle = 'rgba(121,103,82,0.22)'
        ctx.lineWidth = 1.4
        ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2)
        ctx.strokeStyle = 'rgba(255,246,218,0.38)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x + 4, y + 4)
        ctx.lineTo(x + cellW - 4, y + 4)
        ctx.stroke()
      }
    }
  })

  const stone = makeCanvasTexture(bag, [128, 128], (ctx, width, height) => {
    const random = seeded(311)
    ctx.fillStyle = '#dccba8'
    ctx.fillRect(0, 0, width, height)
    for (let index = 0; index < 500; index++) {
      const tone = 150 + Math.floor(random() * 70)
      ctx.fillStyle = `rgba(${tone + 20},${tone + 10},${tone - 10},0.08)`
      ctx.fillRect(random() * width, random() * height, 1 + random() * 4, 1 + random() * 3)
    }
  })

  const ripple = makeCanvasTexture(bag, [256, 256], (ctx, width, height) => {
    ctx.fillStyle = '#69b9bd'
    ctx.fillRect(0, 0, width, height)
    for (let row = 0; row < 14; row++) {
      const y = row * 19 + 4
      ctx.strokeStyle = row % 2 ? 'rgba(229,249,230,0.46)' : 'rgba(30,111,136,0.28)'
      ctx.lineWidth = 2.4
      ctx.beginPath()
      for (let x = 0; x <= width; x += 12) {
        const wave = Math.sin((x / width) * Math.PI * 4 + row) * 3
        if (x === 0) ctx.moveTo(x, y + wave)
        else ctx.lineTo(x, y + wave)
      }
      ctx.stroke()
    }
  }, [1.5, 4])

  const cascade = makeCanvasTexture(bag, [128, 256], (ctx, width, height) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, height)
    gradient.addColorStop(0, '#b8e5df')
    gradient.addColorStop(0.3, '#5bbfc5')
    gradient.addColorStop(1, '#d8f5ea')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
    const random = seeded(918)
    for (let index = 0; index < 22; index++) {
      const x = (index + 0.3) * width / 22
      ctx.strokeStyle = `rgba(255,255,247,${0.3 + random() * 0.48})`
      ctx.lineWidth = 1.5 + random() * 4
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.bezierCurveTo(x + (random() - 0.5) * 10, height * 0.35, x + (random() - 0.5) * 12, height * 0.7, x + (random() - 0.5) * 8, height)
      ctx.stroke()
    }
  })

  const blob = makeCanvasTexture(bag, [128, 128], (ctx, width, height) => {
    const gradient = ctx.createRadialGradient(width / 2, height / 2, 2, width / 2, height / 2, width / 2)
    gradient.addColorStop(0, 'rgba(35,57,41,0.62)')
    gradient.addColorStop(0.55, 'rgba(35,57,41,0.3)')
    gradient.addColorStop(1, 'rgba(35,57,41,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  })

  return { grass, paver, stone, ripple, cascade, blob }
}

function buildTerrain(grid: LandscapeGrid, textures: LandscapeTextures, bag: ResourceBag): THREE.Mesh {
  const positions = new Float32Array(grid.columns * grid.columns * 3)
  const colors = new Float32Array(grid.columns * grid.columns * 3)
  const uvs = new Float32Array(grid.columns * grid.columns * 2)
  const grassLight = new THREE.Color('#a9c56f')
  const grassMid = new THREE.Color('#86ae5e')
  const grassDark = new THREE.Color('#689258')
  const shore = new THREE.Color('#8fa773')
  const rock = new THREE.Color('#b7aa91')
  const submerged = new THREE.Color('#477a7c')
  const distantMountain = new THREE.Color('#739fa3')
  const color = new THREE.Color()
  for (let row = 0; row < grid.columns; row++) {
    const z = -grid.half + row * grid.cell
    for (let column = 0; column < grid.columns; column++) {
      const x = -grid.half + column * grid.cell
      const index = row * grid.columns + column
      const height = grid.heights[index]
      positions[index * 3] = x
      positions[index * 3 + 1] = height
      positions[index * 3 + 2] = z
      uvs[index * 2] = x / grid.size + 0.5
      uvs[index * 2 + 1] = z / grid.size + 0.5
      const variation = 0.5 + 0.24 * Math.sin(x * 0.18 + z * 0.07) + 0.16 * Math.cos(z * 0.21 - x * 0.04)
      color.copy(grassMid).lerp(variation > 0.5 ? grassLight : grassDark, Math.abs(variation - 0.5) * 1.55)
      const water = waterAt(x, z)
      if (water.distance < water.width + 1.35) color.lerp(shore, 1 - Math.max(0, water.distance - water.width) / 1.35)
      if (height < water.y - 0.05 && water.distance < water.width + 0.15) color.lerp(submerged, 0.64)
      if (water.distance > water.width + 1.1) {
        const left = grid.heights[index - (column > 0 ? 1 : 0)]
        const right = grid.heights[index + (column < grid.segments ? 1 : 0)]
        const front = grid.heights[index - (row > 0 ? grid.columns : 0)]
        const back = grid.heights[index + (row < grid.segments ? grid.columns : 0)]
        const slope = Math.hypot(right - left, back - front) / (grid.cell * 2)
        if (height > 4.25 || slope > 0.62) {
          color.lerp(rock, THREE.MathUtils.clamp((height - 4.05) * 0.18 + (slope - 0.45) * 0.42, 0, 0.78))
        }
      }
      const distanceWeight = THREE.MathUtils.clamp((-z - 21) / 18, 0, 1)
      if (distanceWeight > 0) color.lerp(distantMountain, distanceWeight * (0.28 + Math.max(0, height - 4.5) * 0.04))
      colors[index * 3] = color.r
      colors[index * 3 + 1] = color.g
      colors[index * 3 + 2] = color.b
    }
  }
  const indices: number[] = []
  for (let row = 0; row < grid.segments; row++) {
    for (let column = 0; column < grid.segments; column++) {
      const a = row * grid.columns + column
      const b = a + 1
      const c = a + grid.columns
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }
  const geometry = bag.track(new THREE.BufferGeometry())
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: textures.grass,
    vertexColors: true,
    roughness: 0.98,
    metalness: 0,
  }))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'landscape-terrain'
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function ribbonGeometry<TCurve extends LandscapeCurvePoint>(
  curve: readonly TCurve[],
  grid: LandscapeGrid,
  widthPadding: number,
  yOffset: number,
  uvAcrossScale = 1,
  uvAlongScale = 1,
): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const columns = 4
  let distance = 0
  for (let index = 0; index < curve.length; index++) {
    const current = curve[index]
    const previous = curve[Math.max(0, index - 1)]
    const next = curve[Math.min(curve.length - 1, index + 1)]
    const tx = next.x - previous.x
    const tz = next.z - previous.z
    const length = Math.hypot(tx, tz) || 1
    const px = -tz / length
    const pz = tx / length
    if (index > 0) distance += Math.hypot(current.x - previous.x, current.z - previous.z)
    const half = current.width + widthPadding
    for (let column = 0; column <= columns; column++) {
      const fraction = column / columns
      const lateral = (1 - fraction * 2) * half
      const x = current.x + px * lateral
      const z = current.z + pz * lateral
      positions.push(x, sampleLandscapeTerrain(grid, x, z) + yOffset, z)
      uvs.push(
        fraction * half * 2 / (2.35 * uvAcrossScale),
        distance / (2.35 * uvAlongScale),
      )
    }
  }
  for (let index = 0; index < curve.length - 1; index++) {
    for (let column = 0; column < columns; column++) {
      const base = index * (columns + 1) + column
      const next = base + columns + 1
      indices.push(base, next, base + 1, base + 1, next, next + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

function buildPaths(grid: LandscapeGrid, textures: LandscapeTextures, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-paths'
  const edgeMaterial = bag.track(new THREE.MeshStandardMaterial({ color: '#c1ae87', roughness: 0.97 }))
  const paverMaterial = bag.track(new THREE.MeshStandardMaterial({ color: '#ead8b2', map: textures.paver, roughness: 0.96 }))
  for (const curve of LANDSCAPE_PATHS) {
    const edge = new THREE.Mesh(bag.track(ribbonGeometry(curve, grid, 0.24, 0.026)), edgeMaterial)
    edge.receiveShadow = true
    const top = new THREE.Mesh(bag.track(ribbonGeometry(curve, grid, 0, 0.052)), paverMaterial)
    top.receiveShadow = true
    group.add(edge, top)
  }
  const plazaGeometry = bag.track(new THREE.RingGeometry(6.84, LANDSCAPE_TEMPLE.plazaRadius, 80, 5))
  const plazaUv = plazaGeometry.getAttribute('uv')
  for (let index = 0; index < plazaUv.count; index++) {
    plazaUv.setXY(index, plazaUv.getX(index) * 4.8, plazaUv.getY(index) * 4.8)
  }
  const plaza = new THREE.Mesh(plazaGeometry, paverMaterial)
  plaza.rotation.x = -Math.PI / 2
  plaza.position.set(LANDSCAPE_TEMPLE.x, LANDSCAPE_TEMPLE.padHeight + 0.052, LANDSCAPE_TEMPLE.z)
  plaza.receiveShadow = true
  plaza.name = 'landscape-plaza'
  const rim = new THREE.Mesh(bag.track(new THREE.RingGeometry(11.58, 11.9, 80, 1)), bag.track(new THREE.MeshStandardMaterial({ color: '#c4ad87', roughness: 0.97 })))
  rim.rotation.x = -Math.PI / 2
  rim.position.set(LANDSCAPE_TEMPLE.x, LANDSCAPE_TEMPLE.padHeight + 0.068, LANDSCAPE_TEMPLE.z)
  rim.receiveShadow = true
  group.add(plaza, rim)
  return group
}

function bridgeArchBottom(x: number): number {
  const normalized = THREE.MathUtils.clamp((x - LANDSCAPE_BRIDGE.x) / LANDSCAPE_BRIDGE.halfLength, -1, 1)
  return 1.2 + (1 - normalized * normalized)
}

function buildBridge(textures: LandscapeTextures, bag: ResourceBag): { group: THREE.Group; deck: THREE.Mesh } {
  const group = new THREE.Group()
  group.name = 'landscape-bridge'
  const segments = 28
  const halfWidth = 0.98
  const positions: number[] = []
  const indices: number[] = []
  for (let index = 0; index <= segments; index++) {
    const x = LANDSCAPE_BRIDGE.x - LANDSCAPE_BRIDGE.halfLength + index / segments * LANDSCAPE_BRIDGE.halfLength * 2
    const top = bridgeHeight(x) - 0.018
    const bottom = bridgeArchBottom(x)
    positions.push(
      x, top, LANDSCAPE_BRIDGE.z - halfWidth,
      x, top, LANDSCAPE_BRIDGE.z + halfWidth,
      x, bottom, LANDSCAPE_BRIDGE.z - halfWidth,
      x, bottom, LANDSCAPE_BRIDGE.z + halfWidth,
    )
    if (index < segments) {
      const a = index * 4
      const b = (index + 1) * 4
      indices.push(a, b, a + 2, b, b + 2, a + 2)
      indices.push(a + 1, a + 3, b + 1, b + 1, a + 3, b + 3)
      indices.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3)
    }
  }
  const bodyGeometry = bag.track(new THREE.BufferGeometry())
  bodyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  bodyGeometry.setIndex(indices)
  bodyGeometry.computeVertexNormals()
  bodyGeometry.computeBoundingSphere()
  const bodyMaterial = bag.track(new THREE.MeshStandardMaterial({ color: '#d6c29c', roughness: 0.93, side: THREE.DoubleSide }))
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
  body.name = 'landscape-bridge-body'
  body.receiveShadow = true
  group.add(body)

  const deckPositions: number[] = []
  const deckUvs: number[] = []
  const deckIndices: number[] = []
  for (let index = 0; index <= segments; index++) {
    const x = LANDSCAPE_BRIDGE.x - LANDSCAPE_BRIDGE.halfLength + index / segments * LANDSCAPE_BRIDGE.halfLength * 2
    const y = bridgeHeight(x)
    deckPositions.push(x, y, LANDSCAPE_BRIDGE.z - 0.92, x, y, LANDSCAPE_BRIDGE.z + 0.92)
    deckUvs.push(0, x / 1.25, 1.5, x / 1.25)
    if (index < segments) {
      const base = index * 2
      deckIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }
  const deckGeometry = bag.track(new THREE.BufferGeometry())
  deckGeometry.setAttribute('position', new THREE.Float32BufferAttribute(deckPositions, 3))
  deckGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(deckUvs, 2))
  deckGeometry.setIndex(deckIndices)
  deckGeometry.computeVertexNormals()
  deckGeometry.computeBoundingSphere()
  const deckMaterial = bag.track(new THREE.MeshStandardMaterial({ color: '#f2dfbd', map: textures.paver, roughness: 0.9 }))
  const deck = new THREE.Mesh(deckGeometry, deckMaterial)
  deck.name = 'landscape-bridge-deck'
  deck.receiveShadow = true
  group.add(deck)

  const cream = bag.track(new THREE.MeshStandardMaterial({ color: '#f3e3c5', roughness: 0.9 }))
  const postGeometry = bag.track(new THREE.CylinderGeometry(0.075, 0.1, 0.66, 8))
  const posts = new THREE.InstancedMesh(postGeometry, cream, 20)
  const dummy = new THREE.Object3D()
  let postIndex = 0
  for (const side of [-1, 1]) {
    const railPoints: THREE.Vector3[] = []
    const midPoints: THREE.Vector3[] = []
    for (let index = 0; index <= 8; index++) {
      const x = LANDSCAPE_BRIDGE.x - LANDSCAPE_BRIDGE.halfLength + index / 8 * LANDSCAPE_BRIDGE.halfLength * 2
      const deckY = bridgeHeight(x)
      railPoints.push(new THREE.Vector3(x, deckY + 0.72, LANDSCAPE_BRIDGE.z + side * 1.0))
      midPoints.push(new THREE.Vector3(x, deckY + 0.36, LANDSCAPE_BRIDGE.z + side * 1.0))
      dummy.position.set(x, deckY + 0.33, LANDSCAPE_BRIDGE.z + side * 1.0)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      posts.setMatrixAt(postIndex++, dummy.matrix)
    }
    const rail = new THREE.Mesh(bag.track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPoints), 30, 0.065, 6, false)), cream)
    const mid = new THREE.Mesh(bag.track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midPoints), 30, 0.045, 6, false)), cream)
    rail.castShadow = true
    mid.castShadow = false
    group.add(rail, mid)
  }
  posts.instanceMatrix.needsUpdate = true
  posts.computeBoundingSphere()
  posts.castShadow = true
  group.add(posts)
  return { group, deck }
}

function waterRibbonGeometry(widthPadding: number, yOffset: number): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const columns = 4
  let distance = 0
  for (let index = 0; index < WATER_COURSE.length; index++) {
    const current = WATER_COURSE[index]
    const previous = WATER_COURSE[Math.max(0, index - 1)]
    const next = WATER_COURSE[Math.min(WATER_COURSE.length - 1, index + 1)]
    const tx = next.x - previous.x
    const tz = next.z - previous.z
    const length = Math.hypot(tx, tz) || 1
    const px = -tz / length
    const pz = tx / length
    if (index > 0) distance += Math.hypot(current.x - previous.x, current.z - previous.z)
    const half = current.width + widthPadding
    for (let column = 0; column <= columns; column++) {
      const fraction = column / columns
      const lateral = (1 - fraction * 2) * half
      const x = current.x + px * lateral
      const z = current.z + pz * lateral
      positions.push(x, current.y + yOffset, z)
      uvs.push(fraction, distance / 4.4)
    }
  }
  for (let index = 0; index < WATER_COURSE.length - 1; index++) {
    for (let column = 0; column < columns; column++) {
      const base = index * (columns + 1) + column
      const next = base + columns + 1
      indices.push(base, next, base + 1, base + 1, next, next + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(
    Array.from({ length: positions.length / 3 }, () => [0, 1, 0]).flat(),
    3,
  ))
  geometry.computeBoundingSphere()
  return geometry
}

function courseIndexNear(x: number, z: number): number {
  let selected = 0
  let distance = Number.POSITIVE_INFINITY
  WATER_COURSE.forEach((point, index) => {
    const next = Math.hypot(point.x - x, point.z - z)
    if (next < distance) {
      selected = index
      distance = next
    }
  })
  return selected
}

function cascadeGeometry(top: LandscapeCurvePoint, bottom: LandscapeCurvePoint, widthScale: number): THREE.BufferGeometry {
  const tx = bottom.x - top.x
  const tz = bottom.z - top.z
  const length = Math.hypot(tx, tz) || 1
  const forwardX = tx / length
  const forwardZ = tz / length
  const sideX = -forwardZ
  const sideZ = forwardX
  const rows = 10
  const columns = 6
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let row = 0; row <= rows; row++) {
    const t = row / rows
    const ease = t * t * (3 - 2 * t)
    const halfWidth = THREE.MathUtils.lerp(top.width, bottom.width, t) * widthScale * (1 + Math.sin(t * Math.PI) * 0.08)
    const belly = Math.sin(t * Math.PI) * 0.34 + t * 0.12
    const centerX = THREE.MathUtils.lerp(top.x, bottom.x, ease) + forwardX * belly
    const centerZ = THREE.MathUtils.lerp(top.z, bottom.z, ease) + forwardZ * belly
    const centerY = THREE.MathUtils.lerp(top.y + 0.08, bottom.y + 0.035, t) - Math.sin(t * Math.PI) * 0.025
    for (let column = 0; column <= columns; column++) {
      const fraction = column / columns
      const across = fraction * 2 - 1
      const curtain = Math.sin(fraction * Math.PI * 3 + t * 0.6) * 0.055 * Math.sin(t * Math.PI)
      positions.push(
        centerX + sideX * across * halfWidth + forwardX * curtain,
        centerY + Math.cos(fraction * Math.PI * 4) * 0.025 * Math.sin(t * Math.PI),
        centerZ + sideZ * across * halfWidth + forwardZ * curtain,
      )
      uvs.push(fraction, 1 - t)
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const base = row * (columns + 1) + column
      const next = base + columns + 1
      indices.push(base, next, base + 1, base + 1, next, next + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

function buildWater(textures: LandscapeTextures, bag: ResourceBag): { group: THREE.Group; shallowMaterial: THREE.MeshStandardMaterial } {
  const group = new THREE.Group()
  group.name = 'landscape-water'
  const shallowMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#9ad7c8',
    transparent: true,
    opacity: 0.5,
    roughness: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  }))
  const surfaceMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#c1ded6',
    map: textures.ripple,
    transparent: true,
    opacity: 0.86,
    roughness: 0.34,
    metalness: 0,
    emissive: '#245f68',
    emissiveIntensity: 0.07,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }))
  const shallowGeometry = bag.track(waterRibbonGeometry(0.55, -0.035))
  const shallow = new THREE.Mesh(shallowGeometry, shallowMaterial)
  shallow.renderOrder = 1
  shallow.name = 'water-shallow'
  const surfaceGeometry = bag.track(waterRibbonGeometry(0, 0.018))
  const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial)
  surface.renderOrder = 2
  surface.name = 'water-surface'
  group.add(shallow, surface)

  const cascadeMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#9bd5d0',
    map: textures.cascade,
    transparent: true,
    opacity: 0.86,
    roughness: 0.5,
    depthWrite: false,
    side: THREE.DoubleSide,
    emissive: '#318e99',
    emissiveIntensity: 0.08,
  }))
  const foamMaterial = bag.track(new THREE.MeshBasicMaterial({ color: '#d9f0e8', transparent: true, opacity: 0.58, depthWrite: false, side: THREE.DoubleSide }))
  const ringGeometry = bag.track(new THREE.TorusGeometry(1, 0.075, 5, 22))
  const sprayGeometry = bag.track(new THREE.IcosahedronGeometry(0.13, 0))
  const spray = new THREE.InstancedMesh(sprayGeometry, foamMaterial, 24)
  const sprayDummy = new THREE.Object3D()
  let sprayIndex = 0
  const cascades: readonly [number, number, number, number, number][] = [
    [-13.8, -13.4, -13.45, -11.45, 0.92],
    [-13.4, -11.45, -13.1, -8.9, 0.96],
  ]
  for (const [topX, topZ, bottomX, bottomZ, widthScale] of cascades) {
    const top = WATER_COURSE[courseIndexNear(topX, topZ)]
    const bottom = WATER_COURSE[courseIndexNear(bottomX, bottomZ)]
    const sheet = new THREE.Mesh(bag.track(cascadeGeometry(top, bottom, widthScale)), cascadeMaterial)
    sheet.renderOrder = 3
    sheet.name = 'water-cascade'
    group.add(sheet)
    const foam = new THREE.Mesh(bag.track(new THREE.CircleGeometry(1, 18)), foamMaterial)
    foam.rotation.x = -Math.PI / 2
    foam.position.set(bottom.x, bottom.y + 0.07, bottom.z)
    foam.scale.set(bottom.width * 1.1, bottom.width * 0.42, 1)
    foam.renderOrder = 4
    group.add(foam)
    const ring = new THREE.Mesh(ringGeometry, foamMaterial)
    ring.rotation.x = Math.PI / 2
    ring.position.set(bottom.x, bottom.y + 0.075, bottom.z)
    ring.scale.set(bottom.width * 1.18, bottom.width * 0.48, 1)
    ring.renderOrder = 5
    group.add(ring)
    for (let index = 0; index < 12; index++) {
      const angle = index * 2.399
      const radius = bottom.width * (0.28 + (index % 4) * 0.16)
      sprayDummy.position.set(
        bottom.x + Math.cos(angle) * radius,
        bottom.y + 0.16 + (index % 3) * 0.075,
        bottom.z + Math.sin(angle) * radius * 0.58,
      )
      sprayDummy.rotation.set(index * 0.37, angle, 0)
      sprayDummy.scale.setScalar(0.6 + (index % 4) * 0.15)
      sprayDummy.updateMatrix()
      spray.setMatrixAt(sprayIndex++, sprayDummy.matrix)
    }
  }
  spray.instanceMatrix.needsUpdate = true
  spray.computeBoundingSphere()
  spray.renderOrder = 5
  spray.name = 'waterfall-splash'
  group.add(spray)
  const padGeometry = bag.track(new THREE.CircleGeometry(0.58, 10))
  padGeometry.rotateX(-Math.PI / 2)
  const padMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#72ae63',
    roughness: 0.84,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  }))
  const pads = new THREE.InstancedMesh(padGeometry, padMaterial, 8)
  const padsAt: readonly [number, number, number, number][] = [
    [-13.2, 1.18, 9.4, 1.0],
    [-12.1, 1.18, 10.4, 0.78],
    [-10.0, 1.18, 9.8, 0.9],
    [-9.0, 1.17, 8.0, 0.72],
    [-11.2, 1.18, 7.6, 0.82],
    [-13.9, 1.17, 7.4, 0.7],
    [-8.7, 1.17, 10.7, 0.62],
    [-12.6, 1.18, 6.4, 0.65],
  ]
  const padDummy = new THREE.Object3D()
  padsAt.forEach(([x, y, z, scale], index) => {
    padDummy.position.set(x, y, z)
    padDummy.rotation.set(0, index * 0.77, 0)
    padDummy.scale.set(scale, 1, scale * 0.76)
    padDummy.updateMatrix()
    pads.setMatrixAt(index, padDummy.matrix)
  })
  pads.instanceMatrix.needsUpdate = true
  pads.computeBoundingSphere()
  pads.renderOrder = 3
  group.add(pads)
  const lotusGeometry = bag.track(new THREE.ConeGeometry(0.25, 0.34, 7))
  const lotusMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffb5cb',
    emissive: '#7d2947',
    emissiveIntensity: 0.1,
    roughness: 0.82,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  }))
  const lotuses = new THREE.InstancedMesh(lotusGeometry, lotusMaterial, 2)
  ;[[-11.3, 1.38, 9.3, 1], [-9.8, 1.35, 8.1, 0.82]].forEach(([x, y, z, scale], index) => {
    padDummy.position.set(x, y, z)
    padDummy.rotation.set(0, index * 1.2, 0)
    padDummy.scale.setScalar(scale)
    padDummy.updateMatrix()
    lotuses.setMatrixAt(index, padDummy.matrix)
  })
  lotuses.instanceMatrix.needsUpdate = true
  lotuses.computeBoundingSphere()
  lotuses.renderOrder = 4
  group.add(lotuses)
  return { group, shallowMaterial }
}

function buildDistantRidges(bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-distant-ridges'
  const ridgeSpecs: readonly { readonly x: number; readonly z: number; readonly sx: number; readonly sy: number; readonly sz: number; readonly color: string }[] = []
  const geometry = bag.track(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2))
  for (const spec of ridgeSpecs) {
    const material = bag.track(new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.98, flatShading: false }))
    const ridge = new THREE.Mesh(geometry, material)
    ridge.position.set(spec.x, -1.15, spec.z)
    ridge.scale.set(spec.sx, spec.sy, spec.sz)
    ridge.receiveShadow = false
    group.add(ridge)
  }
  return group
}

function terrainNormal(grid: LandscapeGrid, x: number, z: number): THREE.Vector3 {
  const dx = sampleLandscapeTerrain(grid, x - 0.4, z) - sampleLandscapeTerrain(grid, x + 0.4, z)
  const dz = sampleLandscapeTerrain(grid, x, z - 0.4) - sampleLandscapeTerrain(grid, x, z + 0.4)
  return new THREE.Vector3(dx, 0.8, dz).normalize()
}

function buildVegetation(
  assets: LandscapeAssetBundle,
  plan: LandscapePlan,
  grid: LandscapeGrid,
): { group: THREE.Group; lodGroups: LodGroup[] } {
  const group = new THREE.Group()
  group.name = 'landscape-vegetation'
  const grouped = new Map<string, { assetId: LandscapeAssetId; band: VegetationBand; items: VegetationInstance[] }>()
  for (const item of plan.vegetation) {
    // Dynamic tree LOD is chosen per stable instance, so the historical spatial band no longer
    // owns a separate GPU batch. Static ground cover keeps its original band grouping.
    const key = item.category === 'tree' ? `${item.assetId}:dynamic` : `${item.assetId}:${item.band}`
    const existing = grouped.get(key)
    if (existing) {
      existing.items.push(item)
    } else {
      grouped.set(key, { assetId: item.assetId, band: item.band, items: [item] })
    }
  }
  const lodGroups: LodGroup[] = []
  const dummy = new THREE.Object3D()
  for (const { assetId, band, items } of grouped.values()) {
    const template = assets.environment.get(assetId)
    if (!template) throw new Error(`Missing environment template ${assetId}`)
    const meshes: { level: VegetationBand; mesh: THREE.InstancedMesh }[] = []
    for (let level = 0; level < 3; level++) {
      // Complete Blender tree LODs switch as one paired object. Covered tiny ground assets
      // start at their middle source to retain detail budget without reducing instances.
      const sourceLevel = ['shrub', 'flower', 'grass'].includes(items[0].category) ? Math.max(level, 1) : level
      const primitives = template.lods[sourceLevel]
      for (const primitive of primitives) {
        const mesh = new THREE.InstancedMesh(primitive.geometry, primitive.material, items.length)
        mesh.name = `instances:${assetId}:band${band}:lod${level}`
        // Only the nearest complete-tree LOD enters the shadow pass. Mid/far instances retain
        // grounded contact discs, keeping mixed spatial buckets inside the hard draw budget.
        mesh.castShadow = items[0].category === 'tree' && level === 0
        mesh.receiveShadow = level === 0
        items.forEach((item, index) => {
          dummy.position.set(item.x, item.y + 0.015, item.z)
          dummy.rotation.set(0, item.rotation, 0)
          dummy.scale.setScalar(item.scale)
          dummy.updateMatrix()
          mesh.setMatrixAt(index, dummy.matrix)
        })
        mesh.instanceMatrix.needsUpdate = true
        mesh.computeBoundingSphere()
        mesh.visible = items[0].category !== 'tree' && level === band
        group.add(mesh)
        meshes.push({ level: level as VegetationBand, mesh })
      }
    }
    const dynamic = items[0].category === 'tree'
    const key = items[0].category === 'tree' ? `${assetId}:dynamic` : `${assetId}:${band}`
    lodGroups.push({
      key,
      band,
      meshes,
      current: band,
      items,
      dynamic,
      assignments: dynamic ? new Uint8Array(items.length).fill(255) : null,
      scratch: dynamic ? new Uint8Array(items.length) : null,
    })
  }

  const trees = plan.vegetation.filter((item) => item.category === 'tree')
  const blobGeometry = new THREE.CircleGeometry(1, 18)
  blobGeometry.rotateX(-Math.PI / 2)
  const blobMaterial = new THREE.MeshBasicMaterial({
    map: undefined,
    color: '#314834',
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const blobs = new THREE.InstancedMesh(blobGeometry, blobMaterial, trees.length)
  const up = new THREE.Vector3(0, 1, 0)
  trees.forEach((tree, index) => {
    const normal = terrainNormal(grid, tree.x, tree.z)
    dummy.position.set(tree.x, tree.y + 0.082, tree.z)
    dummy.quaternion.setFromUnitVectors(up, normal)
    const radius = 0.78 * tree.scale
    dummy.scale.set(radius, 1, radius * 0.76)
    dummy.updateMatrix()
    blobs.setMatrixAt(index, dummy.matrix)
  })
  blobs.instanceMatrix.needsUpdate = true
  blobs.computeBoundingSphere()
  blobs.renderOrder = 1
  blobs.name = 'tree-contact-shadows'
  group.add(blobs)
  return { group, lodGroups }
}

function buildLanterns(plan: LandscapePlan, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-lanterns'
  const count = plan.lanterns.length
  if (count === 0) return group
  const stone = bag.track(new THREE.MeshStandardMaterial({ color: '#ead8b6', roughness: 0.9 }))
  const shade = bag.track(new THREE.MeshStandardMaterial({ color: '#cbb38c', roughness: 0.94 }))
  const glow = bag.track(new THREE.MeshStandardMaterial({ color: '#ffe39a', emissive: '#f4a623', emissiveIntensity: 0.85, roughness: 0.6 }))
  const parts: readonly { geometry: THREE.BufferGeometry; material: THREE.Material; y: number; scale?: readonly [number, number, number] }[] = [
    { geometry: bag.track(new THREE.CylinderGeometry(0.27, 0.34, 0.22, 6)), material: stone, y: 0.11 },
    { geometry: bag.track(new THREE.CylinderGeometry(0.1, 0.13, 0.55, 6)), material: stone, y: 0.48 },
    { geometry: bag.track(new THREE.BoxGeometry(0.32, 0.28, 0.32)), material: shade, y: 0.89 },
    { geometry: bag.track(new THREE.BoxGeometry(0.2, 0.18, 0.2)), material: glow, y: 0.9 },
    { geometry: bag.track(new THREE.ConeGeometry(0.4, 0.26, 4)), material: stone, y: 1.19 },
  ]
  const dummy = new THREE.Object3D()
  for (const part of parts) {
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, count)
    plan.lanterns.forEach((item, index) => {
      dummy.position.set(item.x, item.y + part.y, item.z)
      dummy.rotation.set(0, item.rotation, 0)
      dummy.scale.setScalar(item.scale * 1.55)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    mesh.castShadow = part.material !== glow
    mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

export function buildLandscapeWorld(assets: LandscapeAssetBundle, plan: LandscapePlan): LandscapeWorld {
  const bag = new ResourceBag()
  const grid = createLandscapeGrid(plan.seed)
  const textures = createTextures(bag)
  const root = new THREE.Group()
  root.name = 'landscape-world'
  const terrain = buildTerrain(grid, textures, bag)
  const paths = buildPaths(grid, textures, bag)
  const bridge = buildBridge(textures, bag)
  const water = buildWater(textures, bag)
  const vegetation = buildVegetation(assets, plan, grid)
  const artDirection = buildLandscapeArtDirection(assets, plan, grid, bag)
  const lanterns = buildLanterns(plan, bag)
  const distant = buildDistantRidges(bag)
  const traveler = createTraveler(bag)
  traveler.root.name = 'landscape-traveler'
  assets.temple.position.set(LANDSCAPE_TEMPLE.x, LANDSCAPE_TEMPLE.padHeight + 0.055, LANDSCAPE_TEMPLE.z)
  assets.temple.rotation.y = 0
  root.add(distant, terrain, paths, bridge.group, water.group, artDirection, vegetation.group, lanterns, assets.temple, traveler.root)
  const blobMaterial = new THREE.MeshBasicMaterial({ map: textures.blob, color: '#405a40', transparent: true, opacity: 0.22, depthWrite: false })
  const shadowMesh = vegetation.group.getObjectByName('tree-contact-shadows') as THREE.InstancedMesh | undefined
  if (shadowMesh) {
    ;(shadowMesh.material as THREE.Material).dispose()
    shadowMesh.material = bag.track(blobMaterial)
  }

  const visibleSummary = (viewSize: number): { lodCounts: number[]; submittedTriangles: number } => {
    const lodCounts = [0, 0, 0]
    let submittedTriangles = 0
    for (const group of vegetation.lodGroups) {
      const [assetId] = group.key.split(':')
      const template = assets.environment.get(assetId as LandscapeAssetId)
      if (group.dynamic && group.assignments) {
        for (const value of group.assignments) {
          if (value >= 3) continue
          lodCounts[value] += 1
          submittedTriangles += template?.triangles[value] ?? 0
        }
      } else {
        const level = selectLandscapeLod(group.band, viewSize, group.current)
        lodCounts[level] += group.items.length
        submittedTriangles += (template?.triangles[level] ?? 0) * group.items.length
      }
    }
    return { lodCounts, submittedTriangles }
  }

  const spatialDummy = new THREE.Object3D()
  let lastSpatialView: SpatialLandscapeLodView | null = null
  const refreshVisibility = (viewSize: number, context?: SpatialLandscapeLodView): void => {
    if (context) lastSpatialView = context
    for (const group of vegetation.lodGroups) {
      if (group.dynamic && group.assignments && lastSpatialView) {
        let changed = false
        const next = group.scratch!
        group.items.forEach((item, index) => {
          const previous = group.assignments![index]
          const level = selectSpatialLandscapeLod(item, previous as VegetationBand | 3, lastSpatialView!)
          next[index] = level
          if (level !== previous) changed = true
        })
        if (!changed) continue
        const counts = [0, 0, 0]
        group.items.forEach((item, index) => {
          const level = next[index]
          if (level >= 3) return
          spatialDummy.position.set(item.x, item.y + 0.015, item.z)
          spatialDummy.rotation.set(0, item.rotation, 0)
          spatialDummy.scale.setScalar(item.scale)
          spatialDummy.updateMatrix()
          for (const entry of group.meshes) {
            if (entry.level === level) entry.mesh.setMatrixAt(counts[level], spatialDummy.matrix)
          }
          counts[level] += 1
        })
        for (const entry of group.meshes) {
          entry.mesh.count = counts[entry.level]
          entry.mesh.visible = counts[entry.level] > 0
          entry.mesh.instanceMatrix.needsUpdate = true
          entry.mesh.computeBoundingSphere()
        }
        group.assignments.set(next)
      } else if (!group.dynamic) {
        group.current = selectLandscapeLod(group.band, viewSize, group.current)
        for (const entry of group.meshes) entry.mesh.visible = entry.level === group.current
      }
    }
    const castBroadShadows = viewSize > 22.5
    terrain.castShadow = castBroadShadows
    artDirection.traverse((object) => {
      if (object instanceof THREE.Mesh && (object.userData.naturalShadowCaster === true || object.name === 'low-poly-shrubs-and-blooms')) {
        object.castShadow = castBroadShadows
      } else if (object instanceof THREE.Mesh) {
        object.castShadow = false
      }
    })
  }

  return {
    grid,
    root,
    terrain,
    bridgeDeck: bridge.deck,
    temple: assets.temple,
    templeGroups: assets.groups,
    traveler,
    pickTargets: Object.freeze([bridge.deck, terrain]),
    textures,
    totals: Object.freeze({
      trees: plan.treeCount,
      shrubs: plan.shrubCount,
      flowers: plan.flowerCount,
      grass: plan.grassCount,
      rocks: plan.rockCount,
      lanterns: plan.lanterns.length,
      instances: plan.vegetation.length + plan.lanterns.length,
    }),
    refreshVisibility,
    visibleGeometrySummary: visibleSummary,
    updateVisuals(elapsedSeconds: number, dtSeconds: number, viewSize: number, context: SpatialLandscapeLodView): void {
      textures.ripple.offset.x = (elapsedSeconds * 0.018) % 1
      textures.ripple.offset.y = (elapsedSeconds * 0.032) % 1
      textures.cascade.offset.y = -(elapsedSeconds * 0.72) % 1
      water.shallowMaterial.opacity = 0.44 + Math.sin(elapsedSeconds * 1.4) * 0.025
      refreshVisibility(viewSize, context)
    },
    dispose(): void {
      root.traverse((object) => {
        if (object instanceof THREE.InstancedMesh) object.dispose()
      })
      bag.dispose()
      root.clear()
    },
  }
}
