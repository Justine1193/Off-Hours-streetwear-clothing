import { Link } from 'react-router-dom'
import GarmentArt from './GarmentArt'
import { formatPrice } from '../lib/money'

export default function ProductCard({ product }) {
  const color = product.colors[0]
  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card__link">
        <div className="product-card__media">
          <GarmentArt kind={product.kind} color={color} />
        </div>
        <div className="product-card__meta">
          <h3 className="product-card__name">{product.name}</h3>
          <span className="product-card__price">{formatPrice(product.price)}</span>
        </div>
        <p className="product-card__colors">
          {product.colors.length} colour{product.colors.length > 1 ? 's' : ''}
        </p>
      </Link>
    </article>
  )
}
