'use strict';

window.RODNICHOK = window.RODNICHOK || {};

window.RODNICHOK.World = (function () {
  const W = 2800;
  const H = 2000;

  const SEASONS = {
    spring: {
      id: 'spring',
      name: 'Весна',
      icon: '🌱',
      grass: '#4c703c',
      grassAlt: '#436535',
      tint: 'rgba(110, 178, 76, 0.14)',
      road: '#8a7658',
      roadMud: '#5e4b34',
      asphalt: '#3e4247',
      water: '#2b5d70',
      waterEdge: '#3e7788',
      forest: '#2a4a2b',
      leaf: '#6ea34d',
      leafAlt: '#8cc05c',
      mudFactor: 0.72,
      snowFactor: 0.0,
      blackoutRate: 0.5,
      nightAmbient: 'rgba(10, 18, 28, 0.84)'
    },
    summer: {
      id: 'summer',
      name: 'Лето',
      icon: '☀',
      grass: '#4e823b',
      grassAlt: '#457634',
      tint: 'rgba(255, 232, 130, 0.04)',
      road: '#c2a67a',
      roadMud: '#9c835c',
      asphalt: '#42464c',
      water: '#296e8c',
      waterEdge: '#4794b0',
      forest: '#244d26',
      leaf: '#3b8234',
      leafAlt: '#559e41',
      mudFactor: 0.15,
      snowFactor: 0.0,
      blackoutRate: 0.4,
      nightAmbient: 'rgba(9, 15, 24, 0.80)'
    },
    autumn: {
      id: 'autumn',
      name: 'Осень',
      icon: '🍂',
      grass: '#6b6a35',
      grassAlt: '#5d5c2d',
      tint: 'rgba(182, 108, 32, 0.28)',
      road: '#80694a',
      roadMud: '#52402b',
      asphalt: '#373b40',
      water: '#244a59',
      waterEdge: '#3a6270',
      forest: '#3d3922',
      leaf: '#c8732a',
      leafAlt: '#d99b2e',
      mudFactor: 0.55,
      snowFactor: 0.0,
      blackoutRate: 1.0,
      nightAmbient: 'rgba(7, 11, 18, 0.88)'
    },
    winter: {
      id: 'winter',
      name: 'Зима',
      icon: '❄',
      grass: '#dce7ef',
      grassAlt: '#ccd9e4',
      tint: 'rgba(222, 236, 247, 0.72)',
      road: '#b9cad7',
      roadMud: '#96acbd',
      asphalt: '#505861',
      water: '#8eb6cc',
      waterEdge: '#b7d4e3',
      forest: '#354f46',
      leaf: '#dceaf2',
      leafAlt: '#95b4c7',
      mudFactor: 0.1,
      snowFactor: 1.0,
      blackoutRate: 0.85,
      nightAmbient: 'rgba(8, 14, 26, 0.85)'
    }
  };

  // Координаты спрайтов в assets/world_atlas.webp
  const ATLAS_META = {
    gh_big: [4, 4, 240, 189],
    gh_big_night: [250, 4, 240, 197],
    plot13_new: [496, 4, 202, 173],
    plot13_new_night: [704, 4, 183, 173],
    dam_ruins: [4, 207, 240, 145],
    board: [250, 207, 110, 139],
    bed_veg: [366, 207, 176, 136],
    shop: [548, 207, 126, 115],
    house_3: [680, 207, 83, 104],
    puhto: [769, 207, 100, 104],
    kpp: [4, 358, 240, 101],
    house_2: [250, 358, 82, 103],
    house_8: [338, 358, 84, 103],
    pond: [428, 358, 130, 100],
    tree_pine: [564, 358, 71, 100],
    house_5: [641, 358, 69, 99],
    plot13_old: [716, 358, 91, 98],
    tractor: [813, 358, 162, 98],
    house_1: [4, 467, 76, 97],
    house_6: [86, 467, 69, 95],
    tree_birch: [161, 467, 69, 95],
    house_7: [236, 467, 74, 94],
    house_4: [316, 467, 70, 93],
    tp63: [392, 467, 66, 93],
    bridge: [464, 467, 103, 86],
    sign_rod: [573, 467, 165, 69],
    well: [744, 467, 53, 57],
    gh_arch: [803, 467, 49, 49]
  };

  // 8 линий с запада на восток
  const LANE_XS = [360, 640, 920, 1200, 1480, 1760, 2040, 2320];

  const LANDMARKS = [
    { id: 'plot13', name: 'Участок № 13 (Ваш)', x: 640, y: 1480, r: 95, tag: '📍 Участок № 13' },
    { id: 'kpp', name: 'КПП и шлагбаум А-120', x: 1200, y: 1760, r: 80, tag: '📍 КПП А-120' },
    { id: 'shop', name: 'Магазин «Родничок»', x: 920, y: 1200, r: 78, tag: '📍 Магазин' },
    { id: 'board', name: 'Правление СНТ', x: 1200, y: 1200, r: 78, tag: '📍 Правление' },
    { id: 'pond', name: 'Пожарный пруд', x: 1480, y: 1200, r: 88, tag: '📍 Пожарный пруд' },
    { id: 'tp63', name: 'Трансформатор ТП-63', x: 1480, y: 1480, r: 72, tag: '📍 ТП-63 (4-я/5-я)' },
    { id: 'puhto', name: 'Контейнеры ПУХТО', x: 1760, y: 1480, r: 72, tag: '📍 ПУХТО' },
    { id: 'dima', name: 'Уч. 7 · Дядя Дима', x: 360, y: 820, r: 75, tag: '📍 1-я линия (Дядя Дима)' },
    { id: 'kesha', name: 'Уч. 18 · Кеша-строитель', x: 640, y: 740, r: 75, tag: '📍 2-я линия (Кеша)' },
    { id: 'semyon', name: 'Уч. 19 · Дед Семён (Триммер)', x: 640, y: 980, r: 75, tag: '📍 2-я линия (Триммер!)' },
    { id: 'yura', name: 'Уч. 31 · Пожарный Юра', x: 920, y: 740, r: 75, tag: '📍 3-я линия (Юра)' },
    { id: 'kolya', name: 'Уч. 44 · Коля (Сарай)', x: 1200, y: 740, r: 78, tag: '📍 4-я линия (Коля)' },
    { id: 'vasiliy', name: 'Уч. 52 · Поляна Василия', x: 1480, y: 740, r: 82, tag: '📍 5-я линия (Вертолёт)' },
    { id: 'andrey', name: 'Уч. 62 · Андрей (Охотник)', x: 1760, y: 740, r: 75, tag: '📍 6-я линия (Андрей)' },
    { id: 'zina', name: 'Уч. 74 · Баба Зина и коты', x: 2040, y: 820, r: 78, tag: '📍 7-я линия (Баба Зина)' },
    { id: 'lane8', name: '8-я линия у леса', x: 2320, y: 920, r: 85, tag: '📍 8-я линия у леса' },
    { id: 'bridge', name: 'Мостик через Винокурку', x: 1960, y: 390, r: 80, tag: '📍 Мост через Винокурку' },
    { id: 'dam', name: 'Старая плотина (1862 г.)', x: 2290, y: 310, r: 88, tag: '📍 Плотина Винокурки' },
    { id: 'spring0', name: 'Замурованный Родник (Уч. 0)', x: 500, y: 260, r: 85, tag: '📍 Тропа за 1-й линией' }
  ];

  // Препятствия + привязка спрайтов из атласа
  const SOLIDS = [
    { x: 525, y: 1368, w: 112, h: 88, label: 'Участок № 13', plot: 'player', sprite: 'plot13_old', scaleW: 136, scaleH: 126, windows: [[0.28, 0.62], [0.68, 0.62]] },
    { x: 822, y: 1108, w: 132, h: 92, label: 'МАГАЗИН', sprite: 'shop', scaleW: 158, scaleH: 142, color: '#2b6b6b', roof: '#1d4f4f', windows: [[0.24, 0.64], [0.76, 0.64]] },
    { x: 1106, y: 1106, w: 128, h: 96, label: 'ПРАВЛЕНИЕ', sprite: 'board', scaleW: 136, scaleH: 156, color: '#8f6038', roof: '#85382a', windows: [[0.50, 0.35]] },
    { x: 1424, y: 1418, w: 76, h: 72, label: 'ТП-63', sprite: 'tp63', scaleW: 88, scaleH: 116, color: '#7b858e', roof: '#4e565e', isTP: true },
    { x: 1685, y: 1422, w: 112, h: 64, label: 'ПУХТО', sprite: 'puhto', scaleW: 122, scaleH: 118, color: '#2d6e3e', roof: '#21542f' },
    { x: 1252, y: 1712, w: 56, h: 56, label: 'КПП', color: '#9c7853', roof: '#6b3629', skipDraw: true },
    // Дома соседей по 1-8 линиям
    { x: 256, y: 730, w: 92, h: 76, label: 'Уч.7 · Д. Дима', sprite: 'house_1', scaleW: 108, scaleH: 124, color: '#2c7a5b', roof: '#1e5741', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 536, y: 660, w: 92, h: 76, label: 'Уч.18 · Кеша', sprite: 'house_2', scaleW: 108, scaleH: 124, color: '#b5563b', roof: '#7d3623', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 536, y: 915, w: 86, h: 72, label: 'Уч.19 · Семён', sprite: 'house_7', scaleW: 104, scaleH: 118, color: '#8c7a52', roof: '#635435', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 816, y: 660, w: 94, h: 76, label: 'Уч.31 · Юра', sprite: 'house_4', scaleW: 108, scaleH: 124, color: '#b83c35', roof: '#7a221d', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 1098, y: 660, w: 94, h: 78, label: 'Уч.44 · Коля', sprite: 'house_5', scaleW: 108, scaleH: 126, color: '#515e73', roof: '#343e4f', isKolya: true, windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 1378, y: 660, w: 92, h: 76, label: 'Уч.52 · Василий', sprite: 'house_3', scaleW: 108, scaleH: 124, color: '#396f8f', roof: '#244b63', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 1658, y: 660, w: 92, h: 76, label: 'Уч.62 · Андрей', sprite: 'house_7', scaleW: 108, scaleH: 122, color: '#6b623b', roof: '#4a4326', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 1938, y: 730, w: 92, h: 78, label: 'Уч.74 · Б. Зина', sprite: 'house_8', scaleW: 110, scaleH: 126, color: '#8f4d6e', roof: '#613049', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 2218, y: 830, w: 92, h: 76, label: 'Уч.88 · Оля', sprite: 'house_6', scaleW: 108, scaleH: 122, color: '#427078', roof: '#2a4c52', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 256, y: 968, w: 90, h: 74, label: 'Уч.10', sprite: 'house_4', scaleW: 102, scaleH: 118, color: '#c4973b', roof: '#8c6922', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 816, y: 912, w: 88, h: 72, label: 'Уч.22 · Елена', sprite: 'house_1', scaleW: 102, scaleH: 118, color: '#2b7a5d', roof: '#1c5440', windows: [[0.34, 0.68], [0.68, 0.68]] },
    { x: 1938, y: 968, w: 88, h: 72, label: 'Уч.73 · Т. Люда', sprite: 'house_2', scaleW: 102, scaleH: 118, color: '#786858', roof: '#52463a', windows: [[0.34, 0.68], [0.68, 0.68]] }
  ];

  const POND_RECT = { x: 1406, y: 1118, w: 148, h: 120 };

  let cacheCanvas = null;
  let cacheKey = '';
  let sprites = null;
  let atlasImg = null;
  let grassTile = null;
  let roadTile = null;
  let assetsLoaded = 0;
  let readyCallback = null;

  if (typeof Image !== 'undefined') {
    const onLoadOne = () => {
      assetsLoaded++;
      cacheKey = ''; // перерисовать кэш карты с реальными спрайтами
      if (readyCallback) readyCallback();
    };
    atlasImg = new Image();
    atlasImg.onload = onLoadOne;
    atlasImg.src = 'assets/world_atlas.webp';

    grassTile = new Image();
    grassTile.onload = onLoadOne;
    grassTile.src = 'assets/tile_grass.webp';

    roadTile = new Image();
    roadTile.onload = onLoadOne;
    roadTile.src = 'assets/tile_road.webp';
  }

  function makeGlowSprite(r, g, b, size) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const gr = ctx.createRadialGradient(half, half, 1, half, half, half);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(0.45, `rgba(${r},${g},${b},0.45)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, size, size);
    return c;
  }

  function ensureSprites() {
    if (sprites || typeof document === 'undefined') return sprites;
    sprites = {
      glowWarm: makeGlowSprite(255, 214, 130, 64),
      glowCool: makeGlowSprite(130, 210, 255, 64),
      glowRed: makeGlowSprite(255, 92, 72, 64),
      glowAmber: makeGlowSprite(255, 168, 46, 64),
      smoke: makeGlowSprite(220, 230, 236, 64)
    };
    return sprites;
  }

  function drawAtlas(c, key, dx, dy, dw, dh) {
    if (!atlasImg || !atlasImg.complete || !atlasImg.naturalWidth) return false;
    const m = ATLAS_META[key];
    if (!m) return false;
    c.drawImage(atlasImg, m[0], m[1], m[2], m[3], dx, dy, dw, dh);
    return true;
  }

  function riverCenterY(x) {
    if (x < 980) return -180;
    const t = (x - 980) / (W - 980);
    return 90 + t * 440 + Math.sin(t * Math.PI * 2.2) * 48;
  }

  function isInRiver(x, y) {
    if (x < 1020) return false;
    const cy = riverCenterY(x);
    if (Math.abs(x - 1960) < 38 && Math.abs(y - cy) < 65) return false;
    return Math.abs(y - cy) < 42;
  }

  function isInPond(x, y) {
    return (
      x > POND_RECT.x && x < POND_RECT.x + POND_RECT.w &&
      y > POND_RECT.y && y < POND_RECT.y + POND_RECT.h
    );
  }

  const TREES = [];
  (function initTrees() {
    let seed = 4219;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 165; i++) {
      const zone = i % 3;
      let tx, ty;
      if (zone === 0) {
        tx = 60 + rnd() * 2680;
        ty = 40 + rnd() * 250;
      } else if (zone === 1) {
        tx = 2470 + rnd() * 280;
        ty = 260 + rnd() * 1450;
      } else {
        tx = 35 + rnd() * 195;
        ty = 260 + rnd() * 1450;
      }
      if (Math.abs(tx - 500) < 85 && Math.abs(ty - 260) < 85) continue;
      if (isInRiver(tx, ty) || Math.abs(ty - riverCenterY(tx)) < 72) continue;
      TREES.push({
        x: tx,
        y: ty,
        r: 20 + rnd() * 15,
        birch: rnd() > 0.52
      });
    }
  })();

  function getGroundType(x, y) {
    if (y >= 1825) return 'asphalt';
    if (Math.abs(y - 1040) < 32 || Math.abs(y - 1320) < 32 || Math.abs(y - 1600) < 34) {
      return 'road';
    }
    for (let i = 0; i < LANE_XS.length; i++) {
      if (Math.abs(x - LANE_XS[i]) < 28 && y >= 470 && y <= 1825) {
        return 'road';
      }
    }
    if (Math.abs(x - 1960) < 28 && y >= 240 && y <= 520) return 'road';
    if (Math.abs(y - 1680) < 16 && x > 220 && x < 2440 && Math.abs(x - 1200) > 48 && Math.abs(x - 640) > 40) {
      return 'ditch';
    }
    return 'grass';
  }

  function isBlocked(x, y, rad, ignoreHouse) {
    if (x < 32 || x > W - 32 || y < 32 || y > H - 24) return true;
    if (isInPond(x, y)) return true;
    if (isInRiver(x, y)) return true;
    if (Math.abs(y - 1785) < rad + 6 && Math.abs(x - 1200) > 58) return true;
    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (ignoreHouse && s.plot === ignoreHouse) continue;
      if (x + rad > s.x && x - rad < s.x + s.w && y + rad > s.y && y - rad < s.y + s.h) {
        return true;
      }
    }
    return false;
  }

  function resolveMove(ent, dx, dy) {
    const nx = ent.x + dx;
    if (!isBlocked(nx, ent.y, ent.r)) ent.x = nx;
    const ny = ent.y + dy;
    if (!isBlocked(ent.x, ny, ent.r)) ent.y = ny;
  }

  function drawFenceRect(c, x, y, w, h, skipSouthGap) {
    c.strokeStyle = '#6f4a27';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x + w, y);
    c.lineTo(x + w, y + h);
    if (skipSouthGap) {
      c.lineTo(x + w * 0.68, y + h);
      c.moveTo(x + w * 0.32, y + h);
      c.lineTo(x, y + h);
    } else {
      c.lineTo(x, y + h);
    }
    c.lineTo(x, y);
    c.stroke();

    c.fillStyle = '#996a3d';
    for (let px = x; px <= x + w; px += 28) {
      if (skipSouthGap && px > x + w * 0.34 && px < x + w * 0.66) continue;
      c.fillRect(px - 2, y - 3, 4, 6);
      c.fillRect(px - 2, y + h - 3, 4, 6);
    }
  }

  function drawWoodenSign(c, x, y, text) {
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.fillRect(x - 2, y + 8, 6, 18);
    c.fillStyle = '#5c391c';
    c.fillRect(x - 3, y, 6, 24);
    c.fillStyle = '#8b572a';
    c.strokeStyle = '#3f240e';
    c.lineWidth = 1.5;
    c.fillRect(x - 34, y - 16, 68, 20);
    c.strokeRect(x - 34, y - 16, 68, 20);
    c.fillStyle = '#fff3d6';
    c.font = 'bold 10px sans-serif';
    c.textAlign = 'center';
    c.fillText(text, x, y - 2);
  }

  function buildCache(seasonId, isNight, upgrades) {
    if (typeof document === 'undefined') return null;
    const up = upgrades || {};
    const readyTag = (atlasImg && atlasImg.complete && atlasImg.naturalWidth ? 1 : 0) +
      (grassTile && grassTile.complete && grassTile.naturalWidth ? 2 : 0) +
      (roadTile && roadTile.complete && roadTile.naturalWidth ? 4 : 0);
    const key = `${seasonId}|${isNight ? 1 : 0}|${readyTag}|${JSON.stringify(up)}`;
    if (cacheCanvas && cacheKey === key) return cacheCanvas;
    cacheKey = key;

    if (!cacheCanvas) {
      cacheCanvas = document.createElement('canvas');
      cacheCanvas.width = W;
      cacheCanvas.height = H;
    }
    const c = cacheCanvas.getContext('2d');
    const pal = SEASONS[seasonId] || SEASONS.summer;

    // 1. Живая текстура травы + сезонный оттенок
    if (grassTile && grassTile.complete && grassTile.naturalWidth) {
      const pat = c.createPattern(grassTile, 'repeat');
      c.fillStyle = pat || pal.grass;
      c.fillRect(0, 0, W, H);
      c.fillStyle = pal.tint;
      c.fillRect(0, 0, W, H);
    } else {
      c.fillStyle = pal.grass;
      c.fillRect(0, 0, W, H);
    }

    // Деревянные заборчики и садовые участки (как на map_rodnichok_v2!)
    for (let gx = 225; gx < 2440; gx += 280) {
      for (let gy = 540; gy < 1720; gy += 280) {
        if (gx === 1065 && gy === 1100) continue; // Центр без забора
        if (gx === 1345 && gy === 1100) continue; // Пожарный пруд
        c.fillStyle = pal.snowFactor > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(20, 40, 14, 0.14)';
        c.fillRect(gx + 16, gy + 16, 224, 214);
        drawFenceRect(c, gx + 16, gy + 16, 224, 214, true);
      }
    }

    // 2. Дренажная канава вдоль А-120
    c.fillStyle = '#3b4a33';
    c.fillRect(210, 1666, 2240, 30);
    c.fillStyle = pal.water;
    c.fillRect(216, 1672, 2228, 18);

    // 3. Гравийные дороги СНТ (1–8 линии и проезды)
    c.save();
    if (roadTile && roadTile.complete && roadTile.naturalWidth) {
      c.fillStyle = c.createPattern(roadTile, 'repeat') || pal.road;
    } else {
      c.fillStyle = pal.road;
    }
    c.fillRect(276, 1010, 2150, 60);
    c.fillRect(276, 1290, 2150, 60);
    c.fillRect(276, 1568, 2150, 68);
    for (let i = 0; i < LANE_XS.length; i++) {
      c.fillRect(LANE_XS[i] - 28, 480, 56, 1345);
    }
    c.fillRect(1932, 240, 56, 260);
    c.fillRect(475, 250, 44, 260);
    c.restore();

    if (pal.snowFactor > 0.5) {
      c.fillStyle = 'rgba(220, 236, 248, 0.58)';
      c.fillRect(276, 1010, 2150, 60);
      c.fillRect(276, 1290, 2150, 60);
      c.fillRect(276, 1568, 2150, 68);
      for (let i = 0; i < LANE_XS.length; i++) {
        c.fillRect(LANE_XS[i] - 28, 480, 56, 1345);
      }
    }

    // Деревянные мостки через канаву
    [640, 1200, 1760].forEach(bx => {
      c.fillStyle = '#734b28';
      c.fillRect(bx - 44, 1662, 88, 38);
      c.strokeStyle = '#3f2711';
      c.lineWidth = 2;
      for (let py = 1666; py < 1698; py += 7) {
        c.beginPath(); c.moveTo(bx - 42, py); c.lineTo(bx + 42, py); c.stroke();
      }
    });

    // Грязные лужи (весна/осень) или сугробы (зима)
    if (pal.mudFactor > 0.3) {
      c.fillStyle = pal.roadMud;
      for (let i = 0; i < LANE_XS.length; i += 2) {
        c.beginPath();
        c.ellipse(LANE_XS[i], 880 + (i * 55) % 420, 22, 13, 0.2, 0, Math.PI * 2);
        c.fill();
      }
    } else if (pal.snowFactor > 0.5) {
      c.fillStyle = '#eef7ff';
      for (let i = 0; i < 24; i++) {
        const sx = 240 + (i * 213) % 2180;
        const sy = 560 + (i * 157) % 1160;
        c.beginPath();
        c.ellipse(sx, sy, 28, 15, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Осенние опавшие листья
    if (seasonId === 'autumn') {
      for (let i = 0; i < 80; i++) {
        c.fillStyle = i % 2 ? '#d97b24' : '#e0aa2b';
        c.fillRect(220 + (i * 197) % 2300, 480 + (i * 131) % 1260, 5, 4);
      }
    }

    // 4. Бетонка А-120 внизу
    c.fillStyle = pal.asphalt;
    c.fillRect(0, 1825, W, 175);
    c.strokeStyle = '#d4d9de';
    c.lineWidth = 4;
    c.setLineDash([34, 28]);
    c.beginPath();
    c.moveTo(0, 1912);
    c.lineTo(W, 1912);
    c.stroke();
    c.setLineDash([]);

    // Забор вдоль А-120 + КПП + вывеска «СНТ РОДНИЧОК»
    c.fillStyle = '#57412c';
    c.fillRect(0, 1780, 1110, 10);
    c.fillRect(1290, 1780, W - 1290, 10);
    if (!drawAtlas(c, 'kpp', 1076, 1692, 270, 116)) {
      c.fillStyle = '#9c7853';
      c.fillRect(1135, 1720, 130, 50);
    }
    if (!drawAtlas(c, 'sign_rod', 780, 1712, 210, 88)) {
      c.fillStyle = '#253827';
      c.fillRect(800, 1730, 180, 56);
    }

    // 5. Река Винокурка + мостик + плотина 1862 г.
    c.lineCap = 'round';
    c.strokeStyle = pal.waterEdge;
    c.lineWidth = 104;
    c.beginPath();
    for (let rx = 1000; rx <= W + 40; rx += 40) {
      const ry = riverCenterY(rx);
      if (rx === 1000) c.moveTo(rx, ry);
      else c.lineTo(rx, ry);
    }
    c.stroke();

    c.strokeStyle = pal.water;
    c.lineWidth = 78;
    c.beginPath();
    for (let rx = 1000; rx <= W + 40; rx += 40) {
      const ry = riverCenterY(rx);
      if (rx === 1000) c.moveTo(rx, ry);
      else c.lineTo(rx, ry);
    }
    c.stroke();

    // Мостик через Винокурку
    const bridgeY = riverCenterY(1960);
    if (!drawAtlas(c, 'bridge', 1906, bridgeY - 58, 116, 98)) {
      c.fillStyle = '#855832';
      c.fillRect(1928, bridgeY - 56, 64, 112);
    }

    // Старая каменная плотина 1862 г. с водопадами
    const damY = riverCenterY(2290);
    if (!drawAtlas(c, 'dam_ruins', 2162, damY - 120, 260, 158)) {
      c.fillStyle = '#6c756d';
      c.fillRect(2235, damY - 48, 110, 38);
    }

    // 6. Пожарный пруд (спрайт с мостками и кувшинками)
    if (!drawAtlas(c, 'pond', POND_RECT.x - 10, POND_RECT.y - 10, POND_RECT.w + 20, POND_RECT.h + 20)) {
      c.fillStyle = pal.water;
      c.fillRect(POND_RECT.x, POND_RECT.y, POND_RECT.w, POND_RECT.h);
    }

    // 7. Замурованный старый Родник (Уч. 0)
    c.fillStyle = '#5d6b61';
    c.beginPath();
    c.arc(500, 250, 28, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = pal.water;
    c.beginPath();
    c.arc(500, 250, 17, 0, Math.PI * 2);
    c.fill();

    // 8. Участок № 13 — грядки, постройки, теплица, колодец!
    drawFenceRect(c, 500, 1348, 254, 218, true);
    drawAtlas(c, 'bed_veg', 514, 1456, 116, 92);
    if (up.greenhouse) {
      drawAtlas(c, isNight ? 'gh_big_night' : 'gh_big', 642, 1362, 116, 96);
    }
    if (up.well) {
      drawAtlas(c, 'well', 516, 1496, 46, 50);
    }
    if (up.generator) {
      c.fillStyle = '#d9822b';
      c.fillRect(680, 1492, 34, 24);
      c.strokeStyle = '#332211';
      c.lineWidth = 2;
      c.strokeRect(680, 1492, 34, 24);
    }
    if (up.banya) {
      c.fillStyle = '#9c6838';
      c.fillRect(622, 1494, 52, 42);
      c.fillStyle = '#6e3b25';
      c.fillRect(618, 1488, 60, 12);
    }

    // Небольшие теплицы и грядки на соседских участках + трактор у Магазина
    for (let i = 0; i < 6; i++) {
      drawAtlas(c, 'gh_arch', 320 + i * 280, 825 + (i % 2) * 35, 52, 52);
    }
    drawAtlas(c, 'tractor', 972, 1146, 98, 60);

    // 9. Все домики и строения из атласа + ночной свет окон + зимние сугробы на крышах
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (s.skipDraw) continue;

      let spriteKey = s.sprite;
      let sw = s.scaleW || s.w;
      let sh = s.scaleH || s.h;
      if (s.plot === 'player' && up.house) {
        spriteKey = isNight ? 'plot13_new_night' : 'plot13_new';
        sw = 138;
        sh = 122;
      }

      const drawX = s.x + s.w / 2 - sw / 2;
      const drawY = s.y + s.h - sh + 6;

      // Мягкая тень на земле
      c.fillStyle = 'rgba(0,0,0,0.26)';
      c.beginPath();
      c.ellipse(s.x + s.w / 2 + 4, s.y + s.h - 4, sw * 0.44, 14, 0, 0, Math.PI * 2);
      c.fill();

      const drew = spriteKey && drawAtlas(c, spriteKey, drawX, drawY, sw, sh);
      if (!drew) {
        c.fillStyle = s.color || '#6a5b4a';
        c.fillRect(s.x, s.y, s.w, s.h);
        c.fillStyle = s.roof || '#4d3e31';
        c.fillRect(s.x - 4, s.y - 6, s.w + 8, s.h * 0.6);
      }

      // Светящиеся янтарные окошки ночью (кроме уже светящегося plot13_new_night)
      if (isNight && s.windows && !(s.plot === 'player' && up.house)) {
        for (let w = 0; w < s.windows.length; w++) {
          const wx = drawX + sw * s.windows[w][0];
          const wy = drawY + sh * s.windows[w][1];
          c.fillStyle = 'rgba(255, 200, 88, 0.88)';
          c.fillRect(wx - 5, wy - 5, 10, 10);
        }
      }

      // Зимние шапки снега на крышах (у Коли — комичная проталина!)
      if (pal.snowFactor > 0.5 && spriteKey && !s.isTP) {
        c.fillStyle = 'rgba(236, 246, 255, 0.86)';
        c.beginPath();
        c.ellipse(s.x + s.w / 2, drawY + sh * 0.24, sw * 0.34, sh * 0.16, 0, 0, Math.PI * 2);
        c.fill();
        if (s.isKolya) {
          c.fillStyle = '#4e5a6b';
          c.beginPath();
          c.ellipse(s.x + s.w / 2 + 8, drawY + sh * 0.25, 14, 10, 0, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Читаемая подпись-шильдик
      const tw = Math.max(66, s.label.length * 6.5 + 12);
      c.fillStyle = 'rgba(22, 16, 10, 0.72)';
      c.fillRect(s.x + s.w / 2 - tw / 2, s.y + s.h + 2, tw, 16);
      c.fillStyle = '#fff3d1';
      c.fillText(s.label, s.x + s.w / 2, s.y + s.h + 14);
    }

    // Деревянные указатели в стиле макета
    drawWoodenSign(c, 748, 1525, 'Усадьба');
    drawWoodenSign(c, 1378, 1215, 'Пруд');
    drawWoodenSign(c, 1898, 520, 'Река →');

    // Номера линий на перекрёстках (1-8)
    c.font = 'bold 13px sans-serif';
    for (let i = 0; i < LANE_XS.length; i++) {
      const lx = LANE_XS[i];
      c.fillStyle = '#fffdf5';
      c.beginPath();
      c.arc(lx, 515, 13, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#3b2b18';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = '#1f291c';
      c.fillText(String(i + 1), lx, 520);
    }

    // 10. Деревья (нарисованные сосны и берёзки из атласа!)
    for (let i = 0; i < TREES.length; i++) {
      const t = TREES[i];
      const spKey = t.birch ? 'tree_birch' : 'tree_pine';
      const tw = t.r * 2.5;
      const th = t.r * 3.3;
      if (!drawAtlas(c, spKey, t.x - tw / 2, t.y - th * 0.75, tw, th)) {
        c.fillStyle = t.birch ? pal.leafAlt : pal.forest;
        c.beginPath();
        c.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        c.fill();
      }
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(236, 246, 255, 0.72)';
        c.beginPath();
        c.arc(t.x, t.y - t.r * 0.4, t.r * 0.62, 0, Math.PI * 2);
        c.fill();
      } else if (seasonId === 'autumn' && t.birch) {
        c.fillStyle = 'rgba(220, 145, 32, 0.36)';
        c.beginPath();
        c.arc(t.x, t.y - t.r * 0.25, t.r * 0.75, 0, Math.PI * 2);
        c.fill();
      }
    }

    return cacheCanvas;
  }

  return {
    W,
    H,
    SEASONS,
    LANE_XS,
    LANDMARKS,
    SOLIDS,
    POND_RECT,
    ATLAS_META,
    ensureSprites,
    drawAtlas,
    onReady(fn) { readyCallback = fn; },
    invalidate() { cacheKey = ''; },
    riverCenterY,
    isInRiver,
    isInPond,
    getGroundType,
    isBlocked,
    resolveMove,
    buildCache
  };
})();
