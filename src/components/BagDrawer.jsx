import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from './Modal'
import GarmentArt from './GarmentArt'
import { useBag, bagTotals, MAX_LINE_QTY } from '../store/bag'
import { getProductById } from '../lib/catalog'
import { formatPrice } from '../lib/money'
import { startCheckout } from '../lib/checkout'

export default function BagDrawer() {
  const lines = useBag((s) => s.lines)
  const isOpen = useBag((s) => s.isOpen)
  const close = useBag((s) => s.close)
  const setQty = useBag((s) => s.setQty)
  const remove = useBag((s) => s.remove)
  const { count, subtotal } = bagTotals(lines)
  const [status, setStatus] = useState('idle') // idle | loading | error
  const [error, setError] = useState('')

  const onCheckout = async () => {
    setStatus('loading')
    setError('')
    try {
      await startCheckout(lines)
    } catch (e) {
      setError(e.message)
      setStatus('error')
    }
  }

  return (
    <Modal open={isOpen} onClose={close} label="Your bag" variant="drawer">
      <div className="bag">
        <div className="bag__head">
          <h2>
            Bag <span className="bag__count">({count})</span>
          </h2>
          <button type="button" className="icon-button" onClick={close} aria-label="Close bag">
            ×
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="bag__empty">
            <p>Your bag is empty.</p>
            <button type="button" className="button" onClick={close}>
              Keep looking
            </button>
          </div>
        ) : (
          <ul className="bag__lines">
            {lines.map((l) => {
              const p = getProductById(l.id)
              const color = p.colors.find((c) => c.name === l.color) || p.colors[0]
              return (
                <li key={l.key} className="bag-line">
                  <Link to={`/product/${p.slug}`} onClick={close} className="bag-line__media" tabIndex={-1} aria-hidden="true">
                    <GarmentArt kind={p.kind} color={color} label={false} />
                  </Link>
                  <div className="bag-line__info">
                    <Link to={`/product/${p.slug}`} onClick={close} className="bag-line__name">
                      {p.name}
                    </Link>
                    <p className="bag-line__opts">
                      {l.color} · {l.size}
                    </p>
                    <div className="qty" role="group" aria-label={`Quantity of ${p.name}`}>
                      <button type="button" onClick={() => setQty(l.key, l.qty - 1)} aria-label="One less">
                        −
                      </button>
                      <span aria-live="polite">{l.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(l.key, l.qty + 1)}
                        disabled={l.qty >= MAX_LINE_QTY}
                        aria-label="One more"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="bag-line__side">
                    <span className="bag-line__price">{formatPrice(p.price * l.qty)}</span>
                    <button type="button" className="text-button" onClick={() => remove(l.key)}>
                      Remove
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {lines.length > 0 && (
          <div className="bag__foot">
            <div className="bag__subtotal">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className="bag__note">Test mode: no real payment is taken and nothing ships. Card 4242 4242 4242 4242.</p>
            <button
              type="button"
              className="button button--primary button--block"
              onClick={onCheckout}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Redirecting to Stripe…' : 'Checkout (test)'}
            </button>
            {status === 'error' && (
              <p className="bag__error" role="alert">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
