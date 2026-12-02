import { useEffect, useRef, useState } from 'react'
import runway from '../data/runway.json'
import QuickView from './QuickView'
import { Sticker, LabelStrip } from './zine/Zine'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { getProductById } from '../lib/catalog'

const LOOKS = runway.looks
const IW = runway.width
const IH = runway.height
const WIPE = 0.12 // share of each look spent on the halftone wipe in/out
const MAX_DOT = 13 // px; > half the 18px cell diagonal, so dots fully merge

const frameUrl = (look, i) => `${look.path}${String(i + 1).padStart(4, '0')}.${look.ext}`
const pad = (n) => String(n).padStart(2, '0')

/** Linear interpolation between hotspot keyframes. */
function hotspotAt(keys, f) {
  let a = keys[0]
  let b = keys[keys.length - 1]
  for (let i = 0; i < keys.length - 1; i++) {
    if (f >= keys[i].f && f <= keys[i + 1].f) {
      a = keys[i]
      b = keys[i + 1]
      break
    }
  }
  const t = b.f === a.f ? 0 : (f - a.f) / (b.f - a.f)
  const l = (k) => a[k] + (b[k] - a[k]) * t
  return { x: l('x'), y: l('y'), w: l('w'), h: l('h') }
}

// A look is real footage once runway:import sets its own `placeholder: false`.
const isReal = (look) => look.placeholder === false
const REAL_LOOKS = LOOKS.filter(isReal).length
const AI_LABEL =
  REAL_LOOKS === 0
    ? 'Placeholder frames · AI runway footage pending'
    : REAL_LOOKS === LOOKS.length
      ? 'AI-generated runway footage'
      : 'AI-generated runway footage · some looks still placeholders'

export default function Runway() {
  const [reduced] = useState(prefersReducedMotion)
  const [quick, setQuick] = useState(null)

  return (
    <>
      {reduced ? <RunwayStatic onQuick={setQuick} /> : <RunwayStage onQuick={setQuick} />}
      <QuickView item={quick} onClose={() => setQuick(null)} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Pinned, scroll-scrubbed image sequence on a canvas                  */
/* ------------------------------------------------------------------ */
function RunwayStage({ onQuick }) {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const wipeRef = useRef(null)
  const numRef = useRef(null)
  const nameRef = useRef(null)
  const barRef = useRef(null)
  const loadRef = useRef(null)
  const groupRefs = useRef([])
  const spotRefs = useRef([])

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx2d = canvas.getContext('2d')
    const images = LOOKS.map((l) => new Array(l.frames).fill(null))
    const state = { look: 0, frame: 0, dirty: true, cssW: 0, cssH: 0, shownLook: -1 }
    let alive = true

    // ---- progressive loading: first frames, then every 8th, 4th, 2nd, rest
    const order = []
    const seen = new Set()
    const push = (li, fi) => {
      const k = `${li}:${fi}`
      if (!seen.has(k)) {
        seen.add(k)
        order.push([li, fi])
      }
    }
    LOOKS.forEach((_, li) => push(li, 0))
    for (const step of [8, 4, 2, 1]) LOOKS.forEach((l, li) => {
      for (let f = 0; f < l.frames; f += step) push(li, f)
      push(li, l.frames - 1)
    })
    let loaded = 0
    let cursor = 0
    const loadNext = () => {
      if (!alive || cursor >= order.length) return
      const [li, fi] = order[cursor++]
      const img = new Image()
      img.decoding = 'async'
      img.src = frameUrl(LOOKS[li], fi)
      img
        .decode()
        .then(() => {
          if (!alive) return
          images[li][fi] = img
          loaded++
          if (li === state.look) state.dirty = true
          if (loadRef.current) {
            const pct = Math.round((loaded / order.length) * 100)
            loadRef.current.textContent = pct < 100 ? `Loading frames ${pct}%` : ''
          }
        })
        .catch(() => {})
        .finally(loadNext)
    }
    for (let i = 0; i < 6; i++) loadNext()

    const nearest = (li, fi) => {
      const arr = images[li]
      for (let d = 0; d < arr.length; d++) {
        if (arr[fi - d]) return arr[fi - d]
        if (arr[fi + d]) return arr[fi + d]
      }
      return null
    }

    // ---- sizing (cover fit, DPR capped at 2)
    let fit = { s: 1, dx: 0, dy: 0 }
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      state.cssW = r.width
      state.cssH = r.height
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      const s = Math.max(r.width / IW, r.height / IH)
      fit = { s, dx: (r.width - IW * s) / 2, dy: (r.height - IH * s) / 2 }
      state.dirty = true
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // ---- one draw per changed frame, inside GSAP's ticker (same loop as Lenis)
    const render = () => {
      if (!state.dirty) return
      const img = nearest(state.look, state.frame)
      if (!img) return
      state.dirty = false
      ctx2d.drawImage(img, fit.dx, fit.dy, IW * fit.s, IH * fit.s)

      if (state.shownLook !== state.look) {
        groupRefs.current.forEach((g, i) => g && (g.hidden = i !== state.look))
        numRef.current.textContent = `Look ${pad(state.look + 1)} / ${pad(LOOKS.length)}`
        nameRef.current.textContent = LOOKS[state.look].name
        state.shownLook = state.look
      }
      // move this look's garment hotspots with the walk
      LOOKS[state.look].hotspots.forEach((h, i) => {
        const el = spotRefs.current[state.look]?.[i]
        if (!el) return
        const b = hotspotAt(h.keys, state.frame)
        const cx = fit.dx + (b.x + b.w * 0.5) * IW * fit.s
        const cy = fit.dy + (b.y + b.h * 0.35) * IH * fit.s
        const visible = cx > 16 && cx < state.cssW - 16 && cy > 16 && cy < state.cssH - 16
        el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
        el.style.visibility = visible ? 'visible' : 'hidden'
      })
    }
    gsap.ticker.add(render)

    // ---- scroll -> look/frame/wipe (no React state in here)
    const gctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        scrub: true,
        start: 'top top',
        end: () => `+=${window.innerHeight * LOOKS.length * 1.3}`,
        onUpdate: (self) => {
          const pos = Math.min(self.progress * LOOKS.length, LOOKS.length - 1e-6)
          const look = Math.floor(pos)
          const t = pos - look
          const frame = Math.round(t * (LOOKS[look].frames - 1))
          if (look !== state.look || frame !== state.frame) {
            state.look = look
            state.frame = frame
            state.dirty = true
          }
          let k = 0
          if (t > 1 - WIPE) k = (t - (1 - WIPE)) / WIPE
          else if (t < WIPE && look > 0) k = 1 - t / WIPE
          wipeRef.current.style.setProperty('--dot', `${(k * MAX_DOT).toFixed(2)}px`)
          section.classList.toggle('is-wiping', k > 0.45)
          barRef.current.style.transform = `scaleX(${self.progress})`
        },
      })
    }, section)

    return () => {
      alive = false
      gsap.ticker.remove(render)
      ro.disconnect()
      gctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} className="runway" aria-labelledby="runway-title">
      <canvas ref={canvasRef} className="runway__canvas" aria-hidden="true" />
      <div className="runway__screen" aria-hidden="true" />
      <div ref={wipeRef} className="runway__wipe" aria-hidden="true" />

      <div className="runway__hud">
        <div className="runway__hud-left">
          <h2 id="runway-title" className="visually-hidden">
            Runway
          </h2>
          <LabelStrip>Runway · scroll to walk</LabelStrip>
          <p className="runway__look">
            <span ref={numRef}>Look 01 / {pad(LOOKS.length)}</span>
            <span ref={nameRef} className="runway__look-name">
              {LOOKS[0].name}
            </span>
          </p>
        </div>
        <Sticker tone="yellow" rotate={3} className="runway__ai">
          {AI_LABEL}
        </Sticker>
      </div>

      {LOOKS.map((look, li) => (
        <div
          key={look.id}
          ref={(el) => (groupRefs.current[li] = el)}
          className="runway__spots"
          hidden={li !== 0}
          role="group"
          aria-label={`Shop look ${li + 1}: ${look.name}`}
        >
          {look.hotspots.map((h, i) => {
            const p = getProductById(h.productId)
            return (
              <button
                key={h.productId}
                ref={(el) => {
                  spotRefs.current[li] = spotRefs.current[li] || []
                  spotRefs.current[li][i] = el
                }}
                type="button"
                className="runway__spot"
                onClick={() => onQuick({ productId: h.productId, color: h.color })}
              >
                <span className="runway__spot-dot" aria-hidden="true">
                  +
                </span>
                <span className="runway__spot-label">
                  {p.name} <em>· {h.color}</em>
                </span>
              </button>
            )
          })}
        </div>
      ))}

      <p className="runway__hint" aria-hidden="true">
        Tap a garment to shop it
      </p>
      <p ref={loadRef} className="runway__loading" aria-live="polite" />
      <div className="runway__bar" aria-hidden="true">
        <span ref={barRef} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* prefers-reduced-motion: four still looks, no pinning, no scrubbing   */
/* ------------------------------------------------------------------ */
function RunwayStatic({ onQuick }) {
  return (
    <section className="runway-static" aria-labelledby="runway-static-title">
      <div className="runway-static__head">
        <h2 id="runway-static-title" className="runway-static__title">
          The runway
        </h2>
        <Sticker tone="yellow" rotate={2}>
          {AI_LABEL}
        </Sticker>
      </div>
      <ol className="runway-static__grid">
        {LOOKS.map((look, li) => (
          <li key={look.id} className="runway-static__look">
            <img
              src={frameUrl(look, Math.round((look.frames - 1) * 0.55))}
              alt={`Look ${li + 1}, ${look.name}: ${isReal(look) ? 'AI-generated mannequin' : 'placeholder silhouette'} wearing ${look.hotspots
                .map((h) => getProductById(h.productId).name)
                .join(', ')}`}
              loading="lazy"
              width={IW}
              height={IH}
            />
            <p className="runway-static__name">
              Look {pad(li + 1)} · {look.name}
            </p>
            <ul className="runway-static__items">
              {look.hotspots.map((h) => (
                <li key={h.productId}>
                  <button type="button" className="text-button" onClick={() => onQuick({ productId: h.productId, color: h.color })}>
                    {getProductById(h.productId).name} · {h.color}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
