import { Arrow, GitHubIcon, Logo, Phone } from '@/components/bits';
import { CopyButton, HighlightVideo, RoleTabs } from '@/components/interactive';
import { CONFIG_FILES, CONTACT, DELIVERY, FAQ, HERO, PROMPTS, ROLES, SITE, STACK, WALKTHROUGH } from '@/site.config';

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
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="brand" aria-label={`${SITE.name} home`}>
            <Logo />
            <span>{SITE.name}</span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            <a href="#demo">Walkthrough</a>
            <a href="#features">Features</a>
            <a href="#agents">Customize</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="btn btn-dark btn-small" href={SITE.repoUrl}>
            <GitHubIcon /> GitHub
          </a>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">{HERO.eyebrow}</p>
              <h1>{HERO.title}</h1>
              <p className="lead">{HERO.lead}</p>
              <div className="cta-row">
                <a className="btn btn-dark" href={SITE.demoUrl}>
                  Try the demo <Arrow />
                </a>
                <a className="hero-secondary" href={SITE.repoUrl}>View the source</a>
              </div>
              <p className="hero-note">{HERO.note}</p>
            </div>
            <div className="hero-art">
              <div className="layer layer-back">
                <Phone src="/screens/home.webp" alt="Hoplo customer home screen" className="hero-phone-back" />
              </div>
              <div className="layer layer-front">
                <Phone src="/screens/tracking.webp" alt="Tracking screen for sample parcel HP-4820" priority className="hero-phone" />
              </div>
              <div className="hero-slip">
                <span>{HERO.artworkLabel}</span>
                <strong>{HERO.status}</strong>
                <span>{HERO.amount} cash on delivery</span>
              </div>
            </div>
          </div>
        </section>

        <section id="demo" className="section walkthrough" aria-labelledby="demo-title">
          <div className="wrap">
            <div className="demo-inner">
              <div>
                <p className="eyebrow">Guided walkthrough</p>
                <h2 id="demo-title">{WALKTHROUGH.title}</h2>
                <p className="sub">{WALKTHROUGH.intro}</p>
                <div className="cta-row">
                  <a className="btn btn-dark" href={SITE.demoUrl}>{WALKTHROUGH.demoCta} <Arrow /></a>
                </div>
                <p className="hero-note">{WALKTHROUGH.hint}</p>
              </div>
              <div className="parcel-ticket">
                <ol className="handoff">
                  {WALKTHROUGH.stages.map((stage, index) => (
                    <li key={stage.title}>
                      <span className="handoff-number" aria-hidden="true">{index + 1}</span>
                      <span className="handoff-role">{stage.role}</span>
                      <h3>{stage.title}</h3>
                      <p>{stage.body}</p>
                    </li>
                  ))}
                </ol>
                <div className="ticket-result">
                  <div><span>{WALKTHROUGH.receiptLabel}</span><strong>{WALKTHROUGH.receiptStatus}</strong></div>
                  <span>{WALKTHROUGH.receiptAmount}</span>
                </div>
              </div>
            </div>
            <aside className="contact-strip">
              <div><h3>{CONTACT.title}</h3><p>{CONTACT.body}</p></div>
              <a className="btn btn-light" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}`}>{CONTACT.cta} <Arrow /></a>
            </aside>
          </div>
        </section>

        {/* Roles */}
        <section id="features" className="section">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Three apps in one</p>
              <h2>Track, collect and ship in one app.</h2>
              <p className="sub">See what the customer, seller and rider each need to get a parcel delivered.</p>
            </div>
            <div>
              <RoleTabs roles={ROLES} />
            </div>
          </div>
        </section>

        {/* Delivery types */}
        <section className="section section-grey">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Two ways to deliver</p>
              <h2>Same-day in the city. Days to anywhere.</h2>
            </div>
            <div className="delivery">
              {DELIVERY.map((d) => (
                <article key={d.name} className="card delivery-card">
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

        {/* Video */}
        <section id="video" className="section section-ink">
          <div className="wrap">
            <div className="section-head center">
              <p className="eyebrow eyebrow-yellow">Watch</p>
              <h2>One app, three people, one parcel.</h2>
              <p className="sub">A customer books it, a seller ships it, a delivery partner brings it to the door. See it in under a minute.</p>
            </div>
            <div>
              <HighlightVideo src={SITE.video.src} poster={SITE.video.poster} />
            </div>
          </div>
        </section>

        {/* For AI agents */}
        <section id="agents" className="section section-ink">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow eyebrow-yellow">Built for AI agents</p>
              <h2>Make it yours with four config files.</h2>
              <p className="sub">
                Most changes are data in four config files. <code>AGENTS.md</code> gives Claude Code, Codex, Cursor and Copilot the project map and the rules, and
                <code>npm run check</code> tells them when something no longer fits.
              </p>
            </div>
            <div className="agents">
              <div className="files card-dark">
                <p className="files-path">src/config/</p>
                <ul>
                  {CONFIG_FILES.map((f) => (
                    <li key={f.file}>
                      <code>{f.file}</code>
                      <span>{f.what}</span>
                    </li>
                  ))}
                </ul>
                <p className="dev-readme">
                  <a href={SITE.repoUrl}>Read the setup and customization guide on GitHub <Arrow /></a>
                </p>
              </div>
              <div className="prompts">
                {PROMPTS.map((p) => (
                  <div key={p.title} className="prompt card-dark">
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
            <div>
              <p className="eyebrow">Get started</p>
              <h2>Run Hoplo on your phone.</h2>
              <p className="sub">Install Node.js and the Expo Go app, then:</p>
              <ul className="stack" aria-label="Built with">{STACK.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <pre className="terminal terminal-light">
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
            <div className="section-head">
              <p className="eyebrow">FAQ</p>
              <h2>Questions</h2>
            </div>
            <div className="faq">
              {FAQ.map((f) => (
                <details key={f.q}>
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
            <div className="contact">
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
                <p className="contact-label">Talk to Haneesh</p>
                <a className="contact-email" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}`}>
                  {CONTACT.email}
                </a>
                <div className="contact-actions">
                  <a className="btn btn-yellow" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}`}>
                    Email Haneesh <Arrow />
                  </a>
                  <CopyButton text={CONTACT.email} label="Copy email address" />
                </div>
                <p className="contact-note">Tell me where you deliver and what you want to change.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="final">
          <div className="wrap final-inner">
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
