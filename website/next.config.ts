import type { NextConfig } from 'next';
import { SITE } from './site.config';

// Stop a production deploy that would ship placeholder links. Local builds only warn.
const isProduction = process.env.VERCEL_ENV === 'production' || process.env.HOPLO_STRICT === '1';
const problems = [
  SITE.repoUrl.includes('YOUR-USERNAME') && 'repoUrl is still the placeholder: set NEXT_PUBLIC_REPO_URL or edit site.config.ts',
  SITE.url.startsWith('http://localhost') && 'url is localhost: set NEXT_PUBLIC_SITE_URL to the address the site will live at',
].filter(Boolean);
if (problems.length > 0 && process.argv.includes('build')) {
  const message = `\nHoplo website config:\n  - ${problems.join('\n  - ')}\n`;
  if (isProduction) throw new Error(message);
  console.warn(message);
}

const nextConfig: NextConfig = {
  // Build to plain HTML in out/, so any static host works (Vercel, Netlify, GitHub Pages, Cloudflare Pages).
  output: 'export',
  // /demo/ must stay a folder so its index.html (the app's web build) is served.
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  // The app's lockfile sits one folder up; this keeps the website a project of its own.
  turbopack: { root: __dirname },
};

export default nextConfig;
