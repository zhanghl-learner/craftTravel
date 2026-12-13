import { zipSync, unzipSync } from 'fflate'
import type { JournalEntry, JournalPhoto, JournalLocationContext } from '../types'
import { validIsoTimestamp } from '../validation'
import { LIMITS, exact, requireBackup, sha256, validateSnapshot, validatePhotoBytes, entryKeys, type BackupSnapshot } from './model'
import { checkImage } from './images'

const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true })
const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const pathPattern = /^(manifest\.json|entries\.json|photos\.json|photos\/[a-z0-9]+(?:-[a-z0-9]+)*\.(jpg|png|webp))$/
const crcTable = Array.from({ length: 256 }, (_, n) => { let c=n; for(let j=0;j<8;j++) c=(c&1)?0xedb88320^(c>>>1):c>>>1; return c>>>0 })
function crc(bytes: Uint8Array) { let c=0xffffffff; for(const b of bytes) c=crcTable[(c^b)&255]^(c>>>8); return (c^0xffffffff)>>>0 }

// Security-only ZIP metadata validator. Encoding/decoding is delegated to fflate.
// Reject unsupported features before fflate sees an archive: STORE only, no descriptors/extras/comments.
export function inspectZip(bytes: Uint8Array<ArrayBuffer>) {
  requireBackup(bytes.length <= LIMITS.archive && bytes.length >= 22, 'ZIP 超出 64 MiB 预算或文件损坏。')
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const end = bytes.length - 22
  requireBackup(v.getUint32(end,true) === 0x06054b50, '不支持 ZIP 注释、截断或 ZIP64。')
  requireBackup(v.getUint16(end+4,true) === 0 && v.getUint16(end+6,true) === 0 && v.getUint16(end+20,true) === 0)
  const count=v.getUint16(end+10,true), directory=v.getUint32(end+16,true), directorySize=v.getUint32(end+12,true)
  requireBackup(count <= LIMITS.files && count === v.getUint16(end+8,true) && directory+directorySize === end, 'ZIP 目录无效或超限。')
  const names = new Set<string>(); let p=directory, local=0, total=0
  for(let i=0;i<count;i++) {
    requireBackup(p+46 <= end && v.getUint32(p,true)===0x02014b50)
    const flags=v.getUint16(p+8,true), method=v.getUint16(p+10,true), size=v.getUint32(p+24,true), packed=v.getUint32(p+20,true), n=v.getUint16(p+28,true)
    const extra=v.getUint16(p+30,true), comment=v.getUint16(p+32,true), offset=v.getUint32(p+42,true)
    requireBackup(v.getUint16(p+6,true)>=10 && v.getUint16(p+6,true)<=20 && (flags===0 || flags===2048) && method===0 && packed===size && extra===0 && comment===0 && v.getUint16(p+34,true)===0 && v.getUint16(p+36,true)===0 && v.getUint32(p+38,true)===0, '仅支持未加密、无扩展字段的普通文件单卷 STORE ZIP。')
    requireBackup(p+46+n<=end && offset===local && offset+30<=directory)
    const name=dec.decode(bytes.subarray(p+46,p+46+n))
    requireBackup(pathPattern.test(name) && !names.has(name), 'ZIP 路径不规范、重复或包含未知文件。'); names.add(name)
    const cap=name.endsWith('.json')?LIMITS.json:10*1024*1024
    requireBackup(size<=cap && (total+=size)<=LIMITS.total, 'ZIP 实际数据超出资源预算。')
    requireBackup(v.getUint32(offset,true)===0x04034b50 && v.getUint16(offset+4,true)===v.getUint16(p+6,true) && v.getUint32(offset+10,true)===v.getUint32(p+12,true) && v.getUint16(offset+6,true)===flags && v.getUint16(offset+8,true)===method)
    requireBackup(v.getUint32(offset+14,true)===v.getUint32(p+16,true) && v.getUint32(offset+18,true)===size && v.getUint32(offset+22,true)===size && v.getUint16(offset+26,true)===n && v.getUint16(offset+28,true)===0)
    requireBackup(offset+30+n+size<=directory && dec.decode(bytes.subarray(offset+30,offset+30+n))===name)
    const data=bytes.subarray(offset+30+n,offset+30+n+size)
    requireBackup(crc(data)===v.getUint32(p+16,true), 'ZIP CRC 校验失败。')
    local=offset+30+n+size; p+=46+n
  }
  requireBackup(p===end && local===directory && names.has('manifest.json') && names.has('entries.json') && names.has('photos.json'))
  return names
}
function json(bytes: Uint8Array) { try { return JSON.parse(dec.decode(bytes)) as unknown } catch { throw new Error('备份 JSON 无法解析。') } }
function encode(value: unknown) { const bytes=enc.encode(JSON.stringify(value)); requireBackup(bytes.length<=LIMITS.json,'JSON 超出 8 MiB 预算。'); return bytes }
export async function exportBackup(snapshot: BackupSnapshot, locations: JournalLocationContext): Promise<Blob> {
  validateSnapshot(snapshot,locations); await validatePhotoBytes(snapshot)
  const files: Record<string, Uint8Array<ArrayBuffer>> = Object.create(null)
  files['entries.json']=encode(snapshot.entries.map((e) => ({ id:e.id,cityId:e.cityId,...(e.landmarkId===undefined?{}:{landmarkId:e.landmarkId}),title:e.title,note:e.note,...(e.visitedOn===undefined?{}:{visitedOn:e.visitedOn}),createdAt:e.createdAt,updatedAt:e.updatedAt,photoIds:e.photoIds })))
  const rows=[]
  for(const p of snapshot.photos) {
    await checkImage(p.blob)
    const path=`photos/${p.id}.${extensions[p.mimeType]}`
    files[path]=new Uint8Array(await p.blob.arrayBuffer())
    rows.push({id:p.id,entryId:p.entryId,mimeType:p.mimeType,size:p.size,createdAt:p.createdAt,path})
  }
  files['photos.json']=encode(rows)
  const declared=[];let total=0
  for(const [path,bytes] of Object.entries(files)) { total+=bytes.length; requireBackup(total<=LIMITS.total,'备份超出 64 MiB 预算。'); declared.push({path,byteLength:bytes.length,sha256:await sha256(bytes)}) }
  files['manifest.json']=encode({format:'crafttravel-journal-backup',backupVersion:1,journalSchemaVersion:1,exportedAt:new Date().toISOString(),entryCount:snapshot.entries.length,photoCount:snapshot.photos.length,files:declared})
  requireBackup(total+files['manifest.json'].length+Object.keys(files).length*300<=LIMITS.archive,'备份超出 64 MiB 预算。')
  const zipped=zipSync(files,{level:0}); inspectZip(zipped)
  return new Blob([zipped],{type:'application/zip'})
}
export async function importBackup(file: Blob, locations: JournalLocationContext): Promise<BackupSnapshot> {
  requireBackup(file.size<=LIMITS.archive,'备份文件超出 64 MiB 上限。')
  const bytes=new Uint8Array(await file.arrayBuffer()), names=inspectZip(bytes)
  // STORE has no expansion: every actual output length was checked before allocation.
  const files=unzipSync(bytes)
  const manifest=json(files['manifest.json'])
  exact(manifest,['format','backupVersion','journalSchemaVersion','exportedAt','entryCount','photoCount','files'])
  requireBackup(manifest.format==='crafttravel-journal-backup' && manifest.backupVersion===1 && manifest.journalSchemaVersion===1,'备份格式或版本不受支持。')
  requireBackup(validIsoTimestamp(manifest.exportedAt) && Array.isArray(manifest.files))
  requireBackup(manifest.files.length===names.size-1)
  const declared=new Set<string>()
  for(const item of manifest.files) {
    exact(item,['path','byteLength','sha256'])
    requireBackup(typeof item.path==='string' && item.path!=='manifest.json' && names.has(item.path) && !declared.has(item.path))
    declared.add(item.path)
    requireBackup(item.byteLength===files[item.path].length && typeof item.sha256==='string' && /^[0-9a-f]{64}$/.test(item.sha256) && await sha256(files[item.path])===item.sha256,'备份文件大小或 SHA-256 不一致。')
  }
  const entries=json(files['entries.json']), rows=json(files['photos.json'])
  requireBackup(Array.isArray(entries) && Array.isArray(rows) && entries.length===manifest.entryCount && rows.length===manifest.photoCount)
  requireBackup(entries.length<=LIMITS.entries && rows.length<=LIMITS.photos)
  for(const e of entries) exact(e,entryKeys)
  const photos: JournalPhoto[]=[]; const used=new Set(['entries.json','photos.json','manifest.json'])
  for(const p of rows) {
    exact(p,['id','entryId','mimeType','size','createdAt','path'])
    requireBackup(typeof p.id==='string' && typeof p.mimeType==='string' && p.path===`photos/${p.id}.${extensions[p.mimeType]}` && typeof p.path==='string' && names.has(p.path) && !used.has(p.path))
    used.add(p.path)
    const {path,...metadata}=p
    photos.push({...metadata,blob:new Blob([files[path]],{type:p.mimeType})} as unknown as JournalPhoto)
  }
  requireBackup(used.size===names.size,'备份含有多余文件。')
  const snapshot={entries:entries as JournalEntry[],photos}
  validateSnapshot(snapshot,locations); await validatePhotoBytes(snapshot)
  for(const p of photos) await checkImage(p.blob)
  return snapshot
}
export function backupFilename() { return `crafttravel-journal-backup-${new Date().toISOString().replace(/[-:]/g,'').replace('T','-').slice(0,15)}.zip` }
