import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { inspect, readGlb } from './inspect.mjs'

const folder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../src/p23/assets/vegetation-v1')
const bytes = readFileSync(path.join(folder, 'vegetation_v1.glb'))
const atlas = readFileSync(path.join(folder, 'paper_environment_v1_512.png'))
const manifest = JSON.parse(readFileSync(path.join(folder, 'vegetation_v1_manifest.json'), 'utf8'))
const gltf = readGlb(bytes)
const copy = value => structuredClone(value)
assert.equal(inspect(gltf, manifest, bytes, atlas).allLod0, 68400)

const missing = copy(gltf)
missing.nodes.find(node => node.name === 'pine_LOD2').name = 'wrong_LOD2'
assert.throws(() => inspect(missing, manifest, bytes, atlas), /missing or duplicate root/)

const excessive = copy(gltf)
const root = excessive.nodes.find(node => node.name === 'pine_LOD0')
const mesh = excessive.meshes[excessive.nodes[root.children[0]].mesh]
excessive.accessors[mesh.primitives[0].indices].count = 1201 * 3
assert.throws(() => inspect(excessive, manifest, bytes, atlas), /triangle budget/)

const wrongNode = copy(gltf)
wrongNode.nodes.find(node => node.name === 'shrub_LOD1').children = []
assert.throws(() => inspect(wrongNode, manifest, bytes, atlas), /incorrect child mesh count/)
console.log('vegetation inspector: valid asset and three negative cases PASS')
