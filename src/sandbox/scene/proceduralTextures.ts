import * as THREE from 'three'
import type { ResourceBag } from './resources'
import { mulberry32 } from './terrain'

export interface SandboxTextures {
  readonly grass: THREE.CanvasTexture
  readonly paver: THREE.CanvasTexture
  readonly plaza: THREE.CanvasTexture
  readonly stone: THREE.CanvasTexture
  readonly roofTile: THREE.CanvasTexture
  readonly wood: THREE.CanvasTexture
}

type Painter = (context: CanvasRenderingContext2D, random: () => number) => void

function canvasTexture(
  bag: ResourceBag,
  name: string,
  width: number,
  height: number,
  seed: number,
  wrap: THREE.Wrapping,
  painter: Painter,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error(`Sandbox texture ${name} requires a 2D canvas context`)
  painter(context, mulberry32(seed))
  const texture = bag.track(new THREE.CanvasTexture(canvas))
  texture.name = name
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = wrap
  texture.wrapT = wrap
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function rgba(red: number, green: number, blue: number, alpha: number): string {
  return `rgba(${red | 0}, ${green | 0}, ${blue | 0}, ${alpha})`
}

function createGrassTexture(bag: ResourceBag): THREE.CanvasTexture {
  return canvasTexture(bag, 'sandbox-grass-mottle', 256, 256, 0x51A2, THREE.RepeatWrapping, (context, random) => {
    context.fillStyle = '#f3f7eb'
    context.fillRect(0, 0, 256, 256)
    for (let index = 0; index < 190; index++) {
      const x = random() * 256
      const y = random() * 256
      const radiusX = 3 + random() * 12
      const radiusY = 1.2 + random() * 4.2
      const green = random() > 0.46
      context.fillStyle = green
        ? rgba(105, 142, 88, 0.018 + random() * 0.024)
        : rgba(196, 191, 137, 0.016 + random() * 0.02)
      context.beginPath()
      context.ellipse(x, y, radiusX, radiusY, random() * Math.PI, 0, Math.PI * 2)
      context.fill()
    }
    context.lineCap = 'round'
    for (let index = 0; index < 620; index++) {
      const x = random() * 256
      const y = random() * 256
      const length = 1.4 + random() * 3.3
      context.strokeStyle = random() > 0.34 ? rgba(63, 103, 67, 0.075) : rgba(226, 216, 166, 0.085)
      context.lineWidth = 0.6 + random() * 0.7
      context.beginPath()
      context.moveTo(x, y)
      context.lineTo(x + (random() - 0.5) * 2.2, y - length)
      context.stroke()
    }
  })
}

function createPaverTexture(bag: ResourceBag): THREE.CanvasTexture {
  return canvasTexture(bag, 'sandbox-stone-pavers', 512, 512, 0x8C0A, THREE.RepeatWrapping, (context, random) => {
    context.fillStyle = '#aa9d84'
    context.fillRect(0, 0, 512, 512)
    const rows = 8
    const columns = 4
    const cellWidth = 128
    const cellHeight = 64

    const drawSlab = (x: number, y: number, tone: number) => {
      const red = 196 + tone
      const green = 185 + tone
      const blue = 158 + Math.round(tone * 0.8)
      context.fillStyle = rgba(red, green, blue, 1)
      context.fillRect(x + 1.7, y + 1.7, cellWidth - 3.4, cellHeight - 3.4)
      const gradient = context.createLinearGradient(x, y, x, y + cellHeight)
      gradient.addColorStop(0, 'rgba(255, 250, 235, 0.26)')
      gradient.addColorStop(0.24, 'rgba(255, 250, 235, 0.04)')
      gradient.addColorStop(0.8, 'rgba(79, 69, 54, 0.03)')
      gradient.addColorStop(1, 'rgba(79, 69, 54, 0.18)')
      context.fillStyle = gradient
      context.fillRect(x + 2, y + 2, cellWidth - 4, cellHeight - 4)
    }

    for (let row = 0; row < rows; row++) {
      const y = row * cellHeight
      const odd = row % 2 === 1
      const tones = Array.from({ length: columns + (odd ? 1 : 0) }, () => Math.round((random() - 0.5) * 18))
      if (odd) {
        for (let column = 0; column <= columns; column++) {
          const x = -cellWidth / 2 + column * cellWidth
          const tone = tones[column]
          drawSlab(x, y, tone)
          if (column === columns) drawSlab(x - 512, y, tone)
        }
      } else {
        for (let column = 0; column < columns; column++) drawSlab(column * cellWidth, y, tones[column])
      }
    }

    context.strokeStyle = 'rgba(83, 73, 57, 0.42)'
    context.lineWidth = 2
    for (let row = 0; row <= rows; row++) {
      context.beginPath()
      context.moveTo(0, row * cellHeight)
      context.lineTo(512, row * cellHeight)
      context.stroke()
    }
    for (let row = 0; row < rows; row++) {
      const offset = row % 2 ? cellWidth / 2 : 0
      for (let column = 0; column <= columns; column++) {
        const x = (column * cellWidth + offset) % 512
        context.beginPath()
        context.moveTo(x, row * cellHeight)
        context.lineTo(x, (row + 1) * cellHeight)
        context.stroke()
      }
    }
    for (let index = 0; index < 340; index++) {
      const x = random() * 512
      const y = random() * 512
      context.fillStyle = random() > 0.45 ? 'rgba(255, 249, 229, 0.16)' : 'rgba(78, 69, 55, 0.105)'
      context.beginPath()
      context.ellipse(x, y, 0.6 + random() * 2.2, 0.5 + random() * 1.4, random() * Math.PI, 0, Math.PI * 2)
      context.fill()
    }
  })
}

function createPlazaTexture(bag: ResourceBag): THREE.CanvasTexture {
  return canvasTexture(bag, 'sandbox-plaza-inlay', 512, 512, 0x91A2, THREE.ClampToEdgeWrapping, (context, random) => {
    context.fillStyle = '#c8bda7'
    context.fillRect(0, 0, 512, 512)
    const center = 256
    const rings = [0, 82, 158, 226, 262]
    const sectors = 16
    const palette = [
      [202, 190, 166],
      [197, 185, 160],
      [207, 196, 172],
      [193, 184, 163],
    ]
    for (let ring = 0; ring < rings.length - 1; ring++) {
      for (let sector = 0; sector < sectors; sector++) {
        const start = sector / sectors * Math.PI * 2 + (ring % 2) * Math.PI / sectors
        const end = start + Math.PI * 2 / sectors - 0.012
        const tone = palette[Math.floor(random() * palette.length)]
        context.beginPath()
        context.arc(center, center, rings[ring + 1], start, end)
        context.arc(center, center, rings[ring], end, start, true)
        context.closePath()
        context.fillStyle = rgba(tone[0], tone[1], tone[2], 1)
        context.fill()
      }
    }
    context.strokeStyle = 'rgba(99, 88, 68, 0.34)'
    context.lineWidth = 2.4
    for (let ring = 1; ring < rings.length; ring++) {
      context.beginPath()
      context.arc(center, center, rings[ring], 0, Math.PI * 2)
      context.stroke()
    }
    for (let sector = 0; sector < sectors; sector++) {
      const angle = sector / sectors * Math.PI * 2
      context.beginPath()
      context.moveTo(center + Math.cos(angle) * 70, center + Math.sin(angle) * 70)
      context.lineTo(center + Math.cos(angle) * 254, center + Math.sin(angle) * 254)
      context.stroke()
    }
    const radial = context.createRadialGradient(center, center, 8, center, center, 256)
    radial.addColorStop(0, 'rgba(255, 249, 229, 0.16)')
    radial.addColorStop(0.72, 'rgba(255, 249, 229, 0)')
    radial.addColorStop(1, 'rgba(70, 60, 47, 0.13)')
    context.fillStyle = radial
    context.fillRect(0, 0, 512, 512)
  })
}

function createStoneTexture(bag: ResourceBag): THREE.CanvasTexture {
  return canvasTexture(bag, 'sandbox-stone-grain', 256, 256, 0x27C1, THREE.RepeatWrapping, (context, random) => {
    context.fillStyle = '#f8f5ec'
    context.fillRect(0, 0, 256, 256)
    for (let index = 0; index < 64; index++) {
      const x = random() * 256
      const y = random() * 256
      const radius = 8 + random() * 26
      context.fillStyle = random() > 0.5 ? rgba(163, 153, 136, 0.055) : rgba(246, 235, 212, 0.12)
      context.beginPath()
      context.ellipse(x, y, radius, radius * (0.35 + random() * 0.45), random() * Math.PI, 0, Math.PI * 2)
      context.fill()
    }
    context.lineWidth = 0.8
    for (let index = 0; index < 18; index++) {
      let x = random() * 256
      let y = random() * 256
      context.strokeStyle = rgba(126, 119, 105, 0.14 + random() * 0.1)
      context.beginPath()
      context.moveTo(x, y)
      for (let step = 0; step < 4; step++) {
        x += (random() - 0.45) * 28
        y += (random() - 0.5) * 18
        context.lineTo(x, y)
      }
      context.stroke()
    }
  })
}

function createRoofTileTexture(bag: ResourceBag): THREE.CanvasTexture {
  return canvasTexture(bag, 'sandbox-roof-tiles', 512, 256, 0x7A11, THREE.RepeatWrapping, (context) => {
    context.fillStyle = '#eef2f4'
    context.fillRect(0, 0, 512, 256)
    const ribs = 24
    const cellWidth = 512 / ribs
    const rows = 8
    const rowHeight = 256 / rows
    context.lineCap = 'round'
    for (let row = 0; row < rows; row++) {
      const y = (row + 0.58) * rowHeight
      context.strokeStyle = 'rgba(55, 87, 106, 0.2)'
      context.lineWidth = 1.4
      context.beginPath()
      for (let rib = 0; rib <= ribs; rib++) {
        const x = rib * cellWidth
        if (rib === 0) context.moveTo(x, y)
        else context.quadraticCurveTo(x - cellWidth / 2, y + rowHeight * 0.2, x, y)
      }
      context.stroke()
    }
    for (let rib = 0; rib < ribs; rib++) {
      const x = (rib + 0.5) * cellWidth
      const gradient = context.createLinearGradient(x - 7, 0, x + 7, 0)
      gradient.addColorStop(0, 'rgba(96, 119, 134, 0)')
      gradient.addColorStop(0.42, 'rgba(255, 255, 255, 0.28)')
      gradient.addColorStop(0.55, 'rgba(51, 78, 95, 0.25)')
      gradient.addColorStop(1, 'rgba(51, 78, 95, 0)')
      context.fillStyle = gradient
      context.fillRect(x - 7, 0, 14, 256)
    }
    const wash = context.createLinearGradient(0, 0, 0, 256)
    wash.addColorStop(0, 'rgba(255, 255, 255, 0.16)')
    wash.addColorStop(0.5, 'rgba(255, 255, 255, 0)')
    wash.addColorStop(1, 'rgba(35, 62, 80, 0.12)')
    context.fillStyle = wash
    context.fillRect(0, 0, 512, 256)
  })
}

function createWoodTexture(bag: ResourceBag): THREE.CanvasTexture {
  const texture = canvasTexture(bag, 'sandbox-lacquer-grain', 128, 256, 0x5EED, THREE.RepeatWrapping, (context, random) => {
    context.fillStyle = '#f7f2e9'
    context.fillRect(0, 0, 128, 256)
    for (let index = 0; index < 72; index++) {
      const x = random() * 128
      const width = 0.6 + random() * 2.2
      context.fillStyle = random() > 0.5
        ? rgba(109, 49, 40, 0.07 + random() * 0.08)
        : rgba(255, 226, 181, 0.09 + random() * 0.07)
      context.fillRect(x, 0, width, 256)
    }
    for (let index = 0; index < 20; index++) {
      const x = random() * 128
      const y = random() * 256
      context.strokeStyle = rgba(105, 51, 42, 0.12)
      context.lineWidth = 0.7
      context.beginPath()
      context.moveTo(x, y)
      context.bezierCurveTo(x + 3, y + 12, x - 3, y + 20, x + 1, y + 34)
      context.stroke()
    }
  })
  texture.repeat.set(3, 1)
  return texture
}

export function createSandboxTextures(bag: ResourceBag): SandboxTextures {
  const roofTile = createRoofTileTexture(bag)
  return Object.freeze({
    grass: createGrassTexture(bag),
    paver: createPaverTexture(bag),
    plaza: createPlazaTexture(bag),
    stone: createStoneTexture(bag),
    roofTile,
    wood: createWoodTexture(bag),
  })
}
