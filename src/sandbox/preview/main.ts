import './style.css'
import {
  mountPrototype,
  type SandboxPrototypeHandle,
  type SandboxSnapshot,
} from '../scene/createPrototype'

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(`Sandbox preview DOM is missing ${selector}`)
  return element
}

const app = requireElement<HTMLElement>('#sandbox-app')
const root = requireElement<HTMLElement>('#sandbox-root')
const status = requireElement<HTMLElement>('[data-sandbox-status]')
const previewButton = requireElement<HTMLButtonElement>('[data-action="preview"]')
const resetButton = requireElement<HTMLButtonElement>('[data-action="reset"]')
const unmountButton = requireElement<HTMLButtonElement>('[data-action="unmount"]')
const remountButton = requireElement<HTMLButtonElement>('[data-action="remount"]')

let handle: SandboxPrototypeHandle | null = null

const stageLabels: Record<SandboxSnapshot['construction']['stage'], string> = {
  base: '石台',
  hall: '殿身',
  roofLower: '下层屋檐',
  roofMiddle: '中层屋檐',
  roofUpper: '上层屋檐',
  finial: '宝顶',
}

function describe(snapshot: SandboxSnapshot): string {
  if (snapshot.status === 'disposed') return '样板已卸载 · 画布、RAF 与输入监听已释放'
  if (snapshot.construction.playing) return `营建预览中 · ${stageLabels[snapshot.construction.stage]}`
  if (!snapshot.construction.completed) return `营建已暂停 · ${Math.round(snapshot.construction.progress * 100)}%`
  return '已挂载 · 可自由探索；纯视觉样板不写入正式进度'
}

function renderState(snapshot: SandboxSnapshot) {
  app.dataset.sandboxState = JSON.stringify(snapshot)
  status.textContent = describe(snapshot)
  const mounted = snapshot.status === 'mounted'
  previewButton.disabled = !mounted
  resetButton.disabled = !mounted
  unmountButton.disabled = !mounted
  remountButton.disabled = mounted
}

function mount() {
  if (handle) return
  handle = mountPrototype(root, { onState: renderState })
}

function unmount() {
  if (!handle) return
  const current = handle
  handle = null
  current.dispose()
}

previewButton.addEventListener('click', () => {
  handle?.previewConstruction()
})

resetButton.addEventListener('click', () => {
  handle?.resetView()
})

unmountButton.addEventListener('click', () => {
  unmount()
})

remountButton.addEventListener('click', () => {
  mount()
})

window.addEventListener('pagehide', () => {
  if (!handle) return
  const current = handle
  handle = null
  current.dispose()
})

mount()
