import type { RawProvinceDataset } from '../../src/geography/processing'

const crs = 'EPSG:4490' as const

export const syntheticProvinceDataset = {
  sourceMetadata: {
    id: 'synthetic-province-source',
    provider: 'test-fixture',
    sourceCrs: crs,
    version: 'fixture-v1',
    retrievedAt: '2026-12-09',
    licenseOrTerms: 'Internal test fixture only',
    notes: 'NOT PRODUCTION GEOGRAPHY',
  },
  regions: [
    { id: 'fixture-north', name: 'Fixture North', level: 'province' },
    { id: 'fixture-south', name: 'Fixture South', level: 'province' },
  ],
  geometries: [
    {
      regionId: 'fixture-north',
      geometry: {
        polygons: [{
          outer: [
            { lat: 20, lng: 100, crs }, { lat: 20, lng: 110, crs },
            { lat: 30, lng: 110, crs }, { lat: 30, lng: 100, crs },
            { lat: 20, lng: 100, crs },
          ],
          holes: [[
            { lat: 23, lng: 103, crs }, { lat: 27, lng: 103, crs },
            { lat: 27, lng: 107, crs }, { lat: 23, lng: 107, crs },
            { lat: 23, lng: 103, crs },
          ]],
        }],
      },
    },
    {
      regionId: 'fixture-south',
      geometry: {
        polygons: [
          {
            outer: [
              { lat: 5, lng: 100, crs }, { lat: 5, lng: 102, crs },
              { lat: 5, lng: 104, crs }, { lat: 5, lng: 106, crs },
              { lat: 10, lng: 106, crs }, { lat: 10, lng: 103, crs },
              { lat: 10, lng: 100, crs }, { lat: 5, lng: 100, crs },
            ],
            holes: [],
          },
          {
            outer: [
              { lat: 8, lng: 112, crs }, { lat: 8, lng: 112.2, crs },
              { lat: 8.2, lng: 112.1, crs }, { lat: 8, lng: 112, crs },
            ],
            holes: [],
          },
        ],
      },
    },
  ],
} as const satisfies RawProvinceDataset
