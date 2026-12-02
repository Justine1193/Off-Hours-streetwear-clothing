// Generates PLACEHOLDER runway image sequences (SVG) + the runway manifest.
// A flat silhouette walks toward the camera wearing each look's products.
// Every frame is stamped "PLACEHOLDER — AI runway footage pending".
// When the AI-generated frames exist, replace public/runway/look-0N/ and update
// `ext` / `frames` in src/data/runway.json; hotspots can be re-keyed by hand.
//
// Usage: node scripts/make-placeholder-runway.mjs
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const products = JSON.parse(readFileSync(join(root, 'src/data/products.json'), 'utf8'))

const W = 1600
const H = 900
const FRAMES = 48
const FRAMES_PER_STEP = 8
const HOTSPOT_EVERY = 4

// One colour per look, head to toe (user's rule).
const LOOKS = [
  { id: 'look-01', name: 'Last call', items: [['oh-a1-01', 'Hi-Vis'], ['oh-b1-03', 'Hi-Vis'], ['oh-b2-01', 'Hi-Vis']] },
  { id: 'look-02', name: '3AM walk', items: [['oh-a2-02', 'Photocopy'], ['oh-b1-02', 'Photocopy'], ['oh-b2-02', 'Photocopy']] },
  { id: 'look-03', name: 'Night bus', items: [['oh-a1-04', 'Night Bus Blue'], ['oh-b1-04', 'Night Bus Blue'], ['oh-b2-02', 'Night Bus Blue']] },
  { id: 'look-04', name: 'Last train', items: [['oh-a1-02', 'Platform Grey'], ['oh-b1-04', 'Concrete'], ['oh-b2-04', 'Ash']] },
]

const byId = (id) => products.find((p) => p.id === id)
const hexOf = (id, color) => byId(id).colors.find((c) => c.name === color).hex

// Perspective: distance shrinks linearly, so scale grows like 1/d (accelerates toward you).
function pose(f) {
  const t = f / (FRAMES - 1)
  const d = 2.4 - t * 1.6 // 2.4 -> 0.8
  const s = 1 / d // ~0.42 -> 1.25
  const feetY = 600 + (t * t) * 560 // ends below the frame, legs crop out
  const phase = (f / FRAMES_PER_STEP) * Math.PI
  const bob = -8 * Math.abs(Math.sin(phase))
  return { s, feetY: feetY + bob * s, phase }
}

// Local garment boxes at scale 1, origin = between the feet, y up = negative.
const LOCAL_BOX = {
  top: { x0: -150, x1: 150, y0: -565, y1: -268 },
  bottom: { x0: -108, x1: 108, y0: -300, y1: 0 },
  cap: { x0: -62, x1: 70, y0: -668, y1: -606 },
}

const toFrame = ({ x0, x1, y0, y1 }, { s, feetY }) => {
  const clamp = (v) => Math.min(1, Math.max(0, v))
  const X0 = clamp((W / 2 + x0 * s) / W)
  const X1 = clamp((W / 2 + x1 * s) / W)
  const Y0 = clamp((feetY + y0 * s) / H)
  const Y1 = clamp((feetY + y1 * s) / H)
  const r = (v) => Math.round(v * 1000) / 1000
  return { f: 0, x: r(X0), y: r(Y0), w: r(X1 - X0), h: r(Y1 - Y0) }
}

const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 140
}

function figure(look, p) {
  const [topId, topColor] = look.items[0]
  const [, bottomColor] = look.items[1]
  const [, capColor] = look.items[2]
  const top = hexOf(topId, topColor)
  const bottom = hexOf(look.items[1][0], bottomColor)
  const cap = hexOf(look.items[2][0], capColor)
  const hoodie = byId(topId).kind === 'hoodie'
  const line = '#111'
  const liftL = Math.max(0, Math.sin(p.phase)) * 30
  const liftR = Math.max(0, -Math.sin(p.phase)) * 30
  const swing = Math.sin(p.phase) * 9
  const seam = isLight(top) ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.18)'

  return `
  <g transform="translate(${W / 2} ${p.feetY}) scale(${p.s})" stroke="${line}" stroke-width="3" stroke-linejoin="round">
    <ellipse cx="0" cy="6" rx="150" ry="22" fill="rgba(0,0,0,.28)" stroke="none"/>
    <!-- legs / cargos -->
    <path d="M-104 -300 L-6 -300 L-14 ${-24 - liftL} L-96 ${-24 - liftL} Z" fill="${bottom}"/>
    <path d="M6 -300 L104 -300 L96 ${-24 - liftR} L14 ${-24 - liftR} Z" fill="${bottom}"/>
    <rect x="-100" y="${-170 - liftL * 0.5}" width="34" height="46" fill="${bottom}" stroke-width="2.5"/>
    <rect x="66" y="${-170 - liftR * 0.5}" width="34" height="46" fill="${bottom}" stroke-width="2.5"/>
    <rect x="-104" y="${-28 - liftL}" width="96" height="30" rx="10" fill="#1b1b1b"/>
    <rect x="8" y="${-28 - liftR}" width="96" height="30" rx="10" fill="#1b1b1b"/>
    <!-- sleeves -->
    <g transform="rotate(${swing} -118 -530)"><path d="M-118 -540 L-160 -330 L-112 -322 L-86 -500 Z" fill="${top}"/></g>
    <g transform="rotate(${-swing} 118 -530)"><path d="M118 -540 L160 -330 L112 -322 L86 -500 Z" fill="${top}"/></g>
    ${hoodie ? `<ellipse cx="0" cy="-590" rx="74" ry="62" fill="${top}"/>` : ''}
    <!-- torso -->
    <path d="M-118 -548 Q0 -566 118 -548 L108 -${hoodie ? 270 : 286} Q0 -${hoodie ? 258 : 276} -108 -${hoodie ? 270 : 286} Z" fill="${top}"/>
    ${hoodie ? `<path d="M-58 -380 L58 -380 L66 -318 L-66 -318 Z" fill="none" stroke="${seam}" stroke-width="3"/>` : `<path d="M-34 -556 Q0 -530 34 -556" fill="none" stroke="${seam}" stroke-width="4"/>`}
    <!-- head + cap -->
    <rect x="-16" y="-574" width="32" height="24" fill="#7d7c77" stroke="none"/>
    <circle cx="0" cy="-612" r="44" fill="#8a8984"/>
    <path d="M-48 -620 Q-46 -672 0 -674 Q46 -672 48 -620 Z" fill="${cap}"/>
    <path d="M-40 -622 Q20 -610 74 -612 Q60 -602 -40 -608 Z" fill="${cap}"/>
  </g>`
}

function frameSvg(look, li, f) {
  const p = pose(f)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="75%">
      <stop offset="0" stop-color="#a3a19b"/><stop offset=".6" stop-color="#77756f"/><stop offset="1" stop-color="#4c4b47"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8d8b85"/><stop offset="1" stop-color="#b8b5ad"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <path d="M700 470 L900 470 L1500 ${H} L100 ${H} Z" fill="url(#floor)" opacity=".85"/>
  <path d="M800 470 L800 ${H}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
  ${figure(look, p)}
  <g font-family="Courier New, monospace" font-weight="700" fill="#111">
    <rect x="28" y="26" width="560" height="38" fill="#F4E04D" stroke="#111" stroke-width="2"/>
    <text x="44" y="52" font-size="20">PLACEHOLDER — AI RUNWAY FOOTAGE PENDING</text>
    <text x="${W - 32}" y="${H - 30}" font-size="18" text-anchor="end" fill="#1b1b1b">LOOK 0${li + 1} · FRAME ${String(f + 1).padStart(2, '0')}/${FRAMES}</text>
  </g>
</svg>`
}

const outDir = join(root, 'public/runway')
rmSync(outDir, { recursive: true, force: true })

const manifest = {
  note: 'PLACEHOLDER frames generated by scripts/make-placeholder-runway.mjs. Replace with AI-generated frames (label them) and keep this shape.',
  placeholder: true,
  width: W,
  height: H,
  looks: [],
}

LOOKS.forEach((look, li) => {
  const dir = join(outDir, look.id)
  mkdirSync(dir, { recursive: true })
  for (let f = 0; f < FRAMES; f++) {
    writeFileSync(join(dir, `${String(f + 1).padStart(4, '0')}.svg`), frameSvg(look, li, f))
  }

  const kinds = ['top', 'bottom', 'cap']
  const hotspots = look.items.map(([productId, color], i) => {
    const keys = []
    for (let f = 0; f < FRAMES; f += HOTSPOT_EVERY) keys.push({ ...toFrame(LOCAL_BOX[kinds[i]], pose(f)), f })
    keys.push({ ...toFrame(LOCAL_BOX[kinds[i]], pose(FRAMES - 1)), f: FRAMES - 1 })
    return { productId, color, keys }
  })

  manifest.looks.push({
    id: look.id,
    name: look.name,
    path: `/runway/${look.id}/`,
    frames: FRAMES,
    ext: 'svg',
    hotspots,
  })
})

writeFileSync(join(root, 'src/data/runway.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log(`Wrote ${LOOKS.length} looks x ${FRAMES} frames to public/runway and src/data/runway.json`)
