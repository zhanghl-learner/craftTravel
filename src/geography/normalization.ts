import type {
  MapArtAdjustment,
  NationalMapBounds,
  NationalMapCoordinate,
  ProjectedBounds,
  ProjectedCoordinate,
} from './types'

function assertFiniteCoordinate(coordinate: { readonly x: number; readonly y: number }, label: string) {
  if (!Number.isFinite(coordinate.x) || !Number.isFinite(coordinate.y)) {
    throw new Error(`${label} must use finite coordinates`)
  }
}

function assertBounds(
  bounds: ProjectedBounds | NationalMapBounds,
  label: string,
) {
  const values = [bounds.minX, bounds.maxX, bounds.minY, bounds.maxY]
  if (!values.every(Number.isFinite)) throw new Error(`${label} must use finite values`)
  if (bounds.maxX <= bounds.minX) throw new Error(`${label} width must be positive`)
  if (bounds.maxY <= bounds.minY) throw new Error(`${label} height must be positive`)
}

export function normalizeProjectedCoordinate(
  coordinate: ProjectedCoordinate,
  sourceBounds: ProjectedBounds,
  targetBounds: NationalMapBounds,
): NationalMapCoordinate {
  assertFiniteCoordinate(coordinate, 'Projected coordinate')
  assertBounds(sourceBounds, 'Projected source bounds')
  assertBounds(targetBounds, 'National map target bounds')

  const xRatio = (coordinate.x - sourceBounds.minX) / (sourceBounds.maxX - sourceBounds.minX)
  const yRatio = (coordinate.y - sourceBounds.minY) / (sourceBounds.maxY - sourceBounds.minY)

  return {
    x: targetBounds.minX + xRatio * (targetBounds.maxX - targetBounds.minX),
    y: targetBounds.minY + yRatio * (targetBounds.maxY - targetBounds.minY),
  }
}

export function applyMapArtAdjustment(
  coordinate: NationalMapCoordinate,
  adjustment: MapArtAdjustment = {},
): NationalMapCoordinate {
  assertFiniteCoordinate(coordinate, 'National map coordinate')
  const { offsetX = 0, offsetY = 0, scale = 1 } = adjustment
  if (!Number.isFinite(offsetX) || !Number.isFinite(offsetY)) {
    throw new Error('Map art offsets must be finite')
  }
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error('Map art scale must be finite and positive')
  }
  return { x: coordinate.x * scale + offsetX, y: coordinate.y * scale + offsetY }
}
