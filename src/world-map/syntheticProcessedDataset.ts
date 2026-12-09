import type { ProcessedProvinceDataset } from '../geography/processing'

// NOT PRODUCTION GEOGRAPHY. Hand-authored normalized coordinates for renderer development only.
export const syntheticProcessedWorldMap = {
  manifest: {
    datasetId: 'synthetic-world-map-processed',
    sourceDatasetId: 'synthetic-world-map-source',
    projection: {
      centralMeridian: 105,
      standardParallel1: 25,
      standardParallel2: 47,
      latitudeOfOrigin: 0,
    },
    projectedBounds: { minX: -1, maxX: 1, minY: -1, maxY: 1 },
    nationalMapBounds: { minX: -17, maxX: 17, minY: -12, maxY: 12 },
    regionCount: 2,
    simplificationTolerance: 0,
    processingVersion: 'ct-synthetic-renderer-v1',
  },
  sourceMetadata: {
    id: 'synthetic-world-map-source',
    provider: 'crafttravel-renderer-fixture',
    sourceCrs: 'EPSG:4490',
    version: 'fixture-v1',
    retrievedAt: '2026-12-09',
    licenseOrTerms: 'Internal test fixture only',
    notes: 'SYNTHETIC GEOGRAPHY — NOT PRODUCTION CHINA MAP',
  },
  regions: [
    { id: 'fixture-north', name: 'Fixture North', level: 'province' },
    { id: 'fixture-south', name: 'Fixture South', level: 'province' },
  ],
  geometries: [
    {
      regionId: 'fixture-north',
      polygons: [{
        outer: [
          { x: -16, y: 1 }, { x: -14, y: 8 }, { x: -9, y: 11 }, { x: -2, y: 10 },
          { x: 3, y: 6 }, { x: 2, y: 1 }, { x: -3, y: -1 }, { x: -10, y: -1 }, { x: -16, y: 1 },
        ],
        holes: [[
          { x: -8.5, y: 3 }, { x: -4.5, y: 3.2 }, { x: -3.8, y: 6.2 },
          { x: -6.1, y: 7.8 }, { x: -9.2, y: 6.1 }, { x: -8.5, y: 3 },
        ]],
      }],
    },
    {
      regionId: 'fixture-south',
      polygons: [
        {
          outer: [
            { x: -10, y: -2 }, { x: -3, y: -2 }, { x: 2, y: 0 }, { x: 7, y: -2 },
            { x: 11, y: -7 }, { x: 7, y: -11 }, { x: 0, y: -10 }, { x: -7, y: -8 }, { x: -10, y: -2 },
          ],
          holes: [],
        },
        {
          outer: [
            { x: 12.2, y: -5.4 }, { x: 15.8, y: -5.8 }, { x: 16.7, y: -8.1 },
            { x: 14.1, y: -9.5 }, { x: 11.9, y: -7.8 }, { x: 12.2, y: -5.4 },
          ],
          holes: [],
        },
      ],
    },
  ],
} as const satisfies ProcessedProvinceDataset
