import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import type { LandscapeAssetId } from './plan'
import templeUrl from '../assets/landscape/temple-of-heaven-landscape.glb?url'
import broadleaf1Url from '../assets/landscape/broadleaf-1.glb?url'
import broadleaf2Url from '../assets/landscape/broadleaf-2.glb?url'
import broadleaf3Url from '../assets/landscape/broadleaf-3.glb?url'
import pine1Url from '../assets/landscape/pine-1.glb?url'
import flowerTreeUrl from '../assets/landscape/flower-tree.glb?url'
import shrubCommonUrl from '../assets/landscape/shrub-common.glb?url'
import shrubFloweringUrl from '../assets/landscape/shrub-flowering.glb?url'
import flower3Url from '../assets/landscape/flower-3-group.glb?url'
import flower4Url from '../assets/landscape/flower-4-group.glb?url'
import grassTallUrl from '../assets/landscape/grass-tall.glb?url'
import rock1Url from '../assets/landscape/rock-medium-1.glb?url'
import rock3Url from '../assets/landscape/rock-medium-3.glb?url'

export interface LandscapePrimitive {
  readonly geometry: THREE.BufferGeometry
  readonly material: THREE.Material
  readonly triangles: number
}

export interface LandscapeAssetTemplate {
  readonly id: LandscapeAssetId
  readonly lods: readonly (readonly LandscapePrimitive[])[]
  readonly triangles: readonly [number, number, number]
  readonly textures: number
}

export interface LandscapeAssetBundle {
  readonly temple: THREE.Group
  readonly groups: Readonly<Record<'base' | 'hall' | 'roofLower' | 'roofMiddle' | 'roofUpper' | 'finial', THREE.Object3D>>
  readonly environment: ReadonlyMap<LandscapeAssetId, LandscapeAssetTemplate>
  readonly textures: number
  readonly materials: number
  readonly geometries: number
  readonly dispose: () => void
}

const ENVIRONMENT_URLS: Readonly<Record<LandscapeAssetId, string>> = Object.freeze({
  'broadleaf-1': broadleaf1Url,
  'broadleaf-2': broadleaf2Url,
  'broadleaf-3': broadleaf3Url,
  'pine-1': pine1Url,
  'flower-tree': flowerTreeUrl,
  'shrub-common': shrubCommonUrl,
  'shrub-flowering': shrubFloweringUrl,
  'flower-3-group': flower3Url,
  'flower-4-group': flower4Url,
  'grass-tall': grassTallUrl,
  'rock-medium-1': rock1Url,
  'rock-medium-3': rock3Url,
})

const TEXTURE_KEYS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap'] as const
const GROUP_NAMES = ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial'] as const

function trianglesOf(geometry: THREE.BufferGeometry): number {
  if (geometry.index) return geometry.index.count / 3
  return (geometry.getAttribute('position')?.count ?? 0) / 3
}

function materialList(mesh: THREE.Mesh): THREE.Material[] {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material]
}

function tuneEnvironmentMaterial(assetId: LandscapeAssetId, material: THREE.Material): void {
  if (!(material instanceof THREE.MeshStandardMaterial)) return
  const name = material.name
  if (assetId === 'flower-tree' && name.includes('Leaves_TwistedTree')) {
    material.color.setRGB(1.16, 0.96, 1.02)
    material.emissive.set('#c85a7c')
    material.emissiveIntensity = 0.38
    material.roughness = 0.82
  } else if (assetId === 'broadleaf-1' && name.includes('Leaves')) {
    material.color.setRGB(1.05, 1.03, 0.94)
  } else if (assetId === 'pine-1' && name.includes('Leaves')) {
    material.color.setRGB(0.94, 1.02, 1.02)
  } else if (name === 'Rocks') {
    material.color.setRGB(1.04, 1.0, 0.94)
    material.roughness = Math.max(material.roughness, 0.84)
  }
}

function tuneTempleMaterial(material: THREE.Material): void {
  if (!(material instanceof THREE.MeshStandardMaterial)) return
  if (material.name === 'Glazed Roof Blue') {
    material.color.multiplyScalar(1.08)
    material.roughness = 0.78
  } else if (material.name === 'Stone Ivory' || material.name === 'Stone Rim') {
    material.roughness = 0.9
  }
}

function collectMaterials(root: THREE.Object3D): { materials: Set<THREE.Material>; textures: Set<THREE.Texture>; geometries: Set<THREE.BufferGeometry> } {
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()
  const geometries = new Set<THREE.BufferGeometry>()
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    geometries.add(object.geometry)
    for (const material of materialList(object)) {
      materials.add(material)
      const record = material as THREE.Material & Record<string, unknown>
      for (const key of TEXTURE_KEYS) {
        const value = record[key]
        if ((value as THREE.Texture | undefined)?.isTexture) textures.add(value as THREE.Texture)
      }
    }
  })
  return { materials, textures, geometries }
}

function disposeGLTF(gltf: GLTF): void {
  const resources = collectMaterials(gltf.scene)
  for (const geometry of resources.geometries) geometry.dispose()
  for (const material of resources.materials) material.dispose()
  for (const texture of resources.textures) texture.dispose()
}

function findLod(object: THREE.Object3D): number | null {
  let current: THREE.Object3D | null = object
  while (current) {
    const direct = current.userData.lodLevel
    if (direct !== undefined && Number.isFinite(Number(direct))) return Number(direct)
    const match = /^lod([012])/i.exec(current.name)
    if (match) return Number(match[1])
    current = current.parent
  }
  return null
}

function extractTemplate(assetId: LandscapeAssetId, gltf: GLTF): LandscapeAssetTemplate {
  const lods: LandscapePrimitive[][] = [[], [], []]
  const seen = new Set<THREE.BufferGeometry>()
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const lod = findLod(object)
    if (lod === null || lod < 0 || lod > 2) throw new Error(`${assetId} GLB is missing lod0/lod1/lod2 metadata`)
    for (const material of materialList(object)) {
      tuneEnvironmentMaterial(assetId, material)
      const key = `${object.geometry.uuid}:${material.uuid}:${lod}`
      if (seen.has(object.geometry) && lods[lod].some((item) => item.geometry === object.geometry && item.material === material)) continue
      if (lods[lod].some((item) => item.geometry === object.geometry && item.material === material)) continue
      if (!seen.has(object.geometry)) seen.add(object.geometry)
      lods[lod].push(Object.freeze({ geometry: object.geometry, material, triangles: trianglesOf(object.geometry) }))
      void key
    }
  })
  if (lods.some((items) => items.length === 0)) throw new Error(`${assetId} does not contain all three LOD levels`)
  const triangles = lods.map((items) => Math.round(items.reduce((total, item) => total + item.triangles, 0))) as [number, number, number]
  const resources = collectMaterials(gltf.scene)
  return Object.freeze({ id: assetId, lods: Object.freeze(lods.map((items) => Object.freeze(items))), triangles: Object.freeze(triangles), textures: resources.textures.size })
}

export async function loadLandscapeAssets(
  onProgress?: (loaded: number, total: number) => void,
  isCancelled: () => boolean = () => false,
): Promise<LandscapeAssetBundle> {
  const loader = new GLTFLoader()
  const total = Object.keys(ENVIRONMENT_URLS).length + 1
  let loaded = 0
  const loadedGlTFs: GLTF[] = []
  try {
    const templeGltf = await loader.loadAsync(templeUrl)
    if (isCancelled()) {
      disposeGLTF(templeGltf)
      throw new DOMException('Landscape load cancelled', 'AbortError')
    }
    loadedGlTFs.push(templeGltf)
    onProgress?.(++loaded, total)
    const temple = templeGltf.scene
    temple.name = 'landscape-temple'
    temple.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      for (const material of materialList(object)) tuneTempleMaterial(material)
      const major = /(?:__stone$|__stone_mesh|__wall$|__wall_mesh)/.test(object.name)
      object.castShadow = major
      object.receiveShadow = true
    })
    const groups = Object.fromEntries(GROUP_NAMES.map((name) => {
      const group = temple.getObjectByName(name)
      if (!group) throw new Error(`Derived Temple GLB is missing semantic node ${name}`)
      return [name, group]
    })) as LandscapeAssetBundle['groups']

    const environment = new Map<LandscapeAssetId, LandscapeAssetTemplate>()
    for (const [assetId, url] of Object.entries(ENVIRONMENT_URLS) as [LandscapeAssetId, string][]) {
      const gltf = await loader.loadAsync(url)
      if (isCancelled()) {
        disposeGLTF(gltf)
        throw new DOMException('Landscape load cancelled', 'AbortError')
      }
      loadedGlTFs.push(gltf)
      environment.set(assetId, extractTemplate(assetId, gltf))
      onProgress?.(++loaded, total)
    }
    const owned = loadedGlTFs.map((gltf) => collectMaterials(gltf.scene))
    const materials = new Set<THREE.Material>()
    const textures = new Set<THREE.Texture>()
    const geometries = new Set<THREE.BufferGeometry>()
    for (const item of owned) {
      for (const material of item.materials) materials.add(material)
      for (const texture of item.textures) textures.add(texture)
      for (const geometry of item.geometries) geometries.add(geometry)
    }
    let disposed = false
    return {
      temple,
      groups,
      environment,
      materials: materials.size,
      textures: textures.size,
      geometries: geometries.size,
      dispose() {
        if (disposed) return
        disposed = true
        for (const geometry of geometries) geometry.dispose()
        for (const material of materials) material.dispose()
        for (const texture of textures) texture.dispose()
        temple.removeFromParent()
      },
    }
  } catch (error) {
    for (const gltf of loadedGlTFs) disposeGLTF(gltf)
    throw error
  }
}
