import { Link, useLocation } from 'react-router-dom'
import { formatPrice } from '../lib/money'

export default function Success() {
  const order = useLocation().state

  return (
    <section className="status-page">
      <p className="status-page__kicker">Demo order</p>
      <h1 className="status-page__title">{order ? 'Order placed (not really).' : 'Nothing to see here.'}</h1>
      {order ? (
        <>
          <p>
            Order <strong>{order.number}</strong> · {order.count} item{order.count === 1 ? '' : 's'} ·{' '}
            {formatPrice(order.subtotal)}
          </p>
          <p>This is a showcase store. No money moved, no data was collected and nothing ships.</p>
        </>
      ) : (
        <p>This page shows up after a demo checkout.</p>
      )}
      <Link to="/" className="button">Back to Drop 01</Link>
    </section>
  )
}
