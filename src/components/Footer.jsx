// Brand marks link to the owner's own profiles. Paths: GitHub mark and LinkedIn logo (24x24).
const ICONS = {
  GitHub: (
    <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
  ),
  LinkedIn: (
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  ),
  Email: (
    <path d="M2 4h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 2.4V18h20V6.4l-10 6.5zM3.6 6 12 11.5 20.4 6z" />
  ),
}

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
                aria-label={`${s.label}: ${s.handle}`}
                title={`${s.label} · ${s.handle}`}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
                  {ICONS[s.label]}
                </svg>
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
