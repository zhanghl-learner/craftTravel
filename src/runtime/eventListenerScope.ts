interface TrackedListener {
  readonly target: EventTarget
  readonly type: string
  readonly listener: EventListenerOrEventListenerObject
  readonly options?: boolean | AddEventListenerOptions
}

interface PatchableEventTarget extends EventTarget {
  addEventListener: EventTarget['addEventListener']
}

export class EventListenerScope {
  readonly #listeners: TrackedListener[] = []
  #disposed = false

  add(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    if (this.#disposed) throw new Error('Cannot add a listener to a disposed scope')
    target.addEventListener(type, listener, options)
    this.#listeners.push({ target, type, listener, options })
  }

  capture<T>(targets: readonly EventTarget[], mount: () => T): T {
    if (this.#disposed) throw new Error('Cannot capture listeners with a disposed scope')

    const originals = targets.map((target) => {
      const patchable = target as PatchableEventTarget
      const original = patchable.addEventListener
      patchable.addEventListener = ((
        type: string,
        listener: EventListenerOrEventListenerObject | null,
        options?: boolean | AddEventListenerOptions,
      ) => {
        original.call(target, type, listener, options)
        if (listener) this.#listeners.push({ target, type, listener, options })
      }) as EventTarget['addEventListener']
      return { patchable, original }
    })

    try {
      return mount()
    } finally {
      for (const { patchable, original } of originals) patchable.addEventListener = original
    }
  }

  dispose(): void {
    if (this.#disposed) return
    this.#disposed = true
    for (let index = this.#listeners.length - 1; index >= 0; index -= 1) {
      const { target, type, listener, options } = this.#listeners[index]
      target.removeEventListener(type, listener, options)
    }
    this.#listeners.length = 0
  }
}
