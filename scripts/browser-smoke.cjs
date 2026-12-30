'use strict';

// Реальный Chromium: отдельно от JSDOM. Сервер должен работать на 127.0.0.1:8001.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumBin = require('@sparticuz/chromium');

async function checkDevice(label, options) {
  console.log(`Browser smoke: ${label}`);
  const browser = await chromium.launch({ executablePath: await chromiumBin.executablePath(), args: chromiumBin.args, headless: true });
  const context = await browser.newContext({ ...options, locale: 'ru-RU' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.addInitScript(() => {
      const OriginalDate = window.Date;
      const fixed = new OriginalDate(2027, 0, 1, 12).getTime();
      window.Date = class extends OriginalDate {
        constructor(...args) { super(...(args.length ? args : [fixed])); }
        static now() { return fixed; }
      };
      const prepared = sessionStorage.getItem('browser-smoke-save');
      if (prepared) localStorage.setItem('rodnichok_save_v1', prepared);
    });
    await page.goto('http://127.0.0.1:8001/', { waitUntil: 'networkidle' });
    await page.locator('#btn-start-new').click();
    await page.locator('#tutorial-overlay:not(.hidden)').waitFor({ timeout: 10000 });
    await page.locator('#btn-tut-skip').click();
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.state.rubles = 30000; save.state.upgrades.cleared = true;
      save.state.upgrades.clearedSteps = 4; save.state.seasonalQuest = null;
      save.tasks = {}; save.pings = { current: null, saved: [] };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    await page.locator('#btn-shop').click();
    assert.equal(await page.locator('[data-expansion="fertilizer"]').isVisible(), true);
    await page.locator('[data-shop-tab="plots"]').click();
    await page.locator('[data-plot="buy"]').click();
    await page.locator('[data-plot="greenhouse"]').click();
    await page.locator('.land-catalog > summary').click();
    assert.match((await page.locator('[data-land="0_nt"]').textContent()).replace(/\s/g, ''), /8500/);
    await page.locator('[data-land="0_nt"]').click();
    assert.equal(await page.locator('.land-catalog').evaluate(el => el.open), true);
    assert.equal(await page.locator('[data-land="0_nt"]').isDisabled(), true);
    assert.match((await page.locator('[data-land="0_nb"]').textContent()).replace(/\s/g, ''), /14500/);
    await page.locator('[data-land="spring0"]').click();
    assert.equal(await page.locator('[data-land="spring0"]').isDisabled(), true);
    await page.locator('[data-shop-tab="festival"]').click();
    assert.match(await page.locator('[data-festival-status]').textContent(), /Новый год/);
    await page.locator('[data-festival="preview"]').selectOption('victory');
    assert.match(await page.locator('[data-festival-status]').textContent(), /Просмотр.*Победы/);
    await page.locator('[data-festival="claim"]').click();
    assert.equal(await page.locator('[data-festival="claim"]').isDisabled(), true);
    const before = await page.evaluate(() => {
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.player = { x: 1060, y: 900, angle: 0 };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
      return { rubles: save.state.rubles, owned: save.state.extraPlot.owned, greenhouse: save.state.extraPlot.greenhouse, year: save.state.festivals.claims.newyear };
    });
    assert.deepEqual(before, { rubles: 150, owned: true, greenhouse: true, year: 2027 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    if (options.hasTouch) await page.locator('#btn-touch-act').tap();
    else await page.keyboard.press('KeyE');
    const after = await page.evaluate(() => {
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      return { rubles: save.state.rubles, cooldown: save.state.extraPlot.cooldown };
    });
    assert.equal(after.rubles, 390);
    assert.ok(after.cooldown > 89 && after.cooldown <= 90);
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.player = { x: 620, y: 390, angle: 0 };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    const act = async () => options.hasTouch ? page.locator('#btn-touch-act').tap() : page.keyboard.press('KeyE');
    await act();
    let spring = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(spring.springPlot.cleared, true); assert.equal(spring.rubles, 390);
    await act();
    spring = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(spring.rubles, 530); assert.ok(spring.springPlot.cooldown > 89 && spring.springPlot.cooldown <= 90);
    await page.locator('#btn-shop').click();
    assert.match(await page.locator('[data-economy]').textContent(), /Цены магазина/);
    await page.locator('[data-shop-tab="jobs"]').click();
    await page.locator('[data-job="wiring"]').click();
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.player = { x: 780, y: 1025, angle: 0 };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    await act();
    const done = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(done.rubles, 670); assert.equal(done.errands.active, null); assert.equal(done.errands.completed.wiring, done.day);
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.state.rubles = 4000;
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    await page.locator('#btn-shop').click();
    await page.locator('[data-shop-tab="kvass"]').click();
    for (const id of ['device', 'wort', 'sugar', 'yeast', 'start']) await page.locator(`[data-kvass="${id}"]`).click();
    let kvass = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state.kvass);
    assert.equal(kvass.device, true); assert.equal(kvass.remaining, 60); assert.equal(kvass.wort, 0);
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.state.kvass.remaining = 0.1; // Проверить завершение без минутного ожидания.
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state.kvass.stock === 3, undefined, { timeout: 10000 });
    await page.locator('#btn-shop').click();
    await page.locator('[data-shop-tab="kvass"]').click();
    await page.locator('[data-kvass="sell"]').click();
    const sale = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(sale.kvass.stock, 2); assert.equal(sale.rubles, 2200);
    await page.locator('[data-shop-tab="tools"]').click();
    assert.match(await page.locator('#shop-grid').innerText(), /Насос и водосточный жёлоб/);
    assert.doesNotMatch(await page.locator('#shop-grid').innerText(), /Grand\s*Line|Патриот|Россет/i);
    await page.locator('[data-shop-tab="garden"]').click();
    await page.locator('[data-flagpole="build"]').click();
    assert.equal(await page.locator('.flag-catalog').evaluate(el => el.open), true);
    const pixel = await page.locator('[aria-label="Предпросмотр: Россия"]').evaluate(canvas => Array.from(canvas.getContext('2d').getImageData(24, 48, 1, 1).data));
    assert.deepEqual(pixel, [22, 69, 162, 255]);
    await page.locator('[data-flag="russia"]').click();
    await page.locator('[data-flag="zenit"]').click();
    assert.match(await page.locator('[data-flag-status]').textContent(), /Голубой · белый · синий/);
    await page.locator('[data-flag="russia"]').click();
    const flags = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(flags.rubles, 850); assert.equal(flags.flagpole.built, true);
    assert.equal(flags.flagpole.selected, 'russia'); assert.equal(flags.flagpole.owned.zenit, true);
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      sessionStorage.setItem('browser-smoke-save', localStorage.getItem('rodnichok_save_v1'));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#start-overlay').waitFor({ state: 'hidden', timeout: 10000 });
    await page.locator('#btn-shop').click();
    await page.locator('[data-shop-tab="garden"]').click();
    assert.match(await page.locator('[data-flag-status]').textContent(), /Россия/);
    await page.locator('.flag-catalog > summary').click();
    assert.equal(await page.locator('[data-flag="zenit"]').textContent(), 'Поднять');
    await page.locator('[data-close="shop-overlay"]').click();
    await page.locator('#btn-map').click();
    assert.equal(await page.locator('#plots-map-canvas').isVisible(), true);
    assert.equal(await page.locator('#map-plot-select option').count(), 4);
    assert.match(await page.locator('#map-plot-select option[value="0_nt"]').textContent(), /урожай готов/);
    const harvestPixel = await page.locator('#plots-map-canvas').evaluate(canvas => Array.from(canvas.getContext('2d').getImageData(44, 103, 1, 1).data));
    assert.deepEqual(harvestPixel, [240, 67, 67, 255]);
    await page.locator('#map-toggle-plots').click();
    assert.equal(await page.locator('#map-toggle-plots').getAttribute('aria-pressed'), 'false');
    await page.locator('#map-plot-select').selectOption('spring0');
    await page.locator('#map-route').click();
    assert.equal(await page.locator('#map-overlay').isHidden(), true);
    const route = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).pings.current);
    assert.match(route.label, /№ 0/);
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.state.rubles = 3000; save.player = { x: 1060, y: 900, angle: 0 };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.locator('#btn-shop').click();
    await page.locator('[data-shop-tab="garden"]').click();
    assert.equal(await page.locator('#flag-plot-select option').count(), 4);
    await page.locator('#flag-plot-select').selectOption('3_nb');
    assert.equal(await page.locator('[data-flag="russia"]').isDisabled(), true);
    await page.locator('[data-flagpole="build"]').click();
    assert.equal(await page.locator('#flag-plot-select').inputValue(), '3_nb');
    await page.locator('[data-flag="russia"]').click();
    const violet = await page.locator('[aria-label="Предпросмотр: Фиолетовый · белый"]').evaluate(canvas => Array.from(canvas.getContext('2d').getImageData(24, 16, 1, 1).data));
    assert.deepEqual(violet, [131, 62, 158, 255]);
    await page.evaluate(() => {
      const original = CanvasRenderingContext2D.prototype.moveTo;
      window.smokePoleDrawn = false;
      CanvasRenderingContext2D.prototype.moveTo = function (x, y) {
        if (this.canvas.id === 'game-canvas' && x === 982 && y === 975) window.smokePoleDrawn = true;
        return original.call(this, x, y);
      };
    });
    await page.locator('[data-close="shop-overlay"]').click();
    await page.waitForFunction(() => window.smokePoleDrawn === true);
    await page.locator('#btn-shop').click();
    await page.locator('#flag-plot-select').selectOption('spring0');
    await page.locator('[data-flagpole="build"]').click();
    await page.locator('[data-flag="pirate"]').click();
    let extraFlags = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(extraFlags.rubles, 800);
    assert.equal(extraFlags.flagpole.selected, 'russia');
    assert.equal(extraFlags.plotFlagpoles['3_nb'].selected, 'russia');
    assert.equal(extraFlags.plotFlagpoles.spring0.selected, 'pirate');
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.state.loans.auto = { status: 'review', target: 'motoblock', down: 20, rate: 20, wait: 0.05 };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state.loans.auto.status === 'approved');
    await page.locator('#btn-shop').click();
    await page.locator('[data-shop-tab="garden"]').click();
    await page.locator('#flag-plot-select').selectOption('spring0');
    assert.match(await page.locator('[data-flag-status]').textContent(), /Весёлый Роджер/);
    extraFlags = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(extraFlags.plotFlagpoles['3_nb'].selected, 'russia');
    await page.locator('[data-shop-tab="credit"]').click();
    assert.match((await page.locator('[data-credit-status="auto"]').textContent()).replace(/\s/g, ''), /взнос250₽;долг1200₽/);
    await page.locator('[data-credit-action="auto-accept"]').click();
    const credit = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state);
    assert.equal(credit.rubles, 550); assert.equal(credit.ownedVehicles[1], true);
    assert.equal(credit.loans.auto.balance, 1200); assert.equal(credit.loans.auto.payment, 200);
    await page.evaluate(() => {
      window.RODNICHOK_NATIVE.onAppPause();
      const save = JSON.parse(localStorage.getItem('rodnichok_save_v1'));
      save.state.season = 'summer'; save.state.expansion.berriesDay = -1; save.state.expansion.berryMask = 0;
      save.player = { x: 2355, y: 850, angle: 0 };
      sessionStorage.setItem('browser-smoke-save', JSON.stringify(save));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#btn-continue').click();
    await page.evaluate(() => {
      const arc = CanvasRenderingContext2D.prototype.arc;
      window.berryDrawn = false;
      CanvasRenderingContext2D.prototype.arc = function (x, y, ...args) {
        if (this.canvas.id === 'game-canvas' && x === 2350 && y === 843 && this.fillStyle === '#292c70') window.berryDrawn = true;
        return arc.call(this, x, y, ...args);
      };
    });
    await page.waitForFunction(() => window.berryDrawn === true);
    if (options.hasTouch) await page.locator('#btn-touch-act').tap(); else await page.keyboard.press('KeyE');
    const berry = await page.evaluate(() => JSON.parse(localStorage.getItem('rodnichok_save_v1')).state.expansion);
    assert.equal(berry.berryMask & 4, 4);
    assert.deepEqual(errors, []);
    console.log(`Browser smoke passed: ${label}`);
  } catch (error) {
    await page.screenshot({ path: `/tmp/rodnichok-smoke-${label}.png` }).catch(() => {});
    console.error('Page errors:', errors);
    // Выводим причину как аннотацию Actions, даже когда полный лог недоступен.
    if (process.env.GITHUB_ACTIONS) console.error('::error::' + String(error.message).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A'));
    throw error;
  } finally {
    await browser.close();
  }
}

(async () => {
  await checkDevice('mobile', { viewport: { width: 800, height: 450 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true });
  await checkDevice('desktop', { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
})().catch(error => { console.error(error); process.exitCode = 1; });
