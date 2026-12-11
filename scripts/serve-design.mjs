// Dev-only static server for the original Claude Design boards (visual reference).
// npm run design  ->  http://localhost:5180
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'design-reference');
const boards = {
  '/home-desktop': '_unpacked/98506367-93e8-4461-b5a7-28fc9f566707.html',
  '/product-desktop': '_unpacked/863c3586-d6c9-41e3-bd0b-497a7d7d4912.html',
  '/home-mobile': '_unpacked/6052e143-87b0-4a45-9210-bbfe995732e3.html',
  '/': 'Lost_Art_Store_original_bundle.html',
};
const types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
const port = Number(process.env.PORT ?? 5180);

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const rel = boards[url.pathname] ?? url.pathname.replace(/^\/+/, '');
    const file = path.resolve(root, rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () =>
    console.log(`Design boards on http://localhost:${port}  (/home-desktop /product-desktop /home-mobile)`),
  );
