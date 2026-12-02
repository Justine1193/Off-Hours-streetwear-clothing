import { Link, useNavigate } from 'react-router-dom'
import GarmentArt from '../components/GarmentArt'
import { useBag, bagTotals } from '../store/bag'
import { getProductById } from '../lib/catalog'
import { formatPrice } from '../lib/money'

const demoOrderNumber = () => `OH-01-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`

/**
 * Showcase checkout: no payment provider, no card fields, no personal data.
 * "Placing" an order just clears the bag and shows a demo confirmation.
 */
export default function Checkout() {
  const lines = useBag((s) => s.lines)
  const clear = useBag((s) => s.clear)
  const navigate = useNavigate()
  const { count, subtotal } = bagTotals(lines)

  if (lines.length === 0) {
    return (
      <section className="status-page">
        <p className="status-page__kicker">Demo checkout</p>
        <h1 className="status-page__title">Nothing in your bag.</h1>
        <Link to="/" className="button">Back to Drop 01</Link>
      </section>
    )
  }

  const placeOrder = () => {
    const order = {
      number: demoOrderNumber(),
      count,
      subtotal,
    }
    clear()
    navigate('/success', { replace: true, state: order })
  }

  return (
    <section className="checkout">
      <p className="status-page__kicker">Demo checkout</p>
      <h1 className="checkout__title">Review your order</h1>

      <p className="checkout__notice" role="note">
        Showcase only. There is no payment step, nothing is charged and nothing ships.
      </p>

      <ul className="checkout__lines">
        {lines.map((l) => {
          const p = getProductById(l.id)
          const color = p.colors.find((c) => c.name === l.color) || p.colors[0]
          return (
            <li key={l.key} className="checkout-line">
              <div className="checkout-line__media">
                <GarmentArt productId={p.id} kind={p.kind} color={color} label={false} />
              </div>
              <div>
                <p className="checkout-line__name">{p.name}</p>
                <p className="checkout-line__opts">
                  {l.color} · {l.size} · Qty {l.qty}
                </p>
              </div>
              <span className="checkout-line__price">{formatPrice(p.price * l.qty)}</span>
            </li>
          )
        })}
      </ul>

      <dl className="checkout__totals">
        <div>
          <dt>Subtotal ({count} item{count === 1 ? '' : 's'})</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>Doesn&apos;t ship</dd>
        </div>
        <div className="checkout__total">
          <dt>You pay</dt>
          <dd>{formatPrice(0)}</dd>
        </div>
      </dl>

      <div className="status-page__actions">
        <button type="button" className="button button--primary" onClick={placeOrder}>
          Place demo order
        </button>
        <Link to="/" className="button">Keep looking</Link>
      </div>
    </section>
  )
}
