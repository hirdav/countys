// Regenerates the app icon, splash art and the paper / wood textures.
//
//   node scripts/generate-assets.mjs
//
// Needs Playwright with a Chromium build on the machine. It is only a tool for
// this script, not an app dependency, so it is loaded with require(): a global
// install works when NODE_PATH points at it (NODE_PATH=$(npm root -g)).
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const images = resolve(root, 'assets/images');
const textures = resolve(root, 'assets/textures');
mkdirSync(images, { recursive: true });
mkdirSync(textures, { recursive: true });

const C = {
  ink: '#1C1A17',
  paper: '#F6EFDD',
  paperDeep: '#E9DDBF',
  wood: '#9A4A28',
  woodDark: '#7C3A1E',
  green: '#1F7A4F',
  greenDark: '#155C3A',
  yellow: '#F5CB3C',
  blue: '#2E5BD4',
  red: '#E8472C',
};

/** The diary itself: a green hardback seen from the front, ribbons hanging out of the pages. */
function book({ mono = false } = {}) {
  const ink = mono ? '#FFFFFF' : C.ink;
  const fill = (c) => (mono ? 'none' : c);
  const sw = 26;
  return `
  <g stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">
    <!-- ribbons, behind the book -->
    <path d="M438 760 V968 L476 930 L514 968 V760 Z" fill="${fill(C.yellow)}"/>
    <path d="M590 760 V1010 L630 968 L670 1010 V760 Z" fill="${fill(C.red)}"/>
    <!-- back cover + page block -->
    <rect x="212" y="150" width="600" height="690" rx="40" fill="${fill(C.greenDark)}"/>
    <rect x="262" y="700" width="524" height="106" rx="10" fill="${fill(C.paper)}"/>
    <path d="M286 740 H770 M286 772 H770" stroke-width="10" />
    <!-- front cover -->
    <rect x="212" y="130" width="600" height="610" rx="40" fill="${fill(C.green)}"/>
    <path d="M300 136 V734" />
    <!-- label -->
    <rect x="390" y="250" width="330" height="190" rx="18" fill="${fill(C.paper)}"/>
    <path d="M440 318 H670 M440 374 H600" stroke-width="20"/>
  </g>`;
}

function grain(seed, count, w, h) {
  // deterministic pseudo-random so regenerated art does not churn in git
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let out = '';
  for (let i = 0; i < count; i++) {
    const y = 40 + rnd() * (h - 80);
    const a = 6 + rnd() * 16;
    const k = 1 + Math.floor(rnd() * 2);
    const ph = rnd() * Math.PI * 2;
    let d = '';
    for (let x = -20; x <= w + 20; x += 24) {
      const yy = y + a * Math.sin((2 * Math.PI * k * x) / w + ph);
      d += `${x === -20 ? 'M' : 'L'}${x} ${yy.toFixed(1)} `;
    }
    out += `<path d="${d}" fill="none" stroke="${C.woodDark}" stroke-width="${(3 + rnd() * 5).toFixed(1)}" opacity="${(0.45 + rnd() * 0.4).toFixed(2)}"/>`;
  }
  return out;
}

const svg = (inner, size = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${inner}</svg>`;

const woodBg = `<rect width="1024" height="1024" fill="${C.wood}"/>${grain(7, 22, 1024, 1024)}`;
const centred = (inner, scale) =>
  `<g transform="translate(512 512) scale(${scale}) translate(-512 -570) rotate(-6 512 570)">${inner}</g>`;

const art = {
  'icon.png': { size: 1024, svg: svg(woodBg + centred(book(), 0.86)) },
  'android-icon-background.png': { size: 1024, svg: svg(woodBg) },
  'android-icon-foreground.png': { size: 1024, svg: svg(centred(book(), 0.5)), transparent: true },
  'android-icon-monochrome.png': { size: 1024, svg: svg(centred(book({ mono: true }), 0.5)), transparent: true },
  'splash-icon.png': { size: 1024, svg: svg(centred(book(), 0.8)), transparent: true },
  'favicon.png': { size: 96, svg: svg(woodBg + centred(book(), 0.86), 96) },
};

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

for (const [name, a] of Object.entries(art)) {
  await page.setViewportSize({ width: a.size, height: a.size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${a.svg}</body></html>`
  );
  await page.screenshot({
    path: resolve(images, name),
    omitBackground: !!a.transparent,
    clip: { x: 0, y: 0, width: a.size, height: a.size },
  });
  console.log('wrote', name);
}

// --- textures -------------------------------------------------------------
await page.setContent('<html><body></body></html>');

const textureData = await page.evaluate((C) => {
  const make = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    return c.toDataURL('image/png');
  };
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // Fine speckle that sits on top of any flat colour to make it read as paper / print.
  const paper = make(256, 256, (g, w, h) => {
    const r = rng(11);
    const img = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = r();
      const dark = v < 0.5;
      const strength = Math.pow(r(), 2.2);
      img.data[i * 4] = dark ? 40 : 255;
      img.data[i * 4 + 1] = dark ? 30 : 250;
      img.data[i * 4 + 2] = dark ? 20 : 235;
      img.data[i * 4 + 3] = Math.round(strength * (dark ? 46 : 38));
    }
    g.putImageData(img, 0, 0);
    // a few longer paper fibres
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(60,45,25,${0.03 + r() * 0.05})`;
      g.lineWidth = 0.6 + r() * 0.5;
      g.beginPath();
      const x = r() * w;
      const y = r() * h;
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 22, y + (r() - 0.5) * 22);
      g.stroke();
    }
  });

  // Desk: flat brown with wavy grain. Every line closes on itself horizontally so the tile repeats.
  const wood = make(512, 384, (g, w, h) => {
    const r = rng(23);
    g.fillStyle = C.wood;
    g.fillRect(0, 0, w, h);
    const lines = 30;
    for (let i = 0; i < lines; i++) {
      const y0 = ((i + 0.5) / lines) * h + (r() - 0.5) * 5;
      const amp = 1.5 + r() * 3.5;
      const k = 1 + Math.floor(r() * 3);
      const ph = r() * Math.PI * 2;
      const light = r() < 0.16;
      g.strokeStyle = light ? 'rgba(196,112,66,0.5)' : `rgba(110,48,22,${0.35 + r() * 0.45})`;
      g.lineWidth = 0.8 + r() * 1.8;
      g.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = y0 + amp * Math.sin((2 * Math.PI * k * x) / w + ph);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    const img = g.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++) {
      const n = (r() - 0.5) * 14;
      img.data[i * 4] += n;
      img.data[i * 4 + 1] += n;
      img.data[i * 4 + 2] += n;
    }
    g.putImageData(img, 0, 0);
  });

  return { 'paper-grain.png': paper, 'wood.png': wood };
}, C);

for (const [name, dataUrl] of Object.entries(textureData)) {
  writeFileSync(resolve(textures, name), Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log('wrote', name);
}

await browser.close();
