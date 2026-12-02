import { Link } from 'react-router-dom'
import GarmentArt from './GarmentArt'
import { Tape, PriceTag } from './zine/Zine'
import { formatPrice } from '../lib/money'

// A small, repeating set of "pasted-in" tilts so the grid feels hand-made but stays tidy.
const TILTS = [-1.6, 1.2, 0.8, -1.1]
const TAPES = [
  { left: '8%', rotate: -8 },
  { right: '10%', rotate: 7 },
  { left: '40%', rotate: -3 },
  { right: '6%', rotate: -10 },
]

export default function ProductCard({ product, index = 0 }) {
  const color = product.colors[0]
  const tape = TAPES[index % TAPES.length]
  const { rotate, ...pos } = tape

  return (
    <article className="product-card" style={{ '--tilt': `${TILTS[index % TILTS.length]}deg` }}>
      <Link to={`/product/${product.slug}`} className="product-card__link">
        <div className="product-card__media">
          <Tape rotate={rotate} className="product-card__tape" style={pos} />
          <GarmentArt productId={product.id} kind={product.kind} color={color} />
          <PriceTag className="product-card__price">{formatPrice(product.price)}</PriceTag>
        </div>
        <div className="product-card__meta">
          <span className="product-card__num">{product.chapter}.{index + 1}</span>
          <h3 className="product-card__name">{product.name}</h3>
        </div>
        <p className="product-card__colors">
          {product.colors.map((c) => (
            <span key={c.name} className="product-card__dot" style={{ background: c.hex }} title={c.name} />
          ))}
          <span>
            {product.colors.length} colour{product.colors.length > 1 ? 's' : ''}
          </span>
        </p>
      </Link>
    </article>
  )
}
