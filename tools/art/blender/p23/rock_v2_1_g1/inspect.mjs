import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const folder = process.env.CT_ROCK_V21_ASSETS || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../src/p23/assets/rock-v2-1-g1')
const BUDGETS = { rockA: 600, cliffA: 1800, ridgeA: 3000 }
const sha = bytes => createHash('sha256').update(bytes).digest('hex')

export function enforceBudget(kind, triangles) {
  assert.ok(Number.isInteger(triangles) && triangles > 0 && triangles <= BUDGETS[kind],
    `triangle budget ${kind}: ${triangles}/${BUDGETS[kind]}`)
}

export function enforceHorizontalVolume(occupancy) {
  assert.ok(Number.isFinite(occupancy) && occupancy >= .30,
    `insertion-card-like top occupancy: ${occupancy}`)
}

export function readGlb(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF', 'GLB header')
  const jsonLength = bytes.readUInt32LE(12)
  assert.equal(bytes.toString('ascii', 16, 20), 'JSON', 'GLB JSON chunk')
  assert.equal(bytes.toString('ascii', 24 + jsonLength, 28 + jsonLength), 'BIN\0', 'GLB binary chunk')
  return JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength))
}

function accessorData(gltf, bytes, index) {
  const accessor = gltf.accessors[index]
  assert.ok(accessor && accessor.bufferView !== undefined, 'missing accessor/bufferView')
  const view = gltf.bufferViews[accessor.bufferView]
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3 }[accessor.type]
  assert.ok(width, `unsupported accessor type ${accessor.type}`)
  const componentBytes = accessor.componentType === 5126 ? 4 : accessor.componentType === 5125 ? 4
    : accessor.componentType === 5123 ? 2 : 0
  assert.ok(componentBytes, `unsupported component ${accessor.componentType}`)
  const jsonLength = bytes.readUInt32LE(12)
  const start = 28 + jsonLength + (view.byteOffset || 0) + (accessor.byteOffset || 0)
  const stride = view.byteStride || width * componentBytes
  const rows = []
  for (let i = 0; i < accessor.count; i++) {
    const row = []
    for (let c = 0; c < width; c++) {
      const offset = start + i * stride + c * componentBytes
      assert.ok(offset + componentBytes <= bytes.length, 'accessor exceeds binary chunk')
      row.push(accessor.componentType === 5126 ? bytes.readFloatLE(offset)
        : accessor.componentType === 5125 ? bytes.readUInt32LE(offset) : bytes.readUInt16LE(offset))
    }
    rows.push(width === 1 ? row[0] : row)
  }
  return rows
}

export function validateClosedMesh(positions, indices) {
  assert.equal(indices.length % 3, 0, 'indices must be triangles')
  const welded = new Map(), edges = new Map()
  const id = index => {
    const point = positions[index]
    assert.ok(point?.length === 3 && point.every(Number.isFinite), 'nonfinite POSITION')
    const key = point.map(value => Math.round(value * 1e5)).join(',')
    if (!welded.has(key)) welded.set(key, welded.size)
    return welded.get(key)
  }
  for (let i = 0; i < indices.length; i += 3) {
    const corners = indices.slice(i, i + 3).map(id)
    assert.equal(new Set(corners).size, 3, 'degenerate welded triangle')
    const [a, b, c] = indices.slice(i, i + 3).map(index => positions[index])
    const ab = a.map((v, axis) => b[axis] - v), ac = a.map((v, axis) => c[axis] - v)
    const cross = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0]]
    assert.ok(Math.hypot(...cross) > 1e-8, 'degenerate area')
    for (let edge = 0; edge < 3; edge++) {
      const pair = [corners[edge], corners[(edge + 1) % 3]].sort((x, y) => x - y)
      const key = pair.join(',')
      edges.set(key, (edges.get(key) || 0) + 1)
    }
  }
  assert.ok([...edges.values()].every(count => count === 2), 'open or nonmanifold shell')
  return { weldedVertices: welded.size, edges: edges.size }
}

function pointInTriangle(px, py, a, b, c) {
  const sign = (u, v, w) => (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1])
  const p = [px, py]
  const s1 = sign(p, a, b), s2 = sign(p, b, c), s3 = sign(p, c, a)
  return !(s1 < -1e-8 || s2 < -1e-8 || s3 < -1e-8) ||
    !(s1 > 1e-8 || s2 > 1e-8 || s3 > 1e-8)
}

export function horizontalOccupancy(meshes, resolution = 64) {
  const all = meshes.flatMap(mesh => mesh.positions)
  const min = [Math.min(...all.map(p => p[0])), Math.min(...all.map(p => p[2]))]
  const max = [Math.max(...all.map(p => p[0])), Math.max(...all.map(p => p[2]))]
  assert.ok(max[0] - min[0] > .01 && max[1] - min[1] > .01, 'flat horizontal bounds')
  const mask = new Uint8Array(resolution * resolution)
  for (const mesh of meshes) for (let t = 0; t < mesh.indices.length; t += 3) {
    const tri = mesh.indices.slice(t, t + 3).map(index => mesh.positions[index]).map(p => [p[0], p[2]])
    const area = Math.abs((tri[1][0] - tri[0][0]) * (tri[2][1] - tri[0][1]) -
      (tri[1][1] - tri[0][1]) * (tri[2][0] - tri[0][0]))
    if (area < 1e-10) continue
    const lo = [Math.min(...tri.map(p => p[0])), Math.min(...tri.map(p => p[1]))]
    const hi = [Math.max(...tri.map(p => p[0])), Math.max(...tri.map(p => p[1]))]
    const x0 = Math.max(0, Math.floor((lo[0] - min[0]) / (max[0] - min[0]) * resolution))
    const x1 = Math.min(resolution - 1, Math.ceil((hi[0] - min[0]) / (max[0] - min[0]) * resolution))
    const y0 = Math.max(0, Math.floor((lo[1] - min[1]) / (max[1] - min[1]) * resolution))
    const y1 = Math.min(resolution - 1, Math.ceil((hi[1] - min[1]) / (max[1] - min[1]) * resolution))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = min[0] + (x + .5) / resolution * (max[0] - min[0])
      const py = min[1] + (y + .5) / resolution * (max[1] - min[1])
      if (pointInTriangle(px, py, ...tri)) mask[y * resolution + x] = 1
    }
  }
  return mask.reduce((sum, value) => sum + value, 0) / mask.length
}

export function inspect(gltf, manifest, glbBytes, atlasBytes) {
  assert.ok(glbBytes.length <= 3 * 1024 * 1024, 'GLB >3 MiB')
  assert.equal(manifest.files['rock_v2_1_g1.glb'].sha256, sha(glbBytes), 'GLB SHA')
  assert.equal(manifest.files['paper_rock_v2_1_g1_512.png'].sha256, sha(atlasBytes), 'atlas SHA')
  assert.deepEqual(manifest.roots, ['rockA_LOD0', 'cliffA_LOD0', 'ridgeA_LOD0'])
  assert.equal(gltf.materials?.length, 1, 'shared material')
  assert.equal(gltf.images?.length, 1, 'embedded atlas')
  const found = gltf.nodes.filter(node => /^(rock|cliff|ridge)A_LOD\d+$/.test(node.name || ''))
  assert.deepEqual(found.map(node => node.name).sort(), [...manifest.roots].sort(), 'exactly three LOD0 roots')
  const report = {}
  for (const kind of Object.keys(BUDGETS)) {
    const root = gltf.nodes.find(node => node.name === `${kind}_LOD0`)
    const children = root.children || []
    const meshes = []
    for (const childId of children) {
      const meshId = gltf.nodes[childId].mesh
      if (meshId === undefined) continue
      const primitives = gltf.meshes[meshId].primitives
      assert.equal(primitives.length, 1, 'one primitive per source component')
      const primitive = primitives[0]
      assert.equal(primitive.material, 0, 'wrong GPU material')
      const positions = accessorData(gltf, glbBytes, primitive.attributes.POSITION)
      const normals = accessorData(gltf, glbBytes, primitive.attributes.NORMAL)
      const uvs = accessorData(gltf, glbBytes, primitive.attributes.TEXCOORD_0)
      const indices = accessorData(gltf, glbBytes, primitive.indices)
      assert.ok(uvs.every(row => row.every(value => Number.isFinite(value) && value >= 0 && value <= 1)), 'UV outside atlas')
      assert.ok(normals.every(row => row.every(Number.isFinite) && Math.hypot(...row) > .90), 'bad NORMAL')
      const topology = validateClosedMesh(positions, indices)
      meshes.push({ positions, indices, topology })
    }
    assert.equal(meshes.length, { rockA: 2, cliffA: 4, ridgeA: 1 }[kind], 'source component count')
    if (kind === 'cliffA') {
      const layerNodes = children.map(id => gltf.nodes[id]).filter(node => /die-cut layer [123] closed fold/.test(node.name || ''))
      assert.equal(layerNodes.length, 3, 'three real cut layers required')
      const uniqueLayerMeshes = new Set(layerNodes.map(node => node.mesh))
      assert.equal(uniqueLayerMeshes.size, 3, 'cut layers need independent physical meshes')
      const core = children.map(id => gltf.nodes[id]).find(node => /continuous load-bearing folded wall/.test(node.name || ''))
      assert.ok(core && !uniqueLayerMeshes.has(core.mesh), 'color-only layer reuses the core mesh')
      for (const node of layerNodes) {
        const primitive = gltf.meshes[node.mesh].primitives[0]
        const positions = accessorData(gltf, glbBytes, primitive.attributes.POSITION)
        const depth = Math.max(...positions.map(p => p[2])) - Math.min(...positions.map(p => p[2]))
        assert.ok(depth >= .03, 'color-only layer lacks physical cardstock thickness')
      }
    }
    const triangles = meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0)
    enforceBudget(kind, triangles)
    assert.equal(triangles, manifest.exportTriangles[kind], 'manifest triangle count')
    const all = meshes.flatMap(mesh => mesh.positions)
    const bounds = {
      min: [0, 1, 2].map(axis => Math.min(...all.map(point => point[axis]))),
      max: [0, 1, 2].map(axis => Math.max(...all.map(point => point[axis]))),
    }
    assert.ok(Math.abs(bounds.min[1]) < .02, `floating ${kind}`)
    const dimensions = bounds.max.map((value, axis) => +(value - bounds.min[axis]).toFixed(3))
    const occupancy = horizontalOccupancy(meshes)
    enforceHorizontalVolume(occupancy)
    report[kind] = { triangles, dimensionsXYZ: dimensions,
      topOccupancy: +occupancy.toFixed(3), components: meshes.length,
      closedWeldedEdges: meshes.map(mesh => mesh.topology.edges) }
  }
  return { bytes: glbBytes.length, materialCount: gltf.materials.length,
    atlasCount: gltf.images.length, report }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const glbBytes = readFileSync(path.join(folder, 'rock_v2_1_g1.glb'))
  const atlasBytes = readFileSync(path.join(folder, 'paper_rock_v2_1_g1_512.png'))
  const manifest = JSON.parse(readFileSync(path.join(folder, 'rock_v2_1_g1_manifest.json'), 'utf8'))
  console.log(JSON.stringify(inspect(readGlb(glbBytes), manifest, glbBytes, atlasBytes)))
}
