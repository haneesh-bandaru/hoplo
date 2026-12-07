// Serves the built site in out/ the way production hosts do (vercel.json), with no extra packages:
// folders serve their index.html, unknown /demo/ paths serve the demo app, anything else gets 404.html.
// Run `npm run build` first, then `npm start`. PORT changes the port (default 3000).
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'out');
const port = Number(process.env.PORT ?? 3000);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

const fileAt = (path) => {
  try {
    const stat = statSync(path);
    if (stat.isFile()) return { path, stat };
    if (stat.isDirectory()) return fileAt(join(path, 'index.html'));
  } catch {}
  return null;
};

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const safe = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let status = 200;
  let file = fileAt(join(root, safe));
  if (!file && url.pathname.startsWith('/demo/')) file = fileAt(join(root, 'demo', 'index.html'));
  if (!file) {
    status = 404;
    file = fileAt(join(root, '404.html'));
  }
  if (!file) {
    res.writeHead(404).end('Not found. Run npm run build first.');
    return;
  }
  const type = types[extname(file.path)] ?? 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
  if (range && status === 200) {
    // Byte ranges let browsers seek in the video.
    const size = file.stat.size;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    createReadStream(file.path, { start, end }).pipe(res);
    return;
  }
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': file.stat.size, 'Accept-Ranges': 'bytes' });
  if (req.method === 'HEAD') res.end();
  else createReadStream(file.path).pipe(res);
}).listen(port, () => console.log(`Hoplo website: http://localhost:${port}`));
