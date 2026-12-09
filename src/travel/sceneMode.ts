export type TravelSceneMode =
  | { readonly type: 'WORLD_MAP' }
  | { readonly type: 'CITY_LOCAL'; readonly cityId: string }

export const DEFAULT_CITY_ID = 'beijing'

export function resolveSceneMode(search: string): TravelSceneMode {
  const scene = new URLSearchParams(search).get('scene')
  return scene === 'world-map-test'
    ? { type: 'WORLD_MAP' }
    : { type: 'CITY_LOCAL', cityId: DEFAULT_CITY_ID }
}
