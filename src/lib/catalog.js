import products from '../data/products.json'
import sizeGuides from '../data/sizeGuides.json'

export { products, sizeGuides }

/** Vinyl-style tracklist. Side A = tops, Side B = bottoms + caps. */
export const chapters = [
  { code: 'A1', title: 'Hoodies', side: 'A' },
  { code: 'A2', title: 'Crewnecks', side: 'A' },
  { code: 'B1', title: 'Cargos', side: 'B' },
  { code: 'B2', title: 'Caps', side: 'B' },
]

export const productsByChapter = (code) => products.filter((p) => p.chapter === code)
export const getProductBySlug = (slug) => products.find((p) => p.slug === slug)
export const getProductById = (id) => products.find((p) => p.id === id)

/** One bag line per product + colour + size. */
export const lineKey = ({ id, color, size }) => `${id}::${color}::${size}`

export const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140
}
