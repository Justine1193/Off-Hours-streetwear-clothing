import { isLight } from '../lib/catalog'
import PHOTOS from '../data/productPhotos.json'

/**
 * Code-drawn placeholder garment, used until the AI-generated product shots exist.
 * Clearly stamped PLACEHOLDER so nobody mistakes it for a product photo.
 */
const SHAPES = {
  hoodie: (
    <>
      <path d="M118 150 L60 300 L72 380 L112 372 L132 250 Z" />
      <path d="M282 150 L340 300 L328 380 L288 372 L268 250 Z" />
      <path d="M120 140 Q200 110 280 140 L292 400 Q200 412 108 400 Z" />
      <path d="M150 145 Q150 70 200 66 Q250 70 250 145 Q200 160 150 145 Z" />
      <path d="M152 300 L248 300 L262 360 L138 360 Z" opacity=".35" />
      <path d="M108 388 Q200 400 292 388 L292 402 Q200 414 108 402 Z" opacity=".3" />
    </>
  ),
  crew: (
    <>
      <path d="M118 150 L60 300 L72 380 L112 372 L132 250 Z" />
      <path d="M282 150 L340 300 L328 380 L288 372 L268 250 Z" />
      <path d="M120 140 Q200 120 280 140 L292 400 Q200 412 108 400 Z" />
      <path d="M168 132 Q200 160 232 132 Q200 148 168 132 Z" opacity=".35" />
      <path d="M108 388 Q200 400 292 388 L292 402 Q200 414 108 402 Z" opacity=".3" />
    </>
  ),
  cargo: (
    <>
      <path d="M130 90 L270 90 L276 110 L124 110 Z" opacity=".75" />
      <path d="M124 110 L198 110 L196 160 L176 430 L118 430 Z" />
      <path d="M276 110 L202 110 L204 160 L224 430 L282 430 Z" />
      <rect x="126" y="230" width="40" height="56" rx="3" opacity=".35" />
      <rect x="234" y="230" width="40" height="56" rx="3" opacity=".35" />
    </>
  ),
  cap: (
    <>
      <path d="M100 280 Q110 150 200 145 Q290 150 300 280 Z" />
      <path d="M90 280 Q200 262 340 300 Q300 322 200 312 Q120 306 90 290 Z" opacity=".8" />
      <circle cx="200" cy="148" r="7" opacity=".5" />
      <path d="M200 150 L200 280" stroke="currentColor" strokeWidth="2" opacity=".25" fill="none" />
    </>
  ),
}

const VIEW_TRANSFORM = {
  front: '',
  back: 'translate(400 0) scale(-1 1)',
  detail: 'translate(-200 -260) scale(2)',
}

export default function GarmentArt({ productId, kind, color, view = 'front', label = true, bare = false, className = '' }) {
  // AI product shots: front and back. The detail view is a close crop of the front.
  const shots = productId && !bare ? PHOTOS[`${productId}:${color.name}`] : null
  const photo = shots?.[view === 'detail' ? 'front' : view]
  if (photo) {
    return (
      <span className={`garment-photo garment-photo--${view} ${className}`}>
        <img
          src={photo}
          alt={`AI-generated product photo of the ${color.name} ${kind}, ${view} view`}
          width="1200"
          height="1500"
          loading="lazy"
          decoding="async"
        />
        {label && <span className="garment-photo__ai">AI-generated</span>}
      </span>
    )
  }

  const light = isLight(color.hex)
  const ink = light ? '#111' : '#EDEBE4'
  return (
    <svg
      className={`garment-art ${className}`}
      viewBox="0 0 400 500"
      role="img"
      aria-label={`Placeholder drawing of the ${color.name} ${kind}, ${view} view`}
      style={{ color: ink }}
    >
      {!bare && <rect width="400" height="500" fill={light ? '#2A2A28' : '#DAD7CE'} />}
      <g transform={VIEW_TRANSFORM[view]} fill={color.hex} stroke={ink} strokeWidth="2" strokeLinejoin="round">
        {SHAPES[kind]}
      </g>
      {label && !bare && (
        <g fontFamily="Space Mono, monospace" fontSize="13" fill={light ? '#EDEBE4' : '#111'}>
          <text x="16" y="28">PLACEHOLDER · {view.toUpperCase()}</text>
          <text x="16" y="484" opacity=".7">AI product shot pending</text>
        </g>
      )}
    </svg>
  )
}
