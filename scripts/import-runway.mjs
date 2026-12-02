// Turns walk videos in incoming/ into runway frames. Run: npm run runway:import
// Takes incoming/look-0N*.mp4 (Flow's extra code in the name is fine), writes
// public/runway/look-0N/0001.webp…, marks that look as real footage in src/data/runway.json,
// rescales its hotspot keyframes to the new frame count, logs it in CREDITS.md, saves a
// contact sheet next to the original in incoming/done/ for checking hotspots, and moves the video there.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const FPS = Number(process.env.RUNWAY_FPS || 12)
const root = fileURLToPath(new URL('..', import.meta.url))
const incoming = path.join(root, 'incoming')
const done = path.join(incoming, 'done')
const manifestFile = path.join(root, 'src', 'data', 'runway.json')
const creditsFile = path.join(root, 'CREDITS.md')
const SOURCE = process.env.RUNWAY_SOURCE || 'Google Flow: Nano Banana Pro start frame, Veo walk'

const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr || String(r.error))
}

if (!existsSync(incoming)) mkdirSync(incoming)
mkdirSync(done, { recursive: true })
const runway = JSON.parse(readFileSync(manifestFile, 'utf8'))
const { width: W, height: H } = runway
let credits = readFileSync(creditsFile, 'utf8').split(/\r?\n/)
const today = new Date().toISOString().slice(0, 10)
let imported = 0

for (const file of readdirSync(incoming)) {
  const m = file.match(/^(look-0\d)(?:[_-][0-9a-z]+)?\.(mp4|mov|webm)$/i)
  const look = m && runway.looks.find((l) => l.id === m[1].toLowerCase())
  if (!look) continue
  const src = path.join(incoming, file)
  const dir = path.join(root, 'public', 'runway', look.id)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  ffmpeg([
    '-i', src, '-an',
    '-vf', `fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`,
    '-c:v', 'libwebp', '-quality', '72', path.join(dir, '%04d.webp'),
  ])
  const frames = readdirSync(dir).filter((f) => f.endsWith('.webp')).length

  // keep the hotspot paths, stretched to the new length (check them against the contact sheet)
  const scale = (frames - 1) / Math.max(1, look.frames - 1)
  for (const h of look.hotspots) for (const k of h.keys) k.f = Math.round(k.f * scale)
  Object.assign(look, { frames, ext: 'webp', placeholder: false })

  // contact sheet: 12 frames with frame numbers, for re-keying hotspots
  const every = Math.max(1, Math.floor(frames / 12))
  ffmpeg([
    '-i', src, '-vf',
    `fps=${FPS},select='not(mod(n\\,${every}))',scale=400:225,tile=4x3`,
    '-frames:v', '1', path.join(done, `${look.id}-sheet.jpg`),
  ])

  const row = `| \`public/runway/${look.id}/\` | Runway ${look.id} · ${look.name} (${frames} frames, ${FPS} fps) | ${SOURCE} | ${today} |`
  const start = `| \`public/runway/${look.id}/\` |`
  const at = credits.findIndex((l) => l.startsWith(start))
  if (at >= 0) credits[at] = row
  else {
    let head = credits.findIndex((l) => l.startsWith('## Runway footage'))
    if (head < 0) {
      const placeholders = credits.findIndex((l) => l.startsWith('## Still placeholders'))
      const block = ['## Runway footage', '', '| Folder | Look | Tool / model | Date |', '|---|---|---|---|', '']
      credits.splice(placeholders < 0 ? credits.length : placeholders, 0, ...block)
      head = credits.findIndex((l) => l.startsWith('## Runway footage'))
    }
    let end = head + 3
    while (credits[end + 1]?.startsWith('|')) end++
    credits.splice(end + 1, 0, row)
  }

  renameSync(src, path.join(done, file))
  console.log(`✓ ${file} → ${frames} frames in public/runway/${look.id}/ (sheet: incoming/done/${look.id}-sheet.jpg)`)
  imported++
}

runway.placeholder = runway.looks.some((l) => l.placeholder !== false)
runway.note = runway.placeholder
  ? 'Some looks are still code-generated placeholders (scripts/make-placeholder-runway.mjs). Real looks have placeholder:false.'
  : 'AI-generated runway footage (see CREDITS.md), imported by scripts/import-runway.mjs.'
writeFileSync(manifestFile, JSON.stringify(runway, null, 2) + '\n')
writeFileSync(creditsFile, credits.join('\n'))
console.log(imported ? `\nImported ${imported} look(s).` : 'No look-0N.mp4 files found in incoming/.')
