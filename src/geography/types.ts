export type GeographicCrs = 'EPSG:4490' | 'EPSG:4326'

export interface GeoCoordinate {
  readonly lat: number
  readonly lng: number
  readonly crs: GeographicCrs
}

/** Coordinate in the projection's plane, expressed in projection-native units. */
export interface ProjectedCoordinate {
  readonly x: number
  readonly y: number
}

export interface AlbersProjectionConfig {
  readonly centralMeridian: number
  readonly standardParallel1: number
  readonly standardParallel2: number
  readonly latitudeOfOrigin: number
}

/** Renderer-independent logical coordinate for the future nationwide map. */
export interface NationalMapCoordinate {
  readonly x: number
  readonly y: number
}

export interface ProjectedBounds {
  readonly minX: number
  readonly maxX: number
  readonly minY: number
  readonly maxY: number
}

export interface NationalMapBounds {
  readonly minX: number
  readonly maxX: number
  readonly minY: number
  readonly maxY: number
}

export interface MapArtAdjustment {
  readonly offsetX?: number
  readonly offsetY?: number
  readonly scale?: number
}

export interface AdministrativeRegion {
  readonly id: string
  readonly name: string
  readonly level: 'province'
  readonly capitalCityId?: string
}
