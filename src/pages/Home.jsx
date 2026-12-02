import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import ChapterOpener from '../components/ChapterOpener'
import Runway from '../components/Runway'
import Countdown from '../components/Countdown'
import { Sticker, Tape, LabelStrip, Scribble } from '../components/zine/Zine'
import { chapters, productsByChapter } from '../lib/catalog'
import { ScrollTrigger, gsap } from '../lib/gsap'
import { scrollToId } from '../lib/smoothScroll'
import { useUi } from '../store/ui'

export default function Home() {
  const { hash } = useLocation()
  const rootRef = useRef(null)
  const setActiveChapter = useUi((s) => s.setActiveChapter)

  // /#A1 links (also when arriving from another page).
  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    // Wait a frame so layout + ScrollTriggers exist.
    const raf = requestAnimationFrame(() => scrollToId(id, { immediate: true }))
    return () => cancelAnimationFrame(raf)
  }, [hash])

  // Which track is on screen, for the tracklist nav.
  useEffect(() => {
    const ctx = gsap.context(() => {
      chapters.forEach((c, i) => {
        ScrollTrigger.create({
          trigger: `#${c.code}`,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) setActiveChapter(c.code)
            else if (i === 0 && self.direction < 0) setActiveChapter(null)
          },
        })
      })
    }, rootRef)
    return () => {
      ctx.revert()
      setActiveChapter(null)
    }
  }, [setActiveChapter])

  const sides = ['A', 'B']

  return (
    <div ref={rootRef}>
      <Countdown />
      <section className="intro" aria-labelledby="intro-title">
        <div className="intro__meta">
          <LabelStrip>Drop 01 · Winter</LabelStrip>
          <span className="intro__kicker">Cat. no. OH-001 · 16 pieces · 4 tracks</span>
        </div>

        <h1 id="intro-title" className="intro__title">
          <span className="intro__line">Off</span>
          <span className="intro__line intro__line--indent">
            Hours
            <Scribble type="underline" className="intro__scribble" />
          </span>
        </h1>

        <div className="intro__drop">
          <span className="intro__drop-label">Drop</span>
          <span className="intro__drop-num">
            01
            <Scribble type="circle" className="intro__circle" strokeWidth={5} />
          </span>
        </div>

        <p className="intro__lede">
          Clothes for after close. Heavy fleece, wide cargos, caps for the walk home.
        </p>

        <Sticker tone="yellow" shape="round" rotate={8} className="intro__sticker">
          Demo store
          <small>No payments · nothing ships</small>
        </Sticker>
        <Tape className="intro__tape" rotate={-12} />
      </section>

      <Runway />

      <section className="tracklist" aria-labelledby="tracklist-title">
        <div className="tracklist__head">
          <h2 id="tracklist-title" className="tracklist__heading">Tracklist</h2>
          <Scribble type="arrow" className="tracklist__arrow" strokeWidth={4} />
        </div>
        <div className="tracklist__sides">
          {sides.map((side) => (
            <div key={side} className="tracklist__side">
              <h3 className="tracklist__side-title">Side {side}</h3>
              <ol className="tracklist__list">
                {chapters
                  .filter((c) => c.side === side)
                  .map((c) => (
                    <li key={c.code}>
                      <a
                        href={`#${c.code}`}
                        className="tracklist__row"
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToId(c.code)
                        }}
                      >
                        <span className="tracklist__code">{c.code}</span>
                        <span className="tracklist__title">{c.title}</span>
                        <span className="tracklist__dots" aria-hidden="true" />
                        <span className="tracklist__count">
                          {String(productsByChapter(c.code).length).padStart(2, '0')} pcs
                        </span>
                      </a>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {chapters.map((c, i) => {
        const items = productsByChapter(c.code)
        return (
          <section key={c.code} id={c.code} className="chapter" aria-labelledby={`${c.code}-title`}>
            <ChapterOpener chapter={c} index={i} total={chapters.length} product={items[0]} />
            <div className="zine-grid">
              {items.map((p, j) => (
                <ProductCard key={p.id} product={p} index={j} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
