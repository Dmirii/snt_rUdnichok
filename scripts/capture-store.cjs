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

  // Сценарии для витрины: используем реальные экраны игры, восстанавливая
  // заранее подготовленное сохранение, чтобы попасть к новым объектам.
  await page.addInitScript(() => {
    const prepared = sessionStorage.getItem('rodnichok-screenshot-save');
    if (prepared) localStorage.setItem('rodnichok_save_v1', prepared);
  });
  async function visit(x, y, setup = {}) {
    await page.evaluate(({ x, y, setup }) => {
      window.RODNICHOK_NATIVE.onAppPause();
      const key = 'rodnichok_save_v1';
      const save = JSON.parse(localStorage.getItem(key));
      if (!save || !save.state || !save.state.expansion) throw new Error('No compatible save');
      save.player = { x, y, angle: 0 };
      save.state.season = setup.season || 'autumn';
      save.state.manualNight = false;
      save.state.manualDay = false;
      save.state.blackout = false;
      save.state.timeMin = 620;
      save.state.seasonalQuest = null;
      save.state.activeOrder = null;
      save.state.expansion.mushroomsDay = -1;
      save.state.expansion.mushroomMask = 0;
      save.state.expansion.pickaxe = !!setup.pickaxe;
      save.state.expansion.delivery = setup.delivery || 0;
      save.tasks = {};
      save.pings = { current: null, saved: [] };
      // Запись до reload была бы перезаписана обработчиком pagehide старой страницы.
      sessionStorage.setItem('rodnichok-screenshot-save', JSON.stringify(save));
    }, { x, y, setup });
    await page.reload({ waitUntil: 'networkidle' });
    await page.click('#btn-continue');
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    await page.waitForTimeout(1400);
  }
  await visit(2420, 480, { pickaxe: true });
  await screenshot('06-mine.png');
  await visit(2350, 700);
  await screenshot('07-mushrooms.png');
  await visit(2100, 1850, { delivery: 1 });
  await screenshot('08-delivery.png');
  await page.locator('#btn-shop').evaluate(el => el.click());
  await page.locator('[data-expansion="fertilizer"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await screenshot('09-new-activities.png');
  console.log('Finished capture:', directory);
  await browser.close();
}

(async () => {
  await capture('store/screenshots', { viewport: { width: 800, height: 450 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true });
  await capture('store/screenshots-desktop', { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false });
})().catch(e => { console.error(e); process.exit(1); });
