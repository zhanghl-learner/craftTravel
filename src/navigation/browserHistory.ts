import type { ProductLocation } from './productLocation'
import { serializeProductLocation } from './productLocation'

function url(location: ProductLocation): string {
  return `${window.location.pathname}${serializeProductLocation(location)}${window.location.hash}`
}

export function pushProductLocation(location: ProductLocation): void {
  window.history.pushState(null, '', url(location))
}

export function replaceProductLocation(location: ProductLocation): void {
  window.history.replaceState(null, '', url(location))
}

export function listenToHistory(listener: () => void): () => void {
  window.addEventListener('popstate', listener)
  return () => window.removeEventListener('popstate', listener)
}
