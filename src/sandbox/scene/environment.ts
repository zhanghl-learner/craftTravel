import * as THREE from 'three'
import { SANDBOX_PALETTE as P } from './palette'
import type { ResourceBag } from './resources'
import {
  ENTRY_PLAZA,
  PATH,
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

function surfaceColor(grid: TerrainGrid, x: number, z: number): THREE.Color {
  const height = sampleTerrain(grid, x, z)
  const lower = new THREE.Color(P.grassDark)
  const middle = new THREE.Color(P.grassMid)
  const upper = new THREE.Color(P.grassLight)
  const heightMix = clamp((height + 0.8) / 4.4, 0, 1)
  const base = lower.clone().lerp(middle, smoothstep(0, 0.66, heightMix))
  base.lerp(upper, smoothstep(0.32, 1, heightMix) * 0.68)
  const meadow = 0.5 + 0.5 * Math.sin(x * 0.135 + 0.8) * Math.cos(z * 0.115 - 0.35)
  return base.offsetHSL(0, -0.01, (meadow - 0.5) * 0.045)
}

/** Indexed, shared-vertex terrain: smooth normals, matching the two sampleTerrain triangles. */
export function buildTerrain(
  grid: TerrainGrid,
  bag: ResourceBag,
  grassTexture?: THREE.Texture,
): THREE.Mesh {
  const positions: number[] = []
  const colors: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let row = 0; row < grid.columns; row++) {
    const z = -grid.half + row * grid.cell
    for (let column = 0; column < grid.columns; column++) {
      const x = -grid.half + column * grid.cell
      const height = grid.heights[row * grid.columns + column]
      const color = surfaceColor(grid, x, z)
      positions.push(x, height, z)
      colors.push(color.r, color.g, color.b)
      uvs.push((x + grid.half) / 7.8, (z + grid.half) / 7.8)
    }
  }

  for (let row = 0; row < grid.segments; row++) {
    for (let column = 0; column < grid.segments; column++) {
      const a = row * grid.columns + column
      const b = a + 1
      const c = a + grid.columns
      const d = c + 1
      // Same a-c-b / b-c-d diagonal as sampleTerrain().
      indices.push(a, c, b, b, c, d)
    }
  }

  const geometry = bag.track(new THREE.BufferGeometry())
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: grassTexture ?? null,
    vertexColors: true,
    roughness: 0.98,
    metalness: 0,
    flatShading: false,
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
  readonly distance: number
}

function ribbonSamples(): readonly RibbonSample[] {
  const samples: RibbonSample[] = []
  let distance = 0
  let previousX = pathCenterX(PATH.minZ - 0.15)
  let previousZ = PATH.minZ - 0.15
  for (let z = PATH.minZ - 0.15; z <= PATH.maxZ + 0.15; z += 0.72) {
    const x = pathCenterX(z)
    const delta = 0.08
    const slope = (pathCenterX(z + delta) - pathCenterX(z - delta)) / (delta * 2)
    const length = Math.hypot(1, slope)
    if (samples.length) distance += Math.hypot(x - previousX, z - previousZ)
    samples.push({ z, x, acrossX: 1 / length, acrossZ: -slope / length, distance })
    previousX = x
    previousZ = z
  }
  return samples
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
  texture?: THREE.Texture,
): THREE.Mesh {
  const samples = ribbonSamples()
  const vertices: number[] = []
  const uvs: number[] = []
  for (const sample of samples) {
    for (let acrossIndex = 0; acrossIndex <= acrossSegments; acrossIndex++) {
      const ratio = acrossIndex / acrossSegments
      const side = ratio * 2 - 1
      const lateral = centerOffset + side * width / 2
      const x = sample.x + sample.acrossX * lateral
      const z = sample.z + sample.acrossZ * lateral
      vertices.push(x, sampleTerrain(grid, x, z) + lift, z)
      uvs.push(ratio, sample.distance / 5.8)
    }
  }
  const columns = acrossSegments + 1
  const flat: number[] = []
  const flatUvs: number[] = []
  for (let row = 0; row < samples.length - 1; row++) {
    for (let column = 0; column < acrossSegments; column++) {
      const a = row * columns + column
      const b = a + 1
      const c = a + columns
      const d = c + 1
      for (const vertex of [a, c, b, b, c, d]) {
        flat.push(vertices[vertex * 3], vertices[vertex * 3 + 1], vertices[vertex * 3 + 2])
        flatUvs.push(uvs[vertex * 2], uvs[vertex * 2 + 1])
      }
    }
  }
  const geometry = bag.track(new THREE.BufferGeometry())
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(flatUvs, 2))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: texture ? '#ffffff' : color,
    map: texture ?? null,
    roughness: 0.98,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = name
  mesh.receiveShadow = true
  return mesh
}

export function buildPath(
  grid: TerrainGrid,
  bag: ResourceBag,
  paverTexture?: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'stone-path'
  const road = buildRibbon(grid, bag, 'path-road', 0, PATH.visualHalfWidth * 2, 0.052, P.path, 6, paverTexture)
  const edgeCenter = PATH.visualHalfWidth + PATH.edgeWidth / 2
  const leftEdge = buildRibbon(grid, bag, 'path-edge-left', -edgeCenter, PATH.edgeWidth, 0.064, P.pathEdge, 1)
  const rightEdge = buildRibbon(grid, bag, 'path-edge-right', edgeCenter, PATH.edgeWidth, 0.064, P.pathEdge, 1)
  group.add(road, leftEdge, rightEdge)
  return group
}

export function buildTemplePlaza(
  bag: ResourceBag,
  plazaTexture?: THREE.Texture,
  stoneTexture?: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'temple-stone-plaza'
  const geometry = bag.track(new THREE.CircleGeometry(8.86, 48))
  geometry.rotateX(-Math.PI / 2)
  const topMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: plazaTexture ? '#ffffff' : P.stone,
    map: plazaTexture ?? null,
    roughness: 0.96,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }))
  const top = new THREE.Mesh(geometry, topMaterial)
  top.name = 'temple-plaza-inlay'
  top.position.set(TEMPLE_SITE.x, TEMPLE_SITE.padHeight + 0.014, TEMPLE_SITE.z)
  top.receiveShadow = true
  group.add(top)

  const borderGeometry = bag.track(new THREE.RingGeometry(8.62, 9.18, 48))
  borderGeometry.rotateX(-Math.PI / 2)
  const borderMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: stoneTexture ? '#ffffff' : P.stoneShade,
    map: stoneTexture ?? null,
    roughness: 0.97,
    metalness: 0,
  }))
  const border = new THREE.Mesh(borderGeometry, borderMaterial)
  border.name = 'temple-plaza-outer-border'
  border.position.set(TEMPLE_SITE.x, TEMPLE_SITE.padHeight + 0.022, TEMPLE_SITE.z)
  border.receiveShadow = true
  group.add(border)

  const trimMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: P.stoneShade,
    roughness: 0.97,
    metalness: 0,
    flatShading: true,
  }))
  for (const [radius, tube, y] of [[7.78, 0.06, 0.055], [8.98, 0.075, 0.042]] as const) {
    const ring = new THREE.Mesh(bag.track(new THREE.TorusGeometry(radius, tube, 4, 48)), trimMaterial)
    ring.name = `temple-plaza-trim-${radius}`
    ring.rotation.x = Math.PI / 2
    ring.position.set(TEMPLE_SITE.x, TEMPLE_SITE.padHeight + y, TEMPLE_SITE.z)
    ring.receiveShadow = true
    group.add(ring)
  }
  return group
}

export function buildEntrancePlaza(
  bag: ResourceBag,
  plazaTexture?: THREE.Texture,
  stoneTexture?: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'entry-stone-plaza'
  group.position.set(ENTRY_PLAZA.x, pathGrade(27.5), ENTRY_PLAZA.z)
  const geometry = bag.track(new THREE.CylinderGeometry(
    ENTRY_PLAZA.radius,
    ENTRY_PLAZA.radius + 0.14,
    ENTRY_PLAZA.heightOffset,
    20,
    1,
    false,
  ))
  const sideMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: stoneTexture ? '#ffffff' : P.stoneShade,
    map: stoneTexture ?? null,
    roughness: 0.96,
    metalness: 0,
  }))
  const topMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: plazaTexture ? '#ffffff' : P.entryPlaza,
    map: plazaTexture ?? null,
    roughness: 0.97,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }))
  const body = new THREE.Mesh(geometry, [sideMaterial, topMaterial, sideMaterial])
  body.name = 'entry-plaza-disc'
  body.position.y = ENTRY_PLAZA.heightOffset / 2
  body.receiveShadow = true
  group.add(body)

  const ringGeometry = bag.track(new THREE.RingGeometry(3.54, 3.8, 32))
  ringGeometry.rotateX(-Math.PI / 2)
  const ring = new THREE.Mesh(ringGeometry, sideMaterial)
  ring.name = 'entry-plaza-flush-border'
  ring.position.y = ENTRY_PLAZA.heightOffset + 0.003
  ring.receiveShadow = true
  group.add(ring)
  return group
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

const matrixObject = new THREE.Object3D()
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
  return matrixFromEuler(x, y, z, 0, rotationY, 0, scaleX, scaleY, scaleZ)
}

function matrixFromEuler(
  x: number,
  y: number,
  z: number,
  rotationX: number,
  rotationY: number,
  rotationZ: number,
  scaleX: number,
  scaleY: number,
  scaleZ: number,
): THREE.Matrix4 {
  matrixObject.position.set(x, y, z)
  matrixObject.rotation.set(rotationX, rotationY, rotationZ)
  matrixObject.scale.set(scaleX, scaleY, scaleZ)
  matrixObject.updateMatrix()
  return matrixObject.matrix.clone()
}

function paintInstances(mesh: THREE.InstancedMesh, items: readonly ScatterItem[], colors: readonly THREE.Color[]) {
  for (let index = 0; index < items.length; index++) {
    mesh.setColorAt(index, colors[items[index].tone % colors.length])
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

function finishInstances(mesh: THREE.InstancedMesh, castShadow = true, receiveShadow = false) {
  mesh.castShadow = castShadow
  mesh.receiveShadow = receiveShadow
  mesh.frustumCulled = false
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}

function buildBroadleafInstances(items: readonly TreeScatter[], bag: ResourceBag): THREE.InstancedMesh[] {
  const trunkGeometry = bag.track(new THREE.CylinderGeometry(0.18, 0.28, 1.68, 8))
  const branchGeometry = bag.track(new THREE.CylinderGeometry(0.065, 0.11, 1.1, 5))
  const lobeGeometry = bag.track(new THREE.DodecahedronGeometry(1, 0))
  const trunkMaterial = standardMaterial(bag, P.trunk, { roughness: 0.98, flatShading: false })
  const leafMaterial = standardMaterial(bag, '#ffffff')
  const trunk = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, items.length)
  const branches = new THREE.InstancedMesh(branchGeometry, trunkMaterial, items.length * 2)
  const lobes = ['main', 'upper', 'sideLeft', 'sideRight'].map((part) => {
    const mesh = new THREE.InstancedMesh(lobeGeometry, leafMaterial, items.length)
    mesh.name = `broadleaf-crown-${part}`
    return mesh
  })
  const [main, upper, sideLeft, sideRight] = lobes
  trunk.name = 'broadleaf-trunks'
  branches.name = 'broadleaf-branches'
  items.forEach((item, index) => {
    const s = item.scale
    trunk.setMatrixAt(index, matrixFor(item.x, item.y + 0.84 * s, item.z, item.rotation, s, s, s))
    branches.setMatrixAt(index * 2, matrixFromEuler(item.x - 0.26 * s, item.y + 1.72 * s, item.z, -0.12, item.rotation, -0.52, s, s, s))
    branches.setMatrixAt(index * 2 + 1, matrixFromEuler(item.x + 0.27 * s, item.y + 1.88 * s, item.z, 0.16, item.rotation, 0.48, s, s, s))
    main.setMatrixAt(index, matrixFor(item.x, item.y + 2.15 * s, item.z, item.rotation, 1.36 * s, 1.08 * s, 1.26 * s))
    upper.setMatrixAt(index, matrixFor(item.x + 0.18 * s, item.y + 2.94 * s, item.z - 0.12 * s, item.rotation + 0.4, 1.06 * s, 0.94 * s, 1.02 * s))
    sideLeft.setMatrixAt(index, matrixFor(item.x - 0.78 * s, item.y + 2.45 * s, item.z + 0.2 * s, item.rotation + 0.7, 0.86 * s, 0.78 * s, 0.92 * s))
    sideRight.setMatrixAt(index, matrixFor(item.x + 0.72 * s, item.y + 2.4 * s, item.z - 0.28 * s, item.rotation + 1.05, 0.82 * s, 0.76 * s, 0.9 * s))
  })
  finishInstances(trunk)
  finishInstances(branches)
  for (const mesh of lobes) finishInstances(mesh)
  paintInstances(main, items, toneColors([P.canopyDark, P.canopyDark, P.canopyMid]))
  paintInstances(upper, items, toneColors([P.canopyLight, P.canopyMid, P.canopyLight]))
  paintInstances(sideLeft, items, toneColors([P.canopyMid, P.canopyDark, P.canopyMid]))
  paintInstances(sideRight, items, toneColors([P.canopyMid, P.canopyLight, P.canopyDark]))
  return [trunk, branches, ...lobes]
}

function buildPineInstances(items: readonly TreeScatter[], bag: ResourceBag): THREE.InstancedMesh[] {
  const trunkGeometry = bag.track(new THREE.CylinderGeometry(0.16, 0.25, 1.45, 7))
  const tiers = [
    { radius: 1.32, height: 1.56, y: 1.6, colors: [P.canopyDark, P.canopyDark, P.canopyMid] },
    { radius: 1.1, height: 1.42, y: 2.45, colors: [P.canopyDark, P.canopyMid, P.canopyMid] },
    { radius: 0.86, height: 1.34, y: 3.19, colors: [P.canopyMid, P.canopyMid, P.canopyLight] },
    { radius: 0.56, height: 1.18, y: 3.87, colors: [P.canopyLight, P.canopyLight, P.canopyMid] },
  ]
  const trunkMaterial = standardMaterial(bag, P.trunk, { roughness: 0.98, flatShading: false })
  const leafMaterial = standardMaterial(bag, '#ffffff')
  const trunk = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, items.length)
  trunk.name = 'pine-trunks'
  finishInstances(trunk)
  const meshes = [trunk]
  for (const [index, tier] of tiers.entries()) {
    const geometry = bag.track(new THREE.ConeGeometry(tier.radius, tier.height, 8))
    const mesh = new THREE.InstancedMesh(geometry, leafMaterial, items.length)
    mesh.name = `pine-crown-tier-${index + 1}`
    items.forEach((item, itemIndex) => {
      const s = item.scale
      if (index === 0) trunk.setMatrixAt(itemIndex, matrixFor(item.x, item.y + 0.72 * s, item.z, item.rotation, s, s, s))
      mesh.setMatrixAt(itemIndex, matrixFor(item.x, item.y + tier.y * s, item.z, item.rotation + index * 0.27, s, s, s))
    })
    finishInstances(mesh)
    paintInstances(mesh, items, toneColors(tier.colors))
    meshes.push(mesh)
  }
  return meshes
}

function buildOrnamentalInstances(items: readonly TreeScatter[], bag: ResourceBag): THREE.InstancedMesh[] {
  const trunkGeometry = bag.track(new THREE.CylinderGeometry(0.11, 0.2, 2.48, 7))
  const lobeGeometry = bag.track(new THREE.DodecahedronGeometry(1, 0))
  const trunkMaterial = standardMaterial(bag, P.trunk, { roughness: 0.98, flatShading: false })
  const leafMaterial = standardMaterial(bag, '#ffffff')
  const trunk = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, items.length)
  trunk.name = 'ornamental-trunks'
  const lobes = [0, 1, 2, 3].map((index) => {
    const mesh = new THREE.InstancedMesh(lobeGeometry, leafMaterial, items.length)
    mesh.name = `ornamental-crown-lobe-${index + 1}`
    return mesh
  })
  items.forEach((item, index) => {
    const s = item.scale
    trunk.setMatrixAt(index, matrixFor(item.x, item.y + 1.24 * s, item.z, item.rotation, s, s, s))
    lobes[0].setMatrixAt(index, matrixFor(item.x - 0.52 * s, item.y + 2.42 * s, item.z + 0.08 * s, item.rotation + 0.2, 1.02 * s, 0.56 * s, 0.9 * s))
    lobes[1].setMatrixAt(index, matrixFor(item.x + 0.6 * s, item.y + 2.58 * s, item.z - 0.08 * s, item.rotation + 0.8, 1.04 * s, 0.58 * s, 0.92 * s))
    lobes[2].setMatrixAt(index, matrixFor(item.x + 0.02 * s, item.y + 3.12 * s, item.z, item.rotation + 1.35, 1.16 * s, 0.63 * s, 1.0 * s))
    lobes[3].setMatrixAt(index, matrixFor(item.x - 0.08 * s, item.y + 3.56 * s, item.z + 0.04 * s, item.rotation + 1.9, 0.82 * s, 0.51 * s, 0.76 * s))
  })
  finishInstances(trunk)
  for (const mesh of lobes) finishInstances(mesh)
  const palettes = [
    [P.ornamentalGoldDark, P.ornamentalGold, P.ornamentalGoldLight],
    [P.ornamentalRoseDark, P.ornamentalRose, P.ornamentalRoseLight],
    [P.ornamentalJadeDark, P.ornamentalJade, P.ornamentalJadeLight],
  ]
  const colorsByLobe = palettes.map((palette) => toneColors(palette))
  lobes.forEach((mesh, lobeIndex) => {
    items.forEach((item, index) => {
      const palette = colorsByLobe[item.tone % colorsByLobe.length]
      mesh.setColorAt(index, palette[(lobeIndex + item.tone) % palette.length])
    })
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })
  return [trunk, ...lobes]
}

function buildShrubs(items: readonly ScatterItem[], bag: ResourceBag): THREE.InstancedMesh[] {
  const geometry = bag.track(new THREE.DodecahedronGeometry(0.72, 0))
  const material = standardMaterial(bag, '#ffffff')
  const main = new THREE.InstancedMesh(geometry, material, items.length)
  const upper = new THREE.InstancedMesh(geometry, material, items.length)
  main.name = 'shrub-clusters-main'
  upper.name = 'shrub-clusters-upper'
  items.forEach((item, index) => {
    const s = item.scale
    main.setMatrixAt(index, matrixFor(item.x, item.y + 0.42 * s, item.z, item.rotation, 1.12 * s, 0.72 * s, 1.0 * s))
    upper.setMatrixAt(index, matrixFor(item.x + 0.26 * s, item.y + 0.76 * s, item.z - 0.12 * s, item.rotation + 0.55, 0.7 * s, 0.54 * s, 0.68 * s))
  })
  finishInstances(main)
  finishInstances(upper)
  paintInstances(main, items, toneColors([P.grassDark, P.grassMid, P.canopyMid]))
  paintInstances(upper, items, toneColors([P.canopyMid, P.canopyLight, P.grassMid]))
  return [main, upper]
}

function buildRocks(items: readonly ScatterItem[], bag: ResourceBag): THREE.InstancedMesh {
  const geometry = bag.track(new THREE.DodecahedronGeometry(0.58, 0))
  const material = standardMaterial(bag, '#ffffff', { roughness: 0.99 })
  const mesh = new THREE.InstancedMesh(geometry, material, items.length)
  mesh.name = 'rock-clusters'
  items.forEach((item, index) => {
    mesh.setMatrixAt(index, matrixFor(item.x, item.y + 0.26 * item.scale, item.z, item.rotation, 1.12 * item.scale, 0.72 * item.scale, 0.96 * item.scale))
  })
  finishInstances(mesh, true, true)
  paintInstances(mesh, items, toneColors([P.rockDark, P.rockLight, P.stoneShade]))
  return mesh
}

function buildFlowers(items: readonly ScatterItem[], bag: ResourceBag): THREE.InstancedMesh[] {
  const stemGeometry = bag.track(new THREE.ConeGeometry(0.055, 0.28, 4))
  const headGeometry = bag.track(new THREE.DodecahedronGeometry(0.105, 0))
  const stemMaterial = standardMaterial(bag, '#ffffff')
  const headMaterial = standardMaterial(bag, '#ffffff')
  const stems = new THREE.InstancedMesh(stemGeometry, stemMaterial, items.length * 3)
  const heads = new THREE.InstancedMesh(headGeometry, headMaterial, items.length * 3)
  stems.name = 'flower-stems'
  heads.name = 'flower-heads'
  const stemPalette = toneColors([P.grassDark, P.canopyMid, P.grassMid])
  const headPalette = toneColors([P.flowerCream, P.flowerYellow, P.flowerRose, P.flowerWhite])
  let cursor = 0
  items.forEach((item, index) => {
    const s = item.scale
    for (let branch = 0; branch < 3; branch++) {
      const angle = index * 2.399 + branch * 2.094
      const radius = (0.12 + branch * 0.06) * s
      const x = item.x + Math.cos(angle) * radius
      const z = item.z + Math.sin(angle) * radius
      const stemScale = 0.82 + branch * 0.11
      const height = 0.27 * stemScale * s
      stems.setMatrixAt(cursor, matrixFromEuler(
        x,
        item.y + height / 2,
        z,
        Math.cos(angle) * 0.12,
        angle,
        Math.sin(angle) * 0.1,
        s * stemScale,
        s * stemScale,
        s * stemScale,
      ))
      heads.setMatrixAt(cursor, matrixFor(x, item.y + height + 0.055 * s, z, angle, s, s * 0.82, s))
      stems.setColorAt(cursor, stemPalette[(item.tone + branch) % stemPalette.length])
      heads.setColorAt(cursor, headPalette[(item.tone + index + branch) % headPalette.length])
      cursor++
    }
  })
  finishInstances(stems, false, false)
  finishInstances(heads, false, false)
  if (stems.instanceColor) stems.instanceColor.needsUpdate = true
  if (heads.instanceColor) heads.instanceColor.needsUpdate = true
  return [stems, heads]
}

function buildGrassTufts(items: readonly ScatterItem[], bag: ResourceBag): THREE.InstancedMesh {
  const geometry = bag.track(new THREE.ConeGeometry(0.13, 0.43, 5))
  const material = standardMaterial(bag, '#ffffff')
  const mesh = new THREE.InstancedMesh(geometry, material, items.length * 3)
  mesh.name = 'grass-tuft-clusters'
  const palette = toneColors([P.grassDark, P.canopyMid, P.grassMid])
  let cursor = 0
  items.forEach((item, index) => {
    const s = item.scale
    for (let blade = 0; blade < 3; blade++) {
      const angle = index * 1.73 + blade * 2.094
      const radius = 0.11 * s
      const bladeScale = 0.76 + blade * 0.12
      mesh.setMatrixAt(cursor, matrixFromEuler(
        item.x + Math.cos(angle) * radius,
        item.y + 0.2 * s * bladeScale,
        item.z + Math.sin(angle) * radius,
        Math.sin(angle) * 0.16,
        angle,
        Math.cos(angle) * 0.15,
        s * bladeScale,
        s * bladeScale,
        s * bladeScale,
      ))
      mesh.setColorAt(cursor, palette[(item.tone + blade + index) % palette.length])
      cursor++
    }
  })
  finishInstances(mesh, false, false)
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  return mesh
}

function buildLanterns(items: readonly LanternScatter[], bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'path-stone-lanterns'
  const stone = standardMaterial(bag, P.stone, { roughness: 0.96, flatShading: false })
  const stoneCap = standardMaterial(bag, P.stoneShade, { roughness: 0.97 })
  const glow = standardMaterial(bag, P.lanternGlow, {
    roughness: 0.88,
    emissive: new THREE.Color(P.goldDeep),
    emissiveIntensity: 0.12,
  })
  const specs = [
    { name: 'lantern-base', geometry: new THREE.CylinderGeometry(0.46, 0.58, 0.22, 10), y: 0.11, material: stone },
    { name: 'lantern-foot', geometry: new THREE.CylinderGeometry(0.28, 0.38, 0.16, 8), y: 0.3, material: stoneCap },
    { name: 'lantern-post', geometry: new THREE.CylinderGeometry(0.11, 0.15, 0.84, 8), y: 0.82, material: stone },
    { name: 'lantern-platform', geometry: new THREE.CylinderGeometry(0.42, 0.3, 0.14, 8), y: 1.31, material: stoneCap },
    { name: 'lantern-cage', geometry: new THREE.BoxGeometry(0.43, 0.44, 0.43), y: 1.6, material: glow },
    { name: 'lantern-roof', geometry: new THREE.ConeGeometry(0.54, 0.34, 4), y: 1.99, material: stoneCap, quarterTurn: true },
    { name: 'lantern-tip', geometry: new THREE.SphereGeometry(0.09, 8, 5), y: 2.22, material: stoneCap },
  ] as const
  for (const spec of specs) {
    const geometry = bag.track(spec.geometry)
    const mesh = new THREE.InstancedMesh(geometry, spec.material, items.length)
    mesh.name = spec.name
    items.forEach((item, index) => {
      const s = item.scale
      const offset = spec.name === 'lantern-base' || spec.name === 'lantern-foot' ? 0 : item.side * 0.04 * s
      const rotation = item.rotation + ('quarterTurn' in spec && spec.quarterTurn ? Math.PI / 4 : 0)
      mesh.setMatrixAt(index, matrixFor(item.x + offset, item.y + spec.y * s, item.z, rotation, s, s, s))
    })
    finishInstances(mesh, spec.name !== 'lantern-foot' && spec.name !== 'lantern-platform' && spec.name !== 'lantern-tip')
    group.add(mesh)
  }
  return group
}

export function buildEnvironment(scatter: ScatterPlan, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'low-poly-environment'
  const broadleaf = scatter.trees.filter((item) => item.kind === 'broadleaf')
  const pine = scatter.trees.filter((item) => item.kind === 'pine')
  const ornamental = scatter.trees.filter((item) => item.kind === 'ornamental')
  group.add(
    ...buildBroadleafInstances(broadleaf, bag),
    ...buildPineInstances(pine, bag),
    ...buildOrnamentalInstances(ornamental, bag),
    ...buildShrubs(scatter.shrubs, bag),
    buildRocks(scatter.rocks, bag),
    ...buildFlowers(scatter.flowers, bag),
    buildGrassTufts(scatter.grassTufts, bag),
    buildLanterns(scatter.lanterns, bag),
  )
  return group
}
