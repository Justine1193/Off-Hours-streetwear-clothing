import { Link } from 'react-router-dom'
import { useBag } from '../store/bag'

export default function Cancel() {
  const open = useBag((s) => s.open)
  return (
    <section className="status-page">
      <p className="status-page__kicker">Checkout cancelled</p>
      <h1 className="status-page__title">Still in your bag.</h1>
      <p>No payment was taken. Your bag is saved on this device.</p>
      <div className="status-page__actions">
        <button type="button" className="button button--primary" onClick={open}>Open bag</button>
        <Link to="/" className="button">Back to Drop 01</Link>
      </div>
    </section>
  )
}
