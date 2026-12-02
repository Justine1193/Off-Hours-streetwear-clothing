import { useLocation } from 'react-router-dom'
import { useBag, bagTotals } from '../store/bag'
import { formatPrice } from '../lib/money'

/**
 * Small floating bag that follows you down the home page once something is in it.
 * It re-mounts its badge on every add (key = lastAdded) to replay the bump animation.
 */
export default function BagPill() {
  const lines = useBag((s) => s.lines)
  const lastAdded = useBag((s) => s.lastAdded)
  const isOpen = useBag((s) => s.isOpen)
  const open = useBag((s) => s.open)
  const { pathname } = useLocation()
  const { count, subtotal } = bagTotals(lines)

  if (pathname !== '/' || count === 0 || isOpen) return null

  return (
    <button type="button" className="bag-pill" onClick={open} aria-label={`Open bag: ${count} item${count === 1 ? '' : 's'}, ${formatPrice(subtotal)}`}>
      <span key={lastAdded} className="bag-pill__count">
        {count}
      </span>
      <span className="bag-pill__label">Bag</span>
      <span className="bag-pill__total">{formatPrice(subtotal)}</span>
    </button>
  )
}
