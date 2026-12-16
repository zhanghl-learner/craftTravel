import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const review = path.join(root, 'frames/p22a-r2b-review')
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 2000, height: 1200 }, deviceScaleFactor: 1 })

const style = `
*{box-sizing:border-box}body{margin:0;background:#eee9db;color:#2b433a;font-family:"PingFang SC","Avenir Next",sans-serif}
main{width:2000px;padding:32px 36px 40px}h1{margin:0 0 7px;color:#264d51;font-size:31px}
.note{margin:0 0 21px;color:#65736b;font-size:14px;line-height:1.55}.grid{display:grid;gap:17px}.two{grid-template-columns:repeat(2,1fr)}.three{grid-template-columns:repeat(3,1fr)}.four{grid-template-columns:repeat(4,1fr)}
figure{margin:0;background:#fbf7ec;border:1px solid #98a894;border-radius:9px;padding:11px;box-shadow:0 6px 17px #33463818}
img{display:block;width:100%;height:auto;border-radius:6px;background:#dce7e0}figcaption{display:flex;justify-content:space-between;gap:10px;align-items:baseline;margin:0 0 8px}
figcaption strong{font-size:16px;color:#2b5554}figcaption span{font-size:11px;color:#6c796f}.old strong{color:#8d503d}.new strong{color:#2e7168}.ref strong{color:#9a612e}
.section{margin:22px 0 11px;color:#315b59;font-size:20px}.small{font-size:12px;color:#647168;margin:17px 0 0}
`

async function sheet(name, body) {
  const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${style}</style><main>${body}</main></html>`
  const file = path.join(review, `${name}.html`)
  fs.writeFileSync(file, html)
  await page.goto(`file://${file}`)
  await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))
  await page.screenshot({ path: path.join(review, `${name}.png`), fullPage: true })
}

const fig = (src, title, meta, className = '') => (
  `<figure class="${className}"><figcaption><strong>${title}</strong><span>${meta}</span></figcaption><img src="${src}"></figure>`
)

await sheet('contact-overview', `
  <h1>P22-A R2b · 完整微缩山水沙盘对照</h1>
  <p class="note">四列来自不同相机/渲染器，仅用于方向与完成度对照，不作同条件性能比较。最后一列是真实 Three.js 实时画布。</p>
  <section class="grid four">
    ${fig('reference.png', 'ART REFERENCE', '用户确认概念方向', 'ref')}
    ${fig('../p22a-r1-review/AFTER-overview.png', 'R1 OLD', '程序化旧样板 · 视觉未通过', 'old')}
    ${fig('../p22a-r2a-review/blender/asset-mixed-board.png', 'R2a ASSET BENCHMARK', '地标/精选环境资产 · 非完整景观')}
    ${fig('browser/overview-1600x900.png', 'R2b REAL THREE.JS', '1600×900 · 默认正交 · 无 UI', 'new')}
  </section>
  <h2 class="section">真实入口与局部</h2>
  <section class="grid three">
    ${fig('browser/overview-ui-1440.png', 'NORMAL UI', '1440×900 · 操作入口', 'new')}
    ${fig('browser/temple-hall-close-1440.png', 'TEMPLE CLOSE', '红柱/彩绘带/三檐近景', 'new')}
    ${fig('browser/bridge-traveler-1440.png', 'BRIDGE + TRAVELER', '真实点击走到桥面', 'new')}
  </section>
  <p class="small">概念图仅作方向参考，不是运行画面或贴图。R2b 自评仍待用户独立看图确认。</p>`)

await sheet('contact-assets-fix', `
  <h1>P22-A R2b · 局部资产修正 A/B</h1>
  <p class="note">上排为同一 Blender 相机/光照下的 R2a 原 GLB 与 R2b 派生 GLB；下排为 Three.js 中粉花树的材质适配上下文。</p>
  <section class="grid two">
    ${fig('blender/temple-ab-old.png', 'R2a ORIGINAL · Temple', '同相机/光照 · 9.95 高', 'old')}
    ${fig('blender/temple-ab-new.png', 'R2b DERIVED · Temple', '殿身 +10% · 檐口半径 −4% · 10.612 高', 'new')}
    ${fig('../p22a-r2a-review/browser/environment-overview-1440.png', 'R2a · 旧 Three.js 环境展示', '原 R2a 查看器 · 偏暗红粉花树', 'old')}
    ${fig('browser/overview-1440.png', 'R2b · 新 Three.js 实景', '运行时材质提亮到柔和亮粉', 'new')}
  </section>
  <p class="small">粉树在两个 Blender GLB 中几何/源色相同；R2b 的明亮暖粉由 Three.js 自有材质适配完成，故不作为同条件 Blender 差异图。</p>`)

await sheet('contact-exploration', `
  <h1>P22-A R2b · 多视角、通行与营建证据</h1>
  <p class="note">以下全部来自实际 Chromium WebGL 运行，不含概念图、Blender 替代帧或图像美化。</p>
  <section class="grid three">
    ${fig('browser/overview-1440.png', '1440 DEFAULT', '152 draws / 186,678 triangles', 'new')}
    ${fig('browser/landscape-side-1440.png', 'ROTATED SIDE', '真实拖动旋转', 'new')}
    ${fig('browser/landscape-back-1440.png', 'ROTATED BACK', '连续地形/水面背面检查', 'new')}
    ${fig('browser/landscape-near-1440.png', 'ZOOM NEAR', '滚轮缩放与 LOD 切换', 'new')}
    ${fig('browser/construction-mid-1440.png', 'CONSTRUCTION MID', '真实 3.4s 营建中段', 'new')}
    ${fig('browser/construction-complete-1440.png', 'CONSTRUCTION COMPLETE', '六组恢复精确比例/偏移', 'new')}
    ${fig('browser/returned-main-path-1440.png', 'RETURNED TO PATH', '真实往返桥面后回主路', 'new')}
    ${fig('browser/overview-1024.png', '1024×768', '响应式布局与预算', 'new')}
    ${fig('browser/overview-dpr2-1024.png', 'DPR2 → cap 1.5', '1024×768 CSS / 1536×1152 backing', 'new')}
  </section>`)

await browser.close()
console.log(JSON.stringify({ sheets: ['contact-overview.png', 'contact-assets-fix.png', 'contact-exploration.png'] }))
