'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync('index.html', 'utf8');
const scripts = ['js/version.js', 'js/audio.js', 'js/world.js', 'js/game.js'];
const SAVE = 'rodnichok_save_v1';
const SETTINGS = 'rodnichok_settings_v1';

function boot(storage = {}) {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', error => errors.push(error));
  const dom = new JSDOM(html, { url: 'https://appassets.androidplatform.net/assets/www/index.html', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: console });
  const w = dom.window;
  for (const [key, value] of Object.entries(storage)) w.localStorage.setItem(key, value);
  // JSDOM не рисует canvas и не загружает изображения; тестируется логика, а не графика.
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'measureText') return text => ({ width: String(text).length * 8 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      return () => {};
    },
    set(target, key, value) { target[key] = value; return true; }
  });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  w.Image = class { constructor() { this.complete = true; this.naturalWidth = 1024; this.naturalHeight = 1024; } };
  w.requestAnimationFrame = () => 1;
  for (const script of scripts) w.eval(fs.readFileSync(script, 'utf8'));
  const click = id => w.document.getElementById(id).click();
  const visible = id => !w.document.getElementById(id).classList.contains('hidden');
  const save = () => { w.RODNICHOK_NATIVE.onAppPause(); return JSON.parse(w.localStorage.getItem(SAVE)); };
  return { dom, w, click, visible, save, errors };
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
