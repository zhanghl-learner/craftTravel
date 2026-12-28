import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { enforceBudget, enforceHorizontalVolume, horizontalOccupancy, inspect,
  readGlb, validateClosedMesh } from './inspect.mjs'

const folder = 'src/p23/assets/rock-v2-1-g1/'
const glb = readFileSync(folder + 'rock_v2_1_g1.glb')
const atlas = readFileSync(folder + 'paper_rock_v2_1_g1_512.png')
const manifest = JSON.parse(readFileSync(folder + 'rock_v2_1_g1_manifest.json', 'utf8'))
const gltf = readGlb(glb)
const report = inspect(gltf, manifest, glb, atlas)
const clone = value => structuredClone(value)
const missingRoot = clone(gltf)
missingRoot.nodes.find(node => node.name === 'rockA_LOD0').name = 'missing'
assert.throws(() => inspect(missingRoot, manifest, glb, atlas), /exactly three LOD0 roots/)
assert.throws(() => enforceBudget('rockA', 601), /triangle budget/)
const tetra = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]]
assert.throws(() => validateClosedMesh(tetra, [0, 1, 2, 0, 1, 3, 1, 2, 3]),
  /open or nonmanifold/)
assert.throws(() => validateClosedMesh(tetra, [0, 1, 1]), /degenerate/)
const crossCards = [{ positions: [[-1, 0, 0], [1, 0, 0], [1, 1, 0], [-1, 1, 0],
  [0, 0, -1], [0, 0, 1], [0, 1, 1], [0, 1, -1]],
indices: [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7] }]
const crossOccupancy = horizontalOccupancy(crossCards)
assert.throws(() => enforceHorizontalVolume(crossOccupancy), /insertion-card-like/)
const wrongMaterial = clone(gltf)
wrongMaterial.materials.push(clone(wrongMaterial.materials[0]))
assert.throws(() => inspect(wrongMaterial, manifest, glb, atlas), /shared material/)
const missingLayer = clone(gltf)
const cliff = missingLayer.nodes.find(node => node.name === 'cliffA_LOD0')
cliff.children = cliff.children.filter(id => !/die-cut layer 3 closed fold/.test(missingLayer.nodes[id].name || ''))
assert.throws(() => inspect(missingLayer, manifest, glb, atlas), /source component count|three real cut layers/)
const colorOnly = clone(gltf)
const wall = colorOnly.nodes.find(node => /continuous load-bearing folded wall/.test(node.name || ''))
const fakeLayer = colorOnly.nodes.find(node => /die-cut layer 1 closed fold/.test(node.name || ''))
fakeLayer.mesh = wall.mesh
assert.throws(() => inspect(colorOnly, manifest, glb, atlas), /color-only layer reuses the core mesh/)
console.log(JSON.stringify({ valid: report.report, negativeCases: 8,
  crossCardTopOccupancy: crossOccupancy,
  limitation: 'top occupancy rejects this cross-card case but cannot certify craft or exclude a flat horizontal sheet' }))
