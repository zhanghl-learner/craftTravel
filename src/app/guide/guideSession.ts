import type { SceneSuspensionAccess, SuspensionAcquireResult, SuspensionFailure, SuspensionLease } from '../../runtime/sceneSuspension'

export const suspensionMessages: Readonly<Record<SuspensionFailure, string>> = {
  NO_ACTIVE_SCENE: '场景尚未就绪，请稍后再打开文化手册。',
  STALE_INSTANCE: '场景已更新，请重新点击当前地标。',
  UNSUPPORTED: '当前场景暂不支持静止阅读。',
  TRANSITIONING: '正在切换场景，请稍后再打开文化手册。',
  UNAVAILABLE: '场景目前无法进入阅读状态，可通过旅行目的地重新进入。',
  SUSPEND_FAILED: '未能暂停场景，文化手册没有打开。可通过旅行目的地重新进入。',
}
interface OpenRequest {
  readonly identity: object
  readonly generation: SceneSuspensionAccess | undefined
  readonly acquire: () => SuspensionAcquireResult
  readonly hide: (restoreFocus: boolean) => void
}
interface Session extends OpenRequest { readonly lease: SuspensionLease; hidden: boolean }

/** Consumer ownership only: never resumes a leaving scene or follows an old binding to a new record. */
export class GuideSessionOwner {
  #session: Session | null = null
  #opening = false
  #attachment = 0
  #attached = false
  constructor(
    private readonly current: () => SceneSuspensionAccess | undefined,
    private readonly transitioning: () => boolean,
    private readonly report: (message: string) => void,
  ) {}
  get visible() { return !!this.#session && !this.#session.hidden }
  open(request: OpenRequest): boolean {
    if (this.#session || this.#opening) return false
    if (this.transitioning()) { this.report(suspensionMessages.TRANSITIONING); return false }
    if (!request.generation || request.generation !== this.current()) {
      this.report(suspensionMessages[request.generation ? 'STALE_INSTANCE' : 'NO_ACTIVE_SCENE']); return false
    }
    this.#opening = true
    try {
      const result = request.acquire()
      if (!result.ok) { this.report(suspensionMessages[result.code]); return false }
      this.#session = { ...request, lease: result.lease, hidden: false }
      if (this.transitioning() || request.generation !== this.current() || !result.lease.valid) {
        this.close(); this.report('阅读状态已失效，文化手册没有打开。'); return false
      }
      return true
    } catch {
      this.close(); this.report('文化手册暂时无法打开，请通过旅行目的地重新进入。'); return false
    } finally { this.#opening = false }
  }
  close(expected?: object): void {
    const session = this.#session
    if (!session || (expected && expected !== session.identity)) return
    if (this.transitioning()) { this.hideForNavigation(); return }
    this.#session = null // Clear before callbacks/release; repeated or reentrant close is inert.
    session.hide(!session.hidden && session.generation === this.current())
    if (session.generation !== this.current()) return // Host already invalidated; never touch replacement.
    try {
      const result = session.lease.release()
      if (!result.ok) this.report('场景恢复失败。请通过「旅行目的地」离开并重新进入；不会自动重试恢复。')
    } catch { this.report('场景恢复失败。请通过「旅行目的地」离开并重新进入；不会自动重试恢复。') }
  }
  displayFailed(expected?: object): void {
    if (expected && expected !== this.#session?.identity) return
    this.close(expected)
    this.report('文化手册显示失败，已关闭阅读面板。若场景未恢复，请通过旅行目的地重新进入。')
  }
  hideForNavigation(): void {
    const session = this.#session
    if (!session || session.hidden) return
    session.hidden = true
    session.hide(false) // Retain ownership through COVERING; Host invalidates before scene disposal.
  }
  finishNavigation(): void {
    if (!this.#session?.hidden || this.transitioning()) return
    const unchanged = this.#session.generation === this.current()
    this.close()
    if (unchanged) this.report('场景切换未完成，文化手册已关闭并释放其阅读占用。')
  }
  attach(): () => void {
    const attachment = ++this.#attachment
    this.#attached = true
    return () => {
      if (attachment !== this.#attachment) return
      this.#attached = false
      // React StrictMode detaches then reattaches effects synchronously. Attachment identity,
      // not a timer or cityId guess, distinguishes that replay from a real owner unmount.
      queueMicrotask(() => { if (!this.#attached && attachment === this.#attachment) this.close() })
    }
  }
}
