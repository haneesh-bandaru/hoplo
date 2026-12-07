# Hoplo website

The product site for Hoplo: a landing page, the highlight video and a live demo of the app running in the browser. Built with Next.js and exported as plain static files.

Everything the site needs is inside this folder, including the video and the live demo build, so you can deploy `website/` on its own.

## Folder structure

```
website/
  app/                  Pages, styles and metadata files
    page.tsx            The landing page
    not-found.tsx       The 404 page
    layout.tsx          Fonts, share previews (Open Graph, X), canonical link
    robots.ts, sitemap.ts, manifest.ts   Built into robots.txt, sitemap.xml, manifest.webmanifest
    icon.png, apple-icon.png             Browser and home screen icons
    globals.css         All styles and animations
  components/           Interactive parts (tabs, video, demo) and motion (reveals, parallax)
  public/
    video/              hoplo-highlight.mp4 and its poster, rendered by video/
    screens/            Phone screenshots (720 px wide WebP)
    demo/               The app's web build, made by npm run demo
    og.png              Share preview image (1200 x 675)
    _headers            Security and cache headers for Netlify and Cloudflare Pages
  video/                Remotion project that renders the video, the poster and og.png
  site.config.ts        Every word, link and list on the site
  vercel.json           Build settings, security and cache headers for Vercel
  .env.example          The two settings a production build needs
```

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # static site in out/
npm start         # serves out/ like production, at http://localhost:3000
```

Use `npm start` rather than a plain file server to check a build: it serves the live demo's screens the way the hosts below do.

## Before you publish

Set two values, in `.env.local` or in your host's project settings (see `.env.example`):

| Setting | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The site's address, for share previews, the sitemap and canonical links. On Vercel it defaults to the project's production domain. |
| `NEXT_PUBLIC_REPO_URL` | Your fork on GitHub. Every GitHub button links here. |

A local build only warns while these are missing. A Vercel production build stops, so the site never goes live with placeholder links. Set `HOPLO_STRICT=1` to get the same check on other hosts.

## Make it yours

| To change | Edit |
| --- | --- |
| Words, links, features, FAQ, prompts | `site.config.ts` |
| Colours and spacing | `app/globals.css` (the variables at the top) |
| Sections and layout | `app/page.tsx` |
| Screenshots | `public/screens/*.webp` |
| The video | `video/` (see below) |

## Live demo

The live demo is the app's own web build, committed in `public/demo/`. After you change the app, rebuild it from this folder:

```bash
npm install --prefix ..   # once, installs the app
npm run demo
```

`npm run demo` runs `expo export -p web` in the app with `EXPO_BASE_URL=/demo` (read by `../app.config.js`), so the app works from `/demo/`. The page loads it in a phone frame only when a visitor taps **Start the live demo**. Everything stays in the visitor's browser. `robots.txt` keeps search engines out of `/demo/`.

The demo is a single-page app with one real file, `demo/index.html`. So that reloading a screen such as `/demo/home` works, `vercel.json` rewrites every `/demo/...` address to that file. On hosts without the rewrite, the 404 page sends visitors back to `/demo/`.

If your host serves the site from a sub-path, change `EXPO_BASE_URL` in the `demo` script and `demoUrl` in `site.config.ts` to match.

## Video

The highlight video is made with [Remotion](https://www.remotion.dev) in `video/`. The rendered files are committed in `public/video/` and `public/og.png`, so you only need this to change the video.

```bash
cd video
npm install
npm run dev       # preview and edit in Remotion Studio
npm run render    # writes public/video/hoplo-highlight.mp4, its poster and public/og.png
```

Scenes are in `video/src/scenes.tsx` and the order and timing in `video/src/Composition.tsx`. If you change the screenshots, run `npm run screens` first. Remotion has its own license: free for individuals and companies of up to 3 people, otherwise see remotion.dev/license.

## Deploy

- **Vercel**: import the repository, set the root directory to `website` and add the two settings above. `vercel.json` does the rest.
- **Netlify or Cloudflare Pages**: base directory `website`, build command `npm ci && npm run build`, publish directory `website/out`. `public/_headers` sets the headers.
- **GitHub Pages or any other static host**: run `npm run build` and upload `out/`. Serve `404.html` for missing pages.
