import type { CSSProperties } from 'react';
import { Arrow, GitHubIcon, Logo, Phone } from '@/components/bits';
import { CopyButton, HighlightVideo, LiveDemo, RoleTabs } from '@/components/interactive';
import { CountUp, Parallax, SiteMotion } from '@/components/motion';
import { CONFIG_FILES, CONTACT, DELIVERY, FAQ, FEATURES, HERO, PROMPTS, ROLES, SITE, STACK, TICKER } from '@/site.config';

/** Fades an element up as it scrolls into view. `i` staggers items in a row; 'zoom' scales instead. */
const reveal = (i = 0, kind = '') => ({ 'data-reveal': kind, style: { '--i': i } as CSSProperties });

/** Structured data so search engines can show the app and the video as rich results. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: SITE.name,
      description: SITE.description,
      url: SITE.url,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'iOS, Android, Web',
      license: `https://opensource.org/licenses/${SITE.license}`,
      author: { '@type': 'Person', name: SITE.author },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      codeRepository: SITE.repoUrl,
    },
    {
      '@type': 'VideoObject',
      name: SITE.title,
      description: SITE.description,
      thumbnailUrl: `${SITE.url}${SITE.video.poster}`,
      contentUrl: `${SITE.url}${SITE.video.src}`,
      uploadDate: '2026-12-01',
      duration: `PT${SITE.video.seconds}S`,
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <SiteMotion />
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="brand" aria-label={`${SITE.name} home`}>
            <Logo />
            <span>{SITE.name}</span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            <a href="#video">Video</a>
            <a href="#features">Features</a>
            <a href="#demo">Live demo</a>
            <a href="#agents">For AI agents</a>
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="btn btn-dark btn-small" href={SITE.repoUrl}>
            <GitHubIcon /> GitHub
          </a>
        </div>
        <div className="progress" aria-hidden="true" />
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">{HERO.eyebrow}</p>
              <h1 aria-label={HERO.title}>
                {HERO.title.split(' ').map((word, i) => (
                  <span key={i} aria-hidden="true">
                    <span className="word" style={{ '--i': i } as CSSProperties}>
                      {word}
                    </span>{' '}
                  </span>
                ))}
              </h1>
              <p className="lead">{HERO.lead}</p>
              <div className="cta-row">
                <a className="btn btn-dark" href="#demo">
                  Try the live demo <Arrow />
                </a>
                <a className="btn btn-light" href={SITE.repoUrl}>
                  <GitHubIcon /> Get the code
                </a>
              </div>
              <ul className="stack" aria-label="Built with">
                {STACK.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <Parallax className="hero-art">
              <div className="layer layer-back" data-depth="14">
                <Phone src="/screens/tracking.webp" alt="Shipment tracking screen" className="hero-phone-back" />
              </div>
              <div className="layer layer-front" data-depth="26">
                <Phone src="/screens/home.webp" alt="Hoplo customer home screen" priority className="hero-phone" />
              </div>
              <div className="layer layer-chips" data-depth="44">
                <div className="chip chip-a">
                  <span className="dot dot-green" /> {HERO.chips.scan}
                </div>
                <div className="chip chip-b">
                  <strong>{HERO.chips.cod}</strong> cash on delivery
                </div>
                <div className="chip chip-c">{HERO.chips.awb}</div>
              </div>
            </Parallax>
          </div>
        </section>

        {/* Moving strip of parcel updates. Decorative: the same facts are on the page. */}
        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="ticker-item">
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Video */}
        <section id="video" className="section section-ink">
          <div className="wrap">
            <div className="section-head center" {...reveal()}>
              <p className="eyebrow eyebrow-yellow">Watch</p>
              <h2>One app, three people, one parcel.</h2>
              <p className="sub">A customer books it, a seller ships it, a delivery partner brings it to the door. See it in under a minute.</p>
            </div>
            <div {...reveal(1, 'zoom')}>
              <HighlightVideo src={SITE.video.src} poster={SITE.video.poster} />
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="features" className="section">
          <div className="wrap">
            <div className="section-head" {...reveal()}>
              <p className="eyebrow">Three apps in one</p>
              <h2>Everyone in the delivery, on one screen.</h2>
              <p className="sub">Switch roles with one tap. What one person does shows up for the others straight away.</p>
            </div>
            <div {...reveal(1)}>
              <RoleTabs roles={ROLES} />
            </div>
          </div>
        </section>

        {/* Delivery types */}
        <section className="section section-grey">
          <div className="wrap">
            <div className="section-head" {...reveal()}>
              <p className="eyebrow">Two ways to deliver</p>
              <h2>Same-day in the city. Days to anywhere.</h2>
            </div>
            <div className="delivery">
              {DELIVERY.map((d, i) => (
                <article key={d.name} className="card delivery-card" {...reveal(i)}>
                  <div className="delivery-copy">
                    <span className="pill">{d.when}</span>
                    <h3>{d.name}</h3>
                    <p>{d.body}</p>
                  </div>
                  <Phone src={d.screen} alt={`${d.name} tracking screen`} className="phone-small" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Feature grid */}
        <section className="section">
          <div className="wrap">
            <div className="section-head" {...reveal()}>
              <p className="eyebrow">What&apos;s inside</p>
              <h2>The parts a real courier app needs.</h2>
            </div>
            <div className="grid">
              {FEATURES.map((f, i) => (
                <article key={f.title} className="feature" {...reveal(i % 4)}>
                  <span className="feature-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Live demo */}
        <section id="demo" className="section section-yellow">
          <div className="wrap demo-inner">
            <div className="demo-copy" {...reveal()}>
              <p className="eyebrow">Live demo</p>
              <h2>Don&apos;t take our word for it. Use it.</h2>
              <p className="sub">This is the real app, running in your browser. Log in with the filled-in details and try these:</p>
              <ol className="steps">
                <li>
                  Open <strong>HP-4820</strong> on home and note the delivery OTP.
                </li>
                <li>
                  Tap <strong>Deliver it in driver mode</strong>, enter the OTP and tick the cash.
                </li>
                <li>
                  Switch to <strong>I sell online</strong> and book the sample bulk sheet.
                </li>
              </ol>
              <a className="btn btn-dark" href={SITE.demoUrl} target="_blank" rel="noreferrer">
                Open full screen <Arrow />
              </a>
            </div>
            <div {...reveal(1, 'zoom')}>
              <LiveDemo url={SITE.demoUrl} />
            </div>
          </div>
        </section>

        {/* For AI agents */}
        <section id="agents" className="section section-ink">
          <div className="wrap">
            <div className="section-head" {...reveal()}>
              <p className="eyebrow eyebrow-yellow">Built for AI agents</p>
              <h2>Hand it to your agent. Get your app back.</h2>
              <p className="sub">
                Most changes are data in four config files. <code>AGENTS.md</code> gives Claude Code, Codex, Cursor and Copilot the project map and the rules, and
                <code>npm run check</code> tells them when something no longer fits.
              </p>
            </div>
            <div className="agents">
              <div className="files card-dark" {...reveal()}>
                <p className="files-path">src/config/</p>
                <ul>
                  {CONFIG_FILES.map((f) => (
                    <li key={f.file}>
                      <code>{f.file}</code>
                      <span>{f.what}</span>
                    </li>
                  ))}
                </ul>
                <pre className="terminal" aria-label="Terminal">
                  <span className="t-line" {...reveal(0, 'type')}>
                    <span className="t-dim">$</span> npm run check
                  </span>
                  <span className="t-line" {...reveal(4, 'type')}>
                    <span className="t-green">✔</span> <CountUp to={81} /> tests passed
                  </span>
                  <span className="t-line" {...reveal(6, 'type')}>
                    <span className="t-green">✔</span> typecheck
                  </span>
                  <span className="t-line" {...reveal(7, 'type')}>
                    <span className="t-green">✔</span> lint
                  </span>
                </pre>
              </div>
              <div className="prompts">
                {PROMPTS.map((p, i) => (
                  <div key={p.title} className="prompt card-dark" {...reveal(i + 1)}>
                    <div className="prompt-head">
                      <h3>{p.title}</h3>
                      <CopyButton text={p.text} />
                    </div>
                    <p>{p.text}</p>
                  </div>
                ))}
                <p className="prompts-more">
                  More ready-to-paste prompts in <code>CUSTOMIZING.md</code>: change country and currency, remove a feature, connect a backend, use a real AI model.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Get started */}
        <section className="section">
          <div className="wrap start">
            <div {...reveal()}>
              <p className="eyebrow">Get started</p>
              <h2>Running on your phone in two minutes.</h2>
              <p className="sub">Install Node.js and the Expo Go app, then:</p>
            </div>
            <pre className="terminal terminal-light" {...reveal(1)}>
              <span className="t-dim">$</span> git clone {SITE.repoUrl}{'\n'}
              <span className="t-dim">$</span> cd hoplo && npm install{'\n'}
              <span className="t-dim">$</span> npx expo start{'\n'}
              <span className="t-dim"># scan the QR code with Expo Go, or press w for the web</span>
            </pre>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section section-grey">
          <div className="wrap faq-wrap">
            <div className="section-head" {...reveal()}>
              <p className="eyebrow">FAQ</p>
              <h2>Questions</h2>
            </div>
            <div className="faq">
              {FAQ.map((f, i) => (
                <details key={f.q} {...reveal(i)}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section">
          <div className="wrap">
            <div className="contact" {...reveal(0, 'zoom')}>
              <div>
                <p className="eyebrow eyebrow-yellow">Custom builds</p>
                <h2>{CONTACT.title}</h2>
                <p className="sub">{CONTACT.body}</p>
                <ul className="contact-list">
                  {CONTACT.services.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="contact-card">
                <p className="contact-label">Contact us</p>
                <a className="contact-email" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}`}>
                  {CONTACT.email}
                </a>
                <div className="contact-actions">
                  <a className="btn btn-yellow" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}`}>
                    Email us <Arrow />
                  </a>
                  <CopyButton text={CONTACT.email} label="Copy email address" />
                </div>
                <p className="contact-note">Tell us about your business, your city and what you want changed.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="final">
          <div className="wrap final-inner" {...reveal()}>
            <h2>Ship your own delivery app.</h2>
            <div className="cta-row">
              <a className="btn btn-dark" href={SITE.repoUrl}>
                <GitHubIcon /> Fork on GitHub
              </a>
              <a className="btn btn-light" href={SITE.demoUrl} target="_blank" rel="noreferrer">
                Open the demo <Arrow />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div className="brand">
            <Logo size={22} />
            <span>{SITE.name}</span>
          </div>
          <p>
            {SITE.license} license · © 2026 {SITE.author}. A free template: sign-in, prices and deliveries are simulated.
          </p>
          <p>
            Want it customised? <a className="footer-link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </p>
          <p className="footer-credit">The visual style follows a courier app concept shared by another designer. All code and illustrations are original.</p>
        </div>
      </footer>
    </>
  );
}
