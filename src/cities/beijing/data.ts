import type { CityDefinition } from '../types'

export const BEIJING_CITY_ID = 'beijing'
export const TEMPLE_OF_HEAVEN_ID = 'temple-of-heaven'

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
  ],
} as const satisfies CityDefinition
