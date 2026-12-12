import type { CityDefinition } from '../types'

export const BEIJING_CITY_ID = 'beijing'
export const TEMPLE_OF_HEAVEN_ID = 'temple-of-heaven'
export const SUMMER_PALACE_ID = 'summer-palace'

export const beijingCity = {
  id: BEIJING_CITY_ID,
  name: '北京',
  landmarks: [
    {
      id: TEMPLE_OF_HEAVEN_ID,
      name: '祈年殿',
      scenePosition: { x: -11.5, z: -13 },
      revealMechanism: 'historical-construction',
      discoveryRadius: 18,
      interactionRadius: 13,
    },
    {
      id: SUMMER_PALACE_ID,
      name: '颐和园',
      scenePosition: { x: 12.5, z: -13 },
      revealMechanism: 'layered-unfold',
      discoveryRadius: 14,
      interactionRadius: 9,
    },
  ],
} as const satisfies CityDefinition
