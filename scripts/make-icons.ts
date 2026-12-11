/**
 * npm run icons — app icons and the default Open Graph image, drawn from public/logo.svg.
 *   public/icons/icon-192.png, icon-512.png, apple-touch-icon.png (180)
 *   public/og.jpg (1200×630)
 * Run again after changing the logo or the accent colour.
 */
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');
const NIGHT = '#0D0C0A';
const PINK = '#E0468A';

async function logoPng(size: number) {
  const svg = await readFile(path.join(PUBLIC, 'logo.svg'));
  return sharp(svg, { density: Math.ceil((72 * size) / 134) + 10 })
    .resize(size, size)
    .png()
    .toBuffer();
}

function recordSvg(size: number) {
  const c = size / 2;
  const grooves = Array.from({ length: Math.floor((c * 0.96 - c * 0.36) / 3) }, (_, i) => {
    const r = c * 0.36 + i * 3;
    const tone = i % 3 === 0 ? '#1d1c1a' : i % 3 === 1 ? '#161514' : '#0b0b0a';
    return `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${tone}" stroke-width="1.6"/>`;
  }).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <circle cx="${c}" cy="${c}" r="${c}" fill="#050505"/>
    <circle cx="${c}" cy="${c}" r="${c * 0.96}" fill="#0b0b0a"/>
    ${grooves}
    <path d="M ${c} ${c} L ${c + c} ${c - c * 0.55} A ${c} ${c} 0 0 1 ${c + c * 0.62} ${c + c * 0.78} Z" fill="rgba(255,255,255,.05)"/>
  </svg>`);
}

async function icons() {
  await mkdir(path.join(PUBLIC, 'icons'), { recursive: true });
  for (const [name, size] of [
    ['icon-192.png', 192],
    ['icon-512.png', 512],
    ['apple-touch-icon.png', 180],
  ] as const) {
    const logo = await logoPng(Math.round(size * 0.78));
    await sharp({ create: { width: size, height: size, channels: 4, background: NIGHT } })
      .composite([{ input: logo, gravity: 'center' }])
      .png()
      .toFile(path.join(PUBLIC, 'icons', name));
  }
}

async function og() {
  const W = 1200;
  const H = 630;
  const recordSize = 760;
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="g" cx="78%" cy="40%" r="55%">
        <stop offset="0" stop-color="${PINK}" stop-opacity=".22"/>
        <stop offset=".62" stop-color="${PINK}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="${NIGHT}"/>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <g font-family="Impact, 'Arial Narrow', sans-serif" font-weight="400" fill="#F2EDE3">
      <text x="64" y="250" font-size="150" letter-spacing="2">LOST</text>
      <text x="64" y="395" font-size="150" letter-spacing="2" fill="none" stroke="#F2EDE3" stroke-width="3">ART</text>
      <text x="64" y="540" font-size="150" letter-spacing="2" fill="${PINK}">STORE</text>
    </g>
    <g font-family="'Space Mono', 'Courier New', monospace" font-size="20" fill="#A39C8E" letter-spacing="4">
      <text x="68" y="96">LPS · CDS · FILMS — KOSOVO</text>
    </g>
  </svg>`);
  const record = await sharp(recordSvg(recordSize)).png().toBuffer();
  const label = await logoPng(Math.round(recordSize * 0.37));
  const disc = await sharp(record)
    .composite([{ input: label, gravity: 'center' }])
    .png()
    .toBuffer();
  // the record hangs off the right edge: crop it to the visible part first
  const left = W - recordSize / 2 - 140;
  const top = Math.round((recordSize - H) / 2);
  const visible = await sharp(disc)
    .extract({ left: 0, top, width: W - left, height: H })
    .png()
    .toBuffer();
  await sharp(bg)
    .composite([{ input: visible, left, top: 0 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(PUBLIC, 'og.jpg'));
}

await icons();
await og();
console.log('icons + og.jpg written');
