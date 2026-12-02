import { Link } from 'react-router-dom'
import { useBag, bagTotals } from '../store/bag'
import { chapters } from '../lib/catalog'

export default function Header() {
  const lines = useBag((s) => s.lines)
  const open = useBag((s) => s.open)
  const { count } = bagTotals(lines)

  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="Off Hours, Drop 01, home">
        <span className="brand__name">OFF HOURS</span>
        <span className="brand__drop">DROP 01</span>
      </Link>

      <nav className="tracklist-nav" aria-label="Tracklist">
        {chapters.map((c) => (
          <Link key={c.code} to={`/#${c.code}`} className="tracklist-nav__item">
            <span className="tracklist-nav__code">{c.code}</span> {c.title}
          </Link>
        ))}
      </nav>

      <span className="demo-badge" title="This is a portfolio demo. Nothing ships; payments are Stripe test mode.">
        Demo store
      </span>

      <button type="button" className="bag-button" onClick={open} aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}>
        Bag <span className="bag-button__count">{count}</span>
      </button>
    </header>
  )
}
