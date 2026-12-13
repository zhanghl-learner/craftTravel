import { useEffect, useRef, useState } from 'react'
import { registeredJournalLocations } from '../../journal'
import type { JournalRepository } from '../../journal/types'
import { backupFilename, exportBackup, importBackup } from '../../journal/backup/archive'
import { mergePlan, type BackupSnapshot, type RestorePlan } from '../../journal/backup/model'
import { journalErrorMessage } from './model'

export function JournalBackupPanel({ repository, onClose, onRestored }: { repository: JournalRepository; onClose: () => void; onRestored: () => Promise<boolean> }) {
  const [busy, setBusy] = useState('')
  const [committing, setCommitting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [snapshot, setSnapshot] = useState<BackupSnapshot | null>(null)
  const [plan, setPlan] = useState<RestorePlan | null>(null)
  const active = useRef(true), lock = useRef(false), generation = useRef(0)
  const root = useRef<HTMLElement>(null)
  const urls = useRef(new Set<string>())
  useEffect(() => {
    active.current = true
    root.current?.querySelector('button')?.focus()
    const currentUrls=urls.current
    return () => { active.current=false; for (const url of currentUrls) URL.revokeObjectURL(url) }
  }, [])
  function close() { if (!committing) { generation.current++; onClose() } }
  async function action(label: string, operation: (ticket: number) => Promise<void>) {
    if(lock.current) return
    lock.current=true; const ticket=++generation.current; setBusy(label); setError(''); setFeedback('')
    try { await operation(ticket) } catch(e) { if(active.current && ticket===generation.current) setError(e instanceof Error && !['RangeError','TypeError'].includes(e.name) ? e.message : '备份处理失败，未更改现有数据。') }
    finally { lock.current=false; if(active.current) { setBusy(''); setCommitting(false) } }
  }
  const current = (ticket: number) => active.current && ticket===generation.current
  return <div className="composition-overlay"><section ref={root} className="composition-panel backup-panel" role="dialog" aria-modal="true" aria-label="手帐数据管理" aria-busy={!!busy} onKeyDown={(e) => {
    if(e.key==='Escape') { e.stopPropagation(); close() }
    if(e.key==='Tab') {
      const controls=Array.from(root.current!.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button,input')).filter((el) => !el.disabled)
      if(!controls.length) { e.preventDefault(); return }
      const i=controls.indexOf(document.activeElement as HTMLButtonElement); e.preventDefault(); controls[(i+(e.shiftKey?-1:1)+controls.length)%controls.length]?.focus()
    }
  }}>
    <button type="button" className="paper-button" disabled={committing} onClick={close}>关闭数据管理</button>
    <h2>手帐数据管理</h2>
    <p>完整 ZIP 备份可用于恢复个人纪念和原始照片；PNG 是单页作品，不能恢复手帐。备份包含所有城市，不受当前筛选影响。</p>
    <p className="backup-privacy">ZIP 未加密，含原始照片，可能保留 GPS、设备与拍摄时间等元数据，不适合公开分享。请在清理浏览器数据前自行下载并妥善保管。备份不含虚拟探索 Progress、账号或浏览器其他数据；全部在本地处理，不会上传。SHA-256 用于完整性检查，不是签名或身份认证。</p>
    <p>版本 1 · 仅支持 STORE ZIP · 文件和内容上限 64 MiB，JSON 单文件 8 MiB，最多 2000 条纪念与 4000 张照片；照片每张仍限 10 MiB、每条最多 8 张。动画图片和超出 1600 万像素或 8192 边长的图片暂不支持备份恢复。超限会报错，不会截断。</p>
    <button type="button" className="paper-button" disabled={!!busy} onClick={() => void action('正在读取一致快照…', async (ticket) => {
      setPlan(null); setSnapshot(null)
      const result=await repository.readBackupSnapshot()
      if(!current(ticket)) return
      if(!result.ok) throw new Error(journalErrorMessage(result.code))
      setSnapshot(result.value)
    })}>准备完整备份</button>
    {snapshot && <div className="backup-preview"><h3>导出确认</h3><p>实际快照：{snapshot.entries.length} 条纪念 · {snapshot.photos.length} 张照片</p><button className="paper-button primary" type="button" disabled={!!busy} onClick={() => void action('正在校验并生成 ZIP…', async (ticket) => {
      const blob=await exportBackup(snapshot, registeredJournalLocations)
      if(!current(ticket)) return
      const url=URL.createObjectURL(blob); urls.current.add(url)
      const link=document.createElement('a'); link.href=url; link.download=backupFilename(); link.click()
      setFeedback('已请求下载完整 ZIP 备份，请检查浏览器下载列表并安全保存。')
      setTimeout(() => { URL.revokeObjectURL(url); urls.current.delete(url) }, 1000)
    })}>确认下载完整备份</button></div>}
    <label className="backup-picker">选择 ZIP 备份进行预检<input type="file" accept=".zip,application/zip" disabled={!!busy} onChange={(event) => {
      const file=event.target.files?.[0]; event.target.value=''
      if(!file) return
      void action('正在只读校验与冲突预检…', async (ticket) => {
        setPlan(null); setSnapshot(null)
        const incoming=await importBackup(file,registeredJournalLocations)
        if(!current(ticket)) return
        const local=await repository.readBackupSnapshot()
        if(!local.ok) throw new Error(journalErrorMessage(local.code))
        const next=await mergePlan(local.value,incoming)
        if(current(ticket)) setPlan(next)
      })
    }} /></label>
    {plan && <div className="backup-preview" role="group" aria-label="恢复预检"><h3>备份版本 1 · 尚未写入</h3><p>{plan.incoming.entries.length} 条纪念 · {plan.incoming.photos.length} 张照片；将新增 {plan.added} 条，完全一致跳过 {plan.skipped} 条。</p><p>仅非破坏性合并；任何同 ID 差异都会拒绝整次恢复，不覆盖或删除已有记录。恢复不改变发现印章，也不验证实地到访。</p><button className="paper-button primary" type="button" disabled={!!busy} onClick={() => void action('正在提交原子恢复，此时无法取消…', async (ticket) => {
      setCommitting(true)
      const result=await repository.restoreBackup(plan)
      if(!current(ticket)) return
      setPlan(null)
      if(!result.ok) throw new Error((result.code==='VALIDATION_ERROR' ? result.message : journalErrorMessage(result.code))+' 恢复未完成，请重新预检。')
      const refreshed=await onRestored()
      if(current(ticket)) setFeedback(`恢复已提交：新增 ${result.value.added} 条，跳过 ${result.value.skipped} 条。${refreshed?'列表已刷新。':'列表刷新失败，请关闭后重新打开手帐；恢复已成功，请勿重复操作。'}`)
    })}>确认非破坏性恢复</button><button type="button" className="paper-button" disabled={!!busy} onClick={() => {setPlan(null);setFeedback('已取消预检，未写入数据。')}}>取消恢复</button></div>}
    {busy && <p role="status">{busy}</p>}{error && <p role="alert" className="journal-error">{error}</p>}{feedback && <p role="status">{feedback}</p>}
  </section></div>
}
