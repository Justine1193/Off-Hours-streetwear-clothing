import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'

/**
 * One Lenis instance, driven by GSAP's ticker so there is a single render loop
 * (same pattern as the Field Notebook portfolio's smoothScroll.js).
 */
let lenis = null
let onTick = null

export function initSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.4,
  })
  lenis.on('scroll', ScrollTrigger.update)

  onTick = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(onTick)
  gsap.ticker.lagSmoothing(0)
  // A child (e.g. the intro countdown) may have locked scroll before Lenis existed.
  if (locks > 0) lenis.stop()
  return lenis
}

export function destroySmoothScroll() {
  if (onTick) gsap.ticker.remove(onTick)
  onTick = null
  lenis?.destroy()
  lenis = null
}

export const getLenis = () => lenis

/**
 * Scroll to an element id, smoothly when Lenis is running.
 * The sticky-header gap comes from CSS `scroll-padding-top`, which both Lenis
 * and native scrollIntoView respect, so no offset is added here.
 */
export function scrollToId(id, { immediate = false } = {}) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) {
    // After a route change Lenis may still hold the previous page's max scroll; refresh it first.
    lenis.resize()
    lenis.scrollTo(el, { immediate, duration: 1.4 })
  }
  else el.scrollIntoView({ block: 'start' })
}

/**
 * Lenis must stop while a modal is open, otherwise the page scrolls behind it.
 * Counted, because modals can stack (size guide on top of quick view).
 */
let locks = 0
export function setScrollLocked(locked) {
  locks = Math.max(0, locks + (locked ? 1 : -1))
  if (!lenis) return
  if (locks > 0) lenis.stop()
  else lenis.start()
}
