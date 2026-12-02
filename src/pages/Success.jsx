import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useBag } from '../store/bag'

export default function Success() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')
  const clear = useBag((s) => s.clear)

  // Only clear the bag when we really came back from Stripe.
  useEffect(() => {
    if (sessionId) clear()
  }, [sessionId, clear])

  return (
    <section className="status-page">
      <p className="status-page__kicker">Test payment</p>
      <h1 className="status-page__title">{sessionId ? 'Paid (not really).' : 'Nothing to see here.'}</h1>
      <p>
        {sessionId
          ? 'Stripe accepted the test payment. This is a demo store, so no money moved and nothing ships.'
          : 'This page shows up after a test checkout.'}
      </p>
      <Link to="/" className="button">Back to Drop 01</Link>
    </section>
  )
}
