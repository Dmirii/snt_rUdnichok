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
      grass: '#6cad3d',
      grassAlt: '#5b9632',
      tint: 'rgba(155, 224, 92, 0.12)',
      road: '#c2a676',
      roadMud: '#8c724d',
      asphalt: '#4a5159',
      water: '#3384a6',
      waterEdge: '#5ab0cc',
      forest: '#3d7d2c',
      leaf: '#7fd14b',
      leafAlt: '#a5e066',
      mudFactor: 0.65,
      snowFactor: 0.0,
      blackoutRate: 0.5,
      nightAmbient: 'rgba(9, 17, 29, 0.82)'
    },
    summer: {
      id: 'summer',
      name: 'Лето',
      icon: '☀',
      grass: '#64a637',
      grassAlt: '#55922d',
      tint: 'rgba(255, 244, 170, 0.04)',
      road: '#d4b680',
      roadMud: '#b0915e',
      asphalt: '#4b5058',
      water: '#2b95c4',
      waterEdge: '#66c2e3',
      forest: '#2e6e24',
      leaf: '#4db336',
      leafAlt: '#76cf4a',
      mudFactor: 0.14,
      snowFactor: 0.0,
      blackoutRate: 0.4,
      nightAmbient: 'rgba(8, 15, 25, 0.78)'
    },
    autumn: {
      id: 'autumn',
      name: 'Осень',
      icon: '🍂',
      grass: '#8a853c',
      grassAlt: '#757030',
      tint: 'rgba(204, 126, 36, 0.28)',
      road: '#a88a5b',
      roadMud: '#785e3c',
      asphalt: '#40454d',
      water: '#2e6f87',
      waterEdge: '#5293a6',
      forest: '#6b4f1d',
      leaf: '#e38329',
      leafAlt: '#f2b830',
      mudFactor: 0.5,
      snowFactor: 0.0,
      blackoutRate: 1.0,
      nightAmbient: 'rgba(7, 11, 20, 0.86)'
    },
    winter: {
      id: 'winter',
      name: 'Зима',
      icon: '❄',
      grass: '#e1ecf5',
      grassAlt: '#cfdeeb',
      tint: 'rgba(232, 243, 252, 0.78)',
      road: '#c4d5e3',
      roadMud: '#9eb4c7',
      asphalt: '#545e69',
      water: '#8ebcd6',
      waterEdge: '#c2dfee',
      forest: '#3e6354',
      leaf: '#e4eff7',
      leafAlt: '#aac4d6',
      mudFactor: 0.08,
      snowFactor: 1.0,
      blackoutRate: 0.85,
      nightAmbient: 'rgba(8, 15, 28, 0.84)'
    }
  };

  // Атлас V4: чистые мультяшные 2.5D спрайты в стиле «Весёлой фермы»
  const ATLAS_META = {
    shop: [6, 6, 180, 210],
    greenhouse: [192, 6, 208, 200],
    house_new: [406, 6, 206, 200],
    house_old: [618, 6, 170, 195],
    board: [794, 6, 210, 188],
    house_brick_green: [6, 222, 187, 182],
    house_brick_slate: [199, 222, 187, 182],
    house_blue: [392, 222, 210, 177],
    pond: [608, 222, 255, 169],
    house_mint: [6, 410, 195, 165],
    house_amber: [207, 410, 195, 165],
    house_violet: [408, 410, 195, 165],
    puhto: [609, 410, 163, 165],
    tp63: [778, 410, 141, 165],
    dam_ruins: [6, 581, 240, 145],
    tree_birch: [252, 581, 111, 140],
    tree_apple: [369, 581, 108, 140],
    tree_pine: [483, 581, 115, 139],
    kpp: [604, 581, 270, 137],
    bed_veg: [880, 581, 138, 103],
    tractor: [6, 732, 141, 96],
    bush_fl: [153, 732, 75, 51]
  };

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

  // Крупные, сочные мультяшные здания в стиле «Весёлой фермы»
  const SOLIDS = [
    { x: 520, y: 1368, w: 118, h: 92, label: 'Участок № 13', plot: 'player', sprite: 'house_old', scaleW: 158, scaleH: 180, windows: [[0.42, 0.34], [0.74, 0.64]] },
    { x: 820, y: 1106, w: 136, h: 96, label: 'МАГАЗИН', sprite: 'shop', scaleW: 168, scaleH: 196, windows: [[0.72, 0.56]] },
    { x: 1102, y: 1104, w: 136, h: 98, label: 'ПРАВЛЕНИЕ', sprite: 'board', scaleW: 190, scaleH: 170, windows: [[0.22, 0.54], [0.35, 0.58]] },
    { x: 1424, y: 1418, w: 78, h: 74, label: 'ТП-63', sprite: 'tp63', scaleW: 118, scaleH: 138, isTP: true },
    { x: 1685, y: 1422, w: 112, h: 66, label: 'ПУХТО', sprite: 'puhto', scaleW: 150, scaleH: 152 },
    { x: 1252, y: 1712, w: 56, h: 56, label: 'КПП', skipDraw: true },
    // Дома соседей по 1-8 линиям — разноцветные мультяшные коттеджи!
    { x: 248, y: 718, w: 108, h: 86, label: 'Уч.7 · Д. Дима', sprite: 'house_blue', scaleW: 172, scaleH: 146, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 528, y: 648, w: 108, h: 86, label: 'Уч.18 · Кеша', sprite: 'house_amber', scaleW: 168, scaleH: 142, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 530, y: 908, w: 96, h: 78, label: 'Уч.19 · Семён', sprite: 'house_brick_green', scaleW: 156, scaleH: 152, windows: [[0.50, 0.62], [0.68, 0.62]] },
    { x: 808, y: 648, w: 108, h: 86, label: 'Уч.31 · Юра', sprite: 'house_new', scaleW: 168, scaleH: 164, windows: [[0.48, 0.62], [0.68, 0.62]] },
    { x: 1090, y: 648, w: 108, h: 86, label: 'Уч.44 · Коля', sprite: 'house_violet', scaleW: 168, scaleH: 142, isKolya: true, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 1370, y: 648, w: 108, h: 86, label: 'Уч.52 · Василий', sprite: 'house_brick_slate', scaleW: 166, scaleH: 162, windows: [[0.48, 0.62], [0.68, 0.62]] },
    { x: 1650, y: 648, w: 108, h: 86, label: 'Уч.62 · Андрей', sprite: 'house_mint', scaleW: 168, scaleH: 142, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 1930, y: 718, w: 108, h: 86, label: 'Уч.74 · Б. Зина', sprite: 'house_amber', scaleW: 170, scaleH: 144, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 2210, y: 818, w: 108, h: 86, label: 'Уч.88 · Оля', sprite: 'house_blue', scaleW: 166, scaleH: 140, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 248, y: 958, w: 96, h: 78, label: 'Уч.10', sprite: 'house_brick_green', scaleW: 152, scaleH: 148, windows: [[0.48, 0.62], [0.68, 0.62]] },
    { x: 810, y: 904, w: 96, h: 78, label: 'Уч.22 · Елена', sprite: 'house_mint', scaleW: 154, scaleH: 130, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 1930, y: 958, w: 96, h: 78, label: 'Уч.73 · Т. Люда', sprite: 'house_violet', scaleW: 154, scaleH: 130, windows: [[0.28, 0.54], [0.44, 0.58]] }
  ];

  const POND_RECT = { x: 1396, y: 1114, w: 168, h: 126 };

  let cacheCanvas = null;
  let cacheKey = '';
  let sprites = null;
  let atlasImg = null;
  let grassTile = null;
  let roadTile = null;
  let readyCallback = null;

  if (typeof Image !== 'undefined') {
    const onLoadOne = () => {
      cacheKey = '';
      if (readyCallback) readyCallback();
    };
    atlasImg = new Image();
    atlasImg.onload = onLoadOne;
    atlasImg.src = 'assets/world_atlas.webp?v=4';

    grassTile = new Image();
    grassTile.onload = onLoadOne;
    grassTile.src = 'assets/tile_grass.webp?v=4';

    roadTile = new Image();
    roadTile.onload = onLoadOne;
    roadTile.src = 'assets/tile_road.webp?v=4';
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
      smoke: makeGlowSprite(230, 238, 244, 64)
    };
    return sprites;
  }

  function drawAtlas(c, key, dx, dy, dw, dh, flipX) {
    if (!atlasImg || !atlasImg.complete || !atlasImg.naturalWidth) return false;
    const m = ATLAS_META[key];
    if (!m) return false;
    if (flipX) {
      c.save();
      c.translate(dx + dw / 2, dy + dh / 2);
      c.scale(-1, 1);
      c.drawImage(atlasImg, m[0], m[1], m[2], m[3], -dw / 2, -dh / 2, dw, dh);
      c.restore();
    } else {
      c.drawImage(atlasImg, m[0], m[1], m[2], m[3], dx, dy, dw, dh);
    }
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
  const DECOR = [];
  (function initTreesAndDecor() {
    let seed = 4219;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 165; i++) {
      const zone = i % 3;
      let tx, ty;
      if (zone === 0) {
        tx = 45 + rnd() * 2710;
        ty = 32 + rnd() * 255;
      } else if (zone === 1) {
        tx = 2475 + rnd() * 285;
        ty = 250 + rnd() * 1470;
      } else {
        tx = 28 + rnd() * 195;
        ty = 250 + rnd() * 1470;
      }
      if (Math.abs(tx - 500) < 92 && Math.abs(ty - 260) < 92) continue;
      if (isInRiver(tx, ty) || Math.abs(ty - riverCenterY(tx)) < 75) continue;
      const rRoll = rnd();
      TREES.push({
        x: tx,
        y: ty,
        r: 22 + rnd() * 16,
        kind: rRoll < 0.36 ? 'pine' : (rRoll < 0.72 ? 'birch' : 'apple'),
        flip: rnd() > 0.5
      });
    }
    TREES.sort((a, b) => a.y - b.y);

    for (let i = 0; i < 240; i++) {
      DECOR.push({
        x: 170 + rnd() * 2420,
        y: 340 + rnd() * 1400,
        rx: 28 + rnd() * 68,
        kind: i % 4,
        tone: rnd()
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

  // ==================== МУЛЬТЯШНЫЙ РЕНДЕР ДЕРЕВЬЕВ, ГРЯДОК, ЦВЕТОВ И ВОДЫ ====================

  function drawCartoonTree(c, x, y, r, kind, seasonId, pal, flipX) {
    const snow = pal.snowFactor > 0.5;
    // Мягкая нежная тень на земле
    c.fillStyle = 'rgba(18, 44, 12, 0.16)';
    c.beginPath();
    c.ellipse(x + 4, y + 4, r * 0.96, r * 0.40, 0, 0, Math.PI * 2);
    c.fill();

    const spKey = kind === 'pine' ? 'tree_pine' : (kind === 'birch' ? 'tree_birch' : 'tree_apple');
    const tw = r * 2.55;
    const th = r * 3.15;
    if (drawAtlas(c, spKey, x - tw / 2, y - th * 0.88, tw, th, flipX)) {
      if (snow) {
        c.fillStyle = 'rgba(236, 246, 255, 0.72)';
        c.beginPath();
        c.ellipse(x, y - th * 0.58, tw * 0.34, th * 0.19, 0, 0, Math.PI * 2);
        c.fill();
      } else if (seasonId === 'autumn' && kind !== 'pine') {
        c.fillStyle = 'rgba(235, 138, 28, 0.35)';
        c.beginPath();
        c.ellipse(x, y - th * 0.54, tw * 0.36, th * 0.24, 0, 0, Math.PI * 2);
        c.fill();
      } else if (seasonId === 'spring' && kind === 'apple') {
        c.fillStyle = 'rgba(255, 196, 224, 0.55)';
        c.beginPath();
        c.arc(x - tw * 0.14, y - th * 0.58, 5, 0, Math.PI * 2);
        c.arc(x + tw * 0.12, y - th * 0.48, 5, 0, Math.PI * 2);
        c.fill();
      }
      return;
    }

    c.fillStyle = pal.leaf;
    c.beginPath(); c.arc(x, y - r * 0.8, r * 0.8, 0, Math.PI * 2); c.fill();
  }

  function drawFlowerBed(c, x, y, r, colA, colB, pal) {
    if (pal.snowFactor > 0.5) {
      c.fillStyle = '#e8f3fa';
      c.beginPath(); c.ellipse(x, y, r, r * 0.65, 0, 0, Math.PI * 2); c.fill();
      return;
    }
    c.fillStyle = 'rgba(18, 44, 12, 0.14)';
    c.beginPath(); c.ellipse(x + 2, y + 3, r * 1.15, r * 0.62, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'bush_fl', x - r * 1.35, y - r * 0.95, r * 2.7, r * 1.9)) return;
    c.fillStyle = '#5ec441';
    c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); c.fill();
  }

  function drawCartoonBed(c, x, y, w, h, variant, pal) {
    c.fillStyle = 'rgba(18, 44, 12, 0.14)';
    c.beginPath(); c.ellipse(x + w / 2 + 2, y + h / 2 + 5, w * 0.48, h * 0.45, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'bed_veg', x - 6, y - 8, w + 14, h + 22, variant === 1)) {
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(234, 245, 255, 0.78)';
        c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * 0.44, h * 0.36, 0, 0, Math.PI * 2); c.fill();
      }
      return;
    }
    c.fillStyle = '#a86b32';
    c.beginPath(); c.roundRect(x, y, w, h, 7); c.fill();
  }

  function drawCartoonArchedGH(c, x, y, w, h, pal) {
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.roundRect(x + 3, y + 5, w, h, 8); c.fill();
    c.fillStyle = '#8b572a';
    c.strokeStyle = '#3b2410';
    c.lineWidth = 2;
    c.beginPath(); c.roundRect(x, y + h * 0.55, w, h * 0.45, 5); c.fill(); c.stroke();

    const grad = c.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, pal.snowFactor > 0.5 ? '#eef7ff' : '#c4f2e8');
    grad.addColorStop(1, pal.snowFactor > 0.5 ? '#c9deed' : '#7accc0');
    c.fillStyle = grad;
    c.strokeStyle = '#2e7d5f';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x + 2, y, w - 4, h * 0.85, [14, 14, 4, 4]);
    c.fill(); c.stroke();
    // Дуги
    for (let i = 1; i <= 3; i++) {
      const rx = x + (w * i) / 4;
      c.beginPath(); c.moveTo(rx, y + 2); c.lineTo(rx, y + h * 0.84); c.stroke();
    }
    // Блик стекла
    c.fillStyle = 'rgba(255,255,255,0.42)';
    c.beginPath();
    c.roundRect(x + 6, y + 5, w - 18, h * 0.26, 6);
    c.fill();
  }

  function drawCartoonWell(c, x, y, pal) {
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.ellipse(x + 3, y + 18, 22, 11, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#9c6230';
    c.strokeStyle = '#3d220c';
    c.lineWidth = 2;
    c.beginPath(); c.roundRect(x - 16, y - 4, 32, 22, 5); c.fill(); c.stroke();
    c.fillStyle = '#3296c2';
    c.beginPath(); c.ellipse(x, y - 3, 12, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#6b3e1b';
    c.fillRect(x - 15, y - 24, 4, 22);
    c.fillRect(x + 11, y - 24, 4, 22);
    c.fillStyle = pal.snowFactor > 0.5 ? '#e6f2fa' : '#d64531';
    c.beginPath();
    c.moveTo(x, y - 38); c.lineTo(x + 22, y - 20); c.lineTo(x - 22, y - 20); c.closePath();
    c.fill(); c.stroke();
  }

  function drawCartoonBanya(c, x, y, pal) {
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.roundRect(x + 4, y + 6, 56, 44, 6); c.fill();
    c.fillStyle = '#b5783a';
    c.strokeStyle = '#47280f';
    c.lineWidth = 2;
    c.beginPath(); c.roundRect(x, y + 10, 54, 38, 4); c.fill(); c.stroke();
    c.fillStyle = pal.snowFactor > 0.5 ? '#e4eff7' : '#853c24';
    c.beginPath();
    c.moveTo(x - 4, y + 14); c.lineTo(x + 27, y - 6); c.lineTo(x + 58, y + 14); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#734522';
    c.fillRect(x + 20, y + 25, 14, 22);
  }

  function drawStonePath(c, x1, y1, x2, y2) {
    const steps = Math.max(3, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 18));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t + Math.sin(t * 4) * 3;
      const sy = y1 + (y2 - y1) * t;
      c.fillStyle = '#9e8b6b';
      c.beginPath(); c.ellipse(sx, sy + 1.5, 8.5, 5.5, 0.2 * i, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e5d4b3';
      c.beginPath(); c.ellipse(sx, sy, 7.5, 4.6, 0.2 * i, 0, Math.PI * 2); c.fill();
    }
  }

  function drawFenceRect(c, x, y, w, h, skipSouthGap) {
    // Тень под штакетником
    c.strokeStyle = 'rgba(18, 36, 10, 0.28)';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x + 2, y + 3); c.lineTo(x + w + 2, y + 3); c.lineTo(x + w + 2, y + h + 3);
    if (skipSouthGap) {
      c.lineTo(x + w * 0.65, y + h + 3);
      c.moveTo(x + w * 0.35, y + h + 3);
      c.lineTo(x + 2, y + h + 3);
    } else {
      c.lineTo(x + 2, y + h + 3);
    }
    c.closePath();
    c.stroke();

    // Деревянные прожилины
    c.strokeStyle = '#996432';
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h);
    if (skipSouthGap) {
      c.lineTo(x + w * 0.65, y + h);
      c.moveTo(x + w * 0.35, y + h);
      c.lineTo(x, y + h);
    } else {
      c.lineTo(x, y + h);
    }
    c.lineTo(x, y);
    c.stroke();

    // Аккуратные столбики со светлой шапочкой
    for (let px = x; px <= x + w; px += 28) {
      if (skipSouthGap && px > x + w * 0.35 && px < x + w * 0.65) continue;
      c.fillStyle = '#593416';
      c.fillRect(px - 3, y - 5, 6, 9);
      c.fillRect(px - 3, y + h - 5, 6, 9);
      c.fillStyle = '#d19858';
      c.fillRect(px - 2, y - 4, 4, 6);
      c.fillRect(px - 2, y + h - 4, 4, 6);
    }
  }

  function drawWoodenSign(c, x, y, text) {
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.ellipse(x + 3, y + 23, 14, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#633d1e';
    c.fillRect(x - 3, y, 6, 24);
    c.fillStyle = '#b37439';
    c.strokeStyle = '#45260d';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x - 38, y - 18, 76, 22, 5);
    c.fill(); c.stroke();
    c.fillStyle = '#fff9e6';
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    c.fillText(text, x, y - 3);
  }

  function drawCartoonBridge(c, x, y, pal) {
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.roundRect(x - 34, y - 50, 74, 108, 6); c.fill();
    c.fillStyle = '#9c6230';
    c.strokeStyle = '#45270e';
    c.lineWidth = 2.5;
    c.beginPath(); c.roundRect(x - 34, y - 54, 68, 108, 5); c.fill(); c.stroke();
    for (let py = y - 46; py <= y + 46; py += 12) {
      c.fillStyle = py % 24 === 0 ? '#bd7c42' : '#ad6e36';
      c.fillRect(x - 30, py, 60, 8);
    }
    c.fillStyle = '#5c3616';
    c.fillRect(x - 35, y - 56, 7, 112);
    c.fillRect(x + 28, y - 56, 7, 112);
    if (pal.snowFactor > 0.5) {
      c.fillStyle = 'rgba(235, 245, 255, 0.75)';
      c.fillRect(x - 28, y - 50, 56, 100);
    }
  }

  function drawCartoonDam(c, x, y, pal) {
    // Замшелые руины старинной плотины (1862 г.) с белым водопадиком
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.ellipse(x + 4, y + 6, 78, 36, 0, 0, Math.PI * 2); c.fill();

    const stones = [
      [x - 54, y - 22, 42, 30], [x - 16, y - 34, 46, 36], [x + 24, y - 26, 44, 34],
      [x - 42, y - 4, 38, 28], [x + 18, y - 2, 42, 30]
    ];
    c.strokeStyle = '#384038';
    c.lineWidth = 2.2;
    for (let i = 0; i < stones.length; i++) {
      const [sx, sy, sw, sh] = stones[i];
      c.fillStyle = i % 2 ? '#879186' : '#737d72';
      c.beginPath(); c.roundRect(sx, sy, sw, sh, 7); c.fill(); c.stroke();
      // Мох сверху камней
      c.fillStyle = pal.snowFactor > 0.5 ? '#e4eff7' : '#65a844';
      c.beginPath(); c.roundRect(sx + 3, sy + 1, sw - 6, 9, 4); c.fill();
    }
    // Пенящийся водопад между камнями
    c.fillStyle = '#6ec8eb';
    c.fillRect(x - 12, y - 16, 28, 36);
    c.fillStyle = '#e0f7ff';
    c.beginPath();
    c.ellipse(x + 2, y + 20, 22, 9, 0, 0, Math.PI * 2);
    c.ellipse(x - 6, y + 17, 10, 6, 0, 0, Math.PI * 2);
    c.ellipse(x + 12, y + 18, 10, 6, 0, 0, Math.PI * 2);
    c.fill();
  }

  function buildCache(seasonId, isNight, upgrades) {
    if (typeof document === 'undefined') return null;
    const up = upgrades || {};
    const readyTag = (atlasImg && atlasImg.complete && atlasImg.naturalWidth ? 1 : 0) +
      (grassTile && grassTile.complete && grassTile.naturalWidth ? 2 : 0) +
      (roadTile && roadTile.complete && roadTile.naturalWidth ? 4 : 0);
    const key = `v4|${seasonId}|${isNight ? 1 : 0}|${readyTag}|${JSON.stringify(up)}`;
    if (cacheCanvas && cacheKey === key) return cacheCanvas;
    cacheKey = key;

    if (!cacheCanvas) {
      cacheCanvas = document.createElement('canvas');
      cacheCanvas.width = W;
      cacheCanvas.height = H;
    }
    const c = cacheCanvas.getContext('2d');
    const pal = SEASONS[seasonId] || SEASONS.summer;

    // 1. Солнечный бесшовный луг «Весёлой фермы»
    if (grassTile && grassTile.complete && grassTile.naturalWidth) {
      c.fillStyle = c.createPattern(grassTile, 'repeat') || pal.grass;
      c.fillRect(0, 0, W, H);
      c.fillStyle = pal.tint;
      c.fillRect(0, 0, W, H);
    } else {
      c.fillStyle = pal.grass;
      c.fillRect(0, 0, W, H);
    }
    if (isNight) {
      c.fillStyle = 'rgba(12, 26, 40, 0.28)';
      c.fillRect(0, 0, W, H);
    }

    // Мягкие органические лужайки + цветочки
    for (let i = 0; i < DECOR.length; i++) {
      const d = DECOR[i];
      if (d.kind === 0) {
        const mg = c.createRadialGradient(d.x, d.y, 4, d.x, d.y, d.rx);
        if (pal.snowFactor > 0.5) {
          mg.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
          mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else if (d.tone > 0.5) {
          mg.addColorStop(0, 'rgba(165, 224, 92, 0.16)');
          mg.addColorStop(1, 'rgba(165, 224, 92, 0)');
        } else {
          mg.addColorStop(0, 'rgba(34, 72, 20, 0.10)');
          mg.addColorStop(1, 'rgba(34, 72, 20, 0)');
        }
        c.fillStyle = mg;
        c.beginPath(); c.arc(d.x, d.y, d.rx, 0, Math.PI * 2); c.fill();
      } else if (d.kind === 1 && pal.snowFactor < 0.3 && getGroundType(d.x, d.y) === 'grass') {
        c.fillStyle = d.tone > 0.65 ? '#ffe869' : (d.tone > 0.32 ? '#ffffff' : '#ff8fb8');
        c.beginPath();
        c.arc(d.x, d.y, 2.8, 0, Math.PI * 2);
        c.arc(d.x + 6, d.y + 3, 2.3, 0, Math.PI * 2);
        c.fill();
      }
    }

    // 2. Дренажная канава вдоль А-120
    c.fillStyle = '#4e6338';
    c.beginPath(); c.roundRect(210, 1664, 2240, 34, 14); c.fill();
    c.fillStyle = pal.water;
    c.beginPath(); c.roundRect(216, 1670, 2228, 22, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.fillRect(240, 1674, 2180, 4);

    // 3. Мягкие скруглённые золотисто-песочные дороги (никаких жёстких «брусков»!)
    const traceRoads = () => {
      c.beginPath();
      c.moveTo(276, 1040); c.lineTo(2426, 1040);
      c.moveTo(276, 1320); c.lineTo(2426, 1320);
      c.moveTo(276, 1602); c.lineTo(2426, 1602);
      for (let i = 0; i < LANE_XS.length; i++) {
        c.moveTo(LANE_XS[i], 486); c.lineTo(LANE_XS[i], 1825);
      }
      c.moveTo(1960, 240); c.lineTo(1960, 500);
      c.moveTo(497, 255); c.lineTo(497, 500);
    };

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // Мягко вплавляем песчаную дорогу в луг (без грубой тёмной обводки «беговой дорожки»!)
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(180,204,224,0.38)' : 'rgba(148, 128, 76, 0.32)';
    c.lineWidth = 72;
    traceRoads(); c.stroke();
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(176, 200, 220, 0.65)' : 'rgba(184, 152, 98, 0.65)';
    c.lineWidth = 60;
    traceRoads(); c.stroke();
    // Основной песочный настил из бесшовного тайла
    c.strokeStyle = (roadTile && roadTile.complete && roadTile.naturalWidth)
      ? (c.createPattern(roadTile, 'repeat') || pal.road)
      : pal.road;
    c.lineWidth = 52;
    traceRoads(); c.stroke();
    // Светлая утоптанная середина
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(235, 245, 255, 0.45)' : 'rgba(246, 224, 178, 0.34)';
    c.lineWidth = 22;
    traceRoads(); c.stroke();
    c.restore();

    // Плоские светлые камушки вдоль дорог
    for (let i = 0; i < LANE_XS.length; i++) {
      for (let py = 540; py < 1600; py += 165) {
        c.fillStyle = 'rgba(242, 228, 198, 0.55)';
        c.beginPath(); c.ellipse(LANE_XS[i] - 26, py, 5, 3, 0.4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(LANE_XS[i] + 25, py + 72, 4.5, 2.8, -0.3, 0, Math.PI * 2); c.fill();
      }
    }

    if (pal.mudFactor > 0.4 && pal.snowFactor < 0.3) {
      c.fillStyle = 'rgba(104, 82, 52, 0.24)';
      for (let i = 0; i < LANE_XS.length; i += 2) {
        c.beginPath();
        c.ellipse(LANE_XS[i], 880 + (i * 55) % 420, 22, 13, 0.2, 0, Math.PI * 2);
        c.fill();
      }
    } else if (pal.snowFactor > 0.5) {
      c.fillStyle = '#f0f8ff';
      for (let i = 0; i < 24; i++) {
        c.beginPath();
        c.ellipse(240 + (i * 213) % 2180, 560 + (i * 157) % 1160, 28, 15, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Деревянные мостки через канаву
    [640, 1200, 1760].forEach(bx => {
      c.fillStyle = '#855328';
      c.strokeStyle = '#3d220d';
      c.lineWidth = 2;
      c.beginPath(); c.roundRect(bx - 44, 1660, 88, 42, 5); c.fill(); c.stroke();
      for (let py = 1665; py < 1698; py += 8) {
        c.fillStyle = '#a86f3b';
        c.fillRect(bx - 40, py, 80, 5);
      }
    });

    // 4. Участки: мягкий газон + цветущие сады, грядки, теплицы и каменные тропинки к крыльцу!
    for (let gx = 225; gx < 2440; gx += 280) {
      for (let gy = 540; gy < 1720; gy += 280) {
        if (gx === 1065 && gy === 1100) continue; // Площадь у Правления
        if (gx === 1345 && gy === 1100) continue; // Пожарный пруд
        if (gx === 1345 && gy === 1380) continue; // ТП-63 (без забора)
        if (gx === 1625 && gy === 1380) continue; // ПУХТО

        c.fillStyle = pal.snowFactor > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(128, 198, 66, 0.14)';
        c.beginPath(); c.roundRect(gx + 16, gy + 16, 224, 214, 12); c.fill();
        drawFenceRect(c, gx + 16, gy + 16, 224, 214, true);

        const isPlayerYard = (gx === 505 && gy === 1380);
        const isShopYard = (gx === 785 && gy === 1100);
        if (isPlayerYard || isShopYard) continue;

        // Верхние две полосы — жилые дворы с домами, клумбами, яблоней и грядкой
        if (gy < 1050) {
          drawStonePath(c, gx + 128, gy + 226, gx + 108, gy + 168);
          drawFlowerBed(c, gx + 54, gy + 194, 17, '#ff6ea8', '#ffe45c', pal);
          drawFlowerBed(c, gx + 196, gy + 194, 16, '#87a8ff', '#fff07c', pal);
          drawCartoonBed(c, gx + 150, gy + 144, 72, 34, ((gx + gy) / 280) % 3, pal);
          drawCartoonTree(c, gx + 48, gy + 146, 20, ((gx / 280) % 2 === 0) ? 'apple' : 'birch', seasonId, pal);
        } else {
          // Садовые участки на южной стороне: теплицы, богатые огороды, плодовые деревья и сарайчики!
          drawStonePath(c, gx + 128, gy + 226, gx + 128, gy + 162);
          drawCartoonArchedGH(c, gx + 146, gy + 44, 76, 62, pal);
          drawCartoonBed(c, gx + 36, gy + 124, 84, 38, (gx / 280) % 3, pal);
          drawCartoonBed(c, gx + 138, gy + 134, 82, 38, ((gx / 280) + 1) % 3, pal);
          drawCartoonTree(c, gx + 72, gy + 82, 24, 'apple', seasonId, pal);
          drawFlowerBed(c, gx + 54, gy + 194, 16, '#ffa047', '#fff26b', pal);
          drawFlowerBed(c, gx + 200, gy + 194, 16, '#e878ff', '#ffe86b', pal);
        }
      }
    }

    // 5. Бетонка А-120 + КПП + Вывеска СНТ
    c.fillStyle = pal.asphalt;
    c.fillRect(0, 1825, W, 175);
    c.fillStyle = '#6b727a';
    c.fillRect(0, 1825, W, 7);
    c.strokeStyle = '#edf2f7';
    c.lineWidth = 4.5;
    c.setLineDash([36, 28]);
    c.beginPath();
    c.moveTo(0, 1912); c.lineTo(W, 1912);
    c.stroke();
    c.setLineDash([]);

    // Забор вдоль А-120 + новый мультяшный КПП
    drawFenceRect(c, 30, 1780, 1045, 8, false);
    drawFenceRect(c, 1325, 1780, W - 1355, 8, false);
    if (!drawAtlas(c, 'kpp', 1052, 1680, 296, 150)) {
      c.fillStyle = '#9c7853'; c.fillRect(1135, 1720, 130, 50);
    }

    // Яркая вывеска у въезда на А-120
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.roundRect(782, 1724, 218, 68, 10); c.fill();
    c.fillStyle = '#73421a';
    c.fillRect(808, 1775, 12, 32);
    c.fillRect(962, 1775, 12, 32);
    c.fillStyle = '#f7ebd2';
    c.strokeStyle = '#5c3312';
    c.lineWidth = 4;
    c.beginPath(); c.roundRect(780, 1718, 218, 66, 10); c.fill(); c.stroke();
    c.fillStyle = '#2d5c24';
    c.font = '900 18px sans-serif';
    c.textAlign = 'center';
    c.fillText('СНТ «РОДНИЧОК»', 889, 1748);
    c.fillStyle = '#70583c';
    c.font = 'bold 11px sans-serif';
    c.fillText('Массив «Поги» · Тосненский р-н', 889, 1769);

    // 6. Река Винокурка (с песчаным бережком, валунами, кувшинками, мостом и плотиной)
    c.save();
    c.lineCap = 'round';
    const traceRiver = () => {
      c.beginPath();
      for (let rx = 1000; rx <= W + 40; rx += 35) {
        const ry = riverCenterY(rx);
        if (rx === 1000) c.moveTo(rx, ry);
        else c.lineTo(rx, ry);
      }
    };
    c.strokeStyle = pal.snowFactor > 0.5 ? '#c4d8e8' : '#b89f72';
    c.lineWidth = 114;
    traceRiver(); c.stroke();
    c.strokeStyle = pal.waterEdge;
    c.lineWidth = 96;
    traceRiver(); c.stroke();
    c.strokeStyle = pal.water;
    c.lineWidth = 74;
    traceRiver(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.28)';
    c.lineWidth = 12;
    traceRiver(); c.stroke();
    c.restore();

    // Валуны и камыши/кувшинки по берегам Винокурки
    for (let rx = 1060; rx < W - 40; rx += 115) {
      const ry = riverCenterY(rx);
      if (Math.abs(rx - 1960) < 70 || Math.abs(rx - 2290) < 90) continue;
      c.fillStyle = '#8b948c';
      c.beginPath(); c.ellipse(rx, ry - 48, 12, 8, 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4e9e35';
      c.beginPath(); c.arc(rx + 28, ry + 18, 9, 0, Math.PI * 2); c.fill();
      if (pal.snowFactor < 0.3 && rx % 2 === 0) {
        c.fillStyle = '#ff9ec4';
        c.beginPath(); c.arc(rx + 28, ry + 18, 3.6, 0, Math.PI * 2); c.fill();
      }
    }

    drawCartoonBridge(c, 1960, riverCenterY(1960), pal);
    if (!drawAtlas(c, 'dam_ruins', 2166, riverCenterY(2290) - 108, 250, 152)) {
      drawCartoonDam(c, 2290, riverCenterY(2290) - 22, pal);
    }

    // 7. Новый мультяшный пожарный пруд с камышами и кругом
    if (!drawAtlas(c, 'pond', POND_RECT.x - 24, POND_RECT.y - 16, POND_RECT.w + 48, POND_RECT.h + 28)) {
      c.fillStyle = pal.water;
      c.fillRect(POND_RECT.x, POND_RECT.y, POND_RECT.w, POND_RECT.h);
    }

    // Яркий трактор рядом с магазином и правлением
    drawAtlas(c, 'tractor', 962, 1146, 108, 74);

    // 8. Старый Родник (Уч. 0) с каменным бортиком
    c.fillStyle = '#7b877d';
    c.strokeStyle = '#384038';
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(500, 250, 30, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = pal.water;
    c.beginPath(); c.arc(500, 250, 19, 0, Math.PI * 2); c.fill();

    // 9. Участок № 13 — Ваш цветущий огород и постройки!
    drawFenceRect(c, 500, 1348, 254, 218, true);
    drawStonePath(c, 628, 1568, 590, 1468);
    drawCartoonBed(c, 514, 1474, 88, 42, 0, pal);
    drawCartoonBed(c, 514, 1520, 88, 38, 1, pal);
    drawFlowerBed(c, 646, 1532, 16, '#ff7ab3', '#ffe85c', pal);
    if (up.greenhouse) {
      drawAtlas(c, 'greenhouse', 642, 1378, 114, 108);
    }
    if (up.well) {
      drawCartoonWell(c, 528, 1445, pal);
    }
    if (up.generator) {
      c.fillStyle = '#e08926';
      c.strokeStyle = '#3d220a';
      c.lineWidth = 2;
      c.beginPath(); c.roundRect(692, 1506, 36, 26, 4); c.fill(); c.stroke();
      c.fillStyle = '#ffe052';
      c.fillRect(704, 1513, 10, 12);
    }
    if (up.banya) {
      drawCartoonBanya(c, 628, 1492, pal);
    }

    // 10. Все дома и здания из нового мультяшного атласа
    c.font = 'bold 11.5px sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (s.skipDraw) continue;

      let spriteKey = s.sprite;
      let sw = s.scaleW || s.w;
      let sh = s.scaleH || s.h;
      let offX = 0;
      if (s.plot === 'player') {
        offX = -14;
        if (up.house) {
          spriteKey = 'house_new';
          sw = 166;
          sh = 160;
        }
      }

      const drawX = s.x + s.w / 2 - sw / 2 + offX;
      const drawY = s.y + s.h - sh + 10;

      // Нежная тень на траву без резкого чёрного пятна
      c.fillStyle = 'rgba(16, 40, 10, 0.15)';
      c.beginPath();
      c.ellipse(s.x + s.w / 2 + offX + 4, s.y + s.h - 2, sw * 0.42, 14, 0, 0, Math.PI * 2);
      c.fill();

      const drew = spriteKey && drawAtlas(c, spriteKey, drawX, drawY, sw, sh);
      if (!drew) {
        c.fillStyle = '#8b5e34';
        c.fillRect(s.x, s.y, s.w, s.h);
      }

      if (isNight && s.windows) {
        for (let w = 0; w < s.windows.length; w++) {
          const wx = drawX + sw * s.windows[w][0];
          const wy = drawY + sh * s.windows[w][1];
          c.fillStyle = 'rgba(255, 206, 84, 0.85)';
          c.beginPath(); c.arc(wx, wy, 7.5, 0, Math.PI * 2); c.fill();
        }
      }

      if (pal.snowFactor > 0.5 && spriteKey && !s.isTP) {
        c.fillStyle = 'rgba(238, 247, 255, 0.80)';
        c.beginPath();
        c.ellipse(s.x + s.w / 2, drawY + sh * 0.23, sw * 0.30, sh * 0.14, 0, 0, Math.PI * 2);
        c.fill();
        if (s.isKolya) {
          c.fillStyle = '#536275';
          c.beginPath();
          c.ellipse(s.x + s.w / 2 + 10, drawY + sh * 0.24, 14, 10, 0, 0, Math.PI * 2);
          c.fill();
        }
      }

      const tw = Math.max(70, s.label.length * 6.8 + 14);
      c.fillStyle = 'rgba(40, 24, 10, 0.80)';
      c.beginPath();
      c.roundRect(s.x + s.w / 2 - tw / 2, s.y + s.h + 4, tw, 18, 6);
      c.fill();
      c.strokeStyle = 'rgba(220, 178, 112, 0.6)';
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = '#fff8e1';
      c.fillText(s.label, s.x + s.w / 2, s.y + s.h + 17);
    }

    drawWoodenSign(c, 746, 1526, 'Усадьба');
    drawWoodenSign(c, 1378, 1212, 'Пруд');
    drawWoodenSign(c, 1892, 520, 'Река →');

    // Круглые указатели линий 1-8
    c.font = 'bold 14px sans-serif';
    for (let i = 0; i < LANE_XS.length; i++) {
      const lx = LANE_XS[i];
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.beginPath(); c.arc(lx + 2, 514, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fffdf5';
      c.beginPath(); c.arc(lx, 512, 14, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#523418';
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = '#2d471d';
      c.fillText(String(i + 1), lx, 517);
    }

    // 11. Богатый сочный мультяшный лес по краям СНТ (никакой грязи!)
    for (let i = 0; i < TREES.length; i++) {
      const t = TREES[i];
      drawCartoonTree(c, t.x, t.y, t.r, t.kind, seasonId, pal, t.flip);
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
