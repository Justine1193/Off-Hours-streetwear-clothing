// Imports product photos from incoming/ into the store. Run: npm run photos:import
// Expects names from PROMPTS.md: <product-slug>--<colour>--<front|back>.(png|jpg|jpeg|webp)
// Each image is centre-cropped to 4:5, saved as public/products/<id>-<colour>-<view>.webp,
// mapped in src/data/productPhotos.json, logged in CREDITS.md, and the original moved to incoming/done/.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const incoming = path.join(root, 'incoming')
const done = path.join(incoming, 'done')
const outDir = path.join(root, 'public', 'products')
const mapFile = path.join(root, 'src', 'data', 'productPhotos.json')
const creditsFile = path.join(root, 'CREDITS.md')
const products = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'products.json'), 'utf8'))
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const SOURCE = process.env.PHOTO_SOURCE || 'Google Flow, Nano Banana Pro'

if (!existsSync(incoming)) {
  mkdirSync(incoming)
  console.log('Created incoming/. Save images there with the names from PROMPTS.md, then run this again.')
  process.exit(0)
}
mkdirSync(done, { recursive: true })
mkdirSync(outDir, { recursive: true })

const map = JSON.parse(readFileSync(mapFile, 'utf8'))
let credits = readFileSync(creditsFile, 'utf8')
const today = new Date().toISOString().slice(0, 10)
const files = readdirSync(incoming).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
const skipped = []
let imported = 0

for (const file of files) {
  // Flow adds a random code ("_31fae361") and sometimes keeps a typed ".png" before the real extension
  const m = file.match(/^(.+?)--(.+?)--(front|back)(?:\.png)?(?:_[0-9a-f]{6,})?\.(png|jpe?g|webp)$/i)
  const product = m && products.find((p) => p.slug === m[1].toLowerCase())
  const colour = product && product.colors.find((c) => slug(c.name) === m[2].toLowerCase())
  if (!colour) {
    skipped.push(file)
    continue
  }
  const view = m[3].toLowerCase()
  const outName = `${product.id}-${slug(colour.name)}-${view}.webp`
  const res = spawnSync('ffmpeg', [
    '-loglevel', 'error', '-y', '-i', path.join(incoming, file),
    '-vf', "crop='min(iw,ih*4/5)':'min(ih,iw*5/4)',scale='min(1200,iw)':-2",
    '-c:v', 'libwebp', '-quality', '82', path.join(outDir, outName),
  ], { encoding: 'utf8' })
  if (res.status !== 0) {
    console.error(`ffmpeg failed on ${file}: ${res.stderr || res.error}`)
    skipped.push(file)
    continue
  }
  const key = `${product.id}:${colour.name}`
  map[key] = { ...(typeof map[key] === 'string' ? { front: map[key] } : map[key]), [view]: `/products/${outName}` }

  const row = `| \`public/products/${outName}\` | ${product.name} · ${colour.name} · ${view} | ${SOURCE} | ${today} |`
  const rowStart = `| \`public/products/${outName}\` |`
  const lines = credits.split(/\r?\n/)
  const existing = lines.findIndex((l) => l.startsWith(rowStart))
  if (existing >= 0) lines[existing] = row
  else {
    let end = lines.findIndex((l) => l.startsWith('| File |'))
    while (lines[end + 1]?.startsWith('|')) end++
    lines.splice(end + 1, 0, row)
  }
  credits = lines.join('\n')

  renameSync(path.join(incoming, file), path.join(done, file))
  console.log(`✓ ${file} → ${outName}`)
  imported++
}

const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(mapFile, JSON.stringify(sorted, null, 2) + '\n')
writeFileSync(creditsFile, credits)
console.log(`\nImported ${imported} photo(s).`)
if (skipped.length) {
  console.log(`Skipped ${skipped.length} (name doesn't match PROMPTS.md, e.g. night-shift-hoodie--toner--front.png):`)
  for (const f of skipped) console.log(`  - ${f}`)
}
