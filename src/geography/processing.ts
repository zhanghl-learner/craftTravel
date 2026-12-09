import {
  calculateProjectedBounds,
  normalizeProjectedRegionGeometry,
  projectGeoGeometry,
  simplifyProjectedGeometry,
  validateGeoMultiPolygon,
  type AdministrativeRegionGeometry,
  type ProjectedAdministrativeRegionGeometry,
  type RawAdministrativeRegionGeometry,
} from './geometry'
import {
  validateGeographyDatasetMetadata,
  type GeographyDatasetMetadata,
} from './metadata'
import { CHINA_ALBERS_CONFIG } from './projection'
import type {
  AdministrativeRegion,
  AlbersProjectionConfig,
  NationalMapBounds,
  ProjectedBounds,
} from './types'
import { validateAdministrativeRegion } from './validation'
import { isStableAsciiId } from '../shared/stableId'

export interface RawProvinceDataset {
  readonly sourceMetadata: GeographyDatasetMetadata
  readonly regions: readonly AdministrativeRegion[]
  readonly geometries: readonly RawAdministrativeRegionGeometry[]
}

export interface ProvinceProcessingConfig {
  readonly processedDatasetId: string
  readonly processingVersion: string
  readonly projection?: AlbersProjectionConfig
  readonly mapWidth: number
  readonly mapCenterX?: number
  readonly mapCenterY?: number
  readonly simplificationTolerance: number
}

export interface NationalMapFit {
  readonly bounds: NationalMapBounds
  readonly scale: number
}

export interface ProcessedGeographyManifest {
  readonly datasetId: string
  readonly sourceDatasetId: string
  readonly projection: AlbersProjectionConfig
  readonly projectedBounds: ProjectedBounds
  readonly nationalMapBounds: NationalMapBounds
  readonly regionCount: number
  readonly simplificationTolerance: number
  readonly processingVersion: string
}

export interface ProcessedProvinceDataset {
  readonly manifest: ProcessedGeographyManifest
  readonly sourceMetadata: GeographyDatasetMetadata
  readonly regions: readonly AdministrativeRegion[]
  readonly geometries: readonly AdministrativeRegionGeometry[]
}

export function validateRawProvinceDataset(dataset: RawProvinceDataset): readonly string[] {
  const errors: string[] = []
  errors.push(...validateGeographyDatasetMetadata(dataset.sourceMetadata).map((error) => `metadata ${error}`))
  if (dataset.regions.length === 0) errors.push('dataset must contain at least one administrative region')

  const regionIds = new Set<string>()
  dataset.regions.forEach((region, index) => {
    errors.push(...validateAdministrativeRegion(region).map((error) => `region ${index} ${error}`))
    if (regionIds.has(region.id)) errors.push(`region id ${region.id} must be unique`)
    regionIds.add(region.id)
  })

  const geometryIds = new Set<string>()
  dataset.geometries.forEach((entry, index) => {
    if (!isStableAsciiId(entry.regionId)) errors.push(`geometry ${index} region id must be a stable ASCII id`)
    if (geometryIds.has(entry.regionId)) errors.push(`geometry region id ${entry.regionId} must be unique`)
    geometryIds.add(entry.regionId)
    if (!regionIds.has(entry.regionId)) errors.push(`geometry region id ${entry.regionId} does not reference a region`)
    errors.push(...validateGeoMultiPolygon(entry.geometry, dataset.sourceMetadata.sourceCrs).map(
      (error) => `geometry ${entry.regionId} ${error}`,
    ))
  })

  for (const regionId of regionIds) {
    if (!geometryIds.has(regionId)) errors.push(`region ${regionId} must have exactly one geometry entry`)
  }
  return errors
}

export function fitProjectedBoundsToNationalMap(
  sourceBounds: ProjectedBounds,
  mapWidth: number,
  centerX = 0,
  centerY = 0,
): NationalMapFit {
  const values = [sourceBounds.minX, sourceBounds.maxX, sourceBounds.minY, sourceBounds.maxY]
  if (!values.every(Number.isFinite) || sourceBounds.maxX <= sourceBounds.minX || sourceBounds.maxY <= sourceBounds.minY) {
    throw new Error('Projected bounds must be finite with positive width and height')
  }
  if (!Number.isFinite(mapWidth) || mapWidth <= 0) throw new Error('National map width must be finite and positive')
  if (!Number.isFinite(centerX) || !Number.isFinite(centerY)) throw new Error('National map center must be finite')

  const projectedWidth = sourceBounds.maxX - sourceBounds.minX
  const projectedHeight = sourceBounds.maxY - sourceBounds.minY
  const scale = mapWidth / projectedWidth
  const mapHeight = projectedHeight * scale
  return {
    scale,
    bounds: {
      minX: centerX - mapWidth / 2,
      maxX: centerX + mapWidth / 2,
      minY: centerY - mapHeight / 2,
      maxY: centerY + mapHeight / 2,
    },
  }
}

function assertProcessingConfig(config: ProvinceProcessingConfig) {
  if (!isStableAsciiId(config.processedDatasetId)) {
    throw new Error('Processed dataset id must be a stable ASCII id')
  }
  if (!config.processingVersion.trim()) throw new Error('Processing version must be non-empty')
  if (!Number.isFinite(config.simplificationTolerance) || config.simplificationTolerance < 0) {
    throw new Error('Simplification tolerance must be finite and non-negative')
  }
}

export function processProvinceDataset(
  dataset: RawProvinceDataset,
  config: ProvinceProcessingConfig,
): ProcessedProvinceDataset {
  const errors = validateRawProvinceDataset(dataset)
  if (errors.length) throw new Error(`Invalid raw province dataset: ${errors.join('; ')}`)
  assertProcessingConfig(config)

  const projection = config.projection ?? CHINA_ALBERS_CONFIG
  const projected: ProjectedAdministrativeRegionGeometry[] = dataset.geometries.map((entry) => ({
    regionId: entry.regionId,
    geometry: simplifyProjectedGeometry(
      projectGeoGeometry(entry.geometry, projection),
      config.simplificationTolerance,
    ),
  }))
  const projectedBounds = calculateProjectedBounds(projected)
  const fit = fitProjectedBoundsToNationalMap(
    projectedBounds,
    config.mapWidth,
    config.mapCenterX,
    config.mapCenterY,
  )
  const geometries = projected.map((entry) => (
    normalizeProjectedRegionGeometry(entry, projectedBounds, fit.bounds)
  ))

  return {
    manifest: {
      datasetId: config.processedDatasetId,
      sourceDatasetId: dataset.sourceMetadata.id,
      projection: { ...projection },
      projectedBounds: { ...projectedBounds },
      nationalMapBounds: { ...fit.bounds },
      regionCount: dataset.regions.length,
      simplificationTolerance: config.simplificationTolerance,
      processingVersion: config.processingVersion,
    },
    sourceMetadata: { ...dataset.sourceMetadata },
    regions: dataset.regions.map((region) => ({ ...region })),
    geometries,
  }
}
