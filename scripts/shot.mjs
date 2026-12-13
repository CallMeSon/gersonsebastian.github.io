// Usage: node scripts/shot.mjs <url> <outPrefix> [selector]
// Takes desktop (1440x900) and mobile (390x844) screenshots, prints console errors/warnings and failed requests.
import { chromium } from 'playwright-core';
const [url = 'http://localhost:4173/', out = 'qa-shots/shot', selector] = process.argv.slice(2);
import { mkdirSync } from 'node:fs';
mkdirSync(out.split('/').slice(0, -1).join('/') || '.', { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [name, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
  page.on('requestfailed', (r) => logs.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) logs.push(`[http ${r.status()}] ${r.url()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);
  if (selector) {
    const el = await page.$(selector);
    if (el) { await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(2000); }
    await page.screenshot({ path: `${out}-${name}.png` });
  } else {
    // step through the page so scroll-triggered content renders, then full-page shot
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += vp.height * 0.7) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(250); }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}-${name}-top.png` });
    await page.screenshot({ path: `${out}-${name}-full.png`, fullPage: true });
  }
  console.log(`--- ${name}: ${logs.length} console issues`); logs.forEach((l) => console.log(l));
  await ctx.close();
}
await browser.close();
