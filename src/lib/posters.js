// Procedural editorial "posters" for projects without a screenshot.
// Each is drawn as line-art on graphite (one motif per project type), so the
// 3D showcase always has real imagery. Upload a real screenshot in Admin to replace it.

let TEAL = '#19f0d2' // current poster accent; set per project in drawPoster
const ACCENTS = ['#19f0d2', '#a78bfa', '#ff5fb0', '#6fa8ff', '#ffb86b']
const BG = '#0a0b0d'
const bone = (a) => `rgba(236,235,229,${a})`

export const MOTIF_OPTIONS = [
  ['auto', 'Automatic'],
  ['matrix', 'Dot matrix'],
  ['car', 'Automotive dial'],
  ['gym', 'Weight plate'],
  ['icecream', 'Ice cream'],
  ['civil', 'Truss / blueprint'],
  ['ai', 'Neural network'],
]

export function pickMotif(p) {
  if (p.motif && p.motif !== 'auto') return p.motif
  return p.category === 'AI/ML' ? 'ai' : 'matrix'
}

const line = (c, x1, y1, x2, y2) => {
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.stroke()
}
const circle = (c, x, y, r, fill) => {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  fill ? c.fill() : c.stroke()
}

const motifs = {
  matrix(c, cx, cy) {
    const cols = 13, rows = 9, gap = 44
    const x0 = cx - ((cols - 1) * gap) / 2
    const y0 = cy - ((rows - 1) * gap) / 2
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++) {
        const d = Math.hypot(k - cols / 2 + 0.5, r - rows / 2 + 0.5)
        const rad = 2 + Math.max(0, 5 - Math.abs(d - 4) * 1.4)
        c.fillStyle = Math.abs(d - 4) < 0.5 ? TEAL : bone(0.35)
        circle(c, x0 + k * gap, y0 + r * gap, rad, true)
      }
  },

  car(c, cx, cy) {
    const R = 210
    const a0 = Math.PI * 0.75
    c.lineWidth = 2
    c.strokeStyle = bone(0.5)
    c.beginPath(); c.arc(cx, cy, R, a0, Math.PI * 2.25); c.stroke()
    c.strokeStyle = bone(0.18)
    c.beginPath(); c.arc(cx, cy, R * 0.72, a0, Math.PI * 2.25); c.stroke()
    for (let i = 0; i <= 40; i++) {
      const a = a0 + (i / 40) * Math.PI * 1.5
      const len = i % 5 === 0 ? 30 : 14
      c.strokeStyle = bone(i % 5 === 0 ? 0.7 : 0.3)
      line(c, cx + Math.cos(a) * (R - len), cy + Math.sin(a) * (R - len), cx + Math.cos(a) * R, cy + Math.sin(a) * R)
    }
    const a = a0 + 0.72 * Math.PI * 1.5
    c.strokeStyle = TEAL; c.lineWidth = 4
    line(c, cx, cy, cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84)
    c.fillStyle = TEAL; circle(c, cx, cy, 12, true)
    c.lineWidth = 2
    for (let i = 0; i < 9; i++) {
      const y = cy - 110 + i * 28
      const len = 60 + ((i * 37) % 90)
      c.strokeStyle = bone(0.12 + ((i * 13) % 5) * 0.04)
      line(c, cx - R - 60 - len, y, cx - R - 60, y)
    }
  },

  gym(c, cx, cy) {
    const R = 200
    c.lineWidth = 2
    c.strokeStyle = bone(0.55); circle(c, cx, cy, R)
    c.strokeStyle = bone(0.3); circle(c, cx, cy, R * 0.8); circle(c, cx, cy, R * 0.46)
    c.strokeStyle = TEAL; c.lineWidth = 3; circle(c, cx, cy, R * 0.1)
    c.lineWidth = 1.5; c.strokeStyle = bone(0.3)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      line(c, cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5, cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78)
    }
    c.lineWidth = 6; c.strokeStyle = bone(0.5)
    line(c, cx + R, cy, cx + R + 140, cy)
    line(c, cx - R - 140, cy, cx - R, cy)
    for (let i = 0; i < 5; i++) {
      const h = 20 + i * 18
      c.fillStyle = i === 4 ? TEAL : bone(0.25)
      c.fillRect(cx - R - 190 + i * 24, cy + R + 10 - h, 12, h)
    }
  },

  icecream(c, cx, cy) {
    const top = cy + 55, half = 95, tip = cy + 300
    c.lineWidth = 2
    c.strokeStyle = bone(0.55)
    c.beginPath(); c.moveTo(cx - half, top); c.lineTo(cx, tip); c.lineTo(cx + half, top); c.stroke()
    c.strokeStyle = bone(0.2)
    for (let i = 1; i < 6; i++) {
      const t = i / 6
      const w = half * (1 - t)
      line(c, cx - w, top + (tip - top) * t, cx + w, top + (tip - top) * t)
    }
    // upper scoop
    c.fillStyle = BG; c.strokeStyle = bone(0.6); c.lineWidth = 2.5
    c.beginPath(); c.arc(cx + 10, top - 185, 92, 0, Math.PI * 2); c.fill(); c.stroke()
    c.fillStyle = TEAL; circle(c, cx + 10, top - 185 - 92 - 4, 11, true)
    // lower scoop with dripping base
    c.beginPath()
    c.arc(cx, top, 120, Math.PI, Math.PI * 2)
    const seg = 6, w = 240 / seg
    for (let i = 0; i < seg; i++) {
      const x1 = cx + 120 - i * w
      c.quadraticCurveTo(x1 - w / 2, top + (i % 2 ? 28 : -4), x1 - w, top)
    }
    c.fillStyle = BG; c.fill(); c.stroke()
  },

  civil(c, cx, cy) {
    const x0 = cx - 300, x1 = cx + 300, yb = cy + 70, yt = cy - 70, n = 6
    const step = (x1 - x0) / n
    c.lineWidth = 2.5; c.strokeStyle = bone(0.6)
    line(c, x0, yb, x1, yb)
    line(c, x0 + step / 2, yt, x1 - step / 2, yt)
    c.lineWidth = 1.8; c.strokeStyle = bone(0.4)
    for (let i = 0; i < n; i++) {
      const bx = x0 + i * step
      line(c, bx, yb, bx + step / 2, yt)
      line(c, bx + step / 2, yt, bx + step, yb)
    }
    c.strokeStyle = bone(0.25); c.lineWidth = 2
    line(c, x0 - 40, yb + 16, x1 + 40, yb + 16)
    ;[x0, cx, x1].forEach((x) => line(c, x, yb + 16, x, yb + 170))
    const dy = yb + 210
    c.strokeStyle = TEAL; c.lineWidth = 1.5
    line(c, x0, dy, x1, dy); line(c, x0, dy - 10, x0, dy + 10); line(c, x1, dy - 10, x1, dy + 10)
    c.fillStyle = TEAL; c.font = '500 16px "JetBrains Mono", monospace'; c.textAlign = 'center'
    c.fillText('L = 24.000 m', cx, dy - 14)
  },

  ai(c, cx, cy) {
    const layers = [3, 5, 6, 4, 2]
    const xs = layers.map((_, i) => cx - 270 + i * 135)
    const pos = layers.map((n, li) => Array.from({ length: n }, (_, k) => [xs[li], cy + (k - (n - 1) / 2) * 62]))
    c.lineWidth = 1; c.strokeStyle = bone(0.1)
    for (let l = 0; l < layers.length - 1; l++)
      for (const a of pos[l]) for (const b of pos[l + 1]) line(c, a[0], a[1], b[0], b[1])
    const path = [pos[0][1], pos[1][2], pos[2][3], pos[3][1], pos[4][0]]
    c.strokeStyle = TEAL; c.lineWidth = 2.5
    c.beginPath()
    path.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
    c.stroke()
    pos.flat().forEach((p) => {
      c.fillStyle = BG; c.strokeStyle = bone(0.6); c.lineWidth = 2
      circle(c, p[0], p[1], 11, true); circle(c, p[0], p[1], 11)
    })
    path.forEach((p) => { c.fillStyle = TEAL; circle(c, p[0], p[1], 7, true) })
  },
}

function wrap(c, text, maxW, maxLines = 3) {
  const words = text.split(' ')
  const lines = []
  let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t
  }
  if (cur) lines.push(cur)
  return lines.slice(0, maxLines)
}

export async function drawPoster(canvas, project, index, total, width = 1024) {
  try {
    await Promise.all([
      document.fonts.load('italic 300px "Instrument Serif"'),
      document.fonts.load('400 60px "Instrument Serif"'),
      document.fonts.load('500 16px "JetBrains Mono"'),
    ])
  } catch { /* fall back to system fonts */ }

  const W = width
  const H = Math.round(width * 0.8)
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  const k = W / 1000
  c.setTransform(k, 0, 0, k, 0, 0)
  TEAL = ACCENTS[index % ACCENTS.length]
  c.fillStyle = BG
  c.fillRect(0, 0, 1000, 800)
  // accent hairline across the top edge
  const edge = c.createLinearGradient(0, 0, 1000, 0)
  edge.addColorStop(0, TEAL)
  edge.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = edge
  c.fillRect(0, 0, 1000, 5)

  // grid
  c.lineWidth = 1
  for (let x = 0; x <= 1000; x += 50) {
    c.strokeStyle = bone(x % 250 === 0 ? 0.09 : 0.04)
    line(c, x, 0, x, 800)
  }
  for (let y = 0; y <= 800; y += 50) {
    c.strokeStyle = bone(y % 250 === 0 ? 0.09 : 0.04)
    line(c, 0, y, 1000, y)
  }
  c.strokeStyle = bone(0.3)
  for (const x of [250, 500, 750]) for (const y of [250, 500, 750]) {
    line(c, x - 6, y, x + 6, y); line(c, x, y - 6, x, y + 6)
  }

  const nn = String(index + 1).padStart(2, '0')
  const tt = String(total).padStart(2, '0')
  if ('letterSpacing' in c) c.letterSpacing = '2px'
  c.font = '500 15px "JetBrains Mono", monospace'
  c.fillStyle = bone(0.55)
  c.textAlign = 'left'
  c.fillText(`${nn} — ${tt}`, 50, 58)
  c.textAlign = 'right'
  c.fillText(`${(project.category || '').toUpperCase()}${project.year ? '  ·  ' + project.year : ''}`, 950, 58)
  c.font = '500 12px "JetBrains Mono", monospace'
  c.fillStyle = bone(0.3)
  c.fillText('BETELMATRIX FREELANCING', 950, 772)
  if ('letterSpacing' in c) c.letterSpacing = '0px'

  c.textAlign = 'left'
  motifs[pickMotif(project)]?.(c, 640, 330)
  c.textAlign = 'left'

  // outlined numeral
  c.font = 'italic 400 300px "Instrument Serif", Georgia, serif'
  c.strokeStyle = bone(0.2)
  c.lineWidth = 2
  c.strokeText(nn, 36, 770)

  // title
  c.font = '400 60px "Instrument Serif", Georgia, serif'
  c.fillStyle = '#ecebe5'
  c.textAlign = 'right'
  const lines = wrap(c, project.title || '', 520, 3)
  lines.forEach((l, i) => c.fillText(l, 950, 735 - (lines.length - 1 - i) * 64))
}
