import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

/** Round or rectangular sticker, slightly rotated like it was slapped on. */
export function Sticker({ children, tone = 'yellow', shape = 'rect', rotate = -4, className = '', ...rest }) {
  return (
    <span
      className={`sticker sticker--${tone} sticker--${shape} ${className}`}
      style={{ '--rot': `${rotate}deg` }}
      {...rest}
    >
      {children}
    </span>
  )
}

/** Strip of masking tape. Position it with a className or inline style. */
export function Tape({ className = '', rotate = -6, style }) {
  return <span className={`tape ${className}`} style={{ '--rot': `${rotate}deg`, ...style }} aria-hidden="true" />
}

/** Label-maker strip: black tape, embossed white caps. */
export function LabelStrip({ children, className = '', rotate = -1.5, as: Tag = 'span' }) {
  return (
    <Tag className={`label-strip ${className}`} style={{ '--rot': `${rotate}deg` }}>
      {children}
    </Tag>
  )
}

/** Price-gun tag with a punched hole. */
export function PriceTag({ children, className = '' }) {
  return <span className={`price-tag ${className}`}>{children}</span>
}

const SCRIBBLES = {
  underline: { viewBox: '0 0 300 30', d: 'M4 20 C 60 8, 120 26, 180 14 S 270 10, 296 18' },
  circle: {
    viewBox: '0 0 300 160',
    d: 'M210 18 C 120 0, 18 30, 14 84 C 10 140, 140 158, 230 138 C 300 122, 300 46, 232 26 C 200 16, 160 18, 140 24',
  },
  arrow: { viewBox: '0 0 160 90', d: 'M6 70 C 40 20, 90 10, 140 40 M120 22 L142 41 L116 54' },
  cross: { viewBox: '0 0 100 100', d: 'M12 14 L88 86 M86 12 L14 90' },
}

/** Hand-drawn marker stroke that draws itself when scrolled into view. */
export function Scribble({ type = 'underline', className = '', color = 'var(--accent)', strokeWidth = 6 }) {
  const ref = useRef(null)
  const s = SCRIBBLES[type]

  useEffect(() => {
    const svg = ref.current
    if (!svg || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      svg.querySelectorAll('path').forEach((path) => {
        const len = path.getTotalLength()
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: svg, start: 'top 85%', once: true },
          },
        )
      })
    }, svg)
    return () => ctx.revert()
  }, [])

  return (
    <svg ref={ref} className={`scribble scribble--${type} ${className}`} viewBox={s.viewBox} aria-hidden="true" preserveAspectRatio="none">
      <path d={s.d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Fixed photocopy grain over the whole page. Static, so it costs nothing per frame. */
export function Grain() {
  return <div className="grain" aria-hidden="true" />
}
