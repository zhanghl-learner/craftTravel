import { Matrix4, Quaternion, Vector3 } from 'three'

export interface GlbImageInspection {
  readonly mimeType: string
  readonly bytes: number
  readonly width: number | null
  readonly height: number | null
  readonly external: boolean
}

export interface GlbInspection {
  readonly byteLength: number
  readonly version: number
  readonly generator: string
  readonly nodeNames: readonly string[]
  readonly meshCount: number
  readonly materialCount: number
  readonly materialNames: readonly string[]
  readonly textureCount: number
  readonly images: readonly GlbImageInspection[]
  readonly externalUris: readonly string[]
  readonly triangleCount: number
  readonly vertexCount: number
  readonly nonFiniteAccessorBounds: number
  readonly bounds: {
    readonly min: readonly [number, number, number]
    readonly max: readonly [number, number, number]
  } | null
}

interface GltfAccessor {
  readonly bufferView?: number
  readonly byteOffset?: number
  readonly componentType: number
  readonly count: number
  readonly type: string
  readonly min?: readonly number[]
  readonly max?: readonly number[]
}

interface GltfBufferView {
  readonly buffer: number
  readonly byteOffset?: number
  readonly byteLength: number
}

interface GltfImage {
  readonly bufferView?: number
  readonly mimeType?: string
  readonly uri?: string
}

interface GltfPrimitive {
  readonly attributes: Record<string, number>
  readonly indices?: number
  readonly material?: number
}

interface GltfMesh {
  readonly name?: string
  readonly primitives?: readonly GltfPrimitive[]
}

interface GltfDocument {
  readonly asset?: { readonly version?: string; readonly generator?: string }
  readonly scene?: number
  readonly scenes?: readonly { readonly nodes?: readonly number[] }[]
  readonly nodes?: readonly GltfNode[]
  readonly meshes?: readonly GltfMesh[]
  readonly materials?: readonly { readonly name?: string }[]
  readonly textures?: readonly unknown[]
  readonly images?: readonly GltfImage[]
  readonly accessors?: readonly GltfAccessor[]
  readonly bufferViews?: readonly GltfBufferView[]
  readonly buffers?: readonly { readonly uri?: string; readonly byteLength: number }[]
}

interface GltfNode {
  readonly name?: string
  readonly mesh?: number
  readonly children?: readonly number[]
  readonly matrix?: readonly number[]
  readonly translation?: readonly number[]
  readonly rotation?: readonly number[]
  readonly scale?: readonly number[]
}

function pngDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24) return null
  const signature = [137, 80, 78, 71, 13, 10, 26, 10]
  if (!signature.every((value, index) => bytes[index] === value)) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return { width: view.getUint32(16, false), height: view.getUint32(20, false) }
}

function jpegDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  let offset = 2
  while (offset + 8 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1
      continue
    }
    const marker = bytes[offset + 1]
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2
      continue
    }
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3]
    if (length < 2 || offset + 2 + length > bytes.length) return null
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xc3
    if (isStartOfFrame) {
      return {
        height: (bytes[offset + 5] << 8) | bytes[offset + 6],
        width: (bytes[offset + 7] << 8) | bytes[offset + 8],
      }
    }
    offset += 2 + length
  }
  return null
}

function embeddedImage(bytes: Uint8Array, image: GltfImage): GlbImageInspection {
  if (image.uri) {
    return { mimeType: image.mimeType ?? '', bytes: 0, width: null, height: null, external: true }
  }
  const mimeType = image.mimeType ?? ''
  const dimensions = mimeType === 'image/png' ? pngDimensions(bytes) : mimeType === 'image/jpeg' ? jpegDimensions(bytes) : null
  return {
    mimeType,
    bytes: bytes.byteLength,
    width: dimensions?.width ?? null,
    height: dimensions?.height ?? null,
    external: false,
  }
}

export function inspectGlb(input: ArrayBuffer | Uint8Array): GlbInspection {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.byteLength < 20 || header.getUint32(0, true) !== 0x46546c67) {
    throw new Error('Invalid GLB header')
  }
  const version = header.getUint32(4, true)
  const totalLength = header.getUint32(8, true)
  if (version !== 2 || totalLength !== bytes.byteLength) {
    throw new Error(`Invalid GLB version/length: v${version}, ${totalLength}/${bytes.byteLength}`)
  }
  const jsonLength = header.getUint32(12, true)
  if (header.getUint32(16, true) !== 0x4e4f534a || 20 + jsonLength > bytes.byteLength) {
    throw new Error('Invalid GLB JSON chunk')
  }
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as GltfDocument
  const binHeaderOffset = 20 + jsonLength
  let bin: Uint8Array | null = null
  if (binHeaderOffset + 8 <= bytes.byteLength) {
    const binLength = header.getUint32(binHeaderOffset, true)
    const binType = header.getUint32(binHeaderOffset + 4, true)
    if (binType === 0x004e4942 && binHeaderOffset + 8 + binLength <= bytes.byteLength) {
      bin = bytes.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binLength)
    }
  }

  const accessors = json.accessors ?? []
  const meshes = json.meshes ?? []
  const nodes = json.nodes ?? []
  const bufferViews = json.bufferViews ?? []
  let triangleCount = 0
  let vertexCount = 0
  for (const mesh of meshes) {
    for (const primitive of mesh.primitives ?? []) {
      const position = accessors[primitive.attributes.POSITION]
      if (!position) throw new Error(`Mesh ${mesh.name ?? '(unnamed)'} lacks POSITION`)
      vertexCount += position.count
      const indexAccessor = primitive.indices === undefined ? null : accessors[primitive.indices]
      const count = indexAccessor?.count ?? position.count
      if (!Number.isInteger(count) || count < 3) throw new Error(`Mesh ${mesh.name ?? '(unnamed)'} has invalid primitive count`)
      triangleCount += count / 3
    }
  }

  let nonFiniteAccessorBounds = 0
  let min: [number, number, number] | null = null
  let max: [number, number, number] | null = null
  for (const accessor of accessors) {
    if (accessor.min && accessor.max) {
      const finite = accessor.min.every(Number.isFinite) && accessor.max.every(Number.isFinite)
      if (!finite) nonFiniteAccessorBounds += 1
    }
  }
  const localMatrix = (node: GltfNode): Matrix4 => {
    if (node.matrix?.length === 16) return new Matrix4().fromArray(node.matrix)
    const translation = new Vector3().fromArray(node.translation ?? [0, 0, 0])
    const rotation = new Quaternion().fromArray(node.rotation ?? [0, 0, 0, 1])
    const scale = new Vector3().fromArray(node.scale ?? [1, 1, 1])
    return new Matrix4().compose(translation, rotation, scale)
  }
  const visitNode = (nodeIndex: number, parentMatrix: Matrix4): void => {
    const node = nodes[nodeIndex]
    if (!node) return
    const worldMatrix = parentMatrix.clone().multiply(localMatrix(node))
    if (node.mesh !== undefined) {
      for (const primitive of meshes[node.mesh]?.primitives ?? []) {
        const position = accessors[primitive.attributes.POSITION]
        if (!position?.min || !position.max || position.type !== 'VEC3') continue
        if (![...position.min, ...position.max].every(Number.isFinite)) continue
        for (let mask = 0; mask < 8; mask++) {
          const point = new Vector3(
            position.min[0] + (position.max[0] - position.min[0]) * ((mask >> 0) & 1),
            position.min[1] + (position.max[1] - position.min[1]) * ((mask >> 1) & 1),
            position.min[2] + (position.max[2] - position.min[2]) * ((mask >> 2) & 1),
          ).applyMatrix4(worldMatrix)
          if (!min || !max) {
            min = [point.x, point.y, point.z]
            max = [point.x, point.y, point.z]
          } else {
            min = [Math.min(min[0], point.x), Math.min(min[1], point.y), Math.min(min[2], point.z)]
            max = [Math.max(max[0], point.x), Math.max(max[1], point.y), Math.max(max[2], point.z)]
          }
        }
      }
    }
    for (const child of node.children ?? []) visitNode(child, worldMatrix)
  }
  const sceneIndex = json.scene ?? 0
  const sceneRoots = json.scenes?.[sceneIndex]?.nodes ?? nodes.map((_, index) => index)
  for (const rootNode of sceneRoots) visitNode(rootNode, new Matrix4())

  const externalUris: string[] = []
  for (const buffer of json.buffers ?? []) if (buffer.uri) externalUris.push(buffer.uri)
  for (const image of json.images ?? []) if (image.uri) externalUris.push(image.uri)
  const images = (json.images ?? []).map((image) => {
    const imageView = image.bufferView === undefined ? undefined : bufferViews[image.bufferView]
    const source =
      imageView && bin
        ? bin.subarray(imageView.byteOffset ?? 0, (imageView.byteOffset ?? 0) + imageView.byteLength)
        : new Uint8Array()
    return embeddedImage(source, image)
  })

  return {
    byteLength: bytes.byteLength,
    version,
    generator: json.asset?.generator ?? '',
    nodeNames: nodes.map((node) => node.name).filter((name): name is string => Boolean(name)),
    meshCount: meshes.length,
    materialCount: (json.materials ?? []).length,
    materialNames: (json.materials ?? []).map((material) => material.name ?? ''),
    textureCount: (json.textures ?? []).length,
    images,
    externalUris,
    triangleCount,
    vertexCount,
    nonFiniteAccessorBounds,
    bounds: min && max ? { min, max } : null,
  }
}
