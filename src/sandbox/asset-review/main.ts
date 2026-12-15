import './style.css'
import { SANDBOX_ASSET_CATALOG } from '../assets/assetCatalog'
import {
  mountAssetReview,
  type AssetReviewHandle,
  type AssetReviewSnapshot,
  type ReviewMode,
} from './createReview'

const app = document.querySelector<HTMLElement>('#asset-review-app')
if (!app) throw new Error('Asset review app root is unavailable')
const root = app.querySelector<HTMLElement>('#asset-review-root')
if (!root) throw new Error('Asset review mount root is unavailable')
const mountRoot = root
const remountButton = app.querySelector<HTMLButtonElement>('[data-action="remount"]')
const modeButtons = [...app.querySelectorAll<HTMLButtonElement>('[data-mode]')]
let handle: AssetReviewHandle | null = null

function syncButtons(snapshot?: AssetReviewSnapshot): void {
  const active = snapshot?.status === 'mounted'
  if (remountButton) remountButton.disabled = !snapshot || (snapshot.status !== 'disposed' && snapshot.status !== 'error')
  for (const button of modeButtons) {
    const mode = button.dataset.mode as ReviewMode
    button.disabled = !active
    button.setAttribute('aria-pressed', String(active && snapshot.mode === mode))
  }
}

function mount(): void {
  handle?.dispose()
  mountRoot.replaceChildren()
  const params = new URLSearchParams(window.location.search)
  const parsedDelay = Number(params.get('delayMs'))
  const delayMs = Number.isFinite(parsedDelay) && parsedDelay > 0 ? Math.min(parsedDelay, 5000) : 0
  const failAssetId = params.get('failAssetId')
  handle = mountAssetReview(mountRoot, {
    catalog: SANDBOX_ASSET_CATALOG,
    delayMs,
    failAssetId,
    onChange: syncButtons,
  })
  syncButtons(handle.getSnapshot())
}

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode as ReviewMode
    handle?.setMode(mode)
    syncButtons(handle?.getSnapshot())
  })
}

app.querySelector<HTMLButtonElement>('[data-action="reset"]')?.addEventListener('click', () => {
  handle?.resetView()
  syncButtons(handle?.getSnapshot())
})

app.querySelector<HTMLButtonElement>('[data-action="unmount"]')?.addEventListener('click', () => {
  handle?.dispose()
  syncButtons(handle?.getSnapshot())
})

remountButton?.addEventListener('click', mount)

mount()
