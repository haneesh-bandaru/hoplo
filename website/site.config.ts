// All the words, links and screenshots on the website live here.
// To change the site for your fork, edit this file first. Layout and styles are in app/.

/**
 * The site's public address, used for share previews, the sitemap and canonical links.
 * Set NEXT_PUBLIC_SITE_URL when you build (see .env.example). On Vercel it falls back to the project's production domain.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const SITE = {
  name: 'Hoplo',
  title: 'Hoplo: an open-source parcel delivery app',
  description:
    'A free, open-source delivery app for customers, sellers and delivery partners. Built with Expo and React Native. Fork it, give it to your AI agent and make it yours.',
  url: siteUrl.replace(/\/$/, ''),
  /** Your GitHub repository. Set NEXT_PUBLIC_REPO_URL, or replace the fallback. A production build stops while it is still the placeholder. */
  repoUrl: process.env.NEXT_PUBLIC_REPO_URL ?? 'https://github.com/haneesh-bandaru/hoplo',
  /** Where the web build of the app is served. `npm run demo` builds it there. */
  demoUrl: '/demo/',
  /** Rendered by video/ (`npm run render` there writes both files into public/video/). */
  video: { src: '/video/hoplo-highlight.mp4', poster: '/video/hoplo-highlight-poster.jpg', width: 1920, height: 1080, seconds: 30 },
  /** Share preview image, 1200 x 675. Also rendered by video/. */
  ogImage: { src: '/og.png', width: 1200, height: 675 },
  keywords: ['delivery app', 'courier app', 'parcel tracking', 'Expo', 'React Native', 'open source', 'logistics template'],
  license: 'MIT',
  author: 'Haneesh Bandaru',
};

export const HERO = {
  eyebrow: 'Free and open source · MIT',
  title: 'The delivery app you can make your own.',
  lead:
    'Hoplo books, ships and tracks parcels for customers, sellers and delivery partners, all in one app. Fork it, change four config files or ask your AI agent to, and launch it under your brand.',
  /** The three small cards floating around the phones. */
  chips: { scan: 'Arrived at Bengaluru hub', cod: '₹649', awb: 'AWB 1490038274309' },
};

export type Role = { id: string; name: string; tagline: string; screen: string; points: string[] };

export const ROLES: Role[] = [
  {
    id: 'customer',
    name: 'Customer',
    tagline: 'Send across town or across the country.',
    screen: '/screens/home.webp',
    points: [
      'Same-day Express within the city, or Standard to any pincode',
      'Prices with freight, cash on delivery fee and GST before you book',
      'Every hub scan, then a live map with the stops before yours',
      'Book in plain words with Ask AI',
    ],
  },
  {
    id: 'seller',
    name: 'Seller',
    tagline: 'Ship your orders in one go.',
    screen: '/screens/seller.webp',
    points: [
      'Dashboard with parcels on the way, cash still to come and returns',
      'Prepaid or cash on delivery for every shipment',
      'Bulk upload: paste a sheet, every row is checked before booking',
      'Failed deliveries come back to you automatically after two tries',
    ],
  },
  {
    id: 'partner',
    name: 'Delivery partner',
    tagline: 'A clear route for the day.',
    screen: '/screens/route.webp',
    points: [
      "Today's drops in order, with cash collected and pay so far",
      'OTP check and a cash collected tick at every door',
      "Couldn't deliver? Pick a reason and see what happens next",
      'On-demand jobs with a pickup checklist and proof of delivery',
    ],
  },
];

export const FEATURES = [
  { title: 'Airway bill tracking', body: 'Each Standard parcel gets an AWB number and moves through origin, transit and destination hubs.' },
  { title: 'Pincode check', body: 'Type a pincode to see the area, the zone, the price and the expected delivery date.' },
  { title: 'Cash on delivery', body: 'COD fee, amount to keep ready, cash collected at the door and deposited at the hub.' },
  { title: 'Returns and RTO', body: 'Customers request returns. Refused or undeliverable parcels go back to the seller.' },
  { title: 'Scripted assistant', body: 'Ask AI and Chat work offline with a small parser, ready to swap for a real model.' },
  { title: 'Works offline', body: 'Everything is saved on the device. No server, no account, nothing to set up.' },
  { title: 'iOS, Android and web', body: 'One Expo codebase. Run it in Expo Go on your phone or in the browser.' },
  { title: 'Tested', body: '81 unit tests and a config check that tells you what to fix after an edit.' },
];

export const DELIVERY = [
  {
    name: 'Express',
    when: 'Same day',
    body: 'Door to door within the city. A rider picks it up and takes it straight there, with a live map and a delivery code.',
    screen: '/screens/live-map.webp',
  },
  {
    name: 'Standard',
    when: '1 to 8 days',
    body: 'Anywhere in India. An airway bill number, a scan at every hub, and a live map with the stops before yours once it is out for delivery.',
    screen: '/screens/drop-map.webp',
  },
];

export const CONFIG_FILES = [
  { file: 'brand.ts', what: 'App name, assistant name, demo people' },
  { file: 'market.ts', what: 'Country, currency, postal codes, home city' },
  { file: 'rates.ts', what: 'Prices, zones, COD fee, tax, driver pay' },
  { file: 'samples.ts', what: 'The demo orders, drops and bulk sheet' },
];

export const PROMPTS = [
  {
    title: 'Rebrand',
    text: 'Rebrand this app as "Parcelo". Use #0A7CFF as the accent colour. Follow AGENTS.md and run npm run check.',
  },
  {
    title: 'Move to your city',
    text: 'Make this app work in Nairobi, Kenya. Add 15 real postal codes and local sample names. Follow AGENTS.md and run npm run check.',
  },
  {
    title: 'Set your prices',
    text: 'Set same-day bike prices to 50 + 12 per km and drivers keep 85%. Update src/config/rates.ts and the price tests.',
  },
];

/** The moving strip of parcel updates under the hero. */
export const TICKER = [
  'Picked up in Indiranagar',
  'Arrived at Bengaluru hub',
  'Out for delivery · 2 stops before yours',
  'Delivered with OTP',
  'Bulk sheet booked · 24 parcels',
  'Cash on delivery ₹649 collected',
  'In transit to Mumbai',
  'Rescheduled for tomorrow',
];

export const STACK = ['Expo SDK 58', 'React Native', 'TypeScript', 'Expo Router', 'Reanimated', 'MIT license'];

/** The "want it customised?" section. Set email to your own address, or remove CONTACT from app/page.tsx. */
export const CONTACT = {
  email: 'me@haneesh.dev',
  subject: 'Customising Hoplo for my business',
  title: 'Want Hoplo built your way?',
  body: "Don't have time to change it yourself? Tell us what you need and we'll customise Hoplo for your business, from a new look to a version ready for the app stores.",
  services: ['Your brand and colours', 'Your city, prices and zones', 'A real backend and sign-in', 'Payments and maps', 'App Store and Play Store release'],
};

export const FAQ = [
  {
    q: 'Is Hoplo a real delivery service?',
    a: 'No. It is an app template. Sign-in, agents, prices and pincodes are simulated on the device, nothing is sent to a server and no payment is taken.',
  },
  {
    q: 'Can I use it for my business?',
    a: 'Yes. The MIT license lets you use, change and sell it, including commercially. Keep the copyright notice.',
  },
  {
    q: 'How do I make it mine?',
    a: 'Edit the four files in src/config. Or open the project in Claude Code, Codex, Cursor or Copilot and paste a prompt from CUSTOMIZING.md. AGENTS.md tells the agent where everything is.',
  },
  {
    q: 'What do I need to run it?',
    a: 'Node.js and the Expo Go app on your phone, or a browser. Run npm install, then npx expo start.',
  },
  {
    q: 'How do I connect a real backend?',
    a: 'AGENTS.md has a table of every simulated part and the one place to swap in a real one: sign-in, orders, hub scans, maps and the assistant.',
  },
];
