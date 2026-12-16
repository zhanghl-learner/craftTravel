import './style.css'
import { mountLandscape, type LandscapeHandle, type LandscapeSnapshot } from './createLandscape'

const app = document.querySelector<HTMLElement>('#landscape-app')
if (!app) throw new Error('Landscape preview app root is unavailable')
const root = app.querySelector<HTMLElement>('#landscape-root')
if (!root) throw new Error('Landscape preview mount root is unavailable')
const mountRoot = root
const params = new URLSearchParams(window.location.search)
if (params.get('ui') === '0') document.body.classList.add('landscape-clean-capture')

const remountButton = app.querySelector<HTMLButtonElement>('[data-action="remount"]')
const constructionButton = app.querySelector<HTMLButtonElement>('[data-action="construction"]')
const resetButton = app.querySelector<HTMLButtonElement>('[data-action="reset"]')
const unmountButton = app.querySelector<HTMLButtonElement>('[data-action="unmount"]')
const qualityButton = app.querySelector<HTMLButtonElement>('[data-action="quality"]')
let handle: LandscapeHandle | null = null

function sync(snapshot?: LandscapeSnapshot): void {
  const mounted = snapshot?.status === 'mounted'
  const replaceable = snapshot?.status === 'disposed' || snapshot?.status === 'error'
  if (constructionButton) constructionButton.disabled = !mounted
  if (resetButton) resetButton.disabled = !mounted
  if (unmountButton) unmountButton.disabled = snapshot?.status !== 'mounted' && snapshot?.status !== 'loading'
  if (remountButton) remountButton.disabled = !replaceable
  if (qualityButton) {
    qualityButton.disabled = !mounted
    qualityButton.textContent = snapshot?.quality === 'high' ? '画质：高' : '画质：标准'
    qualityButton.setAttribute('aria-pressed', snapshot?.quality === 'high' ? 'true' : 'false')
  }
}

function mount(): void {
  handle?.dispose()
  mountRoot.replaceChildren()
  const numberParam = (name: string): number | undefined => {
    const raw = params.get(name)
    if (raw === null) return undefined
    const value = Number(raw)
    return Number.isFinite(value) ? value : undefined
  }
  handle = mountLandscape(mountRoot, {
    onState: sync,
    initialQuality: params.get('quality') === 'high' ? 'high' : 'standard',
    initialView: {
      yawDeg: numberParam('yaw'),
      pitchDeg: numberParam('pitch'),
      viewSize: numberParam('view'),
    },
  })
  sync(handle.getSnapshot())
}

constructionButton?.addEventListener('click', () => {
  handle?.previewConstruction()
  sync(handle?.getSnapshot())
})
resetButton?.addEventListener('click', () => {
  handle?.resetView()
  sync(handle?.getSnapshot())
})
qualityButton?.addEventListener('click', () => {
  if (!handle) return
  handle.setQuality(handle.getSnapshot().quality === 'high' ? 'standard' : 'high')
  sync(handle.getSnapshot())
})
unmountButton?.addEventListener('click', () => {
  handle?.dispose()
  sync(handle?.getSnapshot())
})
remountButton?.addEventListener('click', mount)

mount()
