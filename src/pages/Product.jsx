import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GarmentArt from '../components/GarmentArt'
import SizeGuide from '../components/SizeGuide'
import { Tape, PriceTag } from '../components/zine/Zine'
import NotFound from './NotFound'
import { chapters, getProductBySlug } from '../lib/catalog'
import { formatPrice } from '../lib/money'
import { useBag } from '../store/bag'

const VIEWS = ['front', 'back', 'detail']

export default function Product() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)
  // Remount per product so picker state resets when navigating between products.
  return product ? <ProductView key={product.id} product={product} /> : <NotFound />
}

function ProductView({ product }) {
  const add = useBag((s) => s.add)
  const open = useBag((s) => s.open)
  const [colorName, setColorName] = useState(product.colors[0].name)
  const onlySize = product.sizes.length === 1 ? product.sizes[0] : null
  const [size, setSize] = useState(onlySize)
  const [view, setView] = useState(0)
  const [guideOpen, setGuideOpen] = useState(false)
  const [sizeError, setSizeError] = useState(false)

  const color = product.colors.find((c) => c.name === colorName)
  const chapter = chapters.find((c) => c.code === product.chapter)

  const onAdd = () => {
    if (!size) {
      setSizeError(true)
      document.getElementById('size-picker')?.focus()
      return
    }
    add({ id: product.id, color: color.name, size })
    open()
  }

  return (
    <article className="pdp">
      <nav className="pdp__crumbs" aria-label="Breadcrumb">
        <Link to="/">Drop 01</Link> / <Link to={`/#${chapter.code}`}>{chapter.code} {chapter.title}</Link>
      </nav>

      <div className="pdp__layout">
        <div className="gallery">
          <div className="gallery__main" aria-live="polite">
            <Tape className="gallery__tape--a" rotate={-7} />
            <Tape className="gallery__tape--b" rotate={6} />
            <GarmentArt kind={product.kind} color={color} view={VIEWS[view]} />
          </div>
          <div className="gallery__thumbs" role="group" aria-label="Product images">
            {VIEWS.map((v, i) => (
              <button
                key={v}
                type="button"
                className="gallery__thumb"
                aria-pressed={view === i}
                aria-label={`Show ${v} view`}
                onClick={() => setView(i)}
              >
                <GarmentArt kind={product.kind} color={color} view={v} label={false} />
              </button>
            ))}
          </div>
        </div>

        <div className="pdp__info">
          <p className="pdp__chapter">{chapter.code} · {chapter.title}</p>
          <h1 className="pdp__name">{product.name}</h1>
          <p className="pdp__price">
            <PriceTag>{formatPrice(product.price)}</PriceTag>
          </p>
          <p className="pdp__blurb">{product.blurb}</p>

          <fieldset className="picker">
            <legend>
              Colour: <strong>{color.name}</strong>
            </legend>
            <div className="swatches">
              {product.colors.map((c) => (
                <label key={c.name} className="swatch" title={c.name}>
                  <input
                    type="radio"
                    name="color"
                    value={c.name}
                    checked={c.name === colorName}
                    onChange={() => setColorName(c.name)}
                  />
                  <span className="swatch__chip" style={{ background: c.hex }} />
                  <span className="visually-hidden">{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="picker" id="size-picker" tabIndex={-1} aria-describedby={sizeError ? 'size-error' : undefined}>
            <legend className="picker__legend-row">
              <span>
                Size{size ? <>: <strong>{size}</strong></> : ''}
              </span>
              <button type="button" className="text-button" onClick={() => setGuideOpen(true)}>
                Size guide
              </button>
            </legend>
            <div className="sizes">
              {product.sizes.map((s) => {
                const soldOut = product.soldOut.includes(s)
                return (
                  <label key={s} className={`size ${soldOut ? 'size--out' : ''}`}>
                    <input
                      type="radio"
                      name="size"
                      value={s}
                      checked={size === s}
                      disabled={soldOut}
                      onChange={() => {
                        setSize(s)
                        setSizeError(false)
                      }}
                    />
                    <span>{s}</span>
                    {soldOut && <span className="visually-hidden"> (sold out)</span>}
                  </label>
                )
              })}
            </div>
            {sizeError && (
              <p id="size-error" className="picker__error" role="alert">
                Pick a size first.
              </p>
            )}
          </fieldset>

          <p className="pdp__fit">
            <strong>Fit:</strong> {product.fit}
          </p>
          <ul className="pdp__details">
            {product.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="pdp__demo-note">Demo product. Not a real garment, nothing ships.</p>
        </div>
      </div>

      <div className="add-bar" role="region" aria-label="Add to bag">
        <div className="add-bar__summary">
          <span className="add-bar__name">{product.name}</span>
          <span className="add-bar__opts">
            {color.name} · {size || 'Pick a size'} · {formatPrice(product.price)}
          </span>
        </div>
        <button type="button" className="button button--primary" onClick={onAdd}>
          Add to bag
        </button>
      </div>

      <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} guide={product.sizeGuide} />
    </article>
  )
}
