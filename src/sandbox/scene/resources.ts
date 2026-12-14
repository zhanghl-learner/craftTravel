export interface DisposableResource {
  dispose(): void
}

/** Owns each prototype GPU/resource handle once so shared materials are disposed once. */
export class ResourceBag {
  readonly #resources = new Set<DisposableResource>()
  #disposed = false

  get size(): number {
    return this.#resources.size
  }

  track<T extends DisposableResource>(resource: T): T {
    if (!this.#disposed) this.#resources.add(resource)
    return resource
  }

  dispose(): void {
    if (this.#disposed) return
    this.#disposed = true
    for (const resource of this.#resources) {
      try {
        resource.dispose()
      } catch {
        // Best-effort teardown continues so remaining prototype resources are released.
      }
    }
    this.#resources.clear()
  }
}
