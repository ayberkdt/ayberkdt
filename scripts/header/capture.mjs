// Render the Sunumatik orbiter with a local portfolio checkout, without a web server.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';

const [site, work] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage();
  const root = resolve(site, 'public/vendor/sunumatik');
  const html = '<script type="importmap">{"imports":{"three":"/presets/moon_advanced/vendor/three.module.min.js"}}</script><body><script type="module" src="/sat.mjs"></script>';
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const file = resolve(root, '.' + url.pathname);
    if (url.hostname !== 'render.test' || !file.startsWith(root + sep)) return route.abort();
    if (url.pathname === '/index.html') return route.fulfill({ contentType: 'text/html', body: html });
    if (url.pathname === '/sat.mjs') return route.fulfill({
      body: readFileSync(new URL('orbiter.mjs', import.meta.url)), contentType: 'application/javascript'
    });
    if (!existsSync(file)) return route.abort();
    return route.fulfill({ path: file, contentType: 'application/javascript' });
  });
  page.on('pageerror', e => console.error(e.message));
  await page.goto('http://render.test/index.html');
  await page.waitForFunction(() => window.ready);
  for (let i = 0; i < 192; ++i) {
    const frame = await page.evaluate(phase => window.frame(phase), i / 192);
    writeFileSync(join(work, 'sat-' + String(i).padStart(3, '0') + '.png'), Buffer.from(frame,'base64'));
    if (i % 48 === 0) console.log('Frame',i);
  }
} finally {
  await browser.close();
}
