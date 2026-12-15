import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const review = path.join(root, 'frames/p22a-r2a-review')
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 2000, height: 1200 }, deviceScaleFactor: 1 })

const baseStyle = `
  *{box-sizing:border-box}body{margin:0;background:#eee8d8;color:#2b433a;font-family:"PingFang SC","Avenir Next",sans-serif}
  main{width:2000px;padding:34px 38px 42px}h1{margin:0 0 6px;color:#274b50;font-size:32px}
  .note{margin:0 0 24px;color:#67756c;font-size:15px;line-height:1.55}
  .grid{display:grid;gap:18px}.three{grid-template-columns:repeat(3,1fr)}.four{grid-template-columns:repeat(4,1fr)}
  figure{margin:0;background:#faf6ea;border:1px solid #9caa96;border-radius:9px;padding:12px;box-shadow:0 6px 18px #36483a1b}
  img{display:block;width:100%;height:auto;border-radius:6px;background:#dce6df}
  figcaption{display:flex;justify-content:space-between;gap:12px;align-items:baseline;margin:0 0 9px}
  figcaption strong{font-size:17px;color:#284e50}figcaption span{font-size:12px;color:#6a776e}
  .ref strong{color:#9a5f2c}.old strong{color:#8a4d43}.new strong{color:#2f7169}
  .section{margin:24px 0 12px;color:#315b59;font-size:21px}.small{font-size:13px;color:#637067;margin:18px 0 0}
`

async function renderSheet(name, body) {
  const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${baseStyle}</style><main>${body}</main></html>`
  const htmlPath = path.join(review, `${name}.html`)
  fs.writeFileSync(htmlPath, html)
  await page.goto(`file://${htmlPath}`)
  await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))
  await page.screenshot({ path: path.join(review, `${name}.png`), fullPage: true })
}

function figure(src, title, meta, className = '') {
  return `<figure class="${className}"><figcaption><strong>${title}</strong><span>${meta}</span></figcaption><img src="${src}"></figure>`
}

await renderSheet(
  'contact-temple',
  `<h1>P22-A R2a · 祈年殿视觉对照</h1>
   <p class="note">上排为“概念参考 / R1 实际浏览器 / R2a 实际 Blender”的方向对照；相机与渲染器不同，只用于审美检查，不是同条件性能比较。下排为同一 Blender 资产的正、侧、背、近景。</p>
   <section class="grid three">
     ${figure('reference.png', 'ART REFERENCE', '用户确认的概念图 · 仅作方向', 'ref')}
     ${figure('../p22a-r1-review/AFTER-overview.png', 'R1 OLD · Browser', '已判视觉 REWORK_REQUIRED', 'old')}
     ${figure('blender/temple-overview-45.png', 'R2a NEW · Blender', '定制 GLB · 58,936 tris', 'new')}
   </section>
   <h2 class="section">同一定制模型的多视角</h2>
   <section class="grid four">
     ${figure('blender/temple-front.png', '正面 FRONT', 'Blender EEVEE · 固定光照')}
     ${figure('blender/temple-side.png', '侧面 SIDE', 'Blender EEVEE · 固定光照')}
     ${figure('blender/temple-back.png', '背面 BACK', 'Blender EEVEE · 固定光照')}
     ${figure('blender/temple-close.png', '近景 CLOSE', '瓦垄 / 彩绘带 / 窗格')}
   </section>
   <p class="small">R2a 是资产级交付，不是完整景观；用户仍需最终验收。图片均取自实际参考、实际旧版浏览器与真实 Blender 渲染。</p>`,
)

await renderSheet(
  'contact-assets',
  `<h1>P22-A R2a · 精选环境资产与同尺度组合</h1>
   <p class="note">Quaternius Stylized Nature MegaKit Standard 的实际 glTF 经 Blender 转换、512 贴图降采样与统一粉彩叶色；全部材质均由同源 GLB 在 Blender 与 Three.js 中真实加载。</p>
   <section class="grid three">
     ${figure('reference.png', 'ART REFERENCE', '用户确认概念图', 'ref')}
     ${figure('blender/asset-environment-board.png', 'R2a · Blender 环境资产板', '12 个精选 GLB · 同光照同尺度')}
     ${figure('browser/environment-overview-1440.png', 'R2a · Three.js 环境资产', '实际浏览器 GLTFLoader', 'new')}
   </section>
   <h2 class="section">同尺度材质 / 色板组合</h2>
   <section class="grid three">
     ${figure('blender/asset-mixed-board.png', 'Blender · 地标 + 环境', '实际最终 GLB 回读验证')}
     ${figure('browser/board-overview-1440.png', 'Three.js · 组合视图', '1440×900 · 正交高角度', 'new')}
     ${figure('browser/board-overview-dpr2.png', 'Three.js · DPR2', '1024×768 CSS / 2048×1536 backing', 'new')}
   </section>
   <p class="small">概念图是艺术方向，不是场景贴图或真实地理证据。环境资产板只验证统一性，不等于 R2b 山水布局。</p>`,
)

await renderSheet(
  'contact-groups',
  `<h1>P22-A R2a · 六组语义节点与分离检查</h1>
   <p class="note">R2a 地标在真实 Blender 层级中保留 base、hall、roofLower、roofMiddle、roofUpper、finial 六个可独立显隐节点；分离图仅用于检查真实分组。</p>
   <section class="grid four">
     ${figure('blender/group-base.png', 'base', '石台 / 栏杆 / 台阶')}
     ${figure('blender/group-hall.png', 'hall', '红殿身 / 窗格 / 彩绘鼓座')}
     ${figure('blender/group-roofLower.png', 'roofLower', '下层曲面瓦檐')}
     ${figure('blender/group-roofMiddle.png', 'roofMiddle', '中层曲面瓦檐')}
     ${figure('blender/group-roofUpper.png', 'roofUpper', '上层曲面瓦檐')}
     ${figure('blender/group-finial.png', 'finial', '金色宝顶')}
     ${figure('blender/temple-exploded.png', 'EXPLODED', '六组临时分离渲染', 'new')}
     ${figure('blender/temple-overview-45.png', 'ASSEMBLED', '组合后固定视角', 'new')}
   </section>`,
)

await browser.close()
console.log(JSON.stringify({ outputs: ['contact-temple.png', 'contact-assets.png', 'contact-groups.png'] }))
