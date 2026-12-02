const { chromium } = require('playwright-core');
const chromiumBin = require('@sparticuz/chromium');
const fs = require('node:fs');
const path = require('node:path');

async function capture(directory, contextOptions) {
  console.log('Starting capture:', directory);
  const browser = await chromium.launch({ executablePath: await chromiumBin.executablePath(), args: chromiumBin.args, headless: true });
  fs.mkdirSync(directory, { recursive: true });
  const context = await browser.newContext({ ...contextOptions, locale: 'ru-RU' });
  const page = await context.newPage();
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message));
  await page.goto('http://127.0.0.1:8001/', { waitUntil: 'networkidle' });
  await page.click('#btn-start-new');
  await page.locator('#tutorial-overlay:not(.hidden)').waitFor({ timeout: 10000 });
  await page.click('#btn-tut-skip');
  await page.waitForTimeout(2000);
  const screenshot = name => page.screenshot({ path: path.join(directory, name) });
  await screenshot('01-summer.png');
  await page.locator('[data-season="autumn"]').evaluate(el => el.click());
  await page.waitForTimeout(1000);
  await screenshot('02-autumn.png');
  await page.locator('[data-season="winter"]').evaluate(el => el.click());
  await page.waitForTimeout(1000);
  await screenshot('03-winter.png');
  await page.locator('#btn-toggle-mode').evaluate(el => el.click());
  await page.waitForTimeout(1000);
  await screenshot('04-night.png');
  await page.locator('#btn-shop').evaluate(el => el.click());
  await page.waitForTimeout(700);
  await screenshot('05-shop.png');
  console.log('Finished capture:', directory);
  await browser.close();
}

(async () => {
  await capture('store/screenshots', { viewport: { width: 800, height: 450 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true });
  await capture('store/screenshots-desktop', { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false });
})().catch(e => { console.error(e); process.exit(1); });
