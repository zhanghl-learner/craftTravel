export type VegetationLod = 0 | 1 | 2

export const LOD_NEAR_METRES = 10.5
export const LOD_FAR_METRES = 17
export const LOD_HYSTERESIS_METRES = .8

export function chooseVegetationLod(distance: number, previous?: VegetationLod): VegetationLod {
  if (previous === 0) return distance > LOD_NEAR_METRES + LOD_HYSTERESIS_METRES ? 1 : 0
  if (previous === 1) return distance < LOD_NEAR_METRES - LOD_HYSTERESIS_METRES ? 0
    : distance > LOD_FAR_METRES + LOD_HYSTERESIS_METRES ? 2 : 1
  if (previous === 2) return distance < LOD_FAR_METRES - LOD_HYSTERESIS_METRES ? 1 : 2
  return distance < LOD_NEAR_METRES ? 0 : distance < LOD_FAR_METRES ? 1 : 2
}
