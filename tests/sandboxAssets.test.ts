import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import manifest from '../src/sandbox/assets/asset-manifest.json'
import { inspectGlb } from '../src/sandbox/assets/glbInspection'

const ROOT = process.cwd()
const ASSET_DIR = path.join(ROOT, 'src', 'sandbox', 'assets')
const GROUP_NAMES = ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial']

function inspectFile(file: string) {
  return inspectGlb(fs.readFileSync(path.join(ASSET_DIR, file)))
}

describe('P22-A R2a local GLB asset manifest and structure', () => {
  it('keeps one deliberately small, unique and license-backed asset set', () => {
    expect(manifest.version).toBe(1)
    expect(manifest.assets).toHaveLength(13)
    expect(new Set(manifest.assets.map((asset) => asset.id)).size).toBe(13)
    expect(new Set(manifest.assets.map((asset) => asset.file)).size).toBe(13)

    const counts = manifest.assets.reduce<Record<string, number>>((result, asset) => {
      result[asset.category] = (result[asset.category] ?? 0) + 1
      return result
    }, {})
    expect(counts).toEqual({
      landmark: 1,
      broadleaf: 3,
      pine: 1,
      'flower-tree': 1,
      shrub: 2,
      flower: 2,
      grass: 1,
      rock: 2,
    })
    for (const asset of manifest.assets) {
      expect(fs.existsSync(path.join(ASSET_DIR, asset.file))).toBe(true)
      expect(asset.targetHeight).toBeGreaterThan(0)
      expect(Number.isFinite(asset.rotationDeg)).toBe(true)
      expect(asset.boardPosition.every(Number.isFinite)).toBe(true)
      expect(asset.environmentPosition.every(Number.isFinite)).toBe(true)
      expect(asset.source.length).toBeGreaterThan(0)
    }
  })

  it('keeps every selected GLB self-contained, finite, grounded and within texture limits', () => {
    const totalAssetBytes = manifest.assets.reduce(
      (total, asset) => total + fs.statSync(path.join(ASSET_DIR, asset.file)).size,
      fs.statSync(path.join(ASSET_DIR, 'temple-of-heaven.blend')).size,
    )
    expect(totalAssetBytes).toBeLessThanOrEqual(15 * 1024 * 1024)

    for (const asset of manifest.assets) {
      const inspection = inspectFile(asset.file)
      expect(inspection.version).toBe(2)
      expect(inspection.externalUris).toEqual([])
      expect(inspection.nonFiniteAccessorBounds).toBe(0)
      expect(inspection.bounds).not.toBeNull()
      const bounds = inspection.bounds!
      expect(bounds.min.every(Number.isFinite)).toBe(true)
      expect(bounds.max.every(Number.isFinite)).toBe(true)
      expect(Math.abs(bounds.min[1])).toBeLessThanOrEqual(0.02)
      expect(bounds.max[1] - bounds.min[1]).toBeCloseTo(asset.targetHeight, 2)
      expect(inspection.triangleCount).toBeGreaterThan(0)
      expect(inspection.vertexCount).toBeGreaterThan(0)
      for (const image of inspection.images) {
        expect(image.external).toBe(false)
        expect(image.width).not.toBeNull()
        expect(image.height).not.toBeNull()
        expect(Math.max(image.width!, image.height!)).toBeLessThanOrEqual(1024)
      }
      if (asset.category === 'landmark') {
        expect(inspection.textureCount).toBe(0)
        expect(inspection.materialCount).toBe(15)
        expect(inspection.generator).toContain('Blender')
      } else {
        expect(inspection.textureCount).toBeGreaterThan(0)
        expect(inspection.images.every((image) => Math.max(image.width!, image.height!) <= 512)).toBe(true)
        expect(inspection.generator).toContain('Blender')
      }
    }
  })

  it('preserves the six actual semantic Temple nodes and the documented 25–60k triangle target', () => {
    const temple = inspectFile('temple-of-heaven.glb')
    expect(temple.nodeNames).toEqual(expect.arrayContaining([...GROUP_NAMES, 'TempleAsset']))
    expect(temple.triangleCount).toBeGreaterThanOrEqual(25_000)
    expect(temple.triangleCount).toBeLessThanOrEqual(60_000)
    expect(temple.meshCount).toBe(28)
    expect(temple.bounds!.max[0] - temple.bounds!.min[0]).toBeCloseTo(14.08, 1)
    expect(temple.bounds!.max[2] - temple.bounds!.min[2]).toBeCloseTo(14.11, 1)

    const totalTriangles = manifest.assets.reduce(
      (total, asset) => total + inspectFile(asset.file).triangleCount,
      0,
    )
    expect(totalTriangles).toBeGreaterThan(90_000)
    expect(totalTriangles).toBeLessThan(130_000)
  })

  it('rejects malformed or truncated GLB input instead of accepting an empty asset', () => {
    expect(() => inspectGlb(new Uint8Array([1, 2, 3]))).toThrow(/Invalid GLB header/)
    const valid = fs.readFileSync(path.join(ASSET_DIR, 'grass-tall.glb'))
    expect(() => inspectGlb(valid.subarray(0, valid.length - 4))).toThrow(/Invalid GLB version\/length/)
  })
})
