import type { LandmarkRevealMechanism } from '../landmarks/lifecycle'

export interface GeoCoordinate {
  readonly lat: number
  readonly lng: number
}

export interface ScenePosition {
  readonly x: number
  readonly z: number
}

export interface LandmarkDefinition {
  readonly id: string
  readonly name: string
  readonly geo?: GeoCoordinate
  readonly scenePosition: ScenePosition
  readonly revealMechanism: LandmarkRevealMechanism
  readonly discoveryRadius: number
  readonly interactionRadius: number
}

export interface CityDefinition {
  readonly id: string
  readonly name: string
  readonly geo?: GeoCoordinate
  readonly landmarks: readonly LandmarkDefinition[]
}

const STABLE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validateGeo(label: string, geo: GeoCoordinate | undefined, errors: string[]) {
  if (!geo) return
  if (!Number.isFinite(geo.lat) || geo.lat < -90 || geo.lat > 90) {
    errors.push(`${label} latitude must be finite and between -90 and 90`)
  }
  if (!Number.isFinite(geo.lng) || geo.lng < -180 || geo.lng > 180) {
    errors.push(`${label} longitude must be finite and between -180 and 180`)
  }
}

export function validateCityDefinition(city: CityDefinition): readonly string[] {
  const errors: string[] = []
  const landmarkIds = new Set<string>()

  if (!STABLE_ID.test(city.id)) errors.push('City id must be a non-empty stable ASCII id')
  validateGeo(`City ${city.id || '<empty>'}`, city.geo, errors)

  for (const landmark of city.landmarks) {
    const label = `Landmark ${landmark.id || '<empty>'}`
    if (!STABLE_ID.test(landmark.id)) errors.push(`${label} id must be a non-empty stable ASCII id`)
    if (landmarkIds.has(landmark.id)) errors.push(`${label} id must be unique within its city`)
    landmarkIds.add(landmark.id)

    if (!Number.isFinite(landmark.scenePosition.x) || !Number.isFinite(landmark.scenePosition.z)) {
      errors.push(`${label} scene position must use finite coordinates`)
    }
    if (!Number.isFinite(landmark.discoveryRadius) || landmark.discoveryRadius <= 0) {
      errors.push(`${label} discovery radius must be positive`)
    }
    if (!Number.isFinite(landmark.interactionRadius) || landmark.interactionRadius <= 0) {
      errors.push(`${label} interaction radius must be positive`)
    }
    if (landmark.discoveryRadius < landmark.interactionRadius) {
      errors.push(`${label} discovery radius must be greater than or equal to interaction radius`)
    }
    validateGeo(label, landmark.geo, errors)
  }

  return errors
}

export function assertValidCityDefinition(city: CityDefinition): CityDefinition {
  const errors = validateCityDefinition(city)
  if (errors.length) throw new Error(`Invalid city definition: ${errors.join('; ')}`)
  return city
}
