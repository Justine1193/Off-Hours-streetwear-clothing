import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from './Modal'
import GarmentArt from './GarmentArt'
import ProductOptions from './ProductOptions'
import SizeGuide from './SizeGuide'
import { PriceTag } from './zine/Zine'
import { getProductById } from '../lib/catalog'
import { formatPrice } from '../lib/money'
import { useBag } from '../store/bag'

/**
 * Quick view from the runway: pick colour + size and add to the bag without
 * leaving the page. `item` is { productId, color } or null.
 */
export default function QuickView({ item, onClose }) {
  const product = item ? getProductById(item.productId) : null
  return (
    <Modal open={!!product} onClose={onClose} label={product ? `Quick view: ${product.name}` : 'Quick view'}>
      {product && <QuickViewBody key={`${item.productId}:${item.color}`} product={product} startColor={item.color} onClose={onClose} />}
    </Modal>
  )
}

function QuickViewBody({ product, startColor, onClose }) {
  const add = useBag((s) => s.add)
  const [colorName, setColorName] = useState(
    product.colors.some((c) => c.name === startColor) ? startColor : product.colors[0].name,
  )
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : null)
  const [sizeError, setSizeError] = useState(false)
  const [added, setAdded] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const sizeRef = useRef(null)
  const color = product.colors.find((c) => c.name === colorName)

  const onAdd = () => {
    if (!size) {
      setSizeError(true)
      sizeRef.current?.focus()
      return
    }
    add({ id: product.id, color: colorName, size })
    setAdded(true)
  }

  return (
    <div className="quick-view">
      <div className="quick-view__head">
        <p className="quick-view__kicker">From the runway · {product.chapter}</p>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close quick view">
          ×
        </button>
      </div>
      <div className="quick-view__body">
        <div className="quick-view__media">
          <GarmentArt productId={product.id} kind={product.kind} color={color} />
        </div>
        <div>
          <h2 className="quick-view__name">{product.name}</h2>
          <PriceTag>{formatPrice(product.price)}</PriceTag>
          <ProductOptions
            product={product}
            colorName={colorName}
            onColor={(c) => {
              setColorName(c)
              setAdded(false)
            }}
            size={size}
            onSize={(s) => {
              setSize(s)
              setSizeError(false)
              setAdded(false)
            }}
            sizeError={sizeError}
            onSizeGuide={() => setGuideOpen(true)}
            sizeRef={sizeRef}
          />
        </div>
      </div>
      <div className="quick-view__actions">
        {added ? (
          <>
            <p className="quick-view__added" role="status">
              Added to bag · {colorName} / {size}
            </p>
            <button type="button" className="button button--primary" onClick={onClose}>
              Keep watching
            </button>
          </>
        ) : (
          <button type="button" className="button button--primary" onClick={onAdd}>
            Add to bag
          </button>
        )}
        <Link to={`/product/${product.slug}`} className="text-button" onClick={onClose}>
          Full details
        </Link>
      </div>
      <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} guide={product.sizeGuide} />
    </div>
  )
}
