import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { inspect, readGlb } from './inspect.mjs'

const folder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../src/p23/assets/rock-v1')
const bytes = readFileSync(path.join(folder, 'rock_v1.glb'))
const atlas = readFileSync(path.join(folder, 'paper_rock_v1_512.png'))
const manifest = JSON.parse(readFileSync(path.join(folder, 'rock_v1_manifest.json'), 'utf8'))
const gltf = readGlb(bytes)
const copy = value => structuredClone(value)
assert.equal(inspect(gltf, manifest, bytes, atlas).allLod0, 31240)

const missing = copy(gltf)
missing.nodes.find(node => node.name === 'ridgeB_LOD2').name = 'wrong_LOD2'
assert.throws(() => inspect(missing, manifest, bytes, atlas), /missing or duplicate root/)

const excessive = copy(gltf)
const rock = excessive.nodes.find(node => node.name === 'rockA_LOD2')
const primitive = excessive.meshes[excessive.nodes[rock.children[0]].mesh].primitives[0]
excessive.accessors[primitive.indices].count = 81 * 3
assert.throws(() => inspect(excessive, manifest, bytes, atlas), /triangle budget/)

const wrongMaterial = copy(gltf)
const cliff = wrongMaterial.nodes.find(node => node.name === 'cliffA_LOD0')
wrongMaterial.meshes[wrongMaterial.nodes[cliff.children[0]].mesh].primitives[0].material = 1
assert.throws(() => inspect(wrongMaterial, manifest, bytes, atlas), /nonshared material/)

const invalidUvBytes = Buffer.from(bytes)
const uvAccessor = gltf.accessors[gltf.meshes[0].primitives[0].attributes.TEXCOORD_0]
const jsonLength = bytes.readUInt32LE(12)
const uvOffset = 28 + jsonLength + (gltf.bufferViews[uvAccessor.bufferView].byteOffset || 0) + (uvAccessor.byteOffset || 0)
invalidUvBytes.writeFloatLE(-.25, uvOffset)
const amendedManifest = copy(manifest)
amendedManifest.files['rock_v1.glb'].sha256 = createHash('sha256').update(invalidUvBytes).digest('hex')
assert.throws(() => inspect(gltf, amendedManifest, invalidUvBytes, atlas), /UV out of range/)

const floating = copy(gltf)
const ridge = floating.nodes.find(node => node.name === 'ridgeA_LOD1')
const ridgePrimitive = floating.meshes[floating.nodes[ridge.children[0]].mesh].primitives[0]
floating.accessors[ridgePrimitive.attributes.POSITION].min[1] = .4
assert.throws(() => inspect(floating, manifest, bytes, atlas), /ground anchor/)
console.log('rock inspector: valid GLB and five negative cases PASS')
