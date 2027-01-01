// Regenerates the app icon, the Android adaptive-icon layers, the splash art
// and the favicon from the mascot pictures in assets/mascot.
//
//   node scripts/generate-assets.mjs
//
// Needs Playwright with a Chromium build on the machine. It is only a tool for
// this script, not an app dependency, so it is loaded with require(): a global
// install works when NODE_PATH points at it (NODE_PATH=$(npm root -g)).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const images = resolve(root, 'assets/images');
mkdirSync(images, { recursive: true });

const mascot = (name) =>
  `data:image/webp;base64,${readFileSync(resolve(root, 'assets/mascot', `${name}.webp`)).toString('base64')}`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

const art = await page.evaluate(
  async ({ peek, hello }) => {
    const load = (src) =>
      new Promise((done, fail) => {
        const image = new Image();
        image.onload = () => done(image);
        image.onerror = fail;
        image.src = src;
      });
    const [peekImage, helloImage] = await Promise.all([load(peek), load(hello)]);

    const canvas = (size) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      return c;
    };

    /** The safety-orange field, lit from below like the buttons in the app. */
    const orange = (g, size) => {
      const fall = g.createLinearGradient(0, 0, size * 0.4, size);
      fall.addColorStop(0, '#FF8A3D');
      fall.addColorStop(0.5, '#F4601C');
      fall.addColorStop(1, '#E2300A');
      g.fillStyle = fall;
      g.fillRect(0, 0, size, size);
      const glow = g.createRadialGradient(size / 2, size * 0.66, 0, size / 2, size * 0.66, size * 0.62);
      glow.addColorStop(0, 'rgba(255,224,178,0.6)');
      glow.addColorStop(1, 'rgba(255,224,178,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, size, size);
    };

    /** The beaver looking over an edge: centred, `width` wide, its flat bottom on `bottom`. */
    const peeking = (g, size, width, bottom) => {
      const height = (width * peekImage.height) / peekImage.width;
      g.drawImage(peekImage, (size - width) / 2, bottom - height, width, height);
    };

    const SIZE = 1024;

    const icon = canvas(SIZE);
    orange(icon.getContext('2d'), SIZE);
    peeking(icon.getContext('2d'), SIZE, 900, SIZE);

    const background = canvas(SIZE);
    orange(background.getContext('2d'), SIZE);

    // Launchers only show the middle two thirds of an adaptive icon, under a
    // mask of their own choosing, so the face has to sit well inside that.
    const foreground = canvas(SIZE);
    peeking(foreground.getContext('2d'), SIZE, 610, 846);

    // Themed icons use only the alpha channel: keep the light fur as a solid
    // shape and knock the dark features (eyes, nose, ears, paws) out of it.
    const monochrome = canvas(SIZE);
    {
      const g = monochrome.getContext('2d');
      peeking(g, SIZE, 610, 846);
      const pixels = g.getImageData(0, 0, SIZE, SIZE);
      const d = pixels.data;
      for (let i = 0; i < d.length; i += 4) {
        const light = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const keep = Math.min(1, Math.max(0, (light - 0.3) / 0.12));
        d[i] = d[i + 1] = d[i + 2] = 255;
        d[i + 3] = Math.round(d[i + 3] * keep);
      }
      g.putImageData(pixels, 0, 0);
    }

    // The splash shows the whole beaver, waving, on the app's black page.
    const splash = canvas(SIZE);
    {
      const height = 900;
      const width = (height * helloImage.width) / helloImage.height;
      splash.getContext('2d').drawImage(helloImage, (SIZE - width) / 2, (SIZE - height) / 2, width, height);
    }

    const favicon = canvas(96);
    favicon.getContext('2d').drawImage(icon, 0, 0, 96, 96);

    const png = (c) => c.toDataURL('image/png').split(',')[1];
    return {
      'icon.png': png(icon),
      'android-icon-background.png': png(background),
      'android-icon-foreground.png': png(foreground),
      'android-icon-monochrome.png': png(monochrome),
      'splash-icon.png': png(splash),
      'favicon.png': png(favicon),
    };
  },
  { peek: mascot('peek'), hello: mascot('hello') }
);

for (const [name, base64] of Object.entries(art)) {
  writeFileSync(resolve(images, name), Buffer.from(base64, 'base64'));
  console.log('wrote', name);
}

await browser.close();
