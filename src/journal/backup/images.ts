import { LIMITS, requireBackup } from './model'

// Validate every container dimension before invoking the native decoder, including
// the actual VP8/VP8L dimensions inside a WebP extended canvas.
export async function checkImage(blob: Blob) {
  const b=new Uint8Array(await blob.arrayBuffer()), v=new DataView(b.buffer)
  let w=0,h=0
  if(blob.type==='image/png') {
    requireBackup(b.length>=33 && v.getUint32(12)===0x49484452)
    w=v.getUint32(16);h=v.getUint32(20)
    let p=8,chunks=0,ended=false
    while(p+12<=b.length) {
      requireBackup(++chunks<=10000)
      const n=v.getUint32(p),tag=v.getUint32(p+4)
      requireBackup(p+n+12<=b.length)
      if(tag===0x49484452) requireBackup(p===8 && n===13,'PNG 头部重复或不一致。')
      requireBackup(tag!==0x6163544c,'暂不支持动画图片备份。')
      p+=n+12
      if(tag===0x49454e44) { requireBackup(n===0); ended=true; break }
    }
    requireBackup(ended && p===b.length,'PNG 结构不完整。')
  } else if(blob.type==='image/jpeg') {
    let found=false,segments=0
    for(let p=2;p+4<b.length;) {
      requireBackup(++segments<=10000 && b[p++]===255)
      while(b[p]===255) p++
      const marker=b[p++];if(marker===0xda || marker===0xd9) break
      const n=v.getUint16(p);requireBackup(n>=2 && p+n<=b.length)
      if([0xc0,0xc1,0xc2].includes(marker)) {
        requireBackup(!found && n>=11 && b[p+2]===8 && b[p+7]>=1 && b[p+7]<=4 && n===8+3*b[p+7],'JPEG 图像头不受支持。')
        found=true;h=v.getUint16(p+3);w=v.getUint16(p+5)
      } else requireBackup(![0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker),'JPEG 编码不受支持。')
      p+=n
    }
    requireBackup(found)
  } else if(blob.type==='image/webp') {
    requireBackup(b.length>=25 && v.getUint32(4,true)+8===b.length)
    let p=12,chunks=0,images=0,cw=0,ch=0
    while(p+8<=b.length) {
      requireBackup(++chunks<=10000)
      const tag=v.getUint32(p),n=v.getUint32(p+4,true),d=p+8
      requireBackup(d+n<=b.length)
      if(tag===0x56503858) {
        requireBackup(p===12 && n===10 && !(b[d]&2),'暂不支持动画或异常 WebP。')
        cw=1+b[d+4]+b[d+5]*256+b[d+6]*65536;ch=1+b[d+7]+b[d+8]*256+b[d+9]*65536
      } else if(tag===0x5650384c) {
        requireBackup(n>=5 && b[d]===0x2f && ++images===1)
        w=1+((b[d+1]|b[d+2]<<8)&0x3fff);h=1+(((b[d+2]>>6)|b[d+3]<<2|b[d+4]<<10)&0x3fff)
      } else if(tag===0x56503820) {
        requireBackup(n>=10 && b[d+3]===0x9d && b[d+4]===1 && b[d+5]===0x2a && ++images===1)
        w=v.getUint16(d+6,true)&0x3fff;h=v.getUint16(d+8,true)&0x3fff
      } else requireBackup(tag!==0x414e494d && tag!==0x414e4d46,'暂不支持动画 WebP。')
      p=d+n+(n%2)
    }
    requireBackup(p===b.length && images===1 && (!cw || (cw===w && ch===h)),'WebP 内外图像尺寸不一致。')
  }
  requireBackup(w>0 && h>0 && w<=LIMITS.edge && h<=LIMITS.edge && w*h<=LIMITS.pixels,'照片尺寸不支持或超过 1600 万像素/8192 边长预算。')
  if(typeof createImageBitmap!=='function') throw new Error('当前环境不支持受限照片解码。')
  let bitmap: ImageBitmap | undefined
  try { bitmap=await createImageBitmap(blob);requireBackup(bitmap.width===w && bitmap.height===h,'照片解码尺寸不一致。') }
  catch { throw new Error('照片无法安全解码。') } finally { bitmap?.close() }
}
