import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { setScrollLocked } from '../lib/smoothScroll'

const SEEN_KEY = 'offhours-intro-seen'

const shouldPlay = () => {
  if (typeof window === 'undefined' || prefersReducedMotion() || window.location.hash) return false
  try {
    return !sessionStorage.getItem(SEEN_KEY)
  } catch {
    return false
  }
}

/**
 * Countdown-style opener: 03 · 02 · 01 · DROP, then the paper shows through a
 * halftone wipe. Plays once per browser session, skippable, never with reduced motion.
 */
export default function Countdown() {
  const [playing, setPlaying] = useState(shouldPlay)
  const rootRef = useRef(null)
  const tlRef = useRef(null)

  useEffect(() => {
    if (!playing) return
    const root = rootRef.current
    setScrollLocked(true)

    const finish = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        /* private mode */
      }
      setPlaying(false)
    }

    const ctx = gsap.context(() => {
      const nums = gsap.utils.toArray('.countdown__num')
      const tl = gsap.timeline({ onComplete: finish })
      nums.forEach((n, i) => {
        tl.fromTo(n, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.16, ease: 'power3.out' }, i * 0.34)
        if (i < nums.length - 1) tl.to(n, { autoAlpha: 0, duration: 0.08 }, i * 0.34 + 0.28)
      })
      tl.to(root, { '--dot': '0px', duration: 0.5, ease: 'power2.in' }, '+=0.25')
      tl.set(root, { autoAlpha: 0 })
      tlRef.current = tl
    }, root)

    const skip = (e) => {
      if (e.type === 'keydown' && !['Escape', 'Enter', ' '].includes(e.key)) return
      tlRef.current?.progress(1)
    }
    window.addEventListener('keydown', skip)

    return () => {
      window.removeEventListener('keydown', skip)
      ctx.revert()
      setScrollLocked(false)
    }
  }, [playing])

  if (!playing) return null

  return (
    <div ref={rootRef} className="countdown" aria-hidden="true" onClick={() => tlRef.current?.progress(1)}>
      <div className="countdown__stage">
        <span className="countdown__num">03</span>
        <span className="countdown__num">02</span>
        <span className="countdown__num">01</span>
        <span className="countdown__num countdown__num--drop">
          Drop
          <small>Off Hours · 01</small>
        </span>
      </div>
      <p className="countdown__skip">Click or press Esc to skip</p>
    </div>
  )
}
