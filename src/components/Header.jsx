import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useBag, bagTotals } from '../store/bag'
import { useUi } from '../store/ui'
import { chapters } from '../lib/catalog'
import { scrollToId } from '../lib/smoothScroll'

export default function Header() {
  const lines = useBag((s) => s.lines)
  const open = useBag((s) => s.open)
  const active = useUi((s) => s.activeChapter)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { count } = bagTotals(lines)

  const goTo = (code) => (e) => {
    e.preventDefault()
    if (pathname === '/') {
      scrollToId(code)
      window.history.replaceState(null, '', `#${code}`)
    } else {
      navigate(`/#${code}`)
    }
  }

  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="Off Hours, Drop 01, home">
        <span className="brand__name">Off Hours</span>
        <span className="brand__drop">Drop 01</span>
      </Link>

      <nav className="tracklist-nav" aria-label="Tracklist">
        {chapters.map((c) => (
          <a
            key={c.code}
            href={`/#${c.code}`}
            onClick={goTo(c.code)}
            className="tracklist-nav__item"
            aria-current={active === c.code ? 'true' : undefined}
          >
            <span className="tracklist-nav__code">{c.code}</span>
            <span className="tracklist-nav__title">{c.title}</span>
          </a>
        ))}
      </nav>

      <span className="demo-badge" title="This is a portfolio showcase. No payments, nothing ships.">
        Demo store
      </span>

      <button
        type="button"
        className="bag-button"
        onClick={open}
        aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
      >
        Bag <span className="bag-button__count">{count}</span>
      </button>
    </header>
  )
}
