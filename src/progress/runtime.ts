import { createProgressRepository } from './store'
import type { ProgressStorage } from './types'

const browserStorage: ProgressStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key),
}

export const progressRepository = createProgressRepository(browserStorage)
