// Usage: node scripts/shoot.mjs <a|b|c> [route ...]
// Starts a Vite dev server for prototypes/<id>, opens each hash route in headless Edge,
// and writes PNGs to prototypes/<id>/shots/. Routes default to "#/".
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const [id, ...routes] = process.argv.slice(2);
if (!id) { console.error('usage: node scripts/shoot.mjs <a|b|c> [#/route ...]'); process.exit(1); }
const root = resolve('prototypes', id);
const out = resolve(root, 'shots');
mkdirSync(out, { recursive: true });

const server = await createServer({ root, configFile: false, logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const viewports = [['desktop', 1440, 900], ['mobile', 390, 844]];
const list = routes.length ? routes : ['#/'];
const errors = [];
for (const [name, width, height] of viewports) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(`${name} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(`${name} console: ${m.text()}`); });
  for (const r of list) {
    const lang = r.includes('lang=en') ? 'en' : 'zh';
    await page.goto(url + r.replace(/^\//, ''), { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const scroll = (r.match(/scroll=(\d+)/) || [])[1];
    if (scroll) { await page.mouse.wheel(0, Number(scroll)); await page.waitForTimeout(2000); }
    const slug = (r.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home') + '-' + lang;
    await page.screenshot({ path: resolve(out, `${name}-${slug}.png`) });
    console.log('saved', `${name}-${slug}.png`);
  }
  await page.close();
}
await browser.close();
await server.close();
if (errors.length) { console.log('ERRORS:\n' + errors.join('\n')); process.exitCode = 2; }
