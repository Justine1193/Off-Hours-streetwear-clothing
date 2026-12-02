import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="status-page">
      <p className="status-page__kicker">404</p>
      <h1 className="status-page__title">Not on this record.</h1>
      <Link to="/" className="button">Back to Drop 01</Link>
    </section>
  )
}
