import Link from 'next/link';
import { Arrow, Logo } from '@/components/bits';
import { SITE } from '@/site.config';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="not-found">
      {/* The live demo is a single-page app with one real file. On hosts without a rewrite, reloading one of its screens
          lands here: send the visitor back into the demo instead of showing a 404. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `if(location.pathname.indexOf(${JSON.stringify(SITE.demoUrl)})===0&&location.pathname!==${JSON.stringify(SITE.demoUrl)})location.replace(${JSON.stringify(SITE.demoUrl)})`,
        }}
      />
      <div className="wrap not-found-inner">
        <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
          <Logo /> <span>{SITE.name}</span>
        </Link>
        <p className="eyebrow">404 · Address not found</p>
        <h1>This parcel took a wrong turn.</h1>
        <p className="lead">The page you were looking for isn&apos;t here. It may have moved, or the link may be wrong.</p>
        <div className="cta-row">
          <Link className="btn btn-dark" href="/">
            Back to the home page <Arrow />
          </Link>
          <a className="btn btn-light" href={SITE.demoUrl}>
            Open the live demo
          </a>
        </div>
      </div>
    </main>
  );
}
