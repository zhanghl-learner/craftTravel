import type { ReviewAssetDefinition } from '../asset-review/createReview'
import manifest from './asset-manifest.json'
import templeUrl from './temple-of-heaven.glb?url'
import broadleaf1Url from './broadleaf-1.glb?url'
import broadleaf2Url from './broadleaf-2.glb?url'
import broadleaf3Url from './broadleaf-3.glb?url'
import flower3Url from './flower-3-group.glb?url'
import flower4Url from './flower-4-group.glb?url'
import flowerTreeUrl from './flower-tree.glb?url'
import grassTallUrl from './grass-tall.glb?url'
import pine1Url from './pine-1.glb?url'
import rock1Url from './rock-medium-1.glb?url'
import rock3Url from './rock-medium-3.glb?url'
import shrubCommonUrl from './shrub-common.glb?url'
import shrubFloweringUrl from './shrub-flowering.glb?url'

const ASSET_URLS: Readonly<Record<string, string>> = Object.freeze({
  'temple-of-heaven': templeUrl,
  'broadleaf-1': broadleaf1Url,
  'broadleaf-2': broadleaf2Url,
  'broadleaf-3': broadleaf3Url,
  'pine-1': pine1Url,
  'flower-tree': flowerTreeUrl,
  'shrub-common': shrubCommonUrl,
  'shrub-flowering': shrubFloweringUrl,
  'flower-3-group': flower3Url,
  'flower-4-group': flower4Url,
  'grass-tall': grassTallUrl,
  'rock-medium-1': rock1Url,
  'rock-medium-3': rock3Url,
})

export const SANDBOX_ASSET_CATALOG: readonly ReviewAssetDefinition[] = Object.freeze(
  manifest.assets.map((asset) => {
    const url = ASSET_URLS[asset.id]
    if (!url) throw new Error(`Missing local URL mapping for sandbox asset ${asset.id}`)
    return Object.freeze({
      id: asset.id,
      label: asset.label,
      category: asset.category as ReviewAssetDefinition['category'],
      url,
      targetHeight: asset.targetHeight,
      rotationDeg: asset.rotationDeg,
      boardPosition: Object.freeze([asset.boardPosition[0], asset.boardPosition[1]] as const),
      environmentPosition: Object.freeze([asset.environmentPosition[0], asset.environmentPosition[1]] as const),
    })
  }),
)
