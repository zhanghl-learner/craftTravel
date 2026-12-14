import * as THREE from 'three'
import { SANDBOX_PALETTE as P } from './palette'
import type { ResourceBag } from './resources'
import {
  PATH,
  ENTRY_PLAZA,
  TEMPLE_SITE,
  pathCenterX,
  pathGrade,
  sampleTerrain,
  type LanternScatter,
  type ScatterItem,
  type ScatterPlan,
  type TerrainGrid,
  type TreeScatter,
} from './terrain'

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function surfaceColor(grid: TerrainGrid, x: number, z: number, triangle: number): THREE.Color {
  const height = sampleTerrain(grid, x, z)
  const lower = new THREE.Color(P.grassDark)
  const middle = new THREE.Color(P.grassMid)
  const upper = new THREE.Color(P.grassLight)
  const heightMix = clamp((height + 0.8) / 4.2, 0, 1)
  const base = lower.clone().lerp(middle, smoothstep(0, 0.6, heightMix))
  base.lerp(upper, smoothstep(0.35, 1, heightMix) * 0.62)
  const noise = Math.sin(x * 12.9898 + z * 78.233 + triangle * 37.719) * 43758.5453
  const variation = (noise - Math.floor(noise) - 0.5) * 0.035
  return base.offsetHSL(0, -0.015, variation)
}

export function buildTerrain(grid: TerrainGrid, bag: ResourceBag): THREE.Mesh {
  const positions: number[] = []
  const colors: number[] = []

  const pushTriangle = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    c: readonly [number, number, number],
    color: THREE.Color,
  ) => {
    positions.push(...a, ...b, ...c)
    for (let index = 0; index < 3; index++) colors.push(color.r, color.g, color.b)
  }

  for (let row = 0; row < grid.segments; row++) {
    const z0 = -grid.half + row * grid.cell
    const z1 = z0 + grid.cell
    for (let column = 0; column < grid.segments; column++) {
      const x0 = -grid.half + column * grid.cell
      const x1 = x0 + grid.cell
      const hA = grid.heights[row * grid.columns + column]
      const hB = grid.heights[row * grid.columns + column + 1]
      const hC = grid.heights[(row + 1) * grid.columns + column]
      const hD = grid.heights[(row + 1) * grid.columns + column + 1]
      const a: [number, number, number] = [x0, hA, z0]
      const b: [number, number, number] = [x1, hB, z0]
      const c: [number, number, number] = [x0, hC, z1]
      const d: [number, number, number] = [x1, hD, z1]
      // Same a-c-b / b-c-d diagonal as sampleTerrain().
      pushTriangle(a, c, b, surfaceColor(grid, (x0 + x1) / 2, (z0 + z1) / 3, 0))
      pushTriangle(b, c, d, surfaceColor(grid, (x0 + x1) / 2, (z0 + z1) / 2 + grid.cell / 6, 1))
    }
  }

  const geometry = bag.track(new THREE.BufferGeometry())
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const material = bag.track(new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0,
    flatShading: true,
  }))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'continuous-low-poly-terrain'
  mesh.receiveShadow = true
  return mesh
}

interface RibbonSample {
  readonly z: number
  readonly x: number
  readonly acrossX: number
  readonly acrossZ: number
}

function ribbonSample(z: number): RibbonSample {
  const x = pathCenterX(z)
  const delta = 0.08
  const slope = (pathCenterX(z + delta) - pathCenterX(z - delta)) / (delta * 2)
  const length = Math.hypot(1, slope)
  return { z, x, acrossX: 1 / length, acrossZ: -slope / length }
}

function buildRibbon(
  grid: TerrainGrid,
  bag: ResourceBag,
  name: string,
  centerOffset: number,
  width: number,
  lift: number,
  color: string,
  acrossSegments: number,
): THREE.Mesh {
  const samples: RibbonSample[] = []
  const step = 0.72
  for (let z = PATH.minZ - 0.15; z <= PATH.maxZ + 0.15; z += step) samples.push(ribbonSample(z))
  const vertices: number[] = []
  for (const sample of samples) {
    for (let acrossIndex = 0; acrossIndex <= acrossSegments; acrossIndex++) {
      const side = acrossIndex / acrossSegments * 2 - 1
      const lateral = centerOffset + side * width / 2
      const x = sample.x + sample.acrossX * lateral
      const z = sample.z + sample.acrossZ * lateral
      vertices.push(x, sampleTerrain(grid, x, z) + lift, z)
    }
  }
  const columns = acrossSegments + 1
  const flat: number[] = []
  for (let row = 0; row < samples.length - 1; row++) {
    for (let column = 0; column < acrossSegments; column++) {
      const a = row * columns + column
      const b = a + 1
      const c = a + columns
      const d = c + 1
      // a,c,b and b,c,d follow the same terrain-conforming diagonal and face upward.
      for (const vertex of [a, c, b, b, c, d]) {
        flat.push(vertices[vertex * 3], vertices[vertex * 3 + 1], vertices[vertex * 3 + 2])
      }
    }
  }
  const geometry = bag.track(new THREE.BufferGeometry())
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  const material = bag.track(new THREE.MeshStandardMaterial({
    color,
    roughness: 0.98,
    metalness: 0,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = name
  mesh.receiveShadow = true
  return mesh
}

export function buildPath(grid: TerrainGrid, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'stone-path'
  const road = buildRibbon(grid, bag, 'path-road', 0, PATH.visualHalfWidth * 2, 0.052, P.path, 4)
  const edgeCenter = PATH.visualHalfWidth + PATH.edgeWidth / 2
  const leftEdge = buildRibbon(grid, bag, 'path-edge-left', -edgeCenter, PATH.edgeWidth, 0.06, P.pathEdge, 1)
  const rightEdge = buildRibbon(grid, bag, 'path-edge-right', edgeCenter, PATH.edgeWidth, 0.06, P.pathEdge, 1)
  group.add(road, leftEdge, rightEdge)
  return group
}

export function buildTemplePlaza(bag: ResourceBag): THREE.Mesh {
  const geometry = bag.track(new THREE.CircleGeometry(9, 32))
  geometry.rotateX(-Math.PI / 2)
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: P.stone,
    roughness: 0.96,
    metalness: 0,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'temple-stone-pad'
  mesh.position.set(TEMPLE_SITE.x, TEMPLE_SITE.padHeight + 0.012, TEMPLE_SITE.z)
  mesh.receiveShadow = true
  return mesh
}

export function buildEntrancePlaza(bag: ResourceBag): THREE.Mesh {
  const geometry = bag.track(new THREE.CylinderGeometry(ENTRY_PLAZA.radius, ENTRY_PLAZA.radius + 0.14, ENTRY_PLAZA.heightOffset, 12, 1, false))
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: P.entryPlaza,
    roughness: 0.96,
    metalness: 0,
    flatShading: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'entry-stone-plaza'
  mesh.position.set(ENTRY_PLAZA.x, pathGrade(27.5) + ENTRY_PLAZA.heightOffset / 2, ENTRY_PLAZA.z)
  mesh.receiveShadow = true
  return mesh
}

function standardMaterial(
  bag: ResourceBag,
  color: THREE.ColorRepresentation,
  options: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  return bag.track(new THREE.MeshStandardMaterial({
    color,
    roughness: 0.92,
    metalness: 0,
    flatShading: true,
    ...options,
  }))
}

const dummy = new THREE.Object3D()
const toneColors = (colors: readonly string[]) => colors.map((color) => new THREE.Color(color))

function matrixFor(
  x: number,
  y: number,
  z: number,
  rotationY: number,
  scaleX: number,
  scaleY: number,
  scaleZ: number,
): THREE.Matrix4 {
  dummy.position.set(x, y, z)
  dummy.rotation.set(0, rotationY, 0)
  dummy.scale.set(scaleX, scaleY, scaleZ)
  dummy.updateMatrix()
  return dummy.matrix.clone()
}

function paintInstances(mesh: THREE.InstancedMesh, items: readonly ScatterItem[], colors: readonly THREE.Color[]) {
  for (let index = 0; index < items.length; index++) {
    mesh.setColorAt(index, colors[items[index].tone % colors.length])
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

function buildBroadleafInstances(
  items: readonly TreeScatter[],
  bag: ResourceBag,
): THREE.InstancedMesh[] {
  const trunkGeometry = bag.track(new THREE.CylinderGeometry(0.18, 0.27, 1.6, 6))
  const lowerGeometry = bag.track(new THREE.IcosahedronGeometry(1, 0))
  const upperGeometry = bag.track(new THREE.IcosahedronGeometry(1, 0))
  const trunkMaterial = standardMaterial(bag, P.trunk, { roughness: 0.98 })
  const leafMaterial = standardMaterial(bag, '#ffffff')
  const trunk = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, items.length)
  const lower = new THREE.InstancedMesh(lowerGeometry, leafMaterial, items.length)
  const upper = new THREE.InstancedMesh(upperGeometry, leafMaterial, items.length)
  trunk.name = 'broadleaf-trunks'
  lower.name = 'broadleaf-canopies-lower'
  upper.name = 'broadleaf-canopies-upper'
  const lowerColors = toneColors([P.canopyDark, P.canopyMid, P.canopyDark])
  const upperColors = toneColors([P.canopyLight, P.canopyMid, P.canopyLight])
  items.forEach((item, index) => {
    const s = item.scale
    trunk.setMatrixAt(index, matrixFor(item.x, item.y + 0.8 * s, item.z, item.rotation, s, s, s))
    lower.setMatrixAt(index, matrixFor(item.x, item.y + 2.08 * s, item.z, item.rotation, 1.24 * s, 1 * s, 1.12 * s))
    upper.setMatrixAt(index, matrixFor(item.x + 0.12 * s, item.y + 2.86 * s, item.z - 0.08 * s, item.rotation + 0.45, 0.86 * s, 0.82 * s, 0.9 * s))
  })
  for (const mesh of [trunk, lower, upper]) {
    mesh.castShadow = true
    mesh.receiveShadow = false
    mesh.frustumCulled = false
    mesh.instanceMatrix.needsUpdate = true
  }
  paintInstances(lower, items, lowerColors)
  paintInstances(upper, items, upperColors)
  return [trunk, lower, upper]
}

function buildPineInstances(items: readonly TreeScatter[], bag: ResourceBag): THREE.InstancedMesh[] {
  const trunkGeometry = bag.track(new THREE.CylinderGeometry(0.16, 0.24, 1.3, 6))
  const lowerGeometry = bag.track(new THREE.ConeGeometry(1.18, 1.95, 7))
  const upperGeometry = bag.track(new THREE.ConeGeometry(0.83, 1.6, 7))
  const trunkMaterial = standardMaterial(bag, P.trunk, { roughness: 0.98 })
  const leafMaterial = standardMaterial(bag, '#ffffff')
  const trunk = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, items.length)
  const lower = new THREE.InstancedMesh(lowerGeometry, leafMaterial, items.length)
  const upper = new THREE.InstancedMesh(upperGeometry, leafMaterial, items.length)
  trunk.name = 'pine-trunks'
  lower.name = 'pine-crowns-lower'
  upper.name = 'pine-crowns-upper'
  const lowerColors = toneColors([P.canopyDark, P.canopyDark, P.canopyMid])
  const upperColors = toneColors([P.canopyMid, P.canopyLight, P.canopyLight])
  items.forEach((item, index) => {
    const s = item.scale
    trunk.setMatrixAt(index, matrixFor(item.x, item.y + 0.65 * s, item.z, item.rotation, s, s, s))
    lower.setMatrixAt(index, matrixFor(item.x, item.y + 1.8 * s, item.z, item.rotation, s, s, s))
    upper.setMatrixAt(index, matrixFor(item.x, item.y + 2.72 * s, item.z, item.rotation + 0.3, s, s, s))
  })
  for (const mesh of [trunk, lower, upper]) {
    mesh.castShadow = true
    mesh.frustumCulled = false
    mesh.instanceMatrix.needsUpdate = true
  }
  paintInstances(lower, items, lowerColors)
  paintInstances(upper, items, upperColors)
  return [trunk, lower, upper]
}

function buildShrubs(items: readonly ScatterItem[], bag: ResourceBag): THREE.InstancedMesh {
  const geometry = bag.track(new THREE.IcosahedronGeometry(0.62, 0))
  const material = standardMaterial(bag, '#ffffff')
  const mesh = new THREE.InstancedMesh(geometry, material, items.length)
  mesh.name = 'shrub-clusters'
  items.forEach((item, index) => {
    mesh.setMatrixAt(index, matrixFor(item.x, item.y + 0.4 * item.scale, item.z, item.rotation, 1.15 * item.scale, 0.74 * item.scale, 1.04 * item.scale))
  })
  paintInstances(mesh, items, toneColors([P.grassDark, P.grassMid, P.canopyMid]))
  mesh.castShadow = true
  mesh.frustumCulled = false
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}

function buildRocks(items: readonly ScatterItem[], bag: ResourceBag): THREE.InstancedMesh {
  const geometry = bag.track(new THREE.DodecahedronGeometry(0.58, 0))
  const material = standardMaterial(bag, '#ffffff', { roughness: 0.99 })
  const mesh = new THREE.InstancedMesh(geometry, material, items.length)
  mesh.name = 'rock-clusters'
  items.forEach((item, index) => {
    mesh.setMatrixAt(index, matrixFor(item.x, item.y + 0.26 * item.scale, item.z, item.rotation, 1.12 * item.scale, 0.72 * item.scale, 0.96 * item.scale))
  })
  paintInstances(mesh, items, toneColors([P.rockDark, P.rockLight, P.stoneShade]))
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.frustumCulled = false
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}

function buildLanterns(items: readonly LanternScatter[], bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'path-stone-lanterns'
  const stone = standardMaterial(bag, P.stone, { roughness: 0.98 })
  const glow = standardMaterial(bag, P.lanternGlow, { roughness: 0.86 })
  const baseGeometry = bag.track(new THREE.CylinderGeometry(0.43, 0.5, 0.26, 8))
  const postGeometry = bag.track(new THREE.CylinderGeometry(0.17, 0.22, 0.78, 6))
  const lampGeometry = bag.track(new THREE.BoxGeometry(0.5, 0.38, 0.5))
  const roofGeometry = bag.track(new THREE.ConeGeometry(0.48, 0.28, 4))
  const base = new THREE.InstancedMesh(baseGeometry, stone, items.length)
  const post = new THREE.InstancedMesh(postGeometry, stone, items.length)
  const lamp = new THREE.InstancedMesh(lampGeometry, glow, items.length)
  const roof = new THREE.InstancedMesh(roofGeometry, stone, items.length)
  base.name = 'lantern-bases'
  post.name = 'lantern-posts'
  lamp.name = 'lantern-cages'
  roof.name = 'lantern-caps'
  items.forEach((item, index) => {
    const s = item.scale
    base.setMatrixAt(index, matrixFor(item.x, item.y + 0.13 * s, item.z, item.rotation, s, s, s))
    post.setMatrixAt(index, matrixFor(item.x + item.side * 0.04 * s, item.y + 0.65 * s, item.z, item.rotation, s, s, s))
    lamp.setMatrixAt(index, matrixFor(item.x + item.side * 0.04 * s, item.y + 1.23 * s, item.z, item.rotation, s, s, s))
    roof.setMatrixAt(index, matrixFor(item.x + item.side * 0.04 * s, item.y + 1.56 * s, item.z, item.rotation + Math.PI / 4, s, s, s))
  })
  for (const mesh of [base, post, lamp, roof]) {
    mesh.castShadow = true
    mesh.frustumCulled = false
    mesh.instanceMatrix.needsUpdate = true
    group.add(mesh)
  }
  return group
}

export function buildEnvironment(
  scatter: ScatterPlan,
  bag: ResourceBag,
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'low-poly-environment'
  const broadleaf = scatter.trees.filter((item) => item.kind === 'broadleaf')
  const pine = scatter.trees.filter((item) => item.kind === 'pine')
  group.add(
    ...buildBroadleafInstances(broadleaf, bag),
    ...buildPineInstances(pine, bag),
    buildShrubs(scatter.shrubs, bag),
    buildRocks(scatter.rocks, bag),
    buildLanterns(scatter.lanterns, bag),
  )
  return group
}
