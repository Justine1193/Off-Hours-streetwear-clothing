import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import BagDrawer from './components/BagDrawer'
import BagPill from './components/BagPill'
import { Grain } from './components/zine/Zine'
import Home from './pages/Home'
import Product from './pages/Product'
import Checkout from './pages/Checkout'
import Success from './pages/Success'
import NotFound from './pages/NotFound'
import { initSmoothScroll, destroySmoothScroll, getLenis } from './lib/smoothScroll'
import { prefersReducedMotion, ScrollTrigger } from './lib/gsap'

function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    initSmoothScroll()
    return destroySmoothScroll
  }, [])
}

function RouteScroll() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(0, { immediate: true })
      else window.scrollTo(0, 0)
    }
    // New page, new layout: recalc trigger positions once it has painted.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [pathname, hash])
  return null
}

export default function App() {
  useSmoothScroll()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <RouteScroll />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <BagDrawer />
      <BagPill />
      <Grain />
    </>
  )
}
