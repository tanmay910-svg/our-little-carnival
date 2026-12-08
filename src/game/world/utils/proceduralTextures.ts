import * as THREE from 'three'

const textureCache = new Map<string, THREE.CanvasTexture>()

export function getGlowTexture(): THREE.CanvasTexture {
  const key = 'glow-sprite'
  const cached = textureCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.28, 'rgba(255, 240, 210, 0.72)')
  grad.addColorStop(0.65, 'rgba(235, 185, 255, 0.22)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  textureCache.set(key, tex)
  return tex
}

export function getMeadowTexture(): THREE.CanvasTexture {
  const key = 'meadow-ground'
  const cached = textureCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#1e1733'
  ctx.fillRect(0, 0, 256, 256)

  // Deterministic subtle night grass speckles
  for (let i = 0; i < 950; i++) {
    const x = ((i * 73 + 17) % 256)
    const y = ((i * 139 + 41) % 256)
    const w = 1 + (i % 3)
    const h = 2 + (i % 4)
    ctx.fillStyle =
      i % 5 === 0
        ? 'rgba(130, 96, 175, 0.14)'
        : i % 3 === 0
          ? 'rgba(48, 34, 78, 0.35)'
          : 'rgba(22, 14, 38, 0.45)'
    ctx.fillRect(x, y, w, h)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(36, 36)
  tex.colorSpace = THREE.SRGBColorSpace
  textureCache.set(key, tex)
  return tex
}

export function getCobbleTexture(): THREE.CanvasTexture {
  const key = 'cobble-path'
  const cached = textureCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#382a4c'
  ctx.fillRect(0, 0, 256, 256)

  const rows = 8
  const cols = 6
  const cellH = 256 / rows
  const cellW = 256 / cols

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5)
    for (let c = -1; c <= cols; c++) {
      const x = c * cellW + offset + 3
      const y = r * cellH + 3
      const tone = ((r * 7 + c * 13) & 3)
      ctx.fillStyle =
        tone === 0
          ? '#4b3b62'
          : tone === 1
            ? '#57446d'
            : tone === 2
              ? '#433357'
              : '#614b78'
      ctx.beginPath()
      ctx.roundRect(x, y, cellW - 6, cellH - 6, 6)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 12)
  tex.colorSpace = THREE.SRGBColorSpace
  textureCache.set(key, tex)
  return tex
}

export function getStripedTexture(
  colorA: string,
  colorB: string,
  stripes = 8,
): THREE.CanvasTexture {
  const key = `stripes-${colorA}-${colorB}-${stripes}`
  const cached = textureCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const stripeW = 256 / stripes

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB
    ctx.fillRect(i * stripeW, 0, stripeW + 1, 256)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  textureCache.set(key, tex)
  return tex
}

export function createMarqueeTexture(
  title: string,
  subtitle?: string,
  accentColor = '#ffd59b',
  bgColor = '#241436',
): THREE.CanvasTexture {
  const key = `marquee-${title}-${subtitle ?? ''}-${accentColor}-${bgColor}`
  const cached = textureCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')!

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 160)
  grad.addColorStop(0, bgColor)
  grad.addColorStop(0.5, '#341d4d')
  grad.addColorStop(1, bgColor)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 160)

  // Outer glowing border
  ctx.strokeStyle = accentColor
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, 492, 140)
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.strokeRect(18, 18, 476, 124)

  // Corner bulb dots
  const corners = [
    [26, 26],
    [486, 26],
    [26, 134],
    [486, 134],
  ]
  ctx.fillStyle = '#ffe9b8'
  for (const [cx, cy] of corners) {
    ctx.beginPath()
    ctx.arc(cx, cy, 5, 0, Math.PI * 2)
    ctx.fill()
  }

  // Title text (auto-fit inside inner padding)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = accentColor
  ctx.shadowBlur = 14
  ctx.fillStyle = '#fff5e6'
  let titleSize = subtitle ? 40 : 46
  while (titleSize > 20) {
    ctx.font = `700 ${titleSize}px Georgia, serif`
    if (ctx.measureText(title).width <= 440) break
    titleSize -= 2
  }
  ctx.fillText(title, 256, subtitle ? 64 : 82)

  if (subtitle) {
    ctx.shadowBlur = 6
    ctx.fillStyle = accentColor
    let subSize = 22
    while (subSize > 14) {
      ctx.font = `600 ${subSize}px system-ui, sans-serif`
      if (ctx.measureText(subtitle).width <= 440) break
      subSize -= 1
    }
    ctx.fillText(subtitle, 256, 112)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  textureCache.set(key, tex)
  return tex
}
