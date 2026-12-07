import type { Metadata, Viewport } from 'next';
import { Karla, JetBrains_Mono } from 'next/font/google';
import { SITE } from '@/site.config';
import './globals.css';

const karla = Karla({ variable: '--font-karla', subsets: ['latin'], display: 'swap' });
const mono = JetBrains_Mono({ variable: '--font-mono', subsets: ['latin'], display: 'swap' });

const ogImage = { url: SITE.ogImage.src, width: SITE.ogImage.width, height: SITE.ogImage.height, alt: SITE.title };

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  keywords: SITE.keywords,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: 'en_IN',
    images: [ogImage],
    videos: [{ url: `${SITE.url}${SITE.video.src}`, width: SITE.video.width, height: SITE.video.height, type: 'video/mp4' }],
  },
  twitter: { card: 'summary_large_image', title: SITE.title, description: SITE.description, images: [ogImage] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: '#FFC72C', colorScheme: 'light' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${karla.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
