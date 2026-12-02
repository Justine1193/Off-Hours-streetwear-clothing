const SOCIALS = [
  { label: 'GitHub', handle: 'Justine1193', href: 'https://github.com/Justine1193' },
  { label: 'LinkedIn', handle: 'rodriguezjustined', href: 'https://www.linkedin.com/in/rodriguezjustined/' },
  { label: 'Email', handle: 'rodriguezjustined@gmail.com', href: 'mailto:rodriguezjustined@gmail.com' },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <p className="site-footer__demo">
        <strong>Demo store.</strong> Showcase only: no payments, nothing ships.
      </p>
      <p>
        Off Hours is a made-up brand built as a portfolio project. Runway and product imagery is AI-generated.
        No real models, brands, customers or reviews.
      </p>

      <section className="site-footer__contact" aria-labelledby="footer-contact-title">
        <h2 id="footer-contact-title" className="site-footer__contact-title">
          Designed &amp; built by me. Say hi:
        </h2>
        <ul className="site-footer__socials">
          {SOCIALS.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="site-footer__social-label">{s.label}</span>
                <span className="site-footer__social-handle">{s.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="site-footer__meta">Off Hours — Drop 01 · Side A / Side B</p>
      <span className="site-footer__mark" aria-hidden="true">
        Off Hours
      </span>
    </footer>
  )
}
