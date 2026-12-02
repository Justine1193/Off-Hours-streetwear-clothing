import { useEffect, useRef } from 'react'
import CUTOUTS from '../data/cutouts.json'
import { Sticker, LabelStrip } from './zine/Zine'
import { gsap, prefersReducedMotion } from '../lib/gsap'

/**
 * Full-screen chapter opener: the track's garments (AI product photos cut out of their
 * backdrop by scripts/make-cutouts.py) + giant condensed title, closed by a halftone wipe.
 */
export default function ChapterOpener({ chapter, index, total, products }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      // Halftone wipe: dot radius 0 -> covers the cell.
      gsap.fromTo(
        el,
        { '--dot': '0px' },
        {
          '--dot': '13px', // > half the 18px cell diagonal, so the dots fully merge
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'bottom 95%', end: 'bottom 25%', scrub: 0.2 },
        },
      )
      // Garments rise in at slightly different speeds as the opener scrolls by.
      gsap.utils.toArray('.chapter-open__item').forEach((item, i) => {
        gsap.fromTo(
          item,
          { yPercent: 10 + i * 6 },
          { yPercent: -6 - i * 3, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.3 } },
        )
      })
      // Title drifts up a touch slower than the page.
      gsap.fromTo(
        '.chapter-open__title',
        { yPercent: 12 },
        { yPercent: -8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.2 } },
      )
    }, el)
    return () => ctx.revert()
  }, [])

  const shots = products.filter((p) => CUTOUTS[p.id])

  return (
    <div ref={ref} className="chapter-open">
      <div className="chapter-open__shot" aria-hidden="true">
        <ul className={`chapter-open__lineup chapter-open__lineup--${products[0].kind}`}>
          {shots.map((p, i) => (
            <li key={p.id} className="chapter-open__item" style={{ '--tilt': `${[-4, 3, -2, 5][i % 4]}deg` }}>
              <img src={CUTOUTS[p.id].src} alt="" width={CUTOUTS[p.id].w} height={CUTOUTS[p.id].h} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>

      <div className="chapter-open__top">
        <LabelStrip>
          Side {chapter.side} · Track {index + 1}/{total}
        </LabelStrip>
        <Sticker tone="paper" rotate={3} className="chapter-open__ai">
          AI-generated product shots
        </Sticker>
      </div>

      <h2 id={`${chapter.code}-title`} className="chapter-open__title">
        <span className="chapter-open__code">{chapter.code}</span>
        {chapter.title}
      </h2>

      <div className="halftone-wipe" aria-hidden="true" />
    </div>
  )
}
