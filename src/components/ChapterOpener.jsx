import { useEffect, useRef } from 'react'
import GarmentArt from './GarmentArt'
import { Sticker, LabelStrip } from './zine/Zine'
import { gsap, prefersReducedMotion } from '../lib/gsap'

/**
 * Full-screen chapter opener: runway shot + giant condensed title, closed by a
 * halftone wipe (paper dots grow with scroll until they cover the shot).
 * Until the AI runway stills exist, the "shot" is a labelled halftone placeholder.
 */
export default function ChapterOpener({ chapter, index, total, product }) {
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
      // Title drifts up a touch slower than the page.
      gsap.fromTo(
        '.chapter-open__title',
        { yPercent: 12 },
        { yPercent: -8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.2 } },
      )
    }, el)
    return () => ctx.revert()
  }, [])

  const color = product.colors[0]

  return (
    <div ref={ref} className="chapter-open">
      <div className="chapter-open__shot" aria-hidden="true">
        <GarmentArt productId={product.id} kind={product.kind} color={color} bare className="chapter-open__art" />
      </div>

      <div className="chapter-open__top">
        <LabelStrip>
          Side {chapter.side} · Track {index + 1}/{total}
        </LabelStrip>
        <Sticker tone="paper" rotate={3} className="chapter-open__ai">
          Placeholder · AI runway shot pending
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
