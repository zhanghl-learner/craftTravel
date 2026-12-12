import type { CityDefinition } from '../types'

export const GUANGZHOU_CITY_ID = 'guangzhou'
export const CANTON_TOWER_ID = 'canton-tower'

export const guangzhouCity = {
  id: GUANGZHOU_CITY_ID,
  name: '广州',
  landmarks: [
    {
      id: CANTON_TOWER_ID,
      name: '广州塔',
      scenePosition: { x: -8, z: -10 },
      revealMechanism: 'vertical-assembly',
      discoveryRadius: 20,
      interactionRadius: 11,
    },
  ],
} as const satisfies CityDefinition
