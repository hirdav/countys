// Regenerates the app icon, the Android adaptive-icon layers, the splash art
// and the favicon from the mascot pictures in assets/mascot, along with the
// icons and the link-preview picture the web version serves from public/.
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
const site = resolve(root, 'public');
mkdirSync(images, { recursive: true });
mkdirSync(resolve(site, 'icons'), { recursive: true });

const headlineFont = `data:font/ttf;base64,${readFileSync(
  resolve(root, 'node_modules/@expo-google-fonts/inter-tight/600SemiBold/InterTight_600SemiBold.ttf')
).toString('base64')}`;

const mascot = (name) =>
  `data:image/webp;base64,${readFileSync(resolve(root, 'assets/mascot', `${name}.webp`)).toString('base64')}`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');

const art = await page.evaluate(
  async ({ peek, hello, headlineFont }) => {
    const load = (src) =>
      new Promise((done, fail) => {
        const image = new Image();
        image.onload = () => done(image);
        image.onerror = fail;
        image.src = src;
      });
    const [peekImage, helloImage] = await Promise.all([load(peek), load(hello)]);
    const face = new FontFace('Headline', `url(${headlineFont})`);
    document.fonts.add(await face.load());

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

    const scaled = (source, size) => {
      const c = canvas(size);
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(source, 0, 0, size, size);
      return c;
    };

    // A home-screen icon that may be cropped to any shape: the orange runs to
    // the edges and the face keeps to the middle, as on Android.
    const maskable = canvas(SIZE);
    maskable.getContext('2d').drawImage(background, 0, 0);
    maskable.getContext('2d').drawImage(foreground, 0, 0);

    // The picture shown when a link to the site is shared: 1200 x 630.
    const share = document.createElement('canvas');
    share.width = 1200;
    share.height = 630;
    {
      const g = share.getContext('2d');
      g.fillStyle = '#0C0C0C';
      g.fillRect(0, 0, 1200, 630);
      const glow = g.createRadialGradient(900, 420, 0, 900, 420, 520);
      glow.addColorStop(0, 'rgba(244,96,28,0.62)');
      glow.addColorStop(1, 'rgba(244,96,28,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, 1200, 630);

      const height = 520;
      const width = (height * helloImage.width) / helloImage.height;
      g.drawImage(helloImage, 900 - width / 2, 630 - height - 30, width, height);

      g.save();
      g.beginPath();
      g.roundRect(84, 84, 76, 76, 24);
      g.clip();
      g.drawImage(icon, 84, 84, 76, 76);
      g.restore();

      g.textBaseline = 'alphabetic';
      g.font = '600 44px Headline';
      g.fillStyle = '#FFFFFF';
      g.fillText('Countys', 182, 138);

      g.font = '600 92px Headline';
      g.letterSpacing = '-3px';
      g.fillText('Count your pages.', 80, 350);
      g.fillStyle = '#727272';
      g.fillText('Keep your place.', 80, 452);
    }

    const png = (c) => c.toDataURL('image/png').split(',')[1];
    return {
      app: {
        'icon.png': png(icon),
        'android-icon-background.png': png(background),
        'android-icon-foreground.png': png(foreground),
        'android-icon-monochrome.png': png(monochrome),
        'splash-icon.png': png(splash),
        'favicon.png': png(favicon),
      },
      web: {
        'icons/icon-192.png': png(scaled(icon, 192)),
        'icons/icon-512.png': png(scaled(icon, 512)),
        'icons/maskable-512.png': png(scaled(maskable, 512)),
        'icons/apple-touch-icon.png': png(scaled(icon, 180)),
        // a photograph-like picture, so JPEG keeps it a tenth of the size
        'og.jpg': share.toDataURL('image/jpeg', 0.88).split(',')[1],
      },
    };
  },
  { peek: mascot('peek'), hello: mascot('hello'), headlineFont }
);

for (const [folder, files] of [
  [images, art.app],
  [site, art.web],
]) {
  for (const [name, base64] of Object.entries(files)) {
    writeFileSync(resolve(folder, name), Buffer.from(base64, 'base64'));
    console.log('wrote', name);
  }
}

await browser.close();
