import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..')
const digest = bytes => createHash('sha256').update(bytes).digest('hex')

function decode(file) {
  const bytes = readFileSync(file)
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF')
  const jsonLength = bytes.readUInt32LE(12)
  const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength))
  const binOffset = 20 + jsonLength + 8
  function accessorBytes(id) {
    const accessor = gltf.accessors[id]
    const view = gltf.bufferViews[accessor.bufferView]
    const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[accessor.type]
    const componentBytes = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }[accessor.componentType]
    assert.ok(components && componentBytes, `Unsupported accessor ${id}`)
    const width = components * componentBytes
    const stride = view.byteStride || width
    const start = binOffset + (view.byteOffset || 0) + (accessor.byteOffset || 0)
    const out = Buffer.alloc(accessor.count * width)
    for (let i = 0; i < accessor.count; i++)
      bytes.copy(out, i * width, start + i * stride, start + i * stride + width)
    return out
  }
  const pine = {}
  for (const lod of [0, 1, 2]) {
    const name = `pine_LOD${lod}`
    const rootNode = gltf.nodes.find(node => node.name === name)
    assert.ok(rootNode)
    const child = rootNode.children.map(index => gltf.nodes[index]).find(node => node.mesh !== undefined)
    assert.ok(child)
    const primitive = gltf.meshes[child.mesh].primitives[0]
    pine[name] = Object.fromEntries([['POSITION', primitive.attributes.POSITION],
      ['NORMAL', primitive.attributes.NORMAL], ['TEXCOORD_0', primitive.attributes.TEXCOORD_0],
      ['indices', primitive.indices]].map(([key, id]) => [key, accessorBytes(id)]))
  }
  return pine
}

function compare(first, second) {
  for (const name of Object.keys(first)) for (const key of Object.keys(first[name]))
    assert.equal(digest(first[name][key]), digest(second[name][key]), `${name} ${key} changed`)
}

const baseline = decode(path.join(root, 'src/p23/assets/vegetation-v1/vegetation_v1.glb'))
const candidate = decode(path.join(root, 'src/p23/assets/vegetation-v1-1/vegetation_v1_1.glb'))
compare(baseline, candidate)
const changed = structuredClone(candidate)
changed.pine_LOD1.POSITION[0] ^= 1
assert.throws(() => compare(baseline, changed), /pine_LOD1 POSITION changed/)
console.log(JSON.stringify({ roots: Object.keys(candidate), geometryStreamsPerRoot: 4,
  pineGeometryEqual: true, mutationRejected: true,
  hashes: Object.fromEntries(Object.entries(candidate).map(([name, streams]) =>
    [name, Object.fromEntries(Object.entries(streams).map(([key, bytes]) => [key, digest(bytes)]))])) }))
