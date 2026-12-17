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
      tint: 'rgba(155, 224, 92, 0.14)',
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
      tint: 'rgba(204, 126, 36, 0.30)',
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
      tint: 'rgba(232, 243, 252, 0.80)',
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

  // Атлас V7: 37 мультяшных 2.5D-спрайтов в едином стиле «Весёлой фермы» (включая поэтапную застройку Уч. 13)
  const ATLAS_META = {
    banya: [513, 745, 148, 135],
    bed_veg: [6, 888, 145, 120],
    bench: [878, 888, 99, 92],
    board: [776, 6, 205, 184],
    bridge: [313, 888, 89, 110],
    bush_fl: [456, 1014, 92, 62],
    bytovka: [6, 217, 210, 181],
    dam_ruins: [267, 404, 215, 165],
    electric_pole: [600, 217, 90, 175],
    fence_gate: [282, 745, 225, 136],
    fence_h: [97, 1014, 247, 72],
    fence_v: [667, 745, 91, 128],
    firewood: [6, 1014, 85, 88],
    grass_tuft: [350, 1014, 100, 68],
    greenhouse: [188, 6, 204, 196],
    house_amber: [684, 404, 190, 160],
    house_blue: [696, 217, 205, 173],
    house_brick_green: [222, 217, 183, 178],
    house_brick_slate: [411, 217, 183, 178],
    house_mint: [488, 404, 190, 160],
    house_new: [398, 6, 200, 195],
    house_old: [604, 6, 166, 190],
    house_violet: [6, 579, 190, 160],
    kpp: [6, 745, 270, 137],
    overgrown_bush: [764, 745, 165, 126],
    overgrown_stump: [157, 888, 150, 118],
    pond: [6, 404, 255, 169],
    puhto: [202, 579, 159, 160],
    reeds: [543, 888, 66, 108],
    shop: [6, 6, 176, 205],
    stone_walk: [615, 888, 86, 105],
    tp63: [367, 579, 137, 160],
    tractor: [707, 888, 165, 97],
    tree_apple: [700, 579, 138, 142],
    tree_birch: [613, 579, 81, 152],
    tree_pine: [510, 579, 97, 152],
    well: [457, 888, 80, 108]
  };

  const VEH_ATLAS_META = {
    car_taxi: [8, 8, 250, 140],
    car_red: [266, 8, 250, 137],
    car_gazelle: [524, 8, 250, 136],
    car_lada: [8, 156, 250, 132],
    pet_cat: [266, 156, 190, 130],
    veh_niva: [464, 156, 280, 126],
    car_dps: [8, 296, 270, 118],
    veh_wheelbarrow: [286, 296, 220, 113],
    pet_dog: [514, 296, 210, 111],
    veh_motoblock: [732, 296, 260, 100],
    heli: [8, 422, 280, 99]
  };

  const LANE_XS = [360, 640, 920, 1200, 1480, 1760, 2040, 2320];

  const LANDMARKS = [
    { id: 'plot13', name: 'Участок № 13 (Ваш)', x: 520, y: 1520, r: 105, tag: '📍 Участок № 13' },
    { id: 'kpp', name: 'КПП и шлагбаум А-120', x: 1200, y: 1760, r: 80, tag: '📍 КПП А-120' },
    { id: 'shop', name: 'Магазин «Родничок»', x: 752, y: 1222, r: 80, tag: '📍 Магазин' },
    { id: 'board', name: 'Правление СНТ', x: 1061, y: 1222, r: 80, tag: '📍 Правление' },
    { id: 'pond', name: 'Пожарный пруд', x: 1341, y: 1252, r: 88, tag: '📍 Пожарный пруд' },
    { id: 'tp63', name: 'Трансформатор ТП-63', x: 1341, y: 1516, r: 88, tag: '📍 ТП-63 (4-я/5-я)' },
    { id: 'puhto', name: 'Контейнеры ПУХТО', x: 1622, y: 1514, r: 82, tag: '📍 ПУХТО' },
    { id: 'dima', name: 'Уч. 7 · Дядя Дима', x: 245, y: 740, r: 80, tag: '📍 1-я линия (Дядя Дима)' },
    { id: 'kesha', name: 'Уч. 18 · Кеша-строитель', x: 525, y: 720, r: 80, tag: '📍 2-я линия (Кеша)' },
    { id: 'semyon', name: 'Уч. 19 · Михалыч (Триммер)', x: 500, y: 976, r: 85, tag: '📍 2-я линия (Триммер!)' },
    { id: 'yura', name: 'Уч. 31 · Пожарный Юра', x: 805, y: 720, r: 80, tag: '📍 3-я линия (Юра)' },
    { id: 'kolya', name: 'Уч. 44 · Коля (Сарай)', x: 1085, y: 720, r: 82, tag: '📍 4-я линия (Коля)' },
    { id: 'vasiliy', name: 'Уч. 52 · Поляна Василия', x: 1365, y: 720, r: 85, tag: '📍 5-я линия (Вертолёт)' },
    { id: 'andrey', name: 'Уч. 62 · Андрей (Охотник)', x: 1645, y: 720, r: 80, tag: '📍 6-я линия (Андрей)' },
    { id: 'zina', name: 'Уч. 74 · Баба Зина и коты', x: 1925, y: 740, r: 82, tag: '📍 7-я линия (Баба Зина)' },
    { id: 'lane8', name: '8-я линия · Алина и лес', x: 2205, y: 840, r: 88, tag: '📍 8-я линия у леса' },
    { id: 'bridge', name: 'Мостик через Винокурку', x: 1960, y: 390, r: 80, tag: '📍 Мост через Винокурку' },
    { id: 'dam', name: 'Старая плотина (1862 г.)', x: 2290, y: 412, r: 95, tag: '📍 Плотина Винокурки' },
    { id: 'spring0', name: 'Замурованный Родник (Уч. 0)', x: 500, y: 294, r: 88, tag: '📍 Тропа за 1-й линией' }
  ];

  // Все дома идеально сидят ВНУТРИ своих кварталов между линиями LANE_XS и проулками 486/1040/1320/1602!
  const SOLIDS = [
    { x: 414, y: 1364, w: 92, h: 74, label: 'Усадьба № 13', plot: 'player', sprite: 'house_new', scaleW: 118, scaleH: 114, windows: [[0.42, 0.34], [0.74, 0.64]] },
    { x: 716, y: 1104, w: 126, h: 90, label: 'МАГАЗИН', sprite: 'shop', scaleW: 156, scaleH: 182, windows: [[0.72, 0.56]] },
    { x: 994, y: 1104, w: 126, h: 90, label: 'ПРАВЛЕНИЕ', sprite: 'board', scaleW: 174, scaleH: 158, windows: [[0.22, 0.54], [0.35, 0.58]] },
    { x: 1302, y: 1418, w: 78, h: 74, label: 'ТП-63', sprite: 'tp63', scaleW: 118, scaleH: 138, isTP: true },
    { x: 1564, y: 1422, w: 112, h: 66, label: 'ПУХТО', sprite: 'puhto', scaleW: 150, scaleH: 152 },
    { x: 1252, y: 1712, w: 56, h: 56, label: 'КПП', skipDraw: true },
    { x: 170, y: 632, w: 102, h: 82, label: 'Уч.7 · Д. Дима', sprite: 'house_blue', scaleW: 156, scaleH: 132, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 446, y: 618, w: 102, h: 82, label: 'Уч.18 · Кеша', sprite: 'house_amber', scaleW: 152, scaleH: 128, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 448, y: 868, w: 94, h: 76, label: 'Уч.19 · Михалыч', sprite: 'house_brick_green', scaleW: 144, scaleH: 140, windows: [[0.50, 0.62], [0.68, 0.62]] },
    { x: 726, y: 618, w: 102, h: 82, label: 'Уч.31 · Юра', sprite: 'house_new', scaleW: 152, scaleH: 148, windows: [[0.48, 0.62], [0.68, 0.62]] },
    { x: 1006, y: 618, w: 102, h: 82, label: 'Уч.44 · Коля', sprite: 'house_violet', scaleW: 152, scaleH: 128, isKolya: true, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 1286, y: 618, w: 102, h: 82, label: 'Уч.52 · Василий', sprite: 'house_brick_slate', scaleW: 150, scaleH: 146, windows: [[0.48, 0.62], [0.68, 0.62]] },
    { x: 1566, y: 618, w: 102, h: 82, label: 'Уч.62 · Андрей', sprite: 'house_mint', scaleW: 152, scaleH: 128, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 1846, y: 632, w: 102, h: 82, label: 'Уч.74 · Б. Зина', sprite: 'house_amber', scaleW: 154, scaleH: 130, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 2126, y: 740, w: 102, h: 82, label: 'Уч.88 · Алина', sprite: 'house_blue', scaleW: 152, scaleH: 128, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 172, y: 868, w: 94, h: 76, label: 'Уч.10', sprite: 'house_brick_green', scaleW: 142, scaleH: 138, windows: [[0.48, 0.62], [0.68, 0.62]] },
    { x: 728, y: 868, w: 94, h: 76, label: 'Уч.22 · Елена', sprite: 'house_mint', scaleW: 144, scaleH: 122, windows: [[0.28, 0.54], [0.44, 0.58]] },
    { x: 1848, y: 868, w: 94, h: 76, label: 'Уч.73 · Т. Люда', sprite: 'house_violet', scaleW: 144, scaleH: 122, windows: [[0.28, 0.54], [0.44, 0.58]] }
  ];

  const POND_RECT = { x: 1260, y: 1110, w: 162, h: 120 };

  let cacheCanvas = null;
  let cacheKey = '';
  let activeUpgrades = {};
  let sprites = null;
  let atlasImg = null;
  let vehAtlasImg = null;
  let grassTile = null;
  let roadTile = null;
  let waterTile = null;
  let asphaltTile = null;
  let readyCallback = null;
  let readyWaiters = [];
  let preloadStarted = false;

  function isStaticImgReady(im) {
    return !!im && (im._settled || (im.complete && im.naturalWidth > 0));
  }

  function isReady() {
    return isStaticImgReady(atlasImg) &&
      isStaticImgReady(grassTile) &&
      isStaticImgReady(roadTile) &&
      isStaticImgReady(waterTile) &&
      isStaticImgReady(asphaltTile);
  }

  function flushWaiters() {
    if (!readyWaiters.length) return;
    const list = readyWaiters.splice(0, readyWaiters.length);
    for (let i = 0; i < list.length; i++) {
      try { list[i](); } catch {}
    }
  }

  function whenReady(fn) {
    startPreload();
    if (isReady()) {
      flushWaiters();
      if (fn) fn();
      return true;
    }
    if (fn && !readyWaiters.includes(fn)) {
      readyWaiters.push(fn);
    }
    return false;
  }

  function startPreload() {
    if (preloadStarted || typeof Image === 'undefined') return;
    preloadStarted = true;

    const loadStatic = (src) => {
      const im = new Image();
      im._settled = false;
      const done = () => {
        if (im._settled) return;
        im._settled = true;
        if (isReady()) {
          cacheKey = '';
          flushWaiters();
          if (readyCallback) readyCallback();
        } else if (cacheCanvas) {
          cacheKey = '';
          if (readyCallback) readyCallback();
        }
      };
      im.onload = done;
      im.onerror = done;
      im.src = src;
      if (im.complete && im.naturalWidth > 0) im._settled = true;
      return im;
    };

    atlasImg = loadStatic('assets/world_atlas.webp?v=11');
    grassTile = loadStatic('assets/tile_grass.webp?v=7');
    roadTile = loadStatic('assets/tile_road.webp?v=7');
    waterTile = loadStatic('assets/tile_water.webp?v=7');
    asphaltTile = loadStatic('assets/tile_asphalt.webp?v=7');

    vehAtlasImg = new Image();
    vehAtlasImg.onload = () => {
      if (readyCallback) readyCallback();
    };
    vehAtlasImg.src = 'assets/vehicles_atlas.webp?v=9';

    if (isReady()) flushWaiters();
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
      glowRed: makeGlowSprite(255, 72, 62, 64),
      glowBlue: makeGlowSprite(64, 155, 255, 64),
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

  function isInRiver(x, y, rad) {
    if (x < 990) return false;
    const cy = riverCenterY(x);
    if (x >= 1932 && x <= 1988 && Math.abs(y - cy) < 76) return false;
    return Math.abs(y - cy) < 36 + (rad || 0) * 0.55;
  }

  function isInPond(x, y, rad) {
    const p = (rad || 0) * 0.45;
    return (
      x + p > POND_RECT.x && x - p < POND_RECT.x + POND_RECT.w &&
      y + p > POND_RECT.y && y - p < POND_RECT.y + POND_RECT.h
    );
  }

  function isInDitch(x, y, rad) {
    if (x < 224 || x > 2432) return false;
    if (Math.abs(y - 1681) >= 11 + (rad || 0) * 0.45) return false;
    for (let i = 0; i < LANE_XS.length; i++) {
      if (Math.abs(x - LANE_XS[i]) < 26) return false;
    }
    return true;
  }

  const BLOCKS_X = [122, 400, 680, 960, 1240, 1520, 1800, 2080];
  const ROWS_Y = [
    { y: 540, h: 222, id: 'nt' },
    { y: 792, h: 208, id: 'nb' },
    { y: 1080, h: 198, id: 'mid' },
    { y: 1360, h: 202, id: 'south' }
  ];
  // Каждый существующий двор показан один раз. Общие объекты и исходный участок не продаются.
  const PLOT_NAMES = {
    '0_nt': 'Участок № 7 · Дядя Дима', '0_nb': 'Участок № 10',
    '1_nt': 'Участок № 18 · Кеша', '1_nb': 'Участок № 19 · Михалыч',
    '2_nt': 'Участок № 31 · Юра', '2_nb': 'Участок № 22 · Елена',
    '3_nt': 'Участок № 44 · Коля', '3_nb': 'Участок № 45',
    '4_nt': 'Участок № 52 · Василий', '5_nt': 'Участок № 62 · Андрей',
    '6_nt': 'Участок № 74 · Баба Зина', '6_nb': 'Участок № 73 · Тётя Люда',
    '7_nt': 'Участок № 88 · Алина'
  };
  const ROW_NAMES = { nt: 'северный', nb: 'верхний', mid: 'средний', south: 'южный' };
  const PURCHASABLE_PLOTS = [];
  BLOCKS_X.forEach((x, bi) => ROWS_Y.forEach(row => {
    if ((bi === 1 && row.id === 'south') || (bi === 2 && row.id === 'mid') ||
        (bi === 3 && row.id === 'mid') || (bi === 4 && (row.id === 'mid' || row.id === 'south')) ||
        (bi === 5 && row.id === 'south') || (bi === 7 && row.id === 'nb')) return;
    const id = `${bi}_${row.id}`;
    const gateY = row.id === 'nt' ? row.y - 25 : row.y + row.h + 25;
    PURCHASABLE_PLOTS.push({ id, name: PLOT_NAMES[id] || `${bi + 1}-я линия · ${ROW_NAMES[row.id]} участок`, x: x + 100, y: gateY, resident: !!PLOT_NAMES[id] && id !== '3_nb' });
  }));
  // Участок № 0 доступен к выкупу без закрытия общего Родника и сюжетного доступа.
  PURCHASABLE_PLOTS.push({ id: 'spring0', name: 'Участок № 0 · Родник', x: 500, y: 360, resident: false });

  const HOUSE_BLOCKS = new Set([
    '0_nt', '0_nb', '1_nt', '1_nb', '2_nt', '2_nb', '3_nt', '4_nt', '5_nt', '6_nt', '6_nb', '7_nt', '7_nb'
  ]);

  const WORLD_WALLS = [];
  const PLOT13_FENCE_WALLS = [];
  const WORLD_CIRCLES = [];

  function addFenceWalls(arr, fx, fy, fw, fh, gapMode) {
    arr.push({ x: fx - 6, y: fy - 4, w: 12, h: fh + 8 });
    arr.push({ x: fx + fw - 6, y: fy - 4, w: 12, h: fh + 8 });
    if (gapMode === 'north') {
      arr.push({ x: fx - 4, y: fy - 6, w: fw * 0.36 + 4, h: 12 });
      arr.push({ x: fx + fw * 0.64, y: fy - 6, w: fw * 0.36 + 4, h: 12 });
    } else {
      arr.push({ x: fx - 4, y: fy - 6, w: fw + 8, h: 12 });
    }
    if (gapMode === 'south') {
      arr.push({ x: fx - 4, y: fy + fh - 6, w: fw * 0.36 + 4, h: 12 });
      arr.push({ x: fx + fw * 0.64, y: fy + fh - 6, w: fw * 0.36 + 4, h: 12 });
    } else if (gapMode === 'wideSouth') {
      arr.push({ x: fx - 4, y: fy + fh - 6, w: fw * 0.28 + 4, h: 12 });
      arr.push({ x: fx + fw * 0.72, y: fy + fh - 6, w: fw * 0.28 + 4, h: 12 });
    } else {
      arr.push({ x: fx - 4, y: fy + fh - 6, w: fw + 8, h: 12 });
    }
  }

  (function initColliders() {
    addFenceWalls(PLOT13_FENCE_WALLS, 400, 1360, 200, 202, 'wideSouth');

    for (let bi = 0; bi < BLOCKS_X.length; bi++) {
      const bx = BLOCKS_X[bi];
      for (let ri = 0; ri < ROWS_Y.length; ri++) {
        const ry = ROWS_Y[ri];
        if (bi === 1 && ry.id === 'south') continue;
        if (bi === 3 && ry.id === 'nb') continue; // Свободный дополнительный участок № 45.
        if (bi === 2 && ry.id === 'mid') continue;
        if (bi === 3 && ry.id === 'mid') continue;
        if (bi === 4 && (ry.id === 'mid' || ry.id === 'south')) continue;
        if (bi === 5 && ry.id === 'south') continue;
        if (bi === 7 && ry.id === 'nb') continue;

        const yardY = ry.y;
        const yardH = (bi === 7 && ry.id === 'nt') ? 458 : ry.h;
        addFenceWalls(WORLD_WALLS, bx, yardY, 200, yardH, ry.id === 'nt' ? 'north' : 'south');

        const bKey = `${bi}_${ry.id}`;
        if (HOUSE_BLOCKS.has(bKey)) {
          WORLD_CIRCLES.push({ x: bx + 34, y: yardY + 52, r: 9 });
        } else {
          WORLD_WALLS.push({ x: bx + 116, y: yardY + 36, w: 66, h: 46 });
          WORLD_CIRCLES.push({ x: bx + 54, y: yardY + 66, r: 10 });
        }
      }
    }

    // Периметр А-120, столбы КПП (проезд открыт на 1142..1244)
    WORLD_WALLS.push({ x: 20, y: 1776, w: 1122, h: 16 });
    WORLD_WALLS.push({ x: 1244, y: 1776, w: W - 1264, h: 16 });
    WORLD_WALLS.push({ x: 1068, y: 1712, w: 70, h: 72 });
    WORLD_WALLS.push({ x: 1246, y: 1712, w: 80, h: 72 });

    // Перила деревянного моста через Винокурку (проход по настилу 1932..1988)
    const bridgeY = riverCenterY(1960);
    WORLD_WALLS.push({ x: 1916, y: bridgeY - 56, w: 14, h: 112 });
    WORLD_WALLS.push({ x: 1990, y: bridgeY - 56, w: 14, h: 112 });

    // Каменные руины старой плотины (1862 г.)
    WORLD_WALLS.push({ x: 2184, y: riverCenterY(2290) - 82, w: 206, h: 68 });

    // Трактор рядом с магазином, вывеска СНТ между 2-й и 3-й линиями, скамейки и колодец Родника (Уч. 0)
    WORLD_WALLS.push({ x: 800, y: 1184, w: 94, h: 42 });
    WORLD_WALLS.push({ x: 682, y: 1732, w: 206, h: 46 });
    WORLD_WALLS.push({ x: 1228, y: 1192, w: 36, h: 28 });
    WORLD_WALLS.push({ x: 964, y: 1220, w: 36, h: 28 });
    WORLD_CIRCLES.push({ x: 500, y: 250, r: 24 });
  })();

  const TREES = [];
  const DECOR = [];
  (function initTreesAndDecor() {
    let seed = 4219;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 170; i++) {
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
      if (Math.abs(tx - 1960) < 58 && ty > 200) continue;
      if (Math.abs(tx - 2290) < 110 && ty > 220 && ty < 390) continue;
      if (isInRiver(tx, ty) || Math.abs(ty - riverCenterY(tx)) < 78) continue;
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

    for (let i = 0; i < 320; i++) {
      DECOR.push({
        x: 60 + rnd() * 2680,
        y: 80 + rnd() * 1680,
        rx: 42 + rnd() * 98,
        kind: i % 5,
        tone: rnd()
      });
    }
  })();

  function getGroundType(x, y) {
    if (y >= 1825) return 'asphalt';
    if ((Math.abs(y - 486) < 30 && x >= 340 && x <= 2340) ||
      Math.abs(y - 1040) < 32 || Math.abs(y - 1320) < 32 || Math.abs(y - 1600) < 34) {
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

  function hitsRect(x, y, rad, r) {
    return x + rad > r.x && x - rad < r.x + r.w && y + rad > r.y && y - rad < r.y + r.h;
  }

  function isBlocked(x, y, rad, ignoreHouse) {
    const r = rad || 14;
    if (x < 32 || x > W - 32 || y < 32 || y > H - 24) return true;
    if (isInPond(x, y, r)) return true;
    if (isInRiver(x, y, r)) return true;
    if (isInDitch(x, y, r)) return true;

    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (s.plot === 'player') {
        if (ignoreHouse === 'player' || !activeUpgrades.house) continue;
      } else if (ignoreHouse && s.plot === ignoreHouse) {
        continue;
      }
      if (hitsRect(x, y, r, s)) return true;
    }

    for (let i = 0; i < WORLD_WALLS.length; i++) {
      if (hitsRect(x, y, r, WORLD_WALLS[i])) return true;
    }

    if (ignoreHouse !== 'player') {
      if (activeUpgrades.fence) {
        for (let i = 0; i < PLOT13_FENCE_WALLS.length; i++) {
          if (hitsRect(x, y, r, PLOT13_FENCE_WALLS[i])) return true;
        }
      }
      if (!activeUpgrades.cleared) {
        const steps = activeUpgrades.clearedSteps || 0;
        const clumps = [[462, 1412], [550, 1412], [458, 1506], [552, 1506]];
        for (let ci = steps; ci < 4; ci++) {
          if (Math.hypot(x - clumps[ci][0], y - clumps[ci][1]) < r + 15) return true;
        }
      } else {
        if (activeUpgrades.bytovka && x + r > 414 && x - r < 476 && y + r > 1446 && y - r < 1492) return true;
        if (activeUpgrades.greenhouse && x + r > 526 && x - r < 590 && y + r > 1368 && y - r < 1420) return true;
        if (activeUpgrades.well && x + r > 520 && x - r < 548 && y + r > 1446 && y - r < 1474) return true;
        if (activeUpgrades.banya && x + r > 530 && x - r < 584 && y + r > 1500 && y - r < 1548) return true;
        if ((activeUpgrades.electric || activeUpgrades.generator) && Math.hypot(x - 402, y - 1554) < r + 7) return true;
        if (activeUpgrades.orchard) {
          if (Math.hypot(x - 580, y - 1468) < r + 8) return true;
          if (!activeUpgrades.house && Math.hypot(x - 464, y - 1408) < r + 8) return true;
        }
      }
    }

    for (let i = 0; i < WORLD_CIRCLES.length; i++) {
      const c = WORLD_CIRCLES[i];
      if (Math.hypot(x - c.x, y - c.y) < r + c.r) return true;
    }

    for (let i = 0; i < TREES.length; i++) {
      const t = TREES[i];
      if (Math.hypot(x - t.x, y - (t.y - 2)) < r + t.r * 0.34) return true;
    }

    return false;
  }

  function resolveMove(ent, dx, dy) {
    const rad = ent.r || 16;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
    const sx = dx / steps;
    const sy = dy / steps;
    let moved = false;
    for (let i = 0; i < steps; i++) {
      if (sx !== 0 && !isBlocked(ent.x + sx, ent.y, rad)) {
        ent.x += sx;
        moved = true;
      }
      if (sy !== 0 && !isBlocked(ent.x, ent.y + sy, rad)) {
        ent.y += sy;
        moved = true;
      }
    }
    return moved;
  }

  function findSafePoint(x, y, rad) {
    const r = rad || 16;
    if (!isBlocked(x, y, r)) return { x, y };
    for (let dist = 14; dist <= 220; dist += 14) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const tx = Math.max(40, Math.min(W - 40, x + Math.cos(ang) * dist));
        const ty = Math.max(40, Math.min(H - 40, y + Math.sin(ang) * dist));
        if (!isBlocked(tx, ty, r)) return { x: tx, y: ty };
      }
    }
    return { x: 640, y: 1510 };
  }

  // ==================== РИСОВАННЫЕ 2.5D СПРАЙТЫ ЛАНДШАФТА И ДВОРОВ ====================

  function drawCartoonTree(c, x, y, r, kind, seasonId, pal, flipX) {
    const snow = pal.snowFactor > 0.5;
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

  function drawGrassTuft(c, x, y, scale, pal, flipX) {
    if (pal.snowFactor > 0.65) return;
    const s = scale || 1;
    if (drawAtlas(c, 'grass_tuft', x - 20 * s, y - 20 * s, 40 * s, 27 * s, flipX)) return;
    c.fillStyle = '#4ea632';
    c.beginPath(); c.arc(x, y, 7 * s, 0, Math.PI * 2); c.fill();
  }

  function drawReeds(c, x, y, scale, pal, flipX) {
    const s = scale || 1;
    c.fillStyle = 'rgba(12, 34, 24, 0.16)';
    c.beginPath(); c.ellipse(x, y + 3 * s, 14 * s, 6 * s, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'reeds', x - 18 * s, y - 46 * s, 36 * s, 58 * s, flipX)) {
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(238, 248, 255, 0.65)';
        c.beginPath(); c.ellipse(x, y - 8 * s, 13 * s, 6 * s, 0, 0, Math.PI * 2); c.fill();
      }
      return;
    }
    c.fillStyle = '#4c8f32';
    c.fillRect(x - 4, y - 20, 8, 20);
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
    c.fillStyle = 'rgba(16, 40, 10, 0.14)';
    c.beginPath(); c.ellipse(x + w / 2 + 2, y + h - 4, w * 0.46, 12, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'greenhouse', x - 4, y - 14, w + 8, h + 18)) {
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(235, 246, 255, 0.72)';
        c.beginPath(); c.ellipse(x + w / 2, y + h * 0.24, w * 0.34, h * 0.18, 0, 0, Math.PI * 2); c.fill();
      }
      return;
    }
    c.fillStyle = '#8b572a';
    c.beginPath(); c.roundRect(x, y + h * 0.55, w, h * 0.45, 5); c.fill();
  }

  function drawCartoonWell(c, x, y, pal, scale) {
    const s = scale || 1;
    c.fillStyle = 'rgba(16, 40, 10, 0.16)';
    c.beginPath(); c.ellipse(x + 2, y + 14 * s, 21 * s, 10 * s, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'well', x - 34 * s, y - 62 * s, 68 * s, 92 * s)) {
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(235, 246, 255, 0.78)';
        c.beginPath(); c.ellipse(x, y - 42 * s, 20 * s, 10 * s, 0, 0, Math.PI * 2); c.fill();
      }
      return;
    }
    c.fillStyle = '#9c6230';
    c.beginPath(); c.roundRect(x - 16, y - 4, 32, 22, 5); c.fill();
  }

  function drawCartoonBanya(c, x, y, pal, scale) {
    const s = scale || 1;
    c.fillStyle = 'rgba(16, 40, 10, 0.16)';
    c.beginPath(); c.ellipse(x + 28 * s, y + 44 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'banya', x - 14 * s, y - 18 * s, 92 * s, 84 * s)) {
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(235, 246, 255, 0.78)';
        c.beginPath(); c.ellipse(x + 28, y - 2, 28, 12, 0, 0, Math.PI * 2); c.fill();
      }
      return;
    }
    c.fillStyle = '#b5783a';
    c.beginPath(); c.roundRect(x, y + 10, 54, 38, 4); c.fill();
  }

  function drawStonePath(c, x1, y1, x2, y2) {
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    const ang = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (atlasImg && atlasImg.complete && atlasImg.naturalWidth) {
      const m = ATLAS_META.stone_walk;
      c.save();
      c.translate(cx, cy);
      c.rotate(ang * 0.35);
      const pw = Math.max(46, dist * 0.84);
      const ph = Math.max(54, dist * 1.02);
      c.drawImage(atlasImg, m[0], m[1], m[2], m[3], -pw / 2, -ph / 2, pw, ph);
      c.restore();
      return;
    }
    const steps = Math.max(3, Math.floor(dist / 18));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      c.fillStyle = '#e5d4b3';
      c.beginPath(); c.ellipse(sx, sy, 7.5, 4.6, 0.2 * i, 0, Math.PI * 2); c.fill();
    }
  }

  function drawFenceSpanH(c, x1, x2, y) {
    const span = x2 - x1;
    if (span <= 6) return;
    if (atlasImg && atlasImg.complete && atlasImg.naturalWidth) {
      const segW = Math.min(76, Math.max(48, span / Math.max(1, Math.round(span / 68))));
      const count = Math.max(1, Math.round(span / segW));
      const actualW = span / count;
      const fh = 23;
      c.fillStyle = 'rgba(18, 36, 10, 0.16)';
      c.fillRect(x1 + 2, y + 2, span, 5);
      for (let i = 0; i < count; i++) {
        drawAtlas(c, 'fence_h', x1 + i * actualW - 2, y - fh + 6, actualW + 4, fh);
      }
      return;
    }
    c.strokeStyle = '#996432';
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  }

  function drawFenceSideV(c, x, y1, y2) {
    // Боковой штакетник в цветовой палитре и объёмном стиле fence_h
    c.fillStyle = 'rgba(18, 36, 10, 0.15)';
    c.fillRect(x - 1, y1 + 3, 6, y2 - y1);
    c.fillStyle = '#b96c1f';
    c.fillRect(x - 2, y1, 4, y2 - y1);
    c.fillStyle = '#f3a43b';
    c.fillRect(x - 1, y1, 2, y2 - y1);
    for (let py = y1; py <= y2; py += 26) {
      c.fillStyle = '#6c370c';
      c.beginPath(); c.ellipse(x, py + 1, 5.5, 4.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d98829';
      c.beginPath(); c.ellipse(x, py - 3, 5, 4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffd07a';
      c.beginPath(); c.ellipse(x, py - 4.5, 3.6, 2.3, 0, 0, Math.PI * 2); c.fill();
    }
  }

  function drawFenceRect(c, x, y, w, h, gapSide, pal) {
    // gapSide: 'south', 'north', true (='south'), or false/none
    const gap = gapSide === true ? 'south' : (gapSide || 'none');
    drawFenceSideV(c, x, y, y + h);
    drawFenceSideV(c, x + w, y, y + h);
    if (gap === 'north') {
      drawFenceSpanH(c, x, x + w * 0.36, y);
      drawFenceSpanH(c, x + w * 0.64, x + w, y);
      if (pal) {
        drawGrassTuft(c, x + w * 0.35 - 6, y + 3, 0.72, pal, false);
        drawGrassTuft(c, x + w * 0.65 + 6, y + 3, 0.72, pal, true);
      }
    } else {
      drawFenceSpanH(c, x, x + w, y);
    }
    if (gap === 'south') {
      drawFenceSpanH(c, x, x + w * 0.36, y + h);
      drawFenceSpanH(c, x + w * 0.64, x + w, y + h);
      if (pal) {
        drawGrassTuft(c, x + w * 0.35 - 6, y + h + 2, 0.72, pal, false);
        drawGrassTuft(c, x + w * 0.65 + 6, y + h + 2, 0.72, pal, true);
      }
    } else if (gap === 'wideSouth') {
      drawFenceSpanH(c, x, x + w * 0.23, y + h);
      drawFenceSpanH(c, x + w * 0.77, x + w, y + h);
    } else {
      drawFenceSpanH(c, x, x + w, y + h);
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
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.ellipse(x + 4, y + 6, 48, 52, 0, 0, Math.PI * 2); c.fill();
    if (drawAtlas(c, 'bridge', x - 52, y - 64, 104, 128)) {
      if (pal.snowFactor > 0.5) {
        c.fillStyle = 'rgba(235, 246, 255, 0.68)';
        c.beginPath(); c.roundRect(x - 28, y - 48, 56, 96, 8); c.fill();
      }
      return;
    }
    c.fillStyle = '#9c6230';
    c.beginPath(); c.roundRect(x - 34, y - 58, 68, 116, 5); c.fill();
  }

  function traceWobblyLine(c, x1, y1, x2, y2, step, amp, seedOffset) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(2, Math.round(dist / step));
    const nx = -(y2 - y1) / (dist || 1);
    const ny = (x2 - x1) / (dist || 1);
    c.moveTo(x1, y1);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const wob = Math.sin(i * 1.9 + seedOffset) * amp + Math.cos(i * 3.1 + seedOffset) * (amp * 0.45);
      c.lineTo(x1 + (x2 - x1) * t + nx * wob, y1 + (y2 - y1) * t + ny * wob);
    }
    c.lineTo(x2, y2);
  }

  function buildCache(seasonId, isNight, upgrades) {
    if (typeof document === 'undefined') return null;
    startPreload();
    const up = upgrades || {};
    activeUpgrades = up;
    const readyTag =
      (atlasImg && atlasImg.complete && atlasImg.naturalWidth ? 1 : 0) +
      (grassTile && grassTile.complete && grassTile.naturalWidth ? 2 : 0) +
      (roadTile && roadTile.complete && roadTile.naturalWidth ? 4 : 0) +
      (waterTile && waterTile.complete && waterTile.naturalWidth ? 8 : 0) +
      (asphaltTile && asphaltTile.complete && asphaltTile.naturalWidth ? 16 : 0);
    const key = `v7|${seasonId}|${isNight ? 1 : 0}|${readyTag}|${JSON.stringify(up)}`;
    if (cacheCanvas && cacheKey === key) return cacheCanvas;
    cacheKey = key;

    if (!cacheCanvas) {
      cacheCanvas = document.createElement('canvas');
      cacheCanvas.width = W;
      cacheCanvas.height = H;
    }
    const c = cacheCanvas.getContext('2d');
    const pal = SEASONS[seasonId] || SEASONS.summer;

    // 1. Богатый рисованный луг «Весёлой фермы» с многослойным освещением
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

    // Органические солнечные поляны и полутона, устраняющие любую повторяемость фона
    for (let i = 0; i < DECOR.length; i++) {
      const d = DECOR[i];
      if (d.kind <= 2) {
        const mg = c.createRadialGradient(d.x, d.y, 6, d.x, d.y, d.rx);
        if (pal.snowFactor > 0.5) {
          mg.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
          mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else if (d.tone > 0.45) {
          mg.addColorStop(0, 'rgba(176, 234, 96, 0.17)');
          mg.addColorStop(1, 'rgba(176, 234, 96, 0)');
        } else {
          mg.addColorStop(0, 'rgba(28, 72, 16, 0.11)');
          mg.addColorStop(1, 'rgba(28, 72, 16, 0)');
        }
        c.fillStyle = mg;
        c.beginPath(); c.arc(d.x, d.y, d.rx, 0, Math.PI * 2); c.fill();
      } else if (d.kind === 3 && pal.snowFactor < 0.3 && getGroundType(d.x, d.y) === 'grass') {
        c.fillStyle = d.tone > 0.65 ? '#ffe869' : (d.tone > 0.32 ? '#ffffff' : '#ff91bc');
        c.beginPath();
        c.arc(d.x, d.y, 2.7, 0, Math.PI * 2);
        c.arc(d.x + 5.5, d.y + 3, 2.2, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Мягкие ухоженные газоны внутри каждого двора участка
    for (let bi = 0; bi < BLOCKS_X.length; bi++) {
      const bx = BLOCKS_X[bi];
      for (let ri = 0; ri < ROWS_Y.length; ri++) {
        const ry = ROWS_Y[ri];
        if (bi === 3 && ry.id === 'mid') continue; // Площадь у Правления
        if (bi === 4 && (ry.id === 'mid' || ry.id === 'south')) continue; // Пруд и ТП-63
        if (bi === 5 && ry.id === 'south') continue; // ПУХТО
        if (bi === 1 && ry.id === 'south' && !up.cleared) {
          // Нерасчищенный Участок № 13 — дикий тёмный бурьян и старая земля
          const wild = c.createRadialGradient(bx + 100, ry.y + ry.h / 2, 16, bx + 100, ry.y + ry.h / 2, 128);
          wild.addColorStop(0, pal.snowFactor > 0.5 ? 'rgba(182, 200, 212, 0.25)' : 'rgba(66, 86, 22, 0.34)');
          wild.addColorStop(1, 'rgba(66, 86, 22, 0)');
          c.fillStyle = wild;
          c.beginPath(); c.roundRect(bx, ry.y, 200, ry.h, 16); c.fill();
          continue;
        }
        const lawn = c.createRadialGradient(bx + 100, ry.y + ry.h / 2, 18, bx + 100, ry.y + ry.h / 2, 130);
        lawn.addColorStop(0, pal.snowFactor > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(148, 224, 72, 0.20)');
        lawn.addColorStop(1, 'rgba(148, 224, 72, 0)');
        c.fillStyle = lawn;
        c.beginPath(); c.roundRect(bx, ry.y, 200, ry.h, 16); c.fill();
      }
    }

    // 2. Живописная дренажная канава вдоль А-120 с волнистыми берегами и текстурой воды
    const waterPat = (waterTile && waterTile.complete && waterTile.naturalWidth)
      ? (c.createPattern(waterTile, 'repeat') || pal.water)
      : pal.water;
    const roadPat = (roadTile && roadTile.complete && roadTile.naturalWidth)
      ? (c.createPattern(roadTile, 'repeat') || pal.road)
      : pal.road;

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const traceDitch = () => {
      c.beginPath();
      traceWobblyLine(c, 220, 1681, 2436, 1681, 44, 2.6, 1.4);
    };
    c.strokeStyle = pal.snowFactor > 0.5 ? '#c8dbe8' : '#7b7444';
    c.lineWidth = 36;
    traceDitch(); c.stroke();
    c.strokeStyle = waterPat;
    c.lineWidth = 24;
    traceDitch(); c.stroke();
    if (pal.snowFactor > 0.5) {
      c.strokeStyle = 'rgba(218, 238, 252, 0.72)';
      c.lineWidth = 22;
      traceDitch(); c.stroke();
    } else {
      c.strokeStyle = 'rgba(255,255,255,0.24)';
      c.lineWidth = 5;
      traceDitch(); c.stroke();
    }
    c.restore();

    // Камыши и кочки вдоль канавы
    for (let dx = 280; dx < 2410; dx += 185) {
      if (Math.abs(dx - 640) < 70 || Math.abs(dx - 1200) < 70 || Math.abs(dx - 1760) < 70) continue;
      drawReeds(c, dx, 1672 + ((dx % 3) - 1) * 5, 0.72, pal, (dx % 2) === 0);
      drawGrassTuft(c, dx + 68, 1697, 0.75, pal, true);
    }

    // 3. Органичные просёлочные дороги с рисованной песочной текстурой и живыми обочинами!
    const bridgeRiverY = riverCenterY(1960);
    const traceRoadsOrganic = () => {
      c.beginPath();
      traceWobblyLine(c, 360, 486, 2320, 486, 42, 3.0, 0.9);
      traceWobblyLine(c, 276, 1040, 2426, 1040, 42, 3.2, 0.5);
      traceWobblyLine(c, 276, 1320, 2426, 1320, 42, 3.2, 2.1);
      traceWobblyLine(c, 276, 1602, 2426, 1602, 42, 3.4, 3.8);
      for (let i = 0; i < LANE_XS.length; i++) {
        traceWobblyLine(c, LANE_XS[i], 486, LANE_XS[i], 1825, 42, 3.0, i * 1.7);
      }
      traceWobblyLine(c, 1960, bridgeRiverY + 42, 1960, 486, 36, 2.2, 5.1);
      traceWobblyLine(c, 1960, 235, 1960, bridgeRiverY - 42, 36, 2.2, 5.5);
      traceWobblyLine(c, 497, 255, 497, 486, 36, 3.5, 6.4);
    };

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(182, 206, 224, 0.45)' : 'rgba(116, 118, 56, 0.34)';
    c.lineWidth = 74;
    traceRoadsOrganic(); c.stroke();
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(180, 205, 224, 0.75)' : 'rgba(176, 146, 92, 0.72)';
    c.lineWidth = 62;
    traceRoadsOrganic(); c.stroke();
    c.strokeStyle = pal.snowFactor > 0.5 ? pal.road : roadPat;
    c.lineWidth = 54;
    traceRoadsOrganic(); c.stroke();
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(238, 247, 255, 0.48)' : 'rgba(248, 228, 182, 0.28)';
    c.lineWidth = 22;
    traceRoadsOrganic(); c.stroke();
    c.restore();

    // Плавная площадь перед Магазином и Правлением
    const plaza = c.createRadialGradient(920, 1265, 20, 920, 1265, 165);
    plaza.addColorStop(0, pal.snowFactor > 0.5 ? 'rgba(210, 228, 240, 0.55)' : 'rgba(218, 184, 122, 0.55)');
    plaza.addColorStop(1, 'rgba(218, 184, 122, 0)');
    c.fillStyle = plaza;
    c.beginPath(); c.ellipse(920, 1265, 195, 95, 0, 0, Math.PI * 2); c.fill();

    // Живые пучки травы с ромашками на углах дорог и вдоль обочин
    for (let i = 0; i < LANE_XS.length; i++) {
      const lx = LANE_XS[i];
      [760, 1040, 1320, 1602].forEach((ry, idx) => {
        if (ry === 1040 || ry === 1320 || ry === 1602) {
          drawGrassTuft(c, lx - 36, ry - 32, 0.85, pal, idx % 2 === 0);
          drawGrassTuft(c, lx + 36, ry + 32, 0.82, pal, idx % 2 === 1);
        } else {
          drawGrassTuft(c, lx - 30, ry, 0.78, pal, i % 2 === 0);
          drawGrassTuft(c, lx + 30, ry + 110, 0.78, pal, i % 2 === 1);
        }
      });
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
      c.fillStyle = 'rgba(12, 24, 10, 0.22)';
      c.beginPath(); c.roundRect(bx - 42, 1664, 90, 44, 6); c.fill();
      c.fillStyle = '#855328';
      c.strokeStyle = '#3d220d';
      c.lineWidth = 2;
      c.beginPath(); c.roundRect(bx - 44, 1660, 88, 42, 5); c.fill(); c.stroke();
      for (let py = 1665; py < 1698; py += 8) {
        c.fillStyle = '#bd7b3d';
        c.fillRect(bx - 40, py, 80, 5);
      }
    });

    // 4. Участки в чётких кварталах между дорогами — 2.5D-штакетник, тропинки, сады и дворовая жизнь!
    for (let bi = 0; bi < BLOCKS_X.length; bi++) {
      const bx = BLOCKS_X[bi];
      for (let ri = 0; ri < ROWS_Y.length; ri++) {
        const ry = ROWS_Y[ri];
        if (bi === 1 && ry.id === 'south') continue; // Участок № 13 рисуется отдельно
        if (bi === 3 && ry.id === 'nb') continue; // Участок № 45 рисуется отдельно в игре.
        if (bi === 2 && ry.id === 'mid') continue;   // Магазин
        if (bi === 3 && ry.id === 'mid') continue;   // Правление
        if (bi === 4 && (ry.id === 'mid' || ry.id === 'south')) continue; // Пруд и ТП-63
        if (bi === 5 && ry.id === 'south') continue; // ПУХТО

        // В блоке 7 северные участки объединены вокруг Уч.88 Оли
        if (bi === 7 && ry.id === 'nb') continue;
        const yardY = ry.y;
        const yardH = (bi === 7 && ry.id === 'nt') ? 458 : ry.h;

        drawFenceRect(c, bx, yardY, 200, yardH, ry.id === 'nt' ? 'north' : 'south', pal);

        const lotHash = bi + ri * 3;
        const bKey = `${bi}_${ry.id}`;
        if (HOUSE_BLOCKS.has(bKey)) {
          // Участки с домами: тропинка от дороги к крыльцу + цветы + аккуратная грядка/скамейка сбоку
          const frontY = yardY + yardH;
          if (ry.id === 'nt') {
            drawStonePath(c, bx + 110, yardY + 12, bx + 100, yardY + 95);
            drawFlowerBed(c, bx + 38, yardY + 178, 15, '#ff6ea8', '#ffe45c', pal);
            drawFlowerBed(c, bx + 162, yardY + 178, 15, '#87a8ff', '#fff07c', pal);
            drawCartoonBed(c, bx + 114, yardY + 148, 66, 32, lotHash % 3, pal);
          } else {
            drawStonePath(c, bx + 100, frontY - 4, bx + 100, frontY - 58);
            drawFlowerBed(c, bx + 40, frontY - 26, 15, '#ff6ea8', '#ffe45c', pal);
            drawFlowerBed(c, bx + 160, frontY - 26, 15, '#87a8ff', '#fff07c', pal);
            if (lotHash % 2 === 0) {
              drawAtlas(c, 'bench', bx + 146, yardY + 26, 40, 37);
            } else {
              drawAtlas(c, 'firewood', bx + 148, yardY + 28, 36, 37);
            }
          }
          drawCartoonTree(c, bx + 34, yardY + 56, 18, (lotHash % 2 === 0) ? 'apple' : 'birch', seasonId, pal);
        } else {
          // Садовые участки (средний и южный ряды): теплица, огород, плодовое дерево, тропинка и скамейка!
          drawStonePath(c, bx + 100, yardY + yardH - 4, bx + 100, yardY + yardH - 64);
          drawCartoonArchedGH(c, bx + 112, yardY + 26, 74, 62, pal);
          drawCartoonBed(c, bx + 18, yardY + 102, 76, 34, lotHash % 3, pal);
          drawCartoonBed(c, bx + 108, yardY + 110, 74, 34, (lotHash + 1) % 3, pal);
          drawCartoonTree(c, bx + 54, yardY + 70, 21, 'apple', seasonId, pal);
          drawFlowerBed(c, bx + 40, yardY + 172, 14, '#ffa047', '#fff26b', pal);
          drawFlowerBed(c, bx + 160, yardY + 172, 14, '#e878ff', '#ffe86b', pal);
          if (lotHash % 3 === 0) {
            drawAtlas(c, 'bench', bx + 148, yardY + 144, 38, 35);
          }
        }
      }
    }

    // 5. Бетонка А-120 + рисованная текстура асфальта + КПП + штакетник СНТ + Вывеска
    const aspPat = (asphaltTile && asphaltTile.complete && asphaltTile.naturalWidth)
      ? (c.createPattern(asphaltTile, 'repeat') || pal.asphalt)
      : pal.asphalt;
    c.fillStyle = pal.snowFactor > 0.5 ? pal.asphalt : aspPat;
    c.fillRect(0, 1825, W, 175);
    if (pal.snowFactor > 0.5) {
      c.fillStyle = 'rgba(218, 232, 245, 0.35)';
      c.fillRect(0, 1825, W, 175);
    }
    // Обочина А-120
    c.fillStyle = pal.snowFactor > 0.5 ? '#c6d6e4' : roadPat;
    c.fillRect(0, 1814, W, 13);
    c.fillStyle = 'rgba(0,0,0,0.20)';
    c.fillRect(0, 1826, W, 4);
    c.strokeStyle = '#f3f6fa';
    c.lineWidth = 4.5;
    c.setLineDash([36, 28]);
    c.beginPath();
    c.moveTo(0, 1912); c.lineTo(W, 1912);
    c.stroke();
    c.setLineDash([]);

    // Забор вдоль А-120 из живых 2.5D секций + пучки травы
    drawFenceSpanH(c, 26, 1075, 1784);
    drawFenceSpanH(c, 1325, W - 26, 1784);
    for (let tx = 80; tx < W - 40; tx += 155) {
      if (tx > 1020 && tx < 1370) continue;
      drawGrassTuft(c, tx, 1796, 0.85, pal, (tx % 2) === 0);
    }
    if (!drawAtlas(c, 'kpp', 1052, 1680, 296, 150)) {
      c.fillStyle = '#9c7853'; c.fillRect(1135, 1720, 130, 50);
    }

    // Вывеска СНТ
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath(); c.roundRect(682, 1724, 210, 68, 10); c.fill();
    c.fillStyle = '#73421a';
    c.fillRect(708, 1775, 12, 32);
    c.fillRect(854, 1775, 12, 32);
    c.fillStyle = '#f7ebd2';
    c.strokeStyle = '#5c3312';
    c.lineWidth = 4;
    c.beginPath(); c.roundRect(680, 1718, 210, 66, 10); c.fill(); c.stroke();
    c.fillStyle = '#2d5c24';
    c.font = '900 18px sans-serif';
    c.textAlign = 'center';
    c.fillText('СНТ «РОДНИЧОК»', 785, 1748);
    c.fillStyle = '#70583c';
    c.font = 'bold 11px sans-serif';
    c.fillText('Дачная жизнь у А-120', 785, 1769);

    // 6. Река Винокурка — органичные изгибы, живая вода, песочные берега, камыши и плотина
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const traceRiverWavy = (phase) => {
      c.beginPath();
      for (let rx = 990; rx <= W + 45; rx += 32) {
        const ry = riverCenterY(rx) + Math.sin(rx * 0.022 + phase) * 5.5;
        if (rx === 990) c.moveTo(rx, ry);
        else c.lineTo(rx, ry);
      }
    };
    // Травянисто-землистая кромка берега
    c.strokeStyle = pal.snowFactor > 0.5 ? 'rgba(205, 224, 238, 0.7)' : 'rgba(92, 126, 52, 0.55)';
    c.lineWidth = 128;
    traceRiverWavy(0); c.stroke();
    // Песчаный пляжик по берегам
    c.strokeStyle = pal.snowFactor > 0.5 ? '#c8dceb' : roadPat;
    c.lineWidth = 110;
    traceRiverWavy(0.8); c.stroke();
    // Бирюзовый мелкий край
    c.strokeStyle = pal.waterEdge;
    c.lineWidth = 92;
    traceRiverWavy(0.2); c.stroke();
    // Живая искрящаяся вода Винокурки
    c.strokeStyle = pal.snowFactor > 0.5 ? pal.water : waterPat;
    c.lineWidth = 76;
    traceRiverWavy(0.2); c.stroke();
    // Течение
    c.strokeStyle = 'rgba(255,255,255,0.22)';
    c.lineWidth = 10;
    traceRiverWavy(1.2); c.stroke();
    c.restore();

    // Пышные заросли камыша и травки вдоль берегов Винокурки
    for (let rx = 1045; rx < W - 30; rx += 88) {
      const ry = riverCenterY(rx);
      if (Math.abs(rx - 1960) < 72 || Math.abs(rx - 2290) < 95) continue;
      if ((rx / 88 | 0) % 2 === 0) {
        drawReeds(c, rx, ry - 44, 0.96, pal, false);
        drawGrassTuft(c, rx + 26, ry + 54, 0.92, pal, true);
      } else {
        drawReeds(c, rx + 14, ry + 48, 0.92, pal, true);
        drawGrassTuft(c, rx - 18, ry - 54, 0.90, pal, false);
      }
    }

    drawCartoonBridge(c, 1960, riverCenterY(1960), pal);
    drawAtlas(c, 'dam_ruins', 2166, riverCenterY(2290) - 118, 245, 178);

    // 7. Пожарный пруд + камыши + лавочки отдыха у Правления и пруда
    if (!drawAtlas(c, 'pond', POND_RECT.x - 16, POND_RECT.y - 12, POND_RECT.w + 32, POND_RECT.h + 24)) {
      c.fillStyle = pal.water;
      c.fillRect(POND_RECT.x, POND_RECT.y, POND_RECT.w, POND_RECT.h);
    }
    drawReeds(c, POND_RECT.x - 6, POND_RECT.y + 82, 0.88, pal, false);
    drawReeds(c, POND_RECT.x + POND_RECT.w + 6, POND_RECT.y + 52, 0.85, pal, true);
    drawAtlas(c, 'bench', 1222, 1184, 48, 45);
    drawAtlas(c, 'bench', 958, 1212, 48, 45);

    // Трактор рядом с магазином на площадке
    c.fillStyle = 'rgba(16, 40, 10, 0.16)';
    c.beginPath(); c.ellipse(846, 1226, 52, 18, 0, 0, Math.PI * 2); c.fill();
    drawAtlas(c, 'tractor', 792, 1170, 112, 66);

    // 8. Старый Родник (Уч. 0) с каменным бортиком, оградкой fence_v и камышами
    drawAtlas(c, 'fence_v', 432, 210, 38, 54);
    c.fillStyle = '#7b877d';
    c.strokeStyle = '#384038';
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(500, 250, 30, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = waterPat;
    c.beginPath(); c.arc(500, 250, 19, 0, Math.PI * 2); c.fill();
    drawReeds(c, 540, 258, 0.82, pal, true);

    // 9. Участок № 13 — пошаговое преображение: от заросшего бурьяном пустыря до усадьбы мечты!
    const plotCleared = !!up.cleared;
    const clearSteps = Math.max(0, Math.min(4, up.clearedSteps || (plotCleared ? 4 : 0)));

    if (!plotCleared) {
      // Колышки границ с верёвкой, бурьян, кочки и 4 очага корчевания
      c.save();
      c.strokeStyle = 'rgba(138, 102, 54, 0.52)';
      c.lineWidth = 2;
      c.setLineDash([7, 7]);
      c.strokeRect(403, 1363, 194, 196);
      c.setLineDash([]);
      [[403, 1363], [597, 1363], [403, 1559], [597, 1559]].forEach(([px, py]) => {
        c.fillStyle = '#6d4420';
        c.fillRect(px - 3, py - 8, 6, 12);
      });
      c.restore();

      // Дикие пучки травы и неровные проплешины до расчистки
      for (let gi = 0; gi < 7; gi++) {
        if (gi < clearSteps * 2) continue;
        drawGrassTuft(c, 422 + (gi * 43) % 156, 1384 + (gi * 61) % 156, 1.05, pal, gi % 2 === 0);
      }
      if (clearSteps < 1) {
        c.fillStyle = 'rgba(16, 40, 10, 0.16)';
        c.beginPath(); c.ellipse(460, 1438, 44, 16, 0, 0, Math.PI * 2); c.fill();
        drawAtlas(c, 'overgrown_stump', 416, 1372, 92, 74, false);
      }
      if (clearSteps < 2) {
        c.fillStyle = 'rgba(16, 40, 10, 0.16)';
        c.beginPath(); c.ellipse(548, 1440, 44, 16, 0, 0, Math.PI * 2); c.fill();
        drawAtlas(c, 'overgrown_bush', 504, 1374, 94, 72, false);
      }
      if (clearSteps < 3) {
        c.fillStyle = 'rgba(16, 40, 10, 0.16)';
        c.beginPath(); c.ellipse(456, 1532, 42, 16, 0, 0, Math.PI * 2); c.fill();
        drawAtlas(c, 'overgrown_bush', 414, 1470, 90, 70, true);
      }
      if (clearSteps < 4) {
        c.fillStyle = 'rgba(16, 40, 10, 0.16)';
        c.beginPath(); c.ellipse(550, 1532, 42, 16, 0, 0, Math.PI * 2); c.fill();
        drawAtlas(c, 'overgrown_stump', 508, 1468, 88, 70, true);
      }

      drawWoodenSign(c, 488, 1548, `Уч. № 13 (${clearSteps}/4)`);
    } else {
      // Участок расчищен! Границы (верёвка/колышки или полный забор с калиткой)
      if (up.fence) {
        drawFenceRect(c, 400, 1360, 200, 202, 'wideSouth', pal);
        drawAtlas(c, 'fence_gate', 444, 1510, 112, 66);
      } else {
        c.save();
        c.strokeStyle = 'rgba(214, 178, 98, 0.55)';
        c.lineWidth = 2;
        c.setLineDash([8, 8]);
        c.strokeRect(403, 1363, 194, 196);
        c.setLineDash([]);
        [[403, 1363], [597, 1363], [403, 1559], [597, 1559]].forEach(([px, py]) => {
          c.fillStyle = '#7c4c22';
          c.fillRect(px - 3, py - 9, 6, 12);
        });
        c.restore();
      }

      // Каменная садовая дорожка от калитки вглубь участка
      drawStonePath(c, 500, 1556, 494, 1456);

      // Разметка фундамента под будущий большой дом (пока дом не построен)
      if (!up.house) {
        c.save();
        c.strokeStyle = 'rgba(138, 104, 58, 0.45)';
        c.lineWidth = 2;
        c.setLineDash([5, 5]);
        c.strokeRect(422, 1378, 84, 56);
        c.setLineDash([]);
        c.restore();
      }

      // Бытовка (жилой вагончик на первых этапах, затем тёплый хозблок рядом с домом)
      if (up.bytovka) {
        c.fillStyle = 'rgba(16, 40, 10, 0.16)';
        c.beginPath(); c.ellipse(446, 1492, 38, 12, 0, 0, Math.PI * 2); c.fill();
        drawAtlas(c, 'bytovka', 406, 1428, 80, 68);
        if (isNight) {
          c.fillStyle = 'rgba(255, 208, 84, 0.85)';
          c.beginPath(); c.arc(438, 1462, 6, 0, Math.PI * 2); c.fill();
        }
        drawAtlas(c, 'firewood', 488, 1474, 26, 28);
      }

      // Высокие грядки с овощами
      if (up.beds) {
        drawCartoonBed(c, 414, 1502, 64, 30, 0, pal);
      }

      // Теплица из поликарбоната (рисуем до сада/колодца, т.к. стоит в заднем правом углу)
      if (up.greenhouse) {
        drawAtlas(c, 'greenhouse', 520, 1356, 76, 68);
      }

      // Плодовый сад (яблони и цветущие ягодные кусты)
      if (up.orchard) {
        if (!up.house) {
          drawCartoonTree(c, 464, 1408, 16, 'apple', seasonId, pal, false);
        }
        drawCartoonTree(c, 580, 1468, 15, 'apple', seasonId, pal, true);
        drawFlowerBed(c, 506, 1426, 11, '#ffa84c', '#fff07c', pal);
        drawFlowerBed(c, 558, 1426, 11, '#ff7ab3', '#ffe85c', pal);
      }

      // Колодец
      if (up.well) {
        drawCartoonWell(c, 526, 1462, pal, 0.72);
      }

      // Баня + лавочка
      if (up.banya) {
        drawCartoonBanya(c, 528, 1496, pal, 0.84);
        drawAtlas(c, 'bench', 556, 1418, 34, 32);
      }

      // Столб электричества 220В со счётчиком, проводом и тёплым фонарём
      if (up.electric || up.generator) {
        c.save();
        c.strokeStyle = '#262b30';
        c.lineWidth = 2.1;
        c.beginPath();
        c.moveTo(410, 1490);
        c.quadraticCurveTo(432, 1464, up.house ? 452 : (up.bytovka ? 446 : 428), up.house ? 1408 : 1458);
        c.stroke();
        c.restore();
        c.fillStyle = 'rgba(16, 40, 10, 0.16)';
        c.beginPath(); c.ellipse(404, 1562, 15, 6, 0, 0, Math.PI * 2); c.fill();
        drawAtlas(c, 'electric_pole', 378, 1474, 48, 92);
        if (isNight) {
          c.fillStyle = 'rgba(255, 224, 110, 0.92)';
          c.beginPath(); c.arc(414, 1506, 7.5, 0, Math.PI * 2); c.fill();
        }
      }

      drawWoodenSign(c, 586, 1546, up.house ? 'Усадьба №13' : 'Участок № 13');
    }

    // 10. Дома и здания из 2.5D-атласа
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
        if (!up.house) continue;
        offX = -4;
        spriteKey = 'house_new';
        sw = 118;
        sh = 114;
      }

      const drawX = s.x + s.w / 2 - sw / 2 + offX;
      const drawY = s.y + s.h - sh + 10;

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

      if (s.plot === 'player') continue;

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

    drawWoodenSign(c, 586, 1528, 'Усадьба');
    drawWoodenSign(c, 1244, 1212, 'Пруд');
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

    // 11. Богатый сочный мультяшный лес по краям СНТ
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
    PURCHASABLE_PLOTS,
    SOLIDS,
    POND_RECT,
    ATLAS_META,
    VEH_ATLAS_META,
    ensureSprites,
    drawAtlas,
    drawVehicleSprite(c, key, cx, cy, w, h, angle, flipX) {
      if (!vehAtlasImg || !vehAtlasImg.complete || !vehAtlasImg.naturalWidth) return false;
      const m = VEH_ATLAS_META[key];
      if (!m) return false;
      c.save();
      c.translate(cx, cy);
      if (angle) c.rotate(angle);
      if (flipX) c.scale(-1, 1);
      c.drawImage(vehAtlasImg, m[0], m[1], m[2], m[3], -w / 2, -h / 2, w, h);
      c.restore();
      return true;
    },
    onReady(fn) { readyCallback = fn; },
    isReady,
    whenReady,
    startPreload,
    invalidate() { cacheKey = ''; },
    riverCenterY,
    isInRiver,
    isInPond,
    isInDitch,
    getGroundType,
    isBlocked,
    resolveMove,
    findSafePoint,
    buildCache
  };
})();
