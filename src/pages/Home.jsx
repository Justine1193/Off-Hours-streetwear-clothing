import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { chapters, productsByChapter } from '../lib/catalog'

export default function Home() {
  const { hash } = useLocation()

  // Support /#A1 links from the tracklist nav (also when arriving from another page).
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ block: 'start' })
  }, [hash])

  return (
    <>
      <section className="intro" aria-labelledby="intro-title">
        <p className="intro__kicker">Demo store · AI-generated runway</p>
        <h1 id="intro-title" className="intro__title">
          Off Hours <span className="intro__drop">Drop 01</span>
        </h1>
        <p className="intro__lede">Clothes for after close. Four tracks: hoodies, crewnecks, cargos, caps.</p>
      </section>

      <section className="tracklist" aria-labelledby="tracklist-title">
        <h2 id="tracklist-title" className="visually-hidden">Tracklist</h2>
        <ol className="tracklist__list">
          {chapters.map((c) => (
            <li key={c.code}>
              <a href={`#${c.code}`} className="tracklist__row">
                <span className="tracklist__code">{c.code}</span>
                <span className="tracklist__title">{c.title}</span>
                <span className="tracklist__dots" aria-hidden="true" />
                <span className="tracklist__count">{String(productsByChapter(c.code).length).padStart(2, '0')}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {chapters.map((c) => (
        <section key={c.code} id={c.code} className="chapter" aria-labelledby={`${c.code}-title`}>
          <header className="chapter__head">
            <span className="chapter__code">{c.code}</span>
            <h2 id={`${c.code}-title`} className="chapter__title">{c.title}</h2>
          </header>
          <div className="product-grid">
            {productsByChapter(c.code).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
