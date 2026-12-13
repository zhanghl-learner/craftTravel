import { readFile } from 'node:fs/promises'
import { unzipSync, zipSync } from 'fflate'
import type { Page } from '@playwright/test'
import { test, expect, seedProgress, readProgress, waitForDesk } from './helpers/runtime'

async function journal(page: Page) { await page.goto('/?view=desk'); await waitForDesk(page); await page.getByRole('button',{name:'我的旅行手帐'}).click() }
async function memory(page: Page, city: string, title: string, date='') {
 await page.getByRole('button',{name:/新建纪念/}).click()
 const form=page.getByRole('form',{name:'新建纪念'})
 await form.getByLabel('城市').selectOption(city)
 await form.getByLabel('纪念标题').fill(title)
 if(date) await form.getByLabel('旅行日期（可选，按实际经历填写）').fill(date)
 await expect(page.getByRole('button',{name:'手帐数据管理'})).toBeDisabled()
 await form.getByRole('button',{name:'保存纪念'}).click()
 await expect(page.locator('.journal-card').filter({hasText:title})).toBeVisible()
}
async function openManager(page: Page) { await page.getByRole('button',{name:'手帐数据管理'}).click();const panel=page.getByRole('dialog',{name:'手帐数据管理'});await expect(panel).toBeVisible();return panel }
async function snapshot(page: Page) { return page.evaluate(async()=>{
 const m=await new Function('return import("/src/journal/index.ts")')()
 const b=await new Function('return import("/src/journal/backup/model.ts")')()
 const r=await m.createLocalJournalRepository().readBackupSnapshot()
 if(!r.ok)throw new Error('snapshot failed')
 return { evidence:await b.snapshotEvidence(r.value),entries:r.value.entries.length,photos:r.value.photos.length }
}) }

test('actual ZIP export restores across isolated contexts without replacing local memories',async({page,context,browser},info)=>{
 await seedProgress(context,['temple-of-heaven']);await journal(page)
 await memory(page,'beijing','北京🙂纪念','2026-12-01')
 let card=page.locator('.journal-card').filter({hasText:'北京🙂纪念'})
 await card.getByLabel('添加照片').setInputFiles('tests/fixtures/journal-photo.png')
 await expect(card.getByRole('button',{name:'查看照片 1'})).toBeVisible()
 await memory(page,'guangzhou','广州纪念','2026-11-30')
 card=page.locator('.journal-card').filter({hasText:'广州纪念'})
 await card.getByLabel('添加照片').setInputFiles('tests/fixtures/journal-photo.png')
 await expect(card.getByRole('button',{name:'查看照片 1'})).toBeVisible()
 const original=await snapshot(page),progress=await readProgress(page)
 await page.getByRole('navigation',{name:'按城市筛选手帐'}).getByRole('button',{name:'北京'}).click()
 let manager=await openManager(page)
 await manager.getByRole('button',{name:'准备完整备份'}).click()
 await expect(manager).toContainText('实际快照：2 条纪念 · 2 张照片')
 const pending=page.waitForEvent('download')
 await manager.getByRole('button',{name:'确认下载完整备份'}).click()
 const download=await pending, zip=await readFile((await download.path())!)
 expect(download.suggestedFilename()).toMatch(/^crafttravel-journal-backup-[0-9-]+\.zip$/)
 const files=unzipSync(zip)
 expect(Object.keys(files)).toHaveLength(5)
 expect(JSON.parse(new TextDecoder().decode(files['manifest.json'])).entryCount).toBe(2)
 expect(await snapshot(page)).toEqual(original)
 expect(await readProgress(page)).toEqual(progress)
 await page.screenshot({path:info.outputPath('backup-export-desktop.png')})
 const fresh=await browser.newContext({viewport:{width:1024,height:768}})
 try {
  await seedProgress(fresh,['canton-tower']);const other=await fresh.newPage();await journal(other)
  await memory(other,'beijing','独立本地纪念')
  const localProgress=await readProgress(other)
  manager=await openManager(other)
  const file={name:'backup.zip',mimeType:'application/zip',buffer:zip}
  await manager.getByLabel('选择 ZIP 备份进行预检').setInputFiles(file)
  await expect(manager.getByRole('group',{name:'恢复预检'})).toContainText('将新增 2 条')
  expect((await snapshot(other)).entries).toBe(1)
  await manager.getByRole('button',{name:'取消恢复'}).click()
  expect((await snapshot(other)).entries).toBe(1)
  await manager.getByLabel('选择 ZIP 备份进行预检').setInputFiles(file)
  await expect(manager.getByRole('group',{name:'恢复预检'})).toBeVisible()
  await other.screenshot({path:info.outputPath('backup-preview-narrow.png')})
  await manager.getByRole('button',{name:'确认非破坏性恢复'}).click()
  await expect(manager.getByRole('status')).toContainText('恢复已提交：新增 2 条')
  await manager.getByRole('button',{name:'关闭数据管理'}).click()
  await expect(other.getByRole('button',{name:'手帐数据管理'})).toBeFocused()
  await expect(other.locator('.journal-card')).toHaveCount(3)
  expect((await snapshot(other)).photos).toBe(2)
  manager=await openManager(other)
  await manager.getByLabel('选择 ZIP 备份进行预检').setInputFiles(file)
  await expect(manager.getByRole('group',{name:'恢复预检'})).toContainText('将新增 0 条，完全一致跳过 2 条')
  await manager.getByRole('button',{name:'确认非破坏性恢复'}).click()
  await expect(manager.getByRole('status')).toContainText('恢复已提交：新增 0 条')
  await manager.getByRole('button',{name:'关闭数据管理'}).click()
  await other.reload();await waitForDesk(other);await other.getByRole('button',{name:'我的旅行手帐'}).click()
  await expect(other.locator('.journal-card')).toHaveCount(3)
  const comparison=await other.evaluate(async()=>{
   const m=await new Function('return import("/src/journal/index.ts")')();const b=await new Function('return import("/src/journal/backup/model.ts")')();const r=await m.createLocalJournalRepository().readBackupSnapshot()
   return b.snapshotEvidence({entries:r.value.entries.filter((e:{title:string})=>e.title!=='独立本地纪念'),photos:r.value.photos})
  })
  expect(comparison).toBe(original.evidence)
  expect(await readProgress(other)).toEqual(localProgress)
  await expect(other.locator('#scene-root canvas')).toHaveCount(0)
  await other.locator('.journal-card').filter({hasText:'广州纪念'}).getByRole('button',{name:'制作纸艺纪念页'}).click()
  await expect(other.getByRole('dialog',{name:'纸艺纪念页'}).getByRole('img')).toBeVisible()
  await other.keyboard.press('Escape')
  await other.locator('.journal-card').filter({hasText:'广州纪念'}).getByRole('button',{name:'编辑',exact:true}).click()
  await other.getByLabel('纪念标题').fill('改过的广州纪念');await other.getByRole('button',{name:'保存纪念'}).click()
  manager=await openManager(other)
  const beforeConflict=await snapshot(other)
  await manager.getByLabel('选择 ZIP 备份进行预检').setInputFiles(file)
  await expect(manager.getByRole('alert')).toContainText('差异')
  expect(await snapshot(other)).toEqual(beforeConflict)
  await other.screenshot({path:info.outputPath('backup-conflict-narrow.png')})
  await manager.getByLabel('选择 ZIP 备份进行预检').setInputFiles({name:'broken.zip',mimeType:'application/zip',buffer:Buffer.from('broken')})
  await expect(manager.getByRole('alert')).toBeVisible()
  expect(await snapshot(other)).toEqual(beforeConflict)
  const damaged={...files}; const manifest=JSON.parse(new TextDecoder().decode(damaged['manifest.json']));manifest.files[0].sha256='0'.repeat(64);damaged['manifest.json']=new TextEncoder().encode(JSON.stringify(manifest))
  await manager.getByLabel('选择 ZIP 备份进行预检').setInputFiles({name:'hash.zip',mimeType:'application/zip',buffer:Buffer.from(zipSync(damaged,{level:0}))})
  await expect(manager.getByRole('alert')).toContainText('SHA-256')
  expect(await snapshot(other)).toEqual(beforeConflict)
  await other.keyboard.press('Escape')
  await expect(other.getByRole('button',{name:'手帐数据管理'})).toBeFocused()
 } finally {await fresh.close()}
})

test('Chromium atomic rollback and concurrent stale plans fail closed',async({page,context})=>{
 await seedProgress(context);await journal(page)
 const result=await page.evaluate(async()=>{
  const m=await new Function('return import("/src/journal/index.ts")')()
  const b=await new Function('return import("/src/journal/backup/model.ts")')()
  const repo=m.createLocalJournalRepository({databaseName:'atomic-browser-test'})
  const blob=await (await fetch('/tests/fixtures/journal-photo.png')).blob()
  const stamp='2026-12-13T00:00:00.000Z'
  const incoming={entries:[{id:'import-entry',cityId:'beijing',title:'事务',note:'',createdAt:stamp,updatedAt:stamp,photoIds:['import-photo']}],photos:[{id:'import-photo',entryId:'import-entry',mimeType:'image/png',size:blob.size,createdAt:stamp,blob:new Blob([blob],{type:'image/png'})}]}
  const empty=(await repo.readBackupSnapshot()).value
  const plan=await b.mergePlan(empty,incoming)
  const add=IDBObjectStore.prototype.add
  let injected=false
  IDBObjectStore.prototype.add=function(...args:Parameters<typeof add>){if(this.name==='photos'){injected=true;throw new DOMException('test quota','QuotaExceededError')}return add.apply(this,args)}
  const rollback=await repo.restoreBackup(plan)
  IDBObjectStore.prototype.add=add
  const afterRollback=await repo.readBackupSnapshot()
  const other=m.createLocalJournalRepository({databaseName:'atomic-browser-test'})
  await other.createEntry({cityId:'guangzhou',title:'并发新纪录',note:''})
  const beforeStale=await b.snapshotEvidence((await repo.readBackupSnapshot()).value)
  const stale=await repo.restoreBackup(plan)
  const afterStale=await b.snapshotEvidence((await repo.readBackupSnapshot()).value)
  const fresh=await b.mergePlan((await repo.readBackupSnapshot()).value,incoming)
  const success=await repo.restoreBackup(fresh)
  // Queue a second connection write while SHA-256 runs inside the restore transaction.
  const digest=crypto.subtle.digest.bind(crypto.subtle)
  let queued: Promise<unknown> | undefined
  let held=false
  const repeated=await b.mergePlan((await repo.readBackupSnapshot()).value,incoming)
  crypto.subtle.digest=function(...args:Parameters<typeof digest>){
    if(!held){held=true;queued=other.updateEntry('import-entry',{title:'串行写入保留'})}
    return digest(...args)
  }
  const serialized=await repo.restoreBackup(repeated)
  crypto.subtle.digest=digest
  await queued
  const retained=(await repo.getEntry('import-entry')).value.title==='串行写入保留'
  const last=(await repo.readBackupSnapshot()).value
  return {held,serialized:serialized.ok,retained,injected,rollback:rollback.ok,afterRollback:afterRollback.value.entries.length,stale:stale.ok,unchanged:beforeStale===afterStale,success:success.ok,entries:last.entries.length,photos:last.photos.length}
 })
 expect(result).toEqual({held:true,serialized:true,retained:true,injected:true,rollback:false,afterRollback:0,stale:false,unchanged:true,success:true,entries:2,photos:1})
})

test('preflight becomes stale after another tab writes and confirmation does not import',async({page,context})=>{
 await seedProgress(context);await journal(page)
 await memory(page,'beijing','本地记录')
 const bytes=await page.evaluate(async()=>{
  const m=await new Function('return import("/src/journal/index.ts")')();const a=await new Function('return import("/src/journal/backup/archive.ts")')()
  const r=await m.createLocalJournalRepository().readBackupSnapshot()
  const source={entries:[{...r.value.entries[0],id:'incoming-entry',title:'待恢复记录'}],photos:[]}
  return Array.from(new Uint8Array(await (await a.exportBackup(source,m.registeredJournalLocations)).arrayBuffer()))
 })
 const panel=await openManager(page)
 await panel.getByLabel('选择 ZIP 备份进行预检').setInputFiles({name:'source.zip',mimeType:'application/zip',buffer:Buffer.from(bytes)})
 await expect(panel.getByRole('group',{name:'恢复预检'})).toContainText('将新增 1 条')
 const second=await context.newPage()
 await second.goto('/?view=desk');await waitForDesk(second)
 await second.evaluate(async()=>{const m=await new Function('return import("/src/journal/index.ts")')();await m.createLocalJournalRepository().createEntry({cityId:'guangzhou',title:'另一标签页',note:''})})
 const before=await snapshot(page)
 await panel.getByRole('button',{name:'确认非破坏性恢复'}).click()
 await expect(panel.getByRole('alert')).toContainText('重新预检')
 expect(await snapshot(page)).toEqual(before)
 await second.close()
})

test('native JPEG and WebP images preserve bytes through actual ZIP codec',async({page,context})=>{
 await seedProgress(context);await journal(page)
 const results=await page.evaluate(async()=>{
  const m=await new Function('return import("/src/journal/index.ts")')();const a=await new Function('return import("/src/journal/backup/archive.ts")')();const model=await new Function('return import("/src/journal/backup/model.ts")')()
  const canvas=document.createElement('canvas');canvas.width=20;canvas.height=30
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#a34b35';ctx.fillRect(0,0,20,30)
  const results=[]
  for(const mimeType of ['image/jpeg','image/webp']){
   const blob=await new Promise<Blob>((resolve)=>canvas.toBlob((b)=>resolve(b!),mimeType))
   const stamp='2026-12-13T00:00:00.000Z'
   const source={entries:[{id:'format-test',cityId:'beijing',title:'格式',note:'',createdAt:stamp,updatedAt:stamp,photoIds:['format-photo']}],photos:[{id:'format-photo',entryId:'format-test',mimeType:blob.type,size:blob.size,createdAt:stamp,blob}]}
   const restored=await a.importBackup(await a.exportBackup(source,m.registeredJournalLocations),m.registeredJournalLocations)
   results.push(await model.snapshotEvidence(source)===await model.snapshotEvidence(restored))
  }
  return results
 })
 expect(results).toEqual([true,true])
})
