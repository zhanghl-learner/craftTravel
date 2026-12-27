import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const folder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../src/p23/assets/vegetation-v1-1')
const budgets = { pine: [1200, 400, 100], broadleaf: [1800, 600, 150], blossom: [2000, 700, 180], shrub: [400, 150, 40] }
const hash = data => createHash('sha256').update(data).digest('hex')

export function inspect(gltf, manifest, glbBytes, atlasBytes) {
  assert.equal(glbBytes.length <= 2097152, true, 'GLB exceeds 2 MiB')
  assert.equal(gltf.materials?.length, 1, 'one shared material required')
  assert.equal(gltf.images?.length, 1, 'one embedded atlas required')
  assert.equal(gltf.meshes?.length, 12, 'twelve mesh assets required')
  assert.equal(manifest.files['vegetation_v1_1.glb'].sha256, hash(glbBytes), 'GLB SHA mismatch')
  assert.equal(manifest.files['paper_environment_v1_1_512.png'].sha256, hash(atlasBytes), 'atlas SHA mismatch')
  const triangles = {}
  const heights = {}
  for (const [kind, levels] of Object.entries(budgets)) for (const [lod, budget] of levels.entries()) {
    const name = `${kind}_LOD${lod}`
    const matches = gltf.nodes.filter(node => node.name === name)
    assert.equal(matches.length, 1, `missing or duplicate root ${name}`)
    const children = matches[0].children || []
    const meshes = children.map(index => gltf.nodes[index].mesh).filter(index => index !== undefined)
    assert.equal(meshes.length, 1, `incorrect child mesh count: ${name}`)
    const primitives = gltf.meshes[meshes[0]].primitives
    assert.equal(primitives.length, 1, `multiple draw primitives: ${name}`)
    assert.equal(primitives[0].material, 0, `nonshared material: ${name}`)
    assert.ok(primitives[0].attributes.TEXCOORD_0 !== undefined, `missing UV: ${name}`)
    const indexCount = gltf.accessors[primitives[0].indices].count
    assert.equal(indexCount % 3, 0, `nontriangular indices: ${name}`)
    const count = indexCount / 3
    assert.ok(count > 0 && count <= budget, `triangle budget: ${name} ${count}/${budget}`)
    assert.equal(manifest.exportTriangles[name], count, `manifest triangle mismatch: ${name}`)
    triangles[name] = count
    const position = gltf.accessors[primitives[0].attributes.POSITION]
    assert.ok(position?.min?.every(Number.isFinite) && position?.max?.every(Number.isFinite), `missing bounds: ${name}`)
    assert.ok(Math.abs(position.min[1]) <= .02, `ground anchor: ${name}`)
    heights[name] = position.max[1] - position.min[1]
  }
  for (const kind of Object.keys(budgets)) {
    assert.ok(triangles[`${kind}_LOD0`] >= triangles[`${kind}_LOD1`] &&
      triangles[`${kind}_LOD1`] >= triangles[`${kind}_LOD2`], `LOD triangle order: ${kind}`)
    for (const lod of [1, 2]) {
      const ratio = heights[`${kind}_LOD${lod}`] / heights[`${kind}_LOD0`]
      assert.ok(ratio >= .75 && ratio <= 1.15, `LOD height ratio: ${kind}_LOD${lod}`)
    }
  }
  assert.equal(Object.keys(manifest.exportTriangles).length, 12, 'manifest requires exactly twelve LODs')
  const allLod0 = 25 * Object.entries(triangles).filter(([name]) => name.endsWith('LOD0'))
    .reduce((sum, [, count]) => sum + count, 0)
  assert.ok(allLod0 <= 135000, '100-plant model triangle budget exceeded')
  return { triangles, allLod0, bytes: glbBytes.length, materialCount: gltf.materials.length,
    atlasCount: gltf.images.length, drawBuckets: gltf.meshes.length }
}

export function readGlb(buffer) {
  assert.equal(buffer.toString('ascii', 0, 4), 'glTF', 'GLB header')
  const jsonBytes = buffer.readUInt32LE(12)
  assert.equal(buffer.toString('ascii', 16, 20), 'JSON', 'GLB JSON chunk')
  return JSON.parse(buffer.toString('utf8', 20, 20 + jsonBytes))
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const glbBytes = readFileSync(path.join(folder, 'vegetation_v1_1.glb'))
  const atlasBytes = readFileSync(path.join(folder, 'paper_environment_v1_1_512.png'))
  const manifest = JSON.parse(readFileSync(path.join(folder, 'vegetation_v1_1_manifest.json'), 'utf8'))
  console.log(JSON.stringify(inspect(readGlb(glbBytes), manifest, glbBytes, atlasBytes)))
}
