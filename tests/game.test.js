'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync('index.html', 'utf8');
const scripts = ['js/version.js', 'js/audio.js', 'js/world.js', 'js/game.js'];
const SAVE = 'rodnichok_save_v1';
const SETTINGS = 'rodnichok_settings_v1';

function boot(storage = {}, options = {}) {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', error => errors.push(error));
  const dom = new JSDOM(html, { url: 'https://appassets.androidplatform.net/assets/www/index.html', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: console });
  const w = dom.window;
  if (options.now !== undefined) {
    const RealDate = w.Date;
    w.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [options.now])); }
      static now() { return options.now; }
    };
  }
  for (const [key, value] of Object.entries(storage)) w.localStorage.setItem(key, value);
  // JSDOM не рисует canvas и не загружает изображения; тестируется логика, а не графика.
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'arc' && options.arcFills) return (x, y) => { target.lastArc = [x, y]; };
      if (key === 'fill' && options.arcFills) return () => { if (target.lastArc) options.arcFills.push({ point: target.lastArc, color: target.fillStyle }); };
      if (key === 'moveTo' && options.drawCalls) return (x, y) => options.drawCalls.push([x, y]);
      if (key === 'measureText') return text => ({ width: String(text).length * 8 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      return () => {};
    },
    set(target, key, value) { target[key] = value; return true; }
  });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  w.Image = class { constructor() { this.complete = true; this.naturalWidth = 1024; this.naturalHeight = 1024; } };
  const frames = [];
  w.requestAnimationFrame = callback => { frames.push(callback); return frames.length; };
  const frame = timestamp => { const callback = frames.shift(); if (callback) callback(timestamp); };
  for (const script of scripts) w.eval(fs.readFileSync(script, 'utf8'));
  const click = id => w.document.getElementById(id).click();
  const visible = id => !w.document.getElementById(id).classList.contains('hidden');
  const save = () => { w.RODNICHOK_NATIVE.onAppPause(); return JSON.parse(w.localStorage.getItem(SAVE)); };
  return { dom, w, click, visible, save, frame, errors };
}

function started() {
  const g = boot();
  g.click('btn-start-new');
  assert.equal(g.visible('tutorial-overlay'), true);
  g.click('btn-tut-skip');
  return g;
}

test('новая игра и сброс требуют подтверждения и поддерживают отмену кнопкой Назад', () => {
  const original = '{"state":{"day":9}}';
  const g = boot({ [SAVE]: original });
  g.click('btn-start-new');
  assert.equal(g.visible('confirm-overlay'), true);
  assert.equal(g.w.localStorage.getItem(SAVE), original);
  assert.equal(g.w.RODNICHOK_NATIVE.onBackPressed(), true);
  assert.equal(g.visible('confirm-overlay'), false);
  assert.equal(g.w.localStorage.getItem(SAVE), original);
  g.click('btn-start-new');
  g.click('confirm-accept');
  assert.equal(g.visible('tutorial-overlay'), true);
  assert.equal(JSON.parse(g.w.localStorage.getItem(SAVE)).state.day, 1);
  g.click('btn-tut-skip');
  g.click('btn-pause');
  const before = g.w.localStorage.getItem(SAVE);
  g.click('btn-reset-save');
  assert.equal(g.visible('confirm-overlay'), true);
  g.click('confirm-cancel');
  assert.equal(g.w.localStorage.getItem(SAVE), before);
  assert.equal(g.visible('pause-overlay'), true);
  assert.equal(g.save().state.paused, true);
  assert.deepEqual(g.errors, []);
  g.dom.window.close();
});

test('вложенные окна не снимают паузу при закрытии через Android Back или Escape', () => {
  const g = started();
  g.click('btn-pause');
  g.click('btn-pause-credits');
  assert.equal(g.visible('credits-overlay'), true);
  assert.equal(g.w.RODNICHOK_NATIVE.onBackPressed(), true);
  assert.equal(g.visible('credits-overlay'), false);
  assert.equal(g.visible('pause-overlay'), true);
  assert.equal(g.save().state.paused, true);
  g.click('btn-pause-credits');
  g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { code: 'Escape' }));
  assert.equal(g.visible('pause-overlay'), true);
  assert.equal(g.save().state.paused, true);
  g.click('btn-resume');
  assert.equal(g.save().state.paused, false);
  assert.deepEqual(g.errors, []);
  g.dom.window.close();
});

test('настройки звука сохраняются и восстанавливаются отдельно от прогресса', () => {
  const g = started();
  g.click('btn-pause');
  g.click('btn-toggle-sfx');
  g.click('btn-toggle-music');
  const settings = g.w.localStorage.getItem(SETTINGS);
  assert.deepEqual(JSON.parse(settings), { sfx: false, music: false });
  const save = g.w.localStorage.getItem(SAVE);
  g.dom.window.close();
  const reloaded = boot({ [SETTINGS]: settings, [SAVE]: save });
  assert.equal(reloaded.w.RODNICHOK.Audio.isSfx(), false);
  assert.equal(reloaded.w.RODNICHOK.Audio.isMusic(), false);
  assert.match(reloaded.w.document.getElementById('btn-toggle-music').textContent, /ВЫКЛ/);
  reloaded.click('btn-continue');
  assert.equal(reloaded.visible('start-overlay'), false);
  assert.deepEqual(reloaded.errors, []);
  reloaded.dom.window.close();
});

test('повреждённое сохранение не заменяется при продолжении', () => {
  const invalid = '{invalid';
  const g = boot({ [SAVE]: invalid });
  g.click('btn-continue');
  assert.equal(g.visible('start-overlay'), true);
  assert.match(g.w.document.getElementById('start-error').textContent, /Не удалось/);
  g.w.RODNICHOK_NATIVE.onAppPause();
  assert.equal(g.w.localStorage.getItem(SAVE), invalid);
  assert.deepEqual(g.errors, []);
  g.dom.window.close();
});

test('подтверждённый сброс удаляет прогресс и не восстанавливает его при закрытии', () => {
  const g = started();
  g.click('btn-pause');
  g.click('btn-reset-save');
  g.click('confirm-accept');
  assert.equal(g.w.localStorage.getItem(SAVE), null);
  g.w.RODNICHOK_NATIVE.onAppPause();
  g.w.dispatchEvent(new g.w.Event('pagehide'));
  assert.equal(g.w.localStorage.getItem(SAVE), null);
  // JSDOM не выполняет перезагрузку страницы, в отличие от WebView.
  assert.ok(g.errors.every(e => /navigation/.test(e.message)));
  g.dom.window.close();
});

test('версия на стартовом экране соответствует версии Android', () => {
  const g = boot();
  const source = fs.readFileSync('js/version.js', 'utf8');
  const name = source.match(/versionName:\s*'([0-9]+\.[0-9]+\.[0-9]+)'/);
  const code = source.match(/versionCode:\s*(\d+)/);
  assert.ok(name && code);
  assert.ok(Number(code[1]) > 0);
  assert.match(g.w.document.getElementById('app-version-tag').textContent, new RegExp(`v${name[1].replaceAll('.', '\\.')}$`));
  assert.equal(g.w.RODNICHOK_VERSION.versionName, name[1]);
  g.dom.window.close();
});

test('иконка для магазина имеет нужные размеры и непрозрачный формат', () => {
  const icon = fs.readFileSync('store/icon-512.png');
  assert.deepEqual([...icon.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(icon.readUInt32BE(16), 512);
  assert.equal(icon.readUInt32BE(20), 512);
  assert.equal(icon[25], 2); // PNG RGB, без альфа-канала
  assert.ok(icon.length <= 3 * 1024 * 1024);
});

test('сезонные поручения выдаются при смене сезона и не теряются после сохранения', () => {
  const g = started();
  g.w.document.querySelector('[data-season="winter"]').click();
  let data = g.save();
  assert.equal(data.state.seasonalQuest.kind, 'winter');
  assert.equal(data.state.seasonalQuest.step, 0);
  g.w.document.querySelector('[data-season="autumn"]').click();
  assert.equal(g.save().state.seasonalQuest.kind, 'winter');
  const raw = g.w.localStorage.getItem(SAVE);
  g.dom.window.close();
  const resumed = boot({ [SAVE]: raw });
  resumed.click('btn-continue');
  data = resumed.save();
  assert.equal(data.state.seasonalQuest.kind, 'winter');
  assert.match(resumed.w.document.getElementById('chat-feed').textContent, /Топим печь Бабы Зины/);
  resumed.dom.window.close();
});

for (const scenario of [
  { kind: 'summer', reward: 160, locations: [[1085, 720], [1645, 720], [1061, 1222]] },
  { kind: 'autumn', reward: 130, locations: [[525, 720], [500, 976]] },
  { kind: 'winter', reward: 145, locations: [[752, 1222], [1925, 976]] }
]) {
  test(`поручение ${scenario.kind} проходит все этапы и начисляет награду один раз`, () => {
    const initial = started();
    const saveData = initial.save();
    initial.dom.window.close();
    saveData.state.season = scenario.kind;
    saveData.state.seasonalQuest = { kind: scenario.kind, step: 0 };
    saveData.state.seasonalLastStarted = { [scenario.kind]: saveData.state.day };
    saveData.state.rubles = 100;
    for (let i = 0; i < scenario.locations.length; i++) {
      const [x, y] = scenario.locations[i];
      saveData.player = { x, y, angle: 0 };
      const g = boot({ [SAVE]: JSON.stringify(saveData) });
      g.click('btn-continue');
      g.click('btn-touch-act');
      const updated = g.save();
      if (i < scenario.locations.length - 1) {
        assert.equal(updated.state.seasonalQuest.step, i + 1);
        assert.equal(updated.state.rubles, 100);
        assert.equal(updated.pings.current.taskKind, 'seasonal');
        assert.equal(updated.pings.current.x, scenario.locations[i + 1][0]);
      } else {
        assert.equal(updated.state.seasonalQuest, null);
        assert.equal(updated.state.rubles, 100 + scenario.reward);
        assert.equal(updated.state.stats.seasonalDone, 1);
      }
      Object.assign(saveData, updated);
      g.dom.window.close();
    }
  });
}

test('в текстах игры нет исключённых географических названий', () => {
  const unwanted = /\u043f\u043e\u0433\u0438|\u0442\u043e\u0441\u043d\u0435\u043d\u0441\u043a/i;
  for (const path of ['index.html', 'js/game.js', 'js/world.js', 'README.md', 'RELEASE.md', 'package.json']) {
    assert.doesNotMatch(fs.readFileSync(path, 'utf8'), unwanted, path);
  }
  assert.match(fs.readFileSync('index.html', 'utf8'), /А-120/);
  assert.match(fs.readFileSync('index.html', 'utf8'), /Родничок/i);
});

test('название игры согласовано для Android и карточки магазина', () => {
  const strings = fs.readFileSync('android/app/src/main/res/values/strings.xml', 'utf8');
  const release = fs.readFileSync('RELEASE.md', 'utf8');
  assert.match(strings, /<string name="app_name">роДНИЧОК<\/string>/);
  assert.match(html, /<title>роДНИЧОК — симулятор СНТ<\/title>/);
  assert.match(release, /Название для RuStore:\*\* роДНИЧОК — симулятор СНТ/);
  assert.ok('роДНИЧОК — симулятор СНТ'.length <= 30);
});

function expansionSeed() {
  const g = started();
  const d = g.save();
  g.dom.window.close();
  d.state.seasonalQuest = null;
  d.state.rubles = 1000;
  return d;
}
function atPosition(data, x, y, options = {}) {
  data.player = { x, y, angle: 0 };
  const g = boot({ [SAVE]: JSON.stringify(data) }, options);
  g.click('btn-continue');
  return g;
}

test('старое сохранение получает значения новых механик', () => {
  const d = expansionSeed();
  delete d.state.expansion;
  const g = atPosition(d, 640, 1510);
  assert.equal(g.save().state.expansion.coal, 0);
  assert.equal(g.save().state.expansion.delivery, 0);
  g.dom.window.close();
});

test('грибы собираются один раз за день и сохраняются', () => {
  const d = expansionSeed();
  const g = atPosition(d, 2350, 700);
  g.click('btn-touch-act');
  const after = g.save();
  assert.equal(after.state.rubles, 1035);
  assert.equal(after.state.expansion.mushroomMask, 1);
  g.dom.window.close();
  const resumed = atPosition(after, 2350, 700);
  resumed.click('btn-touch-act');
  assert.equal(resumed.save().state.rubles, 1035);
  resumed.dom.window.close();
});

test('удобрение покупается и применяется к одному урожаю', () => {
  const d = expansionSeed();
  d.state.upgrades.cleared = true;
  d.state.upgrades.beds = true;
  const g = atPosition(d, 640, 1510);
  g.click('btn-shop');
  g.w.document.querySelector('[data-expansion="fertilizer"]').click();
  let next = g.save();
  assert.equal(next.state.rubles, 960);
  assert.equal(next.state.expansion.fertilizer, true);
  g.dom.window.close();
  const h = atPosition(next, 500, 1495);
  h.click('btn-touch-act');
  next = h.save();
  assert.equal(next.state.rubles, 1080);
  assert.equal(next.state.expansion.fertilizer, false);
  h.dom.window.close();
});

test('доставка стройматериалов сохраняет этап и награждает один раз', () => {
  const d = expansionSeed();
  let g = atPosition(d, 640, 1510);
  g.click('btn-shop');
  g.w.document.querySelector('[data-expansion="delivery"]').click();
  let next = g.save();
  assert.equal(next.state.expansion.delivery, 1);
  g.dom.window.close();
  g = atPosition(next, 2100, 1850);
  g.click('btn-touch-act'); next = g.save();
  assert.equal(next.state.expansion.delivery, 2);
  g.dom.window.close();
  g = atPosition(next, 700, 1600);
  g.click('btn-touch-act'); next = g.save();
  assert.equal(next.state.expansion.delivery, 0);
  assert.equal(next.state.rubles, 1180);
  assert.equal(next.state.expansion.lastDeliveryDay, next.state.day);
  g.dom.window.close();
});

test('шахта: уголь, помощь Бабе Зине, финал и продолжение игры', () => {
  const d = expansionSeed();
  d.state.expansion.pickaxe = true;
  let g = atPosition(d, 2420, 480);
  for (let i = 0; i < 3; i++) g.click('btn-touch-act');
  let next = g.save();
  assert.equal(next.state.expansion.coal, 3);
  assert.equal(next.state.expansion.mineStage, 2);
  g.dom.window.close();
  g = atPosition(next, 1925, 976);
  g.click('btn-touch-act'); next = g.save();
  assert.equal(next.state.expansion.coal, 1);
  assert.equal(next.state.expansion.mineStage, 3);
  g.dom.window.close();
  g = atPosition(next, 2420, 480);
  g.click('btn-touch-act');
  assert.equal(g.save().state.expansion.mineStage, 4);
  g.click('btn-touch-act');
  assert.equal(g.visible('ufo-overlay'), true);
  g.click('btn-ufo-continue');
  next = g.save();
  assert.equal(next.state.expansion.mineStage, 5);
  assert.equal(next.state.started, true);
  g.dom.window.close();
});


test('столкновение на технике: предупреждение, затем ограниченный штраф', () => {
  const d = expansionSeed();
  d.state.vehicleIdx = 1;
  d.state.ownedVehicles = [true, true, false];
  let g = atPosition(d, 320, 1864);
  g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { code: 'ArrowRight' }));
  g.frame(100); g.frame(150);
  let next = g.save();
  assert.equal(next.state.expansion.roadWarnings, 1);
  assert.equal(next.state.rubles, 1000);
  g.dom.window.close();
  g = atPosition(next, 320, 1864);
  g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { code: 'ArrowRight' }));
  g.frame(100); g.frame(150);
  next = g.save();
  assert.equal(next.state.rubles, 950);
  g.frame(200);
  assert.equal(g.save().state.rubles, 950);
  g.dom.window.close();
});

test('новые покупки проверяют условия, списывают рубли один раз и сохраняются', () => {
  const d = expansionSeed();
  d.state.rubles = 5000;
  d.state.upgrades.cleared = true;
  let g = atPosition(d, 640, 1510);
  g.click('btn-shop');
  const btn = name => g.w.document.querySelector(`[data-upgrade="${name}"]`);
  assert.equal(btn('nivaUpgrade').disabled, true);
  assert.equal(btn('gardenLights').disabled, true);
  btn('gnomes').click();
  assert.equal(g.save().state.rubles, 4400);
  assert.equal(btn('gnomes').disabled, true);
  btn('gnomes').click();
  assert.equal(g.save().state.rubles, 4400);
  btn('basket').click();
  const saved = g.save();
  assert.equal(saved.state.rubles, 3500);
  assert.equal(saved.state.expansion.gnomes, true);
  assert.equal(saved.state.expansion.basket, true);
  g.dom.window.close();
  g = atPosition(saved, 2350, 700);
  g.click('btn-touch-act');
  assert.equal(g.save().state.rubles, 3555);
  g.dom.window.close();
});

test('улучшенная кирка и прицеп влияют на добычу и доставку', () => {
  const d = expansionSeed();
  d.state.expansion.pickaxe = true; d.state.expansion.betterPickaxe = true;
  d.state.expansion.trailer = true; d.state.expansion.delivery = 2;
  d.state.vehicleIdx = 1; d.state.ownedVehicles = [true, true, false];
  let g = atPosition(d, 2420, 480);
  g.click('btn-touch-act');
  let saved = g.save();
  assert.equal(saved.state.expansion.coal, 2);
  assert.equal(saved.state.expansion.mined, 2);
  g.dom.window.close();
  g = atPosition(saved, 700, 1600);
  g.click('btn-touch-act'); saved = g.save();
  assert.equal(saved.state.rubles, 1250);
  assert.equal(saved.state.expansion.delivery, 0);
  g.dom.window.close();
});

test('полив сокращает следующий цикл урожая', () => {
  const d = expansionSeed();
  d.state.upgrades.cleared = true; d.state.upgrades.beds = true;
  d.state.expansion.irrigation = true;
  const g = atPosition(d, 500, 1495);
  g.click('btn-touch-act');
  assert.equal(g.save().meta.harvestCooldown, 50);
  g.dom.window.close();
});

test('прокат лодки: оплата, движение, сохранение и возврат на сушу', () => {
  const d = expansionSeed();
  const probe = boot();
  const river = x => probe.w.RODNICHOK.World.riverCenterY(x);
  const dockY = river(2070) + 78;
  let g = atPosition(d, 2070, dockY);
  const start = g.save();
  assert.ok(Math.hypot(start.player.x - 2070, start.player.y - dockY) < 70, 'причал доступен с берега');
  g.click('btn-touch-act');
  let saved = g.save();
  assert.equal(saved.state.rubles, 900);
  assert.equal(saved.state.expansion.boating, true);
  g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { code: 'ArrowRight' }));
  for (let i = 0; i < 50; i++) g.frame(100 + i * 50);
  saved = g.save();
  assert.ok(saved.player.x > 2070 && saved.player.x <= 2160);
  assert.ok(Math.abs(saved.player.y - river(saved.player.x)) <= 23.01);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(saved) }); g.click('btn-continue');
  assert.equal(g.save().state.expansion.boating, true);
  assert.ok(g.save().player.x > 2070);
  g.click('btn-touch-act'); saved = g.save();
  assert.equal(saved.state.expansion.boating, false);
  assert.equal(saved.state.rubles, 900);
  assert.equal(probe.w.RODNICHOK.World.isBlocked(saved.player.x, saved.player.y, 16), false);
  g.dom.window.close(); probe.dom.window.close();
});

test('прокат закрыт зимой и недоступен без денег', () => {
  const d = expansionSeed(); const probe = boot();
  const y = probe.w.RODNICHOK.World.riverCenterY(2070) + 78;
  d.state.season = 'winter';
  let g = atPosition(d, 2070, y); g.click('btn-touch-act');
  assert.equal(g.save().state.expansion.boating, false);
  assert.equal(g.save().state.rubles, 1000);
  g.dom.window.close();
  d.state.season = 'summer'; d.state.rubles = 99;
  g = atPosition(d, 2070, y); g.click('btn-touch-act');
  assert.equal(g.save().state.expansion.boating, false);
  assert.equal(g.save().state.rubles, 99);
  g.dom.window.close(); probe.dom.window.close();
});

test('тюнинг внедорожника увеличивает скорость и не влияет на мотоблок', () => {
  const move = (index, upgrade) => {
    const d = expansionSeed(); d.state.vehicleIdx = index;
    d.state.ownedVehicles = [true, true, true]; d.state.expansion.nivaUpgrade = upgrade;
    const g = atPosition(d, 1200, 1600);
    g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { code: 'ArrowRight' }));
    g.frame(100); g.frame(150);
    const x = g.save().player.x; g.dom.window.close(); return x;
  };
  assert.ok(move(2, true) > move(2, false));
  assert.equal(move(1, true), move(1, false));
});

test('беседка и качели восстанавливают дзен', () => {
  for (const [id, x, y] of [['gazebo', 423, 1524], ['swing', 570, 1435]]) {
    const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.zen = 20;
    d.state.expansion[id] = true;
    const g = atPosition(d, x, y); g.click('btn-touch-act');
    assert.equal(g.save().state.zen, 50, id); g.dom.window.close();
  }
});

test('мотоцикл и квадроцикл покупаются отдельно и не открывают остальную технику бесплатно', () => {
  const d = expansionSeed(); d.state.rubles = 10000;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  const button = id => g.w.document.querySelector(`[data-vehicle="${id}"]`);
  assert.equal(button('motorcycle').disabled, false);
  assert.equal(button('quad').disabled, false);
  button('motorcycle').click();
  let next = g.save();
  assert.equal(next.state.rubles, 7600);
  assert.equal(next.state.vehicleIdx, 4);
  assert.equal(next.state.ownedVehicles[4], true);
  assert.equal(button('motoblock').textContent, 'Купить · 1250 ₽');
  assert.equal(button('niva').disabled, true);
  button('quad').click(); next = g.save();
  assert.equal(next.state.rubles, 4800);
  assert.equal(next.state.vehicleIdx, 3);
  assert.equal(next.state.ownedVehicles[3], true);
  button('wheelbarrow').click(); next = g.save();
  assert.equal(next.state.vehicleIdx, 0);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(next) }); g.click('btn-continue'); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-vehicle="quad"]').textContent, 'Выбрать ★');
  assert.equal(g.w.document.querySelector('[data-vehicle="motorcycle"]').textContent, 'Выбрать ★');
  assert.equal(g.w.document.querySelector('[data-vehicle="motoblock"]').textContent, 'Купить · 1250 ₽');
  g.w.document.querySelector('[data-vehicle="motorcycle"]').click();
  assert.equal(g.save().state.rubles, 4800);
  assert.equal(g.save().state.vehicleIdx, 4);
  g.dom.window.close();
});

test('старый гараж с неявно купленным транспортом корректно переносится', () => {
  const d = expansionSeed(); d.state.vehicleIdx = 2; d.state.ownedVehicles = [true, false, false];
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  const next = g.save();
  assert.equal(next.state.ownedVehicles[1], true);
  assert.equal(next.state.ownedVehicles[2], true);
  assert.equal(g.w.document.querySelector('[data-vehicle="motoblock"]').textContent, 'Выбрать ★');
  assert.match(g.w.document.querySelector('[data-vehicle="quad"]').textContent, /Купить/);
  g.dom.window.close();
});

test('новый транспорт ездит с разными скоростями и зависит от сезона', () => {
  const distance = (index, season) => {
    const d = expansionSeed(); d.state.vehicleIdx = index;
    d.state.ownedVehicles[index] = true; d.state.season = season;
    const g = atPosition(d, 1200, 1600);
    g.w.dispatchEvent(new g.w.KeyboardEvent('keydown', { code: 'ArrowRight' }));
    g.frame(100); g.frame(150);
    const x = g.save().player.x; g.dom.window.close(); return x - 1200;
  };
  assert.ok(distance(4, 'summer') > distance(3, 'summer'));
  assert.ok(distance(4, 'winter') < distance(4, 'summer'));
  assert.ok(distance(3, 'winter') > distance(4, 'winter'));
});

test('гирлянда требует дом и электричество, сохраняется и переключается без повторной оплаты', () => {
  const d = expansionSeed(); d.state.rubles = 3000; d.state.upgrades.cleared = true;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-upgrade="garland"]').disabled, true);
  g.dom.window.close();
  d.state.upgrades.bytovka = true; d.state.upgrades.electric = true;
  g = atPosition(d, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-upgrade="garland"]').click();
  let next = g.save();
  assert.equal(next.state.rubles, 1600);
  assert.equal(next.state.expansion.garland, true);
  assert.equal(next.state.expansion.garlandOn, true);
  g.w.document.querySelector('[data-upgrade-toggle="garland"]').click();
  next = g.save(); assert.equal(next.state.expansion.garlandOn, false);
  assert.equal(next.state.rubles, 1600);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(next) }); g.click('btn-continue'); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-upgrade-toggle="garland"]').textContent, 'Включить огоньки');
  g.w.document.querySelector('[data-upgrade-toggle="garland"]').click();
  assert.equal(g.save().state.expansion.garlandOn, true);
  assert.equal(g.save().state.rubles, 1600);
  g.dom.window.close();
});

test('старое сохранение: взнос через пять дней, без долга и собаки', () => {
  const d = expansionSeed(); delete d.state.homestead; d.state.day = 48;
  const g = atPosition(d, 640, 1510); const h = g.save().state.homestead;
  assert.equal(h.nextFeeDay, 53); assert.equal(h.debt, 0); assert.equal(h.pet, null);
  g.dom.window.close();
});

test('взносы снимают доступную сумму, остаток платится в магазине и не дублируется', () => {
  const d = expansionSeed(); d.state.day = 5; d.state.timeMin = 1439.99; d.state.rubles = 40;
  d.state.homestead.nextFeeDay = 6;
  let g = atPosition(d, 1200, 1600); g.frame(100); g.frame(150);
  let next = g.save();
  assert.equal(next.state.day, 6); assert.equal(next.state.rubles, 0);
  assert.equal(next.state.homestead.debt, 60); assert.equal(next.state.homestead.nextFeeDay, 11);
  g.dom.window.close();
  next.state.rubles = 30; g = atPosition(next, 1200, 1600); g.click('btn-shop');
  g.w.document.querySelector('[data-homestead="pay"]').click(); next = g.save();
  assert.equal(next.state.rubles, 0); assert.equal(next.state.homestead.debt, 30);
  g.dom.window.close(); g = boot({ [SAVE]: JSON.stringify(next) }); g.click('btn-continue');
  next = g.save(); assert.equal(next.state.homestead.debt, 30); assert.equal(next.state.day, 6);
  g.dom.window.close();
});

test('собаку можно завести, назвать, купить будку и игрушку и восстановить уходом', () => {
  const d = expansionSeed(); d.state.rubles = 3000; d.state.upgrades.cleared = true;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  const b = id => g.w.document.querySelector(`[data-homestead="${id}"]`);
  b('dog-shepherd').click(); let next = g.save();
  assert.equal(next.state.rubles, 1200); assert.equal(next.state.homestead.pet.breed, 'shepherd');
  assert.equal(b('dog-corgi').disabled, true);
  b('kennel').click(); b('toys').click(); next = g.save();
  assert.equal(next.state.rubles, 150); assert.equal(next.state.homestead.kennel, true); assert.equal(next.state.homestead.toys, true);
  g.w.document.querySelector('[data-pet-name]').value = 'Шарик'; b('rename').click();
  b('follow').click(); next = g.save();
  assert.equal(next.state.homestead.pet.name, 'Шарик'); assert.equal(next.state.homestead.pet.follow, true);
  next.state.homestead.pet.rest = 20; next.state.homestead.pet.mood = 30;
  g.dom.window.close(); g = atPosition(next, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-homestead="rest"]').click();
  g.w.document.querySelector('[data-homestead="play"]').click(); next = g.save();
  assert.equal(next.state.homestead.pet.rest, 55); assert.equal(next.state.homestead.pet.mood, 65);
  assert.equal(next.state.homestead.pet.name, 'Шарик');
  g.dom.window.close();
});

test('собака отпугивает зверя только рядом и при достаточном отдыхе и настроении', () => {
  for (const [rest, mood, x, expected] of [[100, 100, 505, true], [20, 100, 505, false], [100, 20, 505, false], [100, 100, 900, false]]) {
    const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.upgrades.beds = true;
    d.state.homestead.pet = { breed: 'shepherd', name: 'Шарик', rest, mood, x, y: 1545, follow: x > 700 };
    d.state.homestead.animal = { kind: 'boar', remaining: 20.01, guardTried: false };
    const g = atPosition(d, 1000, 1500); g.w.Math.random = () => 0;
    g.frame(100); g.frame(150); const h = g.save().state.homestead;
    assert.equal(h.animal === null, expected, `rest=${rest}, mood=${mood}, x=${x}`);
    assert.equal(h.damage, false);
    g.dom.window.close();
  }
});

test('зверя можно прогнать; если не успеть, потери ограничены одним сбором', () => {
  let d = expansionSeed(); d.state.upgrades.cleared = true; d.state.upgrades.beds = true;
  d.state.homestead.animal = { kind: 'hare', remaining: 25, guardTried: false };
  let g = atPosition(d, 690, 1550); g.click('btn-touch-act');
  let next = g.save(); assert.equal(next.state.homestead.animal, null); assert.equal(next.state.homestead.damage, false);
  g.dom.window.close();
  next.state.homestead.animal = { kind: 'fox', remaining: 0.01, guardTried: true };
  g = atPosition(next, 1000, 1500); g.frame(100); g.frame(150); next = g.save();
  assert.equal(next.state.homestead.animal, null); assert.equal(next.state.homestead.damage, true);
  g.dom.window.close();
  g = atPosition(next, 500, 1495); g.click('btn-touch-act'); next = g.save();
  assert.equal(next.state.rubles, 1052); assert.equal(next.state.homestead.damage, false);
  g.dom.window.close();
});

test('дикие звери появляются только рядом с урожаем, забор снижает вероятность', () => {
  const run = (fence, crops, random) => {
    const d = expansionSeed(); d.state.day = 2; d.state.timeMin = 1439.99;
    d.state.upgrades.cleared = true; d.state.upgrades.fence = fence; d.state.upgrades.beds = crops;
    const g = atPosition(d, 1000, 1500); g.w.Math.random = () => random;
    g.frame(100); g.frame(150); const out = g.save().state.homestead; g.dom.window.close(); return out;
  };
  assert.equal(run(false, true, 0.3).animal.kind, 'hare');
  assert.equal(run(true, true, 0.3).animal, null);
  assert.equal(run(false, false, 0).animal, null);
});

test('собака может последовать за хозяином и вернуться на участок', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true;
  d.state.homestead.pet = { breed: 'corgi', name: 'Рыжик', rest: 100, mood: 100, x: 505, y: 1545, follow: true };
  let g = atPosition(d, 1000, 1500); g.frame(100); g.frame(150);
  let next = g.save(); assert.ok(next.state.homestead.pet.x > 505); g.dom.window.close();
  g = atPosition(next, 1000, 1500); g.click('btn-shop');
  g.w.document.querySelector('[data-homestead="follow"]').click(); next = g.save();
  assert.equal(next.state.homestead.pet.follow, false); g.dom.window.close();
});

test('взносы, звери и состояние питомца не меняются во время паузы', () => {
  const d = expansionSeed(); d.state.day = 5; d.state.timeMin = 1439.99;
  d.state.homestead.nextFeeDay = 6;
  d.state.homestead.animal = { kind: 'boar', remaining: 10, guardTried: true };
  d.state.homestead.pet = { breed: 'mongrel', name: 'Пёс', rest: 50, mood: 50, x: 505, y: 1545, follow: false };
  const g = atPosition(d, 1000, 1500); g.click('btn-pause');
  for (let i = 0; i < 10; i++) g.frame(100 + i * 50);
  const next = g.save(); assert.equal(next.state.day, 5);
  assert.equal(next.state.homestead.animal.remaining, 10);
  assert.equal(next.state.homestead.pet.mood, 50);
  assert.equal(next.state.homestead.debt, 0); g.dom.window.close();
});

test('неудачная попытка охраны не уничтожает зверя и не повторяется после перезагрузки', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true;
  d.state.homestead.pet = { breed: 'corgi', name: 'Рыжик', rest: 100, mood: 100, x: 505, y: 1545, follow: false };
  d.state.homestead.animal = { kind: 'boar', remaining: 20.01, guardTried: false };
  let g = atPosition(d, 1000, 1500); g.w.Math.random = () => 0.99;
  g.frame(100); g.frame(150); let next = g.save();
  assert.equal(next.state.homestead.animal.guardTried, true); assert.ok(next.state.homestead.pet.rest < 90);
  g.dom.window.close(); g = boot({ [SAVE]: JSON.stringify(next) }); g.click('btn-continue');
  g.w.Math.random = () => 0; g.frame(100); g.frame(150); next = g.save();
  assert.equal(next.state.homestead.animal.guardTried, true); g.dom.window.close();
});

test('старый прогресс получает пустой второй участок и настройки праздников', () => {
  const d = expansionSeed(); delete d.state.extraPlot; delete d.state.festivals;
  d.state.rubles = 1234; d.state.homestead.debt = 45;
  const g = atPosition(d, 640, 1510); const out = g.save();
  assert.equal(out.state.extraPlot.owned, false); assert.equal(out.state.extraPlot.cooldown, 0);
  assert.equal(out.state.festivals.preview, ''); assert.equal(out.state.rubles, 1234);
  assert.equal(out.state.homestead.debt, 45); g.dom.window.close();
});

test('второй участок и теплица покупаются один раз, а урожай независим от первого участка', () => {
  const d = expansionSeed(); d.state.rubles = 8000;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-plot="buy"]').disabled, true);
  g.dom.window.close();
  d.state.upgrades.cleared = true; d.state.upgrades.beds = true; d.meta.harvestReady = false; d.meta.harvestCooldown = 30;
  g = atPosition(d, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-plot="buy"]').click();
  let out = g.save(); assert.equal(out.state.rubles, 3000); assert.equal(out.state.extraPlot.owned, true);
  assert.equal(g.w.document.querySelector('[data-plot="buy"]').disabled, true);
  g.w.document.querySelector('[data-plot="greenhouse"]').click(); out = g.save();
  assert.equal(out.state.rubles, 1000); assert.equal(out.state.extraPlot.greenhouse, true);
  g.dom.window.close();
  g = atPosition(out, 1060, 900); const location = g.save().player;
  assert.ok(Math.hypot(location.x - 1060, location.y - 900) < 75, 'грядки доступны после загрузки');
  g.click('btn-touch-act'); out = g.save();
  assert.equal(out.state.rubles, 1240); assert.equal(out.state.extraPlot.cooldown, 90);
  assert.equal(out.meta.harvestReady, false); assert.equal(out.meta.harvestCooldown, 30);
  g.click('btn-touch-act'); assert.equal(g.save().state.rubles, 1240);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(out) }); g.click('btn-continue');
  assert.equal(g.save().state.extraPlot.cooldown, 90); assert.equal(g.save().state.extraPlot.greenhouse, true);
  g.frame(100); g.frame(150); assert.ok(g.save().state.extraPlot.cooldown < 90);
  g.dom.window.close();
});

test('ко второму участку можно пройти от южной дороги', () => {
  const g = started(); const world = g.w.RODNICHOK.World;
  const p = { x: 1060, y: 1040, r: 16 };
  for (let i = 0; i < 35; i++) world.resolveMove(p, 0, -4);
  assert.ok(Math.hypot(p.x - 1060, p.y - 900) < 20, `проход: ${p.x},${p.y}`);
  g.dom.window.close();
});

const localDate = (year, month, day) => new Date(year, month - 1, day, 12).getTime();

test('календарь распознаёт фиксированные российские даты по локальным часам устройства', () => {
  for (const [month, day, title] of [[1, 1, 'Новый год'], [1, 7, 'Рождество'], [2, 23, 'защитника'], [3, 8, 'женский'], [5, 1, 'Весны'], [5, 9, 'Победы'], [6, 12, 'России'], [11, 4, 'единства']]) {
    const d = expansionSeed(); const g = atPosition(d, 640, 1510, { now: localDate(2027, month, day) });
    g.click('btn-shop'); assert.match(g.w.document.querySelector('[data-festival-status]').textContent, new RegExp(title, 'i'));
    assert.equal(g.w.document.querySelector('[data-festival="claim"]').disabled, false);
    g.dom.window.close();
  }
});

test('предпросмотр праздников не даёт подарков, выбор и настоящие награды сохраняются', () => {
  const d = expansionSeed();
  let g = atPosition(d, 640, 1510, { now: localDate(2027, 1, 15) }); g.click('btn-shop');
  let sel = g.w.document.querySelector('[data-festival="preview"]');
  sel.value = 'victory'; sel.dispatchEvent(new g.w.Event('change'));
  assert.match(g.w.document.querySelector('[data-festival-status]').textContent, /Просмотр.*Победы/);
  assert.equal(g.w.document.querySelector('[data-festival="claim"]').disabled, true);
  let out = g.save(); assert.equal(out.state.rubles, 1000); assert.equal(out.state.festivals.preview, 'victory');
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(out) }, { now: localDate(2027, 5, 9) }); g.click('btn-continue'); g.click('btn-shop');
  g.w.document.querySelector('[data-festival="claim"]').click(); out = g.save();
  assert.equal(out.state.rubles, 1150); assert.equal(out.state.festivals.claims.victory, 2027);
  assert.equal(g.w.document.querySelector('[data-festival="claim"]').disabled, true);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(out) }, { now: localDate(2027, 5, 9) }); g.click('btn-continue'); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-festival="claim"]').disabled, true); assert.equal(g.save().state.rubles, 1150);
  g.dom.window.close();
});

test('новогодний подарок за 31 декабря и январские каникулы выдаётся один раз на Новый год', () => {
  const d = expansionSeed();
  let g = atPosition(d, 640, 1510, { now: localDate(2026, 12, 31) }); g.click('btn-shop');
  g.w.document.querySelector('[data-festival="claim"]').click(); let out = g.save();
  assert.equal(out.state.festivals.claims.newyear, 2027); assert.equal(out.state.rubles, 1150);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(out) }, { now: localDate(2027, 1, 1) }); g.click('btn-continue'); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-festival="claim"]').disabled, true);
  assert.equal(g.save().state.rubles, 1150); g.dom.window.close();
});

test('праздничный подарок у правления не начисляется повторно через магазин', () => {
  const d = expansionSeed(); d.state.seasonalQuest = null;
  const g = atPosition(d, 1061, 1222, { now: localDate(2027, 3, 8) });
  g.click('btn-touch-act'); let out = g.save();
  assert.equal(out.state.rubles, 1150); assert.equal(out.state.festivals.claims.womens, 2027);
  g.click('btn-shop'); assert.equal(g.w.document.querySelector('[data-festival="claim"]').disabled, true);
  out = g.save(); assert.equal(out.state.rubles, 1150); g.dom.window.close();
});

test('рост урожая на дополнительном участке останавливается на паузе', () => {
  const d = expansionSeed(); d.state.extraPlot = { owned: true, greenhouse: false, cooldown: 20 };
  const g = atPosition(d, 1060, 900); g.click('btn-pause');
  for (let i = 0; i < 10; i++) g.frame(100 + i * 50);
  assert.equal(g.save().state.extraPlot.cooldown, 20); g.dom.window.close();
});

test('каталог охватывает все участки и не продаёт общие объекты и участок игрока', () => {
  const g = started(); const plots = g.w.RODNICHOK.World.PURCHASABLE_PLOTS;
  const ids = Array.from(plots, p => p.id);
  assert.equal(ids.length, 26); assert.equal(new Set(ids).size, 26);
  for (const id of ['3_nb', 'spring0', '3_nt', '1_nb']) assert.ok(ids.includes(id), id);
  for (const id of ['1_south', '2_mid', '3_mid', '4_mid', '4_south', '5_south', '7_nb']) assert.ok(!ids.includes(id), id);
  for (const plot of plots) {
    const safe = g.w.RODNICHOK.World.findSafePoint(plot.x, plot.y, 16);
    assert.equal(g.w.RODNICHOK.World.isBlocked(safe.x, safe.y, 16), false, plot.name);
    assert.ok(Math.hypot(safe.x - plot.x, safe.y - plot.y) < 160, plot.name);
  }
  g.dom.window.close();
});

test('цена любого следующего участка растёт, включая участок № 45; покупки не дублируются', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 20000;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  let btn = id => g.w.document.querySelector(`[data-land="${id}"]`);
  assert.match(btn('0_nt').textContent.replace(/\s/g, ''), /5000/);
  btn('0_nt').click(); let out = g.save();
  assert.equal(out.state.rubles, 15000); assert.equal(out.state.territory.owned['0_nt'], true);
  assert.equal(btn('0_nt').disabled, true);
  assert.match(g.w.document.querySelector('[data-plot="buy"]').textContent.replace(/\s/g, ''), /8500/);
  g.w.document.querySelector('[data-plot="buy"]').click(); out = g.save();
  assert.equal(out.state.rubles, 6500); assert.equal(out.state.extraPlot.owned, true);
  assert.match(btn('0_nb').textContent.replace(/\s/g, ''), /14500/);
  assert.equal(btn('0_nb').disabled, true);
  g.dom.window.close();
  g = boot({ [SAVE]: JSON.stringify(out) }); g.click('btn-continue'); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-land="0_nt"]').disabled, true);
  assert.equal(g.w.document.querySelector('[data-land="3_nb"]').disabled, true);
  assert.match(g.w.document.querySelector('[data-land-status]').textContent, /2 из 26/);
  g.dom.window.close();
});

test('старый участок № 45 учитывается в следующей цене без переплаты и потери теплицы', () => {
  const d = expansionSeed(); d.state.rubles = 10000; d.state.upgrades.cleared = true;
  d.state.extraPlot = { owned: true, greenhouse: true, cooldown: 42 }; delete d.state.territory;
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  assert.match(g.w.document.querySelector('[data-land="0_nt"]').textContent.replace(/\s/g, ''), /8500/);
  let out = g.save(); assert.equal(out.state.rubles, 10000); assert.equal(out.state.extraPlot.cooldown, 42);
  g.w.document.querySelector('[data-land="0_nt"]').click(); out = g.save();
  assert.equal(out.state.rubles, 1500); assert.equal(out.state.extraPlot.greenhouse, true);
  g.dom.window.close();
});

test('можно последовательно выкупить каждый участок по нарастающей цене', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 1e13;
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  const ids = Array.from(g.w.RODNICHOK.World.PURCHASABLE_PLOTS, p => p.id);
  let balance = d.state.rubles, price = 5000;
  for (const id of ids) {
    const button = g.w.document.querySelector(`[data-land="${id}"]`);
    assert.equal(button.disabled, false, id);
    assert.equal(Number(button.textContent.replace(/\D/g, '')), price, id);
    button.click(); balance -= price;
    assert.equal(g.save().state.rubles, balance, id);
    assert.equal(g.w.document.querySelector(`[data-land="${id}"]`).disabled, true, id);
    price = Math.round(price * 1.7 / 100) * 100;
  }
  const out = g.save(); assert.equal(Object.keys(out.state.territory.owned).length, 25);
  assert.equal(out.state.extraPlot.owned, true);
  assert.match(g.w.document.querySelector('[data-land-status]').textContent, /Все участки выкуплены/);
  g.dom.window.close();
});

test('участки приносят доход раз в игровой день, не на паузе', () => {
  const d = expansionSeed(); d.state.day = 2; d.state.timeMin = 1439.99; d.state.rubles = 1000;
  d.state.extraPlot.owned = true; d.state.territory = { owned: { '0_nt': true } };
  const g = atPosition(d, 1200, 1600); g.click('btn-pause');
  for (let i = 0; i < 5; i++) g.frame(100 + i * 50);
  assert.equal(g.save().state.rubles, 1000);
  g.click('btn-resume'); g.frame(400); g.frame(450);
  assert.equal(g.save().state.rubles, 1200); assert.equal(g.save().state.day, 3);
  g.dom.window.close();
});

test('после выкупа участка соседа его сезонное поручение остаётся доступным', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 10000;
  d.state.seasonalQuest = { kind: 'autumn', step: 1 }; d.state.season = 'autumn';
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-land="1_nb"]').click();
  let out = g.save(); assert.equal(out.state.territory.owned['1_nb'], true);
  g.dom.window.close();
  g = atPosition(out, 500, 976); g.click('btn-touch-act'); out = g.save();
  assert.equal(out.state.seasonalQuest, null); assert.equal(out.state.stats.seasonalDone, 1);
  g.dom.window.close();
});

test('участок № 0 из старого сохранения можно бесплатно расчистить и собирать урожай', () => {
  const d = expansionSeed(); d.state.territory = { owned: { spring0: true } }; delete d.state.springPlot;
  let g = atPosition(d, 620, 390);
  assert.equal(g.w.RODNICHOK.World.isBlocked(620, 390, 16), false);
  let out = g.save(); assert.equal(out.state.springPlot.cleared, false); assert.equal(out.state.rubles, 1000);
  g.click('btn-touch-act'); out = g.save();
  assert.equal(out.state.springPlot.cleared, true); assert.equal(out.state.rubles, 1000);
  g.click('btn-touch-act'); out = g.save();
  assert.equal(out.state.rubles, 1140); assert.equal(out.state.springPlot.cooldown, 90);
  g.click('btn-touch-act'); assert.equal(g.save().state.rubles, 1140);
  g.dom.window.close();
  g = atPosition(out, 620, 390); out = g.save();
  assert.equal(out.state.springPlot.cleared, true); assert.equal(out.state.springPlot.cooldown, 90);
  g.click('btn-pause'); for (let i = 0; i < 6; i++) g.frame(100 + 50 * i);
  assert.equal(g.save().state.springPlot.cooldown, 90);
  g.click('btn-resume'); g.frame(400); g.frame(450);
  assert.ok(g.save().state.springPlot.cooldown < 90); g.dom.window.close();
});

test('без покупки участка № 0 нельзя расчистить и получить урожай', () => {
  const d = expansionSeed(); d.state.territory = { owned: {} };
  d.state.springPlot = { cleared: true, cooldown: 0 };
  const g = atPosition(d, 620, 390); g.click('btn-touch-act');
  const out = g.save(); assert.equal(out.state.rubles, 1000);
  assert.equal(out.state.springPlot.cleared, false); assert.equal(out.state.springPlot.cooldown, 0);
  g.dom.window.close();
});

test('очистка участка № 0 не мешает найти букву Р и напиться из Родника', () => {
  const d = expansionSeed(); d.state.territory = { owned: { spring0: true } };
  let g = atPosition(d, 620, 390); g.click('btn-touch-act'); let out = g.save(); g.dom.window.close();
  assert.equal(out.state.springPlot.cleared, true); assert.equal(out.state.lettersFound.r, false);
  out.state.zen = 50;
  g = atPosition(out, 500, 335); g.click('btn-touch-act'); out = g.save();
  assert.equal(out.state.lettersFound.r, true); assert.equal(out.state.lettersFound.springKey, true);
  assert.equal(out.state.story.blackDachnik, 3);
  g.click('btn-touch-act'); out = g.save(); assert.equal(out.state.zen, 65);
  g.dom.window.close();
  g = atPosition(out, 620, 390); g.click('btn-touch-act');
  assert.equal(g.save().state.rubles, 1380); g.dom.window.close();
});

test('карточка участка № 0 объясняет расчистку и ведёт к грядкам', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 10000;
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  const button = g.w.document.querySelector('[data-land="spring0"]');
  assert.match(button.closest('.shop-item').textContent, /расчистите их бесплатно/);
  button.click();
  assert.equal(g.save().state.territory.owned.spring0, true);
  g.w.document.querySelector('[data-land-route="spring0"]').click();
  const out = g.save(); assert.equal(out.pings.current.x, 620); assert.equal(out.pings.current.y, 390);
  g.dom.window.close();
});

test('второй урожай у Родника доступен только после роста в игровом времени', () => {
  const d = expansionSeed(); d.state.territory = { owned: { spring0: true } };
  d.state.springPlot = { cleared: true, cooldown: 0.06 };
  const g = atPosition(d, 620, 390); g.click('btn-touch-act');
  assert.equal(g.save().state.rubles, 1000);
  g.frame(100); g.frame(150); g.frame(200);
  assert.equal(g.save().state.springPlot.cooldown, 0);
  g.click('btn-touch-act');
  assert.equal(g.save().state.rubles, 1140); assert.equal(g.save().state.springPlot.cooldown, 90);
  g.dom.window.close();
});

test('урожай доступен у ворот каждого купленного участка и не повторяется немедленно', () => {
  const d = expansionSeed(); d.state.territory = { owned: {} }; d.state.lettersFound.r = true;
  const seed = started(); const plots = Array.from(seed.w.RODNICHOK.World.PURCHASABLE_PLOTS, p => ({ id: p.id, x: p.x, y: p.y, name: p.name })); seed.dom.window.close();
  for (const plot of plots.filter(p => !['spring0', '3_nb'].includes(p.id))) {
    const data = JSON.parse(JSON.stringify(d)); data.state.territory.owned[plot.id] = true;
    const g = atPosition(data, plot.x, plot.y); g.click('btn-touch-act'); const out = g.save();
    assert.equal(out.state.plotHarvest[plot.id], 90, plot.id + ' ' + plot.name);
    assert.equal(out.state.rubles, 1100, plot.id);
    g.click('btn-touch-act'); assert.equal(g.save().state.plotHarvest[plot.id], 90, plot.id);
    g.dom.window.close();
  }
});

test('цены растут от заработка, а не от денег в кошельке; покупки учитывают новую цену', () => {
  const d = expansionSeed(); d.state.rubles = 5000; d.state.upgrades.cleared = true;
  d.state.economy = { earned: 19970 }; d.state.territory = { owned: {} };
  let g = atPosition(d, 2355, 850); g.click('btn-touch-act'); let out = g.save();
  assert.equal(out.state.rubles, 5030); assert.equal(out.state.economy.earned, 20000);
  g.click('btn-shop'); assert.match(g.w.document.querySelector('[data-economy]').textContent, /\+10%/);
  const button = g.w.document.querySelector('[data-vehicle="quad"]');
  assert.match(button.textContent.replace(/\s/g, ''), /3080/); button.click(); out = g.save();
  assert.equal(out.state.rubles, 1950); assert.equal(out.state.economy.earned, 20000);
  g.dom.window.close();
  out.state.rubles = 1e9; out.state.economy = { earned: 0 };
  g = atPosition(out, 640, 1510); g.click('btn-shop');
  assert.match(g.w.document.querySelector('[data-economy]').textContent, /\+0%/);
  g.dom.window.close();
});

test('ягоды собираются летом раз за день, не зимой, и сохраняются', () => {
  const d = expansionSeed(); d.state.season = 'summer';
  let g = atPosition(d, 2355, 850); g.click('btn-touch-act'); let out = g.save();
  assert.equal(out.state.rubles, 1030); assert.equal(out.state.expansion.berryMask & 4, 4);
  g.click('btn-touch-act'); assert.equal(g.save().state.rubles, 1030); g.dom.window.close();
  g = atPosition(out, 2355, 850); g.click('btn-touch-act'); assert.equal(g.save().state.rubles, 1030); g.dom.window.close();
  out.state.day++; g = atPosition(out, 2355, 850); g.click('btn-touch-act'); out = g.save(); assert.equal(out.state.rubles, 1060); g.dom.window.close();
  out.state.day++; out.state.season = 'winter'; g = atPosition(out, 2355, 850); g.click('btn-touch-act'); assert.equal(g.save().state.rubles, 1060); g.dom.window.close();
});

test('шабашки выполняются у соседей и ограничены одним разом в игровой день', () => {
  for (const [id, x, y, reward] of [['wiring',780,1025,140],['bulb',1060,1025,90],['antenna',1620,1025,130],['gas',1900,1025,150],['battery',1340,1025,140]]) {
    const d = expansionSeed(); let g = atPosition(d, 640,1510); g.click('btn-shop');
    g.w.document.querySelector(`[data-job="${id}"]`).click(); let out = g.save(); assert.equal(out.state.errands.active.id,id); g.dom.window.close();
    g = atPosition(out,x,y); g.click('btn-touch-act'); out = g.save();
    assert.equal(out.state.rubles,1000+reward,id); assert.equal(out.state.errands.active,null,id);
    assert.equal(out.state.errands.completed[id],out.state.day,id); g.dom.window.close();
    g = atPosition(out,640,1510); g.click('btn-shop'); assert.equal(g.w.document.querySelector(`[data-job="${id}"]`).disabled,true,id); g.dom.window.close();
  }
});

test('расчистка снега требует зиму и внедорожник с отвалом', () => {
  const d = expansionSeed(); d.state.errands = { active: { id: 'snow', step: 0 }, completed: {} }; d.state.season = 'winter';
  let g = atPosition(d,780,515); g.click('btn-touch-act'); let out=g.save();
  assert.equal(out.state.errands.active.id,'snow'); assert.equal(out.state.rubles,1000); g.dom.window.close();
  out.state.vehicleIdx=2; out.state.ownedVehicles=[true,true,true]; out.state.season='summer';
  g=atPosition(out,780,515); g.click('btn-touch-act'); out=g.save(); assert.equal(out.state.rubles,1000); g.dom.window.close();
  out.state.season='winter'; g=atPosition(out,780,515); g.click('btn-touch-act'); out=g.save(); assert.equal(out.state.rubles,1180); assert.equal(out.state.errands.active,null); g.dom.window.close();
});

test('поездки требуют выбранный транспорт и два этапа; остановка добавляет дзен', () => {
  for (const [id,vehicle,x,y,dx,dy,reward] of [['quad',3,780,1025,1620,1025,160],['moto',4,1620,1025,780,1025,160],['stop',2,1060,1025,1160,1710,70]]) {
    const d=expansionSeed(); d.state.zen=50; d.state.errands={active:{id,step:0},completed:{}};
    let g=atPosition(d,x,y); g.click('btn-touch-act'); let out=g.save(); assert.equal(out.state.errands.active.step,0,id); g.dom.window.close();
    out.state.vehicleIdx=vehicle; out.state.ownedVehicles=[true,true,true,true,true];
    g=atPosition(out,x,y); g.click('btn-touch-act'); out=g.save(); assert.equal(out.state.errands.active.step,1,id); assert.equal(out.state.rubles,1000,id); g.dom.window.close();
    g=atPosition(out,dx,dy); g.click('btn-touch-act'); out=g.save(); assert.equal(out.state.rubles,1000+reward,id); assert.equal(out.state.errands.active,null,id);
    if(id==='stop') assert.equal(out.state.zen,70); g.dom.window.close();
  }
});

test('заказ на уголь требует три куска и тратит их только при выполнении', () => {
  const d=expansionSeed(); d.state.errands={active:{id:'coal',step:0},completed:{}}; d.state.expansion.coal=2;
  let g=atPosition(d,1900,1025); g.click('btn-touch-act'); let out=g.save(); assert.equal(out.state.rubles,1000); assert.equal(out.state.expansion.coal,2); g.dom.window.close();
  out.state.expansion.coal=3; g=atPosition(out,1900,1025); g.click('btn-touch-act'); out=g.save();
  assert.equal(out.state.rubles,1300); assert.equal(out.state.expansion.coal,0); assert.equal(out.state.errands.active,null); g.dom.window.close();
});

test('уголь тратится на улучшение мастерской, которое повышает награду за шабашки', () => {
  const d=expansionSeed(); d.state.expansion.coal=3;
  let g=atPosition(d,640,1510); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-coalwork="forge"]').disabled,true); let out=g.save(); g.dom.window.close();
  out.state.expansion.coal=4; g=atPosition(out,640,1510); g.click('btn-shop'); g.w.document.querySelector('[data-coalwork="forge"]').click(); out=g.save();
  assert.equal(out.state.rubles,600); assert.equal(out.state.expansion.coal,0); assert.equal(out.state.expansion.forge,true);
  g.w.document.querySelector('[data-job="bulb"]').click(); out=g.save(); g.dom.window.close();
  g=atPosition(out,1060,1025); g.click('btn-touch-act'); out=g.save(); assert.equal(out.state.rubles,720); g.dom.window.close();
});

test('высокий заработок ограничивает рост цен, не затрагивает цену участка и переживает сохранение', () => {
  const d=expansionSeed(); d.state.economy={earned:1e9}; d.state.upgrades.cleared=true; d.state.rubles=10000;
  let g=atPosition(d,640,1510); g.click('btn-shop'); assert.match(g.w.document.querySelector('[data-economy]').textContent,/\+50%/);
  assert.match(g.w.document.querySelector('[data-vehicle="quad"]').textContent.replace(/\s/g,''),/4200/);
  assert.match(g.w.document.querySelector('[data-land="0_nt"]').textContent.replace(/\s/g,''),/5000/);
  const out=g.save(); g.dom.window.close(); g=atPosition(out,640,1510); g.click('btn-shop');
  assert.match(g.w.document.querySelector('[data-economy]').textContent,/\+50%/); g.dom.window.close();
});

test('таймеры новых грядок независимы и не идут на паузе или после загрузки', () => {
  const d=expansionSeed(); d.state.territory={owned:{'0_nt':true,'0_nb':true}}; d.state.plotHarvest={'0_nt':20,'0_nb':60};
  let g=atPosition(d,640,1510); g.click('btn-pause'); for(let i=0;i<6;i++) g.frame(100+50*i);
  let out=g.save(); assert.equal(out.state.plotHarvest['0_nt'],20); assert.equal(out.state.plotHarvest['0_nb'],60); g.dom.window.close();
  g=atPosition(out,640,1510); out=g.save(); assert.equal(out.state.plotHarvest['0_nt'],20); assert.equal(out.state.plotHarvest['0_nb'],60);
  g.frame(100); g.frame(150); out=g.save(); assert.ok(out.state.plotHarvest['0_nt']<20); assert.ok(out.state.plotHarvest['0_nb']<60); g.dom.window.close();
});

test('старое сохранение переносится без потери угля, участков и ценовой надбавки', () => {
  const d=expansionSeed(); delete d.state.economy; delete d.state.plotHarvest; delete d.state.errands;
  d.state.expansion.coal=7; d.state.rubles=9000; d.state.territory={owned:{'0_nt':true}};
  const g=atPosition(d,640,1510); const out=g.save(); assert.equal(out.state.expansion.coal,7); assert.equal(out.state.rubles,9000);
  assert.equal(out.state.economy.earned,0); assert.equal(out.state.territory.owned['0_nt'],true); assert.equal(out.state.errands.active,null);
  g.click('btn-shop'); assert.match(g.w.document.querySelector('[data-economy]').textContent,/\+0%/); g.dom.window.close();
});

test('СамоКВАС: старое сохранение не теряет вещи и получает пустое производство', () => {
  const d = expansionSeed(); delete d.state.kvass; d.state.expansion.coal = 4; d.state.rubles = 5000;
  const g = atPosition(d, 640, 1510); const out = g.save();
  assert.equal(out.state.kvass.device, false); assert.equal(out.state.kvass.stock, 0); assert.equal(out.state.kvass.remaining, 0);
  assert.equal(out.state.expansion.coal, 4); assert.equal(out.state.rubles, 5000); g.dom.window.close();
});

test('СамоКВАС: покупка, расход ингредиентов и приготовление без повторного запуска', () => {
  const d = expansionSeed(); d.state.rubles = 5000;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  const kv = id => g.w.document.querySelector(`[data-kvass="${id}"]`);
  assert.equal(kv('device').disabled, true); assert.equal(kv('wort').disabled, true); assert.equal(kv('start').disabled, true);
  g.dom.window.close(); d.state.upgrades.cleared = true;
  g = atPosition(d, 640, 1510); g.click('btn-shop');
  kv('device').click(); assert.equal(g.save().state.rubles, 3200); assert.equal(kv('device').disabled, true);
  for (const id of ['wort', 'sugar', 'yeast']) kv(id).click();
  let out = g.save(); assert.equal(out.state.rubles, 3100);
  assert.equal(out.state.kvass.wort, 1); assert.equal(out.state.kvass.sugar, 1); assert.equal(out.state.kvass.yeast, 1);
  kv('start').click(); out = g.save();
  assert.equal(out.state.kvass.remaining, 60); assert.equal(out.state.kvass.wort, 0); assert.equal(out.state.kvass.sugar, 0); assert.equal(out.state.kvass.yeast, 0);
  assert.equal(kv('start').disabled, true); assert.equal(kv('sell').disabled, true);
  for (let i = 0; i < 10; i++) g.frame(100 + 50*i);
  assert.equal(g.save().state.kvass.remaining, 60, 'открытый магазин приостанавливает приготовление');
  g.dom.window.close();
  g = atPosition(out, 640, 1510); g.frame(100); g.frame(150);
  assert.ok(g.save().state.kvass.remaining < 60); g.dom.window.close();
});

test('СамоКВАС: готовая партия появляется один раз, продаётся поштучно и входит в заработок', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true;
  d.state.kvass = { device: true, wort: 0, sugar: 0, yeast: 0, remaining: 0.06, stock: 0 };
  let g = atPosition(d, 640, 1510); g.frame(100); g.frame(150); g.frame(200);
  let out = g.save(); assert.equal(out.state.kvass.remaining, 0); assert.equal(out.state.kvass.stock, 3);
  g.dom.window.close(); g = atPosition(out, 640, 1510); g.frame(300); g.frame(350);
  assert.equal(g.save().state.kvass.stock, 3); g.click('btn-shop');
  const sell = () => g.w.document.querySelector('[data-kvass="sell"]');
  sell().click(); sell().click(); sell().click(); out = g.save();
  assert.equal(out.state.rubles, 1300); assert.equal(out.state.kvass.stock, 0); assert.equal(out.state.economy.earned, 300);
  assert.equal(sell().disabled, true); sell().click(); assert.equal(g.save().state.rubles, 1300); g.dom.window.close();
});

test('СамоКВАС: пауза, вместимость и цены магазина защищают от потерь и повторных покупок', () => {
  const d = expansionSeed(); d.state.rubles = 5000; d.state.economy = { earned: 600000 }; d.state.upgrades.cleared = true;
  d.state.kvass = { device: true, wort: 1, sugar: 1, yeast: 1, remaining: 20, stock: 6 };
  let g = atPosition(d, 640, 1510); g.click('btn-pause'); for (let i = 0; i < 10; i++) g.frame(100 + 50*i);
  let out = g.save(); assert.equal(out.state.kvass.remaining, 20); g.dom.window.close();
  out.state.kvass.remaining = 0; out.state.kvass.stock = 7;
  g = atPosition(out, 640, 1510); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-kvass="start"]').disabled, true);
  const wort = () => g.w.document.querySelector('[data-kvass="wort"]');
  assert.match(wort().textContent, /80/); wort().click(); out = g.save();
  assert.equal(out.state.rubles, 4920); assert.equal(out.state.kvass.wort, 2); assert.equal(out.state.economy.earned, 600000); g.dom.window.close();
});

test('СамоКВАС: недостаточно денег и сырья, инвентарь ограничен', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 10;
  d.state.kvass = { device: true, wort: 99, sugar: 1, yeast: 0, remaining: 0, stock: 0 };
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  const pick = id => g.w.document.querySelector(`[data-kvass="${id}"]`);
  assert.equal(pick('wort').disabled, true); assert.equal(pick('yeast').disabled, true);
  assert.equal(pick('start').disabled, true); assert.match(pick('start').textContent, /дрожжи/);
  pick('start').click(); const out = g.save();
  assert.equal(out.state.rubles, 10); assert.equal(out.state.kvass.wort, 99); assert.equal(out.state.kvass.sugar, 1); assert.equal(out.state.kvass.remaining, 0);
  g.dom.window.close();
});

test('СамоКВАС: свободное место сохраняется во время партии и после неё', () => {
  const d = expansionSeed(); d.state.kvass = { device: true, wort: 1, sugar: 1, yeast: 1, remaining: 0.06, stock: 6 };
  let g = atPosition(d, 640, 1510); g.frame(100); g.frame(150); g.frame(200);
  let out = g.save(); assert.equal(out.state.kvass.stock, 9); assert.equal(out.state.kvass.remaining, 0); g.dom.window.close();
  g = atPosition(out, 640, 1510); g.click('btn-shop');
  assert.equal(g.w.document.querySelector('[data-kvass="start"]').disabled, true);
  for (let i = 0; i < 3; i++) g.w.document.querySelector('[data-kvass="sell"]').click();
  assert.equal(g.w.document.querySelector('[data-kvass="start"]').disabled, false);
  g.w.document.querySelector('[data-kvass="start"]').click(); out = g.save();
  assert.equal(out.state.kvass.stock, 6); assert.equal(out.state.kvass.remaining, 60); g.dom.window.close();
});

test('флагшток и флаги: старое сохранение переносится без бесплатных построек', () => {
  const d=expansionSeed(); delete d.state.flagpole; d.state.kvass.device=true; d.state.rubles=2300;
  const g=atPosition(d,640,1510); let out=g.save();
  assert.equal(out.state.flagpole.built,false); assert.equal(out.state.flagpole.selected,''); assert.deepEqual(Object.keys(out.state.flagpole.owned),[]);
  assert.equal(out.state.kvass.device,true); assert.equal(out.state.rubles,2300);
  g.click('btn-shop'); assert.equal(g.w.document.querySelector('[data-flagpole="build"]').disabled,true);
  assert.equal(g.w.document.querySelector('[data-flag="russia"]').disabled,true); g.dom.window.close();
});

test('постройка и каждый флаг оплачиваются отдельно, смена и снятие бесплатны', () => {
  const d=expansionSeed(); d.state.upgrades.cleared=true; d.state.rubles=2000;
  let g=atPosition(d,640,1510); g.click('btn-shop');
  const pole=() => g.w.document.querySelector('[data-flagpole="build"]');
  const flag=id => g.w.document.querySelector(`[data-flag="${id}"]`);
  assert.equal(flag('russia').disabled,true); pole().click(); let out=g.save();
  assert.equal(out.state.rubles,1100); assert.equal(out.state.flagpole.built,true); assert.equal(out.state.flagpole.selected,''); assert.equal(pole().disabled,true);
  flag('russia').click(); out=g.save(); assert.equal(out.state.rubles,900); assert.equal(out.state.flagpole.selected,'russia'); assert.equal(out.state.flagpole.owned.russia,true);
  assert.equal(flag('russia').disabled,true); flag('zenit').click(); out=g.save(); assert.equal(out.state.rubles,650); assert.equal(out.state.flagpole.selected,'zenit');
  flag('russia').click(); out=g.save(); assert.equal(out.state.rubles,650); assert.equal(out.state.flagpole.selected,'russia');
  g.w.document.querySelector('[data-flag-lower]').click(); out=g.save(); assert.equal(out.state.flagpole.selected,''); assert.equal(out.state.rubles,650);
  assert.equal(out.state.flagpole.owned.russia,true); assert.equal(out.state.flagpole.owned.zenit,true); g.dom.window.close();
  g=atPosition(out,640,1510); g.click('btn-shop'); flag('zenit').click(); out=g.save();
  assert.equal(out.state.rubles,650); assert.equal(out.state.flagpole.selected,'zenit'); g.dom.window.close();
});

test('каталог содержит российский, Андреевский, ВДВ, пиратский, футбольные и праздничные флаги', () => {
  const g=started(); g.click('btn-shop');
  const ids=Array.from(g.w.document.querySelectorAll('[data-flag]'), el => el.dataset.flag);
  assert.equal(ids.length,18); assert.equal(new Set(ids).size,18);
  for (const id of ['russia','andreevsky','vdv','pirate','football','zenit','spartak','cska','loko','dinamo','krasnodar','rubin','rostov','krylia','akhmat','newyear','spring','victory']) assert.ok(ids.includes(id),id);
  assert.equal(g.w.document.querySelectorAll('.flag-preview').length,18);
  assert.equal(g.w.document.querySelectorAll('.land-catalog > summary').length,1);
  assert.equal(g.w.document.querySelectorAll('.flag-catalog > summary').length,1);
  assert.match(g.w.document.querySelector('.flag-catalog').parentElement.textContent,/без официальных эмблем/); g.dom.window.close();
});

test('цены флагштока и флагов учитывают экономику; при нехватке денег покупка запрещена', () => {
  const d=expansionSeed(); d.state.upgrades.cleared=true; d.state.rubles=1340; d.state.economy={earned:600000};
  let g=atPosition(d,640,1510); g.click('btn-shop'); let pole=g.w.document.querySelector('[data-flagpole="build"]');
  assert.match(pole.textContent.replace(/\s/g,''),/1350/); assert.equal(pole.disabled,true); pole.click(); assert.equal(g.save().state.rubles,1340); g.dom.window.close();
  d.state.rubles=1640; g=atPosition(d,640,1510); g.click('btn-shop'); g.w.document.querySelector('[data-flagpole="build"]').click();
  let b=g.w.document.querySelector('[data-flag="russia"]'); assert.match(b.textContent.replace(/\s/g,''),/300/); assert.equal(b.disabled,true);
  assert.equal(g.save().state.rubles,290); b.click(); assert.equal(g.save().state.flagpole.selected,''); g.dom.window.close();
});

test('повреждённый выбор флага не даёт поднять некупленный флаг', () => {
  const d=expansionSeed(); d.state.flagpole={built:true,owned:{russia:true},selected:'zenit'};
  let g=atPosition(d,640,1510); let out=g.save(); assert.equal(out.state.flagpole.selected,''); assert.equal(out.state.flagpole.owned.russia,true); g.dom.window.close();
  out.state.flagpole.selected='toString'; g=atPosition(out,640,1510); out=g.save(); assert.equal(out.state.flagpole.selected,''); g.dom.window.close();
});

test('купленный флаг не меняется при смене праздника и перезагрузке', () => {
  const d=expansionSeed(); d.state.flagpole={built:true,owned:{russia:true, newyear:true},selected:'russia'};
  let g=atPosition(d,640,1510,{now:localDate(2026,12,31)}); g.frame(100); let out=g.save();
  assert.equal(out.state.flagpole.selected,'russia'); assert.deepEqual(g.errors,[]); g.dom.window.close();
  g=atPosition(out,640,1510,{now:localDate(2027,5,9)}); g.frame(100); out=g.save();
  assert.equal(out.state.flagpole.selected,'russia'); assert.equal(out.state.flagpole.owned.newyear,true); assert.deepEqual(g.errors,[]); g.dom.window.close();
});

test('карта показывает только собственные участки, ставит ориентир и сохраняет прежнюю цель', () => {
  const d = expansionSeed(); d.state.extraPlot.owned = true;
  d.state.territory = { owned: { '0_nt': true, spring0: true } };
  d.pings = { current: { x: 1800, y: 1000, label: 'Задание соседа', icon: '📍', ttl: 300 }, saved: [] };
  const g = atPosition(d, 640, 1510);
  g.click('btn-map');
  assert.equal(g.visible('map-overlay'), true); assert.equal(g.save().state.paused, true);
  const select = g.w.document.getElementById('map-plot-select');
  assert.deepEqual(Array.from(select.options, o => o.value).sort(), ['0_nt', '3_nb', 'home13', 'spring0']);
  g.click('map-toggle-plots'); assert.equal(g.w.document.getElementById('map-toggle-plots').getAttribute('aria-pressed'), 'false');
  select.value = 'spring0'; g.click('map-route');
  assert.equal(g.visible('map-overlay'), false);
  const out = g.save(); assert.equal(out.pings.current.label, 'Участок № 0 · Родник');
  assert.equal(out.pings.current.x, 620); assert.equal(out.pings.current.y, 390);
  assert.ok(out.pings.saved.some(p => p.label === 'Задание соседа'));
  assert.equal(out.state.extraPlot.owned, true); assert.equal(out.state.territory.owned['0_nt'], true);
  g.click('btn-map'); assert.equal(g.w.RODNICHOK_NATIVE.onBackPressed(), true);
  assert.equal(g.visible('map-overlay'), false); assert.equal(g.save().state.paused, false);
  g.dom.window.close();
});

test('магазин открывает быстрый доступ, сохраняет выбранный раздел после покупки', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.upgrades.beds = true; d.state.rubles = 10000;
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  const doc = g.w.document, tab = id => doc.querySelector(`[data-shop-tab="${id}"]`);
  const fertilizer = () => doc.querySelector('[data-expansion="fertilizer"]');
  assert.equal(tab('quick').getAttribute('aria-pressed'), 'true');
  assert.equal(fertilizer().closest('[data-shop-category]').hidden, false);
  assert.equal(doc.querySelector('[data-plot="buy"]').closest('[data-shop-category]').hidden, true);
  fertilizer().click(); assert.equal(g.save().state.expansion.fertilizer, true); assert.equal(fertilizer().disabled, true);
  tab('plots').click(); doc.querySelector('[data-plot="buy"]').click();
  assert.equal(tab('plots').getAttribute('aria-pressed'), 'true');
  assert.equal(doc.querySelector('[data-plot="buy"]').closest('[data-shop-category]').hidden, false);
  assert.equal(g.save().state.extraPlot.owned, true);
  for (const id of ['build', 'garden', 'vehicles', 'tools', 'jobs', 'kvass', 'pets', 'festival']) {
    tab(id).click(); assert.ok(Array.from(doc.querySelectorAll('[data-shop-category]')).some(el => !el.hidden && el.dataset.shopCategory === id), id);
  }
  g.dom.window.close();
});

test('названия товаров, транспорта и флагов в интерфейсе нейтральны', () => {
  const g = started(); g.click('btn-shop');
  const shop = g.w.document.getElementById('shop-grid');
  const text = shop.textContent;
  assert.match(text, /Насос и водосточный жёлоб/);
  assert.match(text, /Бензокоса/); assert.match(text, /Внедорожник с отвалом/);
  assert.match(text, /Голубой · белый · синий/);
  assert.doesNotMatch(text, /Grand\s*Line|Гранд\s*лайн|Патриот|Россет|«Нив[аыуеы]»|Зенит|Спартак|ЦСКА|Крылья Советов/i);
  g.dom.window.close();
});

for (const picked of [false, true]) {
  test(`старый заказ водостока обновляется без потери этапа: ${picked ? 'уже взят' : 'ещё не взят'}`, () => {
    const d = expansionSeed(); d.state.rubles = 1234; d.state.tools.drainage = true;
    d.state.flagpole = { built: true, selected: 'zenit', owned: { zenit: true } };
    d.state.activeOrder = {
      id: 'gutter', itemName: 'Водосток Grand Line 1,5 м', sender: 'Кирилл 84-й — кровля и желоба',
      ini: 'КР', bg: '#4a5568', doneText: 'Спасибо!',
      pickX: 752, pickY: 1222, pickPrompt: '[E] Забрать жёлоб Grand Line у Магазина',
      dropX: 1085, dropY: 720, dropPrompt: '[E] Привезти водосток Кириллу к 4-й (+120 ₽)', reward: 120, picked
    };
    d.pings = { current: { x: picked ? 1085 : 752, y: picked ? 720 : 1222, label: 'Водосток Grand Line', icon: picked ? '📬' : '🧺', ttl: 9999, taskKind: 'order' }, saved: [] };
    const g = atPosition(d, 640, 1510);
    const out = g.save(), order = out.state.activeOrder;
    assert.equal(order.itemName, 'Водосточный жёлоб 1,5 м');
    assert.equal(order.pickPrompt, '[E] Забрать жёлоб у Магазина');
    assert.equal(order.picked, picked); assert.equal(order.reward, 120);
    assert.equal(out.state.rubles, 1234); assert.equal(out.state.tools.drainage, true);
    assert.equal(out.state.flagpole.owned.zenit, true); assert.equal(out.state.flagpole.selected, 'zenit');
    assert.doesNotMatch(JSON.stringify(out), /Grand\s*Line/i);
    assert.doesNotMatch(g.w.document.getElementById('chat-feed').textContent, /Grand\s*Line/i);
    assert.match(out.pings.current.label, /Водосточный жёлоб/);
    g.click('btn-shop');
    assert.match(g.w.document.querySelector('[data-flag-status]').textContent, /Голубой · белый · синий/);
    assert.equal(g.w.document.querySelector('[data-flag="zenit"]').textContent, 'Поднят ✓');
    g.dom.window.close();
  });
}

test('флагштоки и флаги покупаются отдельно на своих участках и сохраняются', () => {
  const d = expansionSeed(); d.state.rubles = 10000; d.state.upgrades.cleared = true;
  d.state.extraPlot.owned = true; d.state.territory.owned = { '0_nt': true, spring0: true };
  d.state.flagpole = { built: true, owned: { russia: true }, selected: 'russia' };
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  let doc = g.w.document;
  const choose = id => { const select = doc.getElementById('flag-plot-select'); select.value = id; select.dispatchEvent(new g.w.Event('change', { bubbles: true })); };
  const click = selector => doc.querySelector(selector).click();
  assert.deepEqual(Array.from(doc.querySelectorAll('#flag-plot-select option'), o => o.value).sort(), ['0_nt', '3_nb', 'home13', 'spring0']);
  assert.equal(doc.querySelector('[data-flag="russia"]').textContent, 'Поднят ✓');
  choose('3_nb'); assert.equal(doc.getElementById('flag-plot-select').value, '3_nb');
  assert.equal(doc.querySelector('[data-flag="russia"]').disabled, true);
  click('[data-flagpole="build"]'); assert.equal(doc.getElementById('flag-plot-select').value, '3_nb');
  click('[data-flag="russia"]');
  let out = g.save(); assert.equal(out.state.rubles, 8900); assert.equal(out.state.plotFlagpoles['3_nb'].selected, 'russia');
  assert.equal(out.state.flagpole.selected, 'russia'); assert.equal(out.state.flagpole.owned.russia, true);
  choose('spring0'); click('[data-flagpole="build"]'); click('[data-flag="pirate"]');
  out = g.save(); assert.equal(out.state.rubles, 7800); assert.equal(out.state.plotFlagpoles.spring0.selected, 'pirate');
  choose('0_nt'); click('[data-flagpole="build"]'); click('[data-flag="newyear"]');
  out = g.save(); assert.equal(out.state.rubles, 6720); assert.equal(out.state.plotFlagpoles['0_nt'].selected, 'newyear');
  choose('3_nb'); click('[data-flag-lower]'); out = g.save();
  assert.equal(out.state.plotFlagpoles['3_nb'].selected, ''); assert.equal(out.state.plotFlagpoles['3_nb'].owned.russia, true);
  click('[data-flag="russia"]'); out = g.save(); assert.equal(out.state.rubles, 6720);
  assert.equal(out.state.plotFlagpoles.spring0.selected, 'pirate');
  g.dom.window.close(); g = atPosition(out, 640, 1510); doc = g.w.document; g.click('btn-shop');
  choose('spring0'); assert.match(doc.querySelector('[data-flag-status]').textContent, /Весёлый Роджер/);
  assert.equal(g.save().state.plotFlagpoles['0_nt'].selected, 'newyear');
  choose('home13'); assert.match(doc.querySelector('[data-flag-status]').textContent, /Россия/);
  assert.deepEqual(g.errors, []); g.dom.window.close();
});

test('все 26 дополнительных участков доступны в списке и флагштоки рисуются', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.extraPlot.owned = true;
  const initial = started(); const plots = Array.from(initial.w.RODNICHOK.World.PURCHASABLE_PLOTS, p => ({ id: p.id, x: p.x, y: p.y })); initial.dom.window.close();
  d.state.territory.owned = Object.fromEntries(plots.filter(p => p.id !== '3_nb').map(p => [p.id, true]));
  d.state.plotFlagpoles = Object.fromEntries(plots.map(p => [p.id, { built: true, owned: { russia: true }, selected: 'russia' }]));
  const moves = [], g = atPosition(d, 640, 1510, { drawCalls: moves });
  g.click('btn-shop'); assert.equal(g.w.document.querySelectorAll('#flag-plot-select option').length, 27);
  for (const lot of plots) {
    const x = lot.id === 'spring0' ? 665 : lot.id === '3_nb' ? 982 : lot.x - 48;
    const y = lot.id === 'spring0' ? 425 : lot.id === '3_nb' ? 975 : lot.id.endsWith('_nt') ? lot.y + 55 : lot.y - 45;
    assert.ok(moves.some(point => point[0] === x && point[1] === y), `флагшток ${lot.id}`);
  }
  assert.equal(Object.keys(g.save().state.plotFlagpoles).length, 26); assert.deepEqual(g.errors, []); g.dom.window.close();
});

test('чужие и повреждённые флагштоки игнорируются при загрузке', () => {
  const d = expansionSeed(); d.state.territory.owned = { '0_nt': true };
  d.state.plotFlagpoles = { '0_nt': { built: true, owned: { russia: true }, selected: 'pirate' }, '1_nt': { built: true, owned: { russia: true }, selected: 'russia' }, strange: { built: true } };
  const g = atPosition(d, 640, 1510); const out = g.save();
  assert.equal(out.state.plotFlagpoles['0_nt'].selected, ''); assert.equal(out.state.plotFlagpoles['0_nt'].owned.russia, true);
  assert.equal(out.state.plotFlagpoles['1_nt'], undefined); assert.equal(out.state.plotFlagpoles.strange, undefined); g.dom.window.close();
});

test('жёлто-синий флаг заменён фиолетово-белым с сохранением покупки', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true;
  d.state.flagpole = { built: true, selected: 'rostov', owned: { rostov: true } };
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  const card = g.w.document.querySelector('[data-flag="rostov"]').closest('.shop-item');
  assert.match(card.textContent, /Фиолетовый · белый/); assert.equal(g.w.document.querySelector('[data-flag="rostov"]').textContent, 'Поднят ✓');
  assert.equal(g.w.document.querySelector('[aria-label="Предпросмотр: Жёлтый · синий"]'), null);
  assert.equal(g.save().state.flagpole.selected, 'rostov'); assert.equal(g.save().state.flagpole.owned.rostov, true); g.dom.window.close();
});

test('карта окрашивает готовый урожай в красный и подписывает статус в списке', () => {
  const d = expansionSeed(); d.state.upgrades.beds = true; d.meta.harvestReady = true;
  d.state.extraPlot.owned = true; d.state.extraPlot.cooldown = 0;
  d.state.territory.owned = { '0_nt': true, '0_nb': true, spring0: true };
  d.state.springPlot = { cleared: false, cooldown: 0 }; d.state.plotHarvest = { '0_nb': 30 };
  const arcs = [], g = atPosition(d, 640, 1510, { arcFills: arcs }); arcs.length = 0; g.click('btn-map');
  const options = Array.from(g.w.document.querySelectorAll('#map-plot-select option'));
  const opt = id => options.find(o => o.value === id).textContent;
  assert.match(opt('home13'), /урожай готов/); assert.match(opt('3_nb'), /урожай готов/);
  assert.match(opt('0_nt'), /урожай готов/); assert.doesNotMatch(opt('0_nb'), /урожай готов/); assert.doesNotMatch(opt('spring0'), /урожай готов/);
  const dots = arcs.filter(a => a.color === '#f04343' || a.color === '#35e389');
  assert.equal(dots.filter(a => a.color === '#f04343').length, 3);
  assert.equal(dots.filter(a => a.color === '#35e389').length, 2);
  assert.match(g.w.document.querySelector('.map-legend').textContent, /🔴 Урожай готов/);
  g.dom.window.close();
  d.meta.harvestReady = false; d.state.springPlot.cleared = true; d.state.extraPlot.cooldown = 12;
  const h = atPosition(d, 640, 1510); h.click('btn-map');
  const texts = Object.fromEntries(Array.from(h.w.document.querySelectorAll('#map-plot-select option'), o => [o.value, o.textContent]));
  assert.match(texts.spring0, /урожай готов/); assert.doesNotMatch(texts.home13, /урожай готов/); assert.doesNotMatch(texts['3_nb'], /урожай готов/);
  h.dom.window.close();
});

test('рейтинг заданий и имущества снижает взнос и переплату и ускоряет рассмотрение', () => {
  const base = expansionSeed(); base.state.upgrades.cleared = true;
  let g = atPosition(base, 640, 1510); g.click('btn-shop');
  let text = g.w.document.querySelector('[data-shop-category="credit"]').textContent;
  assert.match(text, /рейтинг: 0/); assert.match(text, /взнос 20%/); assert.match(text, /переплата 20%/); assert.match(text, /рассмотрение 60 с/);
  g.dom.window.close();
  base.state.stats.ordersDone = 5;
  g = atPosition(base, 640, 1510); g.click('btn-shop'); text = g.w.document.querySelector('[data-shop-category="credit"]').textContent;
  assert.match(text, /взнос 15%/); assert.match(text, /переплата 14%/); assert.match(text, /рассмотрение 40 с/); g.dom.window.close();
  base.state.territory.owned = { '0_nt': true, '0_nb': true, spring0: true }; base.state.errands.total = 4;
  g = atPosition(base, 640, 1510); g.click('btn-shop'); text = g.w.document.querySelector('[data-shop-category="credit"]').textContent;
  assert.match(text, /рейтинг: 15/); assert.match(text, /взнос 10%/); assert.match(text, /переплата 8%/); assert.match(text, /рассмотрение 20 с/); g.dom.window.close();
});

test('заявка на ипотеку ждёт игрового времени, оформляется отдельно и сохраняет покупку', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 2000;
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  const doc = g.w.document, select = doc.querySelector('[data-credit-target="mortgage"]');
  select.value = '3_nb'; select.dispatchEvent(new g.w.Event('change', { bubbles: true }));
  doc.querySelector('[data-credit-action="mortgage-apply"]').click();
  let out = g.save(); assert.equal(out.state.loans.mortgage.status, 'review'); assert.equal(out.state.loans.mortgage.wait, 60);
  assert.equal(out.state.rubles, 2000); assert.equal(out.state.extraPlot.owned, false);
  for (let i = 0; i < 10; i++) g.frame(100 + 50 * i);
  out = g.save(); assert.equal(out.state.loans.mortgage.wait, 60); g.dom.window.close();
  out.state.loans.mortgage.wait = 0.05;
  g = atPosition(out, 640, 1510); g.frame(100); g.frame(150); g.frame(200);
  out = g.save(); assert.equal(out.state.loans.mortgage.status, 'approved'); assert.equal(out.state.rubles, 2000);
  g.click('btn-shop'); assert.match(g.w.document.querySelector('[data-credit-status="mortgage"]').textContent.replace(/\s/g,''), /взнос1000₽;долг4800₽/);
  g.w.document.querySelector('[data-credit-action="mortgage-accept"]').click(); out = g.save();
  assert.equal(out.state.rubles, 1000); assert.equal(out.state.extraPlot.owned, true);
  assert.equal(out.state.loans.mortgage.balance, 4800); assert.equal(out.state.loans.mortgage.payment, 800); assert.equal(out.state.loans.mortgage.nextDay, 2);
  g.dom.window.close(); g = atPosition(out, 640, 1510); out = g.save();
  assert.equal(out.state.extraPlot.owned, true); assert.equal(out.state.loans.mortgage.balance, 4800); assert.deepEqual(g.errors, []); g.dom.window.close();
});

test('дом по ипотеке и техника в кредит дают прежние игровые улучшения', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.upgrades.bytovka = true; d.state.rubles = 5000;
  d.state.loans = { mortgage: { status: 'approved', target: 'house', down: 20, rate: 20, wait: 0 }, auto: { status: 'approved', target: 'motoblock', down: 20, rate: 20, wait: 0 } };
  let g = atPosition(d, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-credit-action="mortgage-accept"]').click();
  g.w.document.querySelector('[data-credit-action="auto-accept"]').click();
  const out = g.save(); assert.equal(out.state.upgrades.house, true); assert.equal(out.state.ownedVehicles[1], true);
  assert.equal(out.state.vehicleIdx, 1); assert.equal(out.state.rubles, 4230);
  assert.equal(out.state.loans.mortgage.balance, 2496); assert.equal(out.state.loans.auto.balance, 1200);
  g.dom.window.close();
});

test('ежедневные платежи не уходят в минус, просрочка не увеличивает долг и доступно досрочное погашение', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.extraPlot.owned = true; d.state.rubles = 0;
  d.state.day = 1; d.state.timeMin = 1439.99;
  d.state.loans = { mortgage: { status: 'active', target: '3_nb', balance: 4800, payment: 800, overdue: 0, nextDay: 2 }, auto: null };
  let g = atPosition(d, 640, 1510); g.frame(100); g.frame(150); let out = g.save();
  assert.equal(out.state.rubles, 0); assert.equal(out.state.loans.mortgage.balance, 4700); assert.equal(out.state.loans.mortgage.overdue, 700);
  assert.equal(out.state.extraPlot.owned, true); g.dom.window.close();
  out.state.timeMin = 1439.99; g = atPosition(out, 640, 1510); g.frame(100); g.frame(150); out = g.save();
  assert.equal(out.state.loans.mortgage.balance, 4600); assert.equal(out.state.loans.mortgage.overdue, 1400);
  g.dom.window.close(); out.state.rubles = 5000; g = atPosition(out, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-credit-action="mortgage-repay"]').click(); out = g.save();
  assert.equal(out.state.loans.mortgage, null); assert.equal(out.state.rubles, 400); assert.equal(out.state.extraPlot.owned, true); g.dom.window.close();
});

test('заявку нельзя оформить повторно после покупки объекта за наличные', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 7000;
  d.state.loans = { mortgage: { status: 'approved', target: '3_nb', down: 20, rate: 20, wait: 0 }, auto: null };
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-plot="buy"]').click();
  const out = g.save(); assert.equal(out.state.rubles, 2000); assert.equal(out.state.extraPlot.owned, true);
  assert.match(g.w.document.querySelector('[data-credit-status="mortgage"]').textContent, /уже куплен или недоступен/);
  assert.equal(g.w.document.querySelector('[data-credit-action="mortgage-accept"]').disabled, true);
  g.w.document.querySelector('[data-credit-action="mortgage-cancel"]').click(); assert.equal(g.save().state.loans.mortgage, null); g.dom.window.close();
});

test('цена ипотеки пересчитывается после покупки другого участка до оформления', () => {
  const d = expansionSeed(); d.state.upgrades.cleared = true; d.state.rubles = 10000;
  d.state.loans = { mortgage: { status: 'approved', target: '0_nt', down: 20, rate: 20, wait: 0 }, auto: null };
  const g = atPosition(d, 640, 1510); g.click('btn-shop');
  g.w.document.querySelector('[data-land="0_nb"]').click();
  assert.match(g.w.document.querySelector('[data-credit-status="mortgage"]').textContent.replace(/\s/g, ''), /Цена8500₽;взнос1700₽;долг8160₽/);
  g.w.document.querySelector('[data-credit-action="mortgage-accept"]').click();
  const out = g.save(); assert.equal(out.state.rubles, 3300); assert.equal(out.state.loans.mortgage.balance, 8160);
  assert.equal(out.state.territory.owned['0_nt'], true); assert.equal(out.state.territory.owned['0_nb'], true); g.dom.window.close();
});

test('при двух кредитах ипотека списывается первой и повторная загрузка не списывает платёж дважды', () => {
  const d = expansionSeed(); d.state.rubles = 200; d.state.day = 1; d.state.timeMin = 1439.99;
  d.state.extraPlot.owned = true; d.state.ownedVehicles = [true, true, false, false, false];
  d.state.loans = {
    mortgage: { status: 'active', target: '3_nb', balance: 1200, payment: 200, overdue: 0, nextDay: 2 },
    auto: { status: 'active', target: 'motoblock', balance: 1200, payment: 200, overdue: 0, nextDay: 2 }
  };
  let g = atPosition(d, 640, 1510); g.frame(100); g.frame(150); let out = g.save();
  assert.equal(out.state.rubles, 0); assert.equal(out.state.loans.mortgage.balance, 1000);
  assert.equal(out.state.loans.auto.balance, 1100); assert.equal(out.state.loans.auto.overdue, 100);
  g.dom.window.close(); g = atPosition(out, 640, 1510); g.frame(100); g.frame(150); out = g.save();
  assert.equal(out.state.loans.mortgage.balance, 1000); assert.equal(out.state.loans.auto.balance, 1100); g.dom.window.close();
});

test('ягоды рисуются без шрифта и исчезают после сбора или зимой', () => {
  const berryDots = arcs => arcs.filter(a => a.color === '#292c70' && [[2493, 707], [2539, 793], [2350, 843]].some(([x, y]) => a.point[0] === x && a.point[1] === y));
  const d = expansionSeed(); d.state.season = 'summer';
  let arcs = [], g = atPosition(d, 2355, 850, { arcFills: arcs });
  arcs.length = 0; g.frame(100); assert.equal(berryDots(arcs).length, 3);
  g.click('btn-touch-act'); arcs.length = 0; g.frame(150);
  assert.equal(berryDots(arcs).length, 2);
  const out = g.save(); g.dom.window.close();
  arcs = []; out.state.season = 'winter'; g = atPosition(out, 2355, 850, { arcFills: arcs });
  arcs.length = 0; g.frame(100); assert.equal(berryDots(arcs).length, 0);
  assert.deepEqual(g.errors, []); g.dom.window.close();
  assert.doesNotMatch(fs.readFileSync('js/game.js', 'utf8'), /🫐/);
});
