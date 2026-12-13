import { beforeEach, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { zipSync, unzipSync } from 'fflate'
import { createJournalRepository, registeredJournalLocations } from '../../src/journal'
import type { JournalEntry, JournalPhoto, JournalResult } from '../../src/journal/types'
import { exportBackup, importBackup, inspectZip } from '../../src/journal/backup/archive'
import { LIMITS, mergePlan, snapshotEvidence, validateSnapshot, type BackupSnapshot } from '../../src/journal/backup/model'
const locations=registeredJournalLocations
const bytes=new Uint8Array(readFileSync('tests/fixtures/journal-photo.png'))
const stamp='2026-12-13T12:00:00.000Z'
const entry=(id='entry-a', photoIds: string[]=[]): JournalEntry => ({id,cityId:'beijing',landmarkId:'temple-of-heaven',title:'纸间🙂',note:'旅行笔记',createdAt:stamp,updatedAt:stamp,photoIds})
const photo=(id='photo-a',entryId='entry-a'): JournalPhoto => ({id,entryId,mimeType:'image/png',size:bytes.length,createdAt:stamp,blob:new Blob([bytes],{type:'image/png'})})
const snapshot=(count=1): BackupSnapshot => ({entries:[entry('entry-a',Array.from({length:count},(_,i)=>`photo-${i}`)),{...entry('entry-b'),cityId:'guangzhou',landmarkId:'canton-tower',visitedOn:'2026-12-01'}],photos:Array.from({length:count},(_,i)=>photo(`photo-${i}`))})
function value<T>(r: JournalResult<T>): T { if(!r.ok) throw new Error(r.message); return r.value }
let factory: IDBFactory
let counter=0
const repo=() => createJournalRepository({indexedDB:factory,locations,databaseName:'backup-test',createId:()=>`new-${++counter}`,now:()=>stamp})
beforeEach(()=> {factory=new IDBFactory();counter=0;vi.stubGlobal('createImageBitmap',async()=>({width:320,height:200,close:vi.fn()})); return ()=>vi.unstubAllGlobals()})
for(const count of [0,4,8]) it(`roundtrips ${count} photos, IDs/timestamps/order and original Blob bytes in a real ZIP`,async()=> {
 const s=snapshot(count), zipped=await exportBackup(s,locations), decoded=await importBackup(zipped,locations)
 expect(await snapshotEvidence(decoded)).toBe(await snapshotEvidence(s))
 expect(new Uint8Array(await zipped.slice(0,4).arrayBuffer())).toEqual(new Uint8Array([80,75,3,4]))
})
it('roundtrips an empty archive and rejects an over-budget file before reading it',async()=>{
 expect(await importBackup(await exportBackup({entries:[],photos:[]},locations),locations)).toEqual({entries:[],photos:[]})
 const blob=new Blob();Object.defineProperty(blob,'size',{value:LIMITS.archive+1})
 await expect(importBackup(blob,locations)).rejects.toThrow('64 MiB')
})
it('merges atomically without overwriting and skips identical repeated imports',async()=>{
 const r=repo();value(await r.createEntry({cityId:'beijing',title:'无关',note:''}))
 const before=value(await r.readBackupSnapshot()), s=snapshot(4)
 const plan=await mergePlan(before,s)
 expect(value(await r.restoreBackup(plan))).toEqual({added:2,skipped:0})
 const after=value(await r.readBackupSnapshot()); expect(after.entries).toHaveLength(3)
 expect(value(await r.restoreBackup(await mergePlan(after,s)))).toEqual({added:0,skipped:2})
 expect(await snapshotEvidence(value(await r.readBackupSnapshot()))).toBe(await snapshotEvidence(after))
})
for(const mutation of ['title','date','order','bytes','photo-owner']) it(`rejects ${mutation} conflicts as a whole`,async()=>{
 const s=snapshot(2), r=repo();value(await r.restoreBackup(await mergePlan(value(await r.readBackupSnapshot()),s)))
 const changed=structuredClone(s)
 if(mutation==='title') (changed.entries[0] as {title:string}).title='different'
 if(mutation==='date') (changed.entries[0] as {visitedOn:string}).visitedOn='2026-11-01'
 if(mutation==='order') (changed.entries[0].photoIds as string[]).reverse()
 if(mutation==='bytes') {const b=bytes.slice();b[80]^=1;(changed.photos[0] as {blob:Blob}).blob=new Blob([b],{type:'image/png'})}
 if(mutation==='photo-owner') (changed.photos[0] as {entryId:string}).entryId='entry-other'
 await expect(mergePlan(value(await r.readBackupSnapshot()),changed)).rejects.toThrow('差异')
 expect(value(await r.readBackupSnapshot()).entries).toHaveLength(2)
})
for(const operation of ['create','update','delete']) it(`rejects stale plans after concurrent ${operation}`,async()=>{
 const r=repo(), second=repo(), existing=value(await r.createEntry({cityId:'beijing',title:'before',note:''}))
 const plan=await mergePlan(value(await r.readBackupSnapshot()),snapshot())
 if(operation==='create') value(await second.createEntry({cityId:'guangzhou',title:'new',note:''}))
 if(operation==='update') value(await second.updateEntry(existing.id,{title:'changed'}))
 if(operation==='delete') value(await second.deleteEntry(existing.id))
 const before=await snapshotEvidence(value(await r.readBackupSnapshot()))
 expect((await r.restoreBackup(plan)).ok).toBe(false)
 expect(await snapshotEvidence(value(await r.readBackupSnapshot()))).toBe(before)
 value(await r.createEntry({cityId:'beijing',title:'still works',note:''}))
})
it('rolls back entries already scheduled when photo scheduling throws quota',async()=>{
 const r=repo(), before=value(await r.readBackupSnapshot()), plan=await mergePlan(before,snapshot())
 const original=IDBObjectStore.prototype.add
 const spy=vi.spyOn(IDBObjectStore.prototype,'add').mockImplementation(function(this:IDBObjectStore,...args:Parameters<typeof original>){if(this.name==='photos')throw new DOMException('quota','QuotaExceededError');return original.apply(this,args)})
 expect((await r.restoreBackup(plan)).ok).toBe(false);spy.mockRestore()
 expect(value(await r.readBackupSnapshot())).toEqual(before)
 value(await r.createEntry({cityId:'beijing',title:'after rollback',note:''}))
})
it('validates references, IDs, dates, locations, fields and count budgets',()=>{
 const mutations=[
  (s:BackupSnapshot)=>{(s.entries[0] as {visitedOn:string}).visitedOn='2026-02-30'},
  (s:BackupSnapshot)=>{(s.entries[0] as {cityId:string}).cityId='guangzhou'},
  (s:BackupSnapshot)=>{(s.entries[0] as {landmarkId:string}).landmarkId='unknown'},
  (s:BackupSnapshot)=>{(s.entries as JournalEntry[]).push(s.entries[0])},
  (s:BackupSnapshot)=>{(s.photos as JournalPhoto[]).push(s.photos[0])},
  (s:BackupSnapshot)=>{Object.assign(s.entries[0],{photoIds:[]})},
  (s:BackupSnapshot)=>{(s.photos[0] as {entryId:string}).entryId='entry-b'},
  (s:BackupSnapshot)=>{(s.photos as JournalPhoto[]).pop()},
  (s:BackupSnapshot)=>{Object.assign(s.entries[0],{unknown:true})},
 ]
 for(const mutate of mutations){const s=structuredClone(snapshot());mutate(s);expect(()=>validateSnapshot(s,locations)).toThrow()}
 expect(()=>validateSnapshot({entries:Array.from({length:2001},(_,i)=>entry(`entry-${i}`)),photos:[]},locations)).toThrow('上限')
})
it('rejects ZIP paths, duplicates, extra files, compression, CRC corruption and inconsistent headers',async()=>{
 const zipped=new Uint8Array(await (await exportBackup(snapshot(),locations)).arrayBuffer())
 const files=unzipSync(zipped)
 for(const path of ['../entries.json','/abs','photos/../a.png','unknown.json','Photos/a.png','a\\b','a\0b']) {
  await expect(importBackup(new Blob([zipSync({...files,[path]:new Uint8Array([1])},{level:0})]),locations)).rejects.toThrow()
 }
 await expect(importBackup(new Blob([zipSync(files,{level:6})]),locations)).rejects.toThrow('STORE')
 const corrupt=zipped.slice();corrupt[50]^=1;expect(()=>inspectZip(corrupt)).toThrow()
 expect(()=>inspectZip(zipped.slice(0,-1))).toThrow()
 const header=zipped.slice();header[6]=1;expect(()=>inspectZip(header)).toThrow()
 // Duplicate central path by changing two same-length photo paths in local and central headers.
 const two=new Uint8Array(await (await exportBackup(snapshot(2),locations)).arrayBuffer())
 const text=new TextDecoder().decode(two);expect(text).toContain('photos/photo-1.png')
 const needle=new TextEncoder().encode('photos/photo-1.png')
 for(let i=0;i<two.length-needle.length;i++)if(needle.every((b,j)=>two[i+j]===b))two[i+13]=48
 expect(()=>inspectZip(two)).toThrow()
})
it('rejects hashes, counts and future versions without touching storage',async()=>{
 const files=unzipSync(new Uint8Array(await (await exportBackup(snapshot(),locations)).arrayBuffer()))
 for(const mutate of [(m:Record<string,unknown>)=>{m.backupVersion=2},(m:Record<string,unknown>)=>{m.entryCount=99},(m:Record<string,unknown>)=>{(m.files as {sha256:string}[])[0].sha256='0'.repeat(64)}]){
  const m=JSON.parse(new TextDecoder().decode(files['manifest.json'])) as Record<string,unknown>;mutate(m)
  await expect(importBackup(new Blob([zipSync({...files,'manifest.json':new TextEncoder().encode(JSON.stringify(m))},{level:0})]),locations)).rejects.toThrow()
 }
 expect(value(await repo().readBackupSnapshot())).toEqual({entries:[],photos:[]})
})

it('same-metadata different-Blob concurrent edit invalidates the plan',async()=>{
 const r=repo(), s=snapshot()
 value(await r.restoreBackup(await mergePlan(value(await r.readBackupSnapshot()),s)))
 const plan=await mergePlan(value(await r.readBackupSnapshot()),s)
 const db=await new Promise<IDBDatabase>((resolve)=>{const request=factory.open('backup-test');request.onsuccess=()=>resolve(request.result)})
 const changed=bytes.slice();changed[80]^=1
 await new Promise<void>((resolve,reject)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').put({...s.photos[0],blob:new Blob([changed],{type:'image/png'})});tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error)})
 db.close()
 const before=await snapshotEvidence(value(await r.readBackupSnapshot()))
 expect((await r.restoreBackup(plan)).ok).toBe(false)
 expect(await snapshotEvidence(value(await r.readBackupSnapshot()))).toBe(before)
})

it('rejects malformed MIME, excessive pixel dimensions and JSON unknown fields',async()=>{
 const s=snapshot();const wrong={...s.photos[0],mimeType:'image/jpeg',blob:new Blob([bytes],{type:'image/jpeg'})}
 await expect(exportBackup({...s,photos:[wrong]},locations)).rejects.toThrow('签名')
 const giant=bytes.slice();new DataView(giant.buffer).setUint32(16,100000)
 await expect(exportBackup({...s,photos:[{...s.photos[0],blob:new Blob([giant],{type:'image/png'})}]},locations)).rejects.toThrow('预算')
 const files=unzipSync(new Uint8Array(await (await exportBackup(s,locations)).arrayBuffer()))
 const manifest=JSON.parse(new TextDecoder().decode(files['manifest.json']));manifest.extra=true
 files['manifest.json']=new TextEncoder().encode(JSON.stringify(manifest))
 await expect(importBackup(new Blob([zipSync(files,{level:0})]),locations)).rejects.toThrow('未知字段')
})

it('consistent snapshot is wholly before or after a concurrent photo transaction',async()=>{
 const r=repo(), e=value(await r.createEntry({cityId:'beijing',title:'一致快照',note:''}))
 const read=r.readBackupSnapshot(), write=r.addPhoto(e.id,new Blob([bytes],{type:'image/png'}))
 const s=value(await read);value(await write)
 expect(s.entries[0].photoIds.length).toBe(s.photos.length)
 expect([0,1]).toContain(s.photos.length)
 const after=value(await r.readBackupSnapshot());expect(after.photos).toHaveLength(1)
})

it('rejects disguised WebP dimensions before native decoding',async()=>{
 const {checkImage}=await import('../../src/journal/backup/images')
 const data=new Uint8Array(44),v=new DataView(data.buffer)
 data.set(new TextEncoder().encode('RIFF'),0);v.setUint32(4,36,true);data.set(new TextEncoder().encode('WEBPVP8X'),8);v.setUint32(16,10,true)
 data.set(new TextEncoder().encode('VP8L'),30);v.setUint32(34,5,true);data[38]=0x2f;data[39]=255;data[40]=255;data[41]=255;data[42]=15
 const decoder=vi.fn();vi.stubGlobal('createImageBitmap',decoder)
 await expect(checkImage(new Blob([data],{type:'image/webp'}))).rejects.toThrow('尺寸不一致')
 expect(decoder).not.toHaveBeenCalled()
})
it('unavailable storage produces no partial snapshot or restore',async()=>{
 const broken=createJournalRepository({locations,indexedDB:{open(){throw new DOMException('blocked','SecurityError')}} as unknown as IDBFactory})
 expect((await broken.readBackupSnapshot()).ok).toBe(false)
 const plan=await mergePlan({entries:[],photos:[]},snapshot())
 expect((await broken.restoreBackup(plan)).ok).toBe(false)
})

for(const fault of ['quota','constraint']) it(`native transaction ${fault} abort preserves unrelated rows and removes all new rows`,async()=>{
 const r=repo();value(await r.createEntry({cityId:'guangzhou',title:'必须保留',note:'原有数据'}))
 const before=value(await r.readBackupSnapshot()), plan=await mergePlan(before,snapshot(2))
 const add=IDBObjectStore.prototype.add
 const spy=vi.spyOn(IDBObjectStore.prototype,'add').mockImplementation(function(this:IDBObjectStore,...args:Parameters<typeof add>){
  if(this.name==='photos'){
   if(fault==='quota')throw new DOMException('quota','QuotaExceededError')
   add.apply(this,args) // A duplicate ID request then fails asynchronously and aborts native IDB.
  }
  return add.apply(this,args)
 })
 const result=await r.restoreBackup(plan);spy.mockRestore()
 expect(result.ok).toBe(false)
 expect(await snapshotEvidence(value(await r.readBackupSnapshot()))).toBe(await snapshotEvidence(before))
 value(await r.updateEntry(before.entries[0].id,{note:'恢复失败后仍可编辑'}))
})
