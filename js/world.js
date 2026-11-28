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

  // Препятствия (дома, будки, пруд — без блокировки дорог!)
  const SOLIDS = [
    { x: 540, y: 1380, w: 96, h: 74, label: 'Уч. 13', plot: 'player' },
    { x: 830, y: 1120, w: 120, h: 80, label: 'МАГАЗИН', color: '#2b6b6b', roof: '#1d4f4f' },
    { x: 1110, y: 1120, w: 124, h: 80, label: 'ПРАВЛЕНИЕ', color: '#8f6038', roof: '#85382a' },
    { x: 1425, y: 1420, w: 74, h: 66, label: 'ТП-63', color: '#7b858e', roof: '#4e565e', isTP: true },
    { x: 1690, y: 1430, w: 105, h: 52, label: 'ПУХТО', color: '#2d6e3e', roof: '#21542f' },
    { x: 1125, y: 1720, w: 46, h: 46, label: 'КПП', color: '#9c7853', roof: '#6b3629' },
    // Соседские дома
    { x: 265, y: 740, w: 84, h: 66, label: 'Уч.7', color: '#2c7a5b', roof: '#1e5741' },
    { x: 545, y: 670, w: 84, h: 66, label: 'Уч.18', color: '#b5563b', roof: '#7d3623' },
    { x: 545, y: 920, w: 80, h: 62, label: 'Уч.19', color: '#8c7a52', roof: '#635435' },
    { x: 825, y: 670, w: 86, h: 66, label: 'Уч.31', color: '#b83c35', roof: '#7a221d' },
    { x: 1105, y: 670, w: 88, h: 68, label: 'Уч.44', color: '#515e73', roof: '#343e4f', isKolya: true },
    { x: 1385, y: 670, w: 84, h: 66, label: 'Уч.52', color: '#396f8f', roof: '#244b63' },
    { x: 1665, y: 670, w: 84, h: 66, label: 'Уч.62', color: '#6b623b', roof: '#4a4326' },
    { x: 1945, y: 740, w: 86, h: 68, label: 'Уч.74', color: '#8f4d6e', roof: '#613049' },
    { x: 2225, y: 840, w: 84, h: 66, label: 'Уч.88', color: '#427078', roof: '#2a4c52' },
    { x: 265, y: 980, w: 84, h: 64, label: 'Уч.10', color: '#c4973b', roof: '#8c6922' },
    { x: 825, y: 920, w: 80, h: 62, label: 'Уч.22', color: '#2b7a5d', roof: '#1c5440' },
    { x: 1945, y: 980, w: 82, h: 62, label: 'Уч.73', color: '#786858', roof: '#52463a' }
  ];

  // Точки пруда и русла реки Винокурки
  const POND_RECT = { x: 1410, y: 1125, w: 136, h: 110 };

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

  let cacheCanvas = null;
  let cacheKey = '';
  let sprites = null;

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

  // Координата центра реки Винокурки (извилистая дуга сверху-справа)
  function riverCenterY(x) {
    if (x < 980) return -180;
    const t = (x - 980) / (W - 980);
    return 90 + t * 440 + Math.sin(t * Math.PI * 2.2) * 48;
  }

  function isInRiver(x, y) {
    if (x < 1020) return false;
    const cy = riverCenterY(x);
    // Мостик в районе x=1920..2000 пропускает игрока
    if (Math.abs(x - 1960) < 36 && Math.abs(y - cy) < 62) return false;
    return Math.abs(y - cy) < 42;
  }

  function isInPond(x, y) {
    return (
      x > POND_RECT.x && x < POND_RECT.x + POND_RECT.w &&
      y > POND_RECT.y && y < POND_RECT.y + POND_RECT.h
    );
  }

  // Детерминированное дерево по индексу
  const TREES = [];
  (function initTrees() {
    let seed = 4219;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    // Лес по северному и восточному периметру + берёзы на участках
    for (let i = 0; i < 165; i++) {
      const zone = i % 3;
      let tx, ty;
      if (zone === 0) {
        tx = 60 + rnd() * 2680;
        ty = 40 + rnd() * 260;
      } else if (zone === 1) {
        tx = 2480 + rnd() * 280;
        ty = 260 + rnd() * 1450;
      } else {
        tx = 40 + rnd() * 190;
        ty = 260 + rnd() * 1450;
      }
      if (Math.abs(tx - 500) < 75 && Math.abs(ty - 260) < 75) continue; // Поляна Родника
      if (isInRiver(tx, ty) || Math.abs(ty - riverCenterY(tx)) < 68) continue;
      TREES.push({
        x: tx,
        y: ty,
        r: 18 + rnd() * 14,
        birch: rnd() > 0.55
      });
    }
  })();

  function getGroundType(x, y) {
    if (y >= 1825) return 'asphalt';
    // Главная поперечная аллея (y = 1040, y = 1320, y = 1600)
    if (Math.abs(y - 1040) < 32 || Math.abs(y - 1320) < 32 || Math.abs(y - 1600) < 34) {
      return 'road';
    }
    for (let i = 0; i < LANE_XS.length; i++) {
      if (Math.abs(x - LANE_XS[i]) < 28 && y >= 470 && y <= 1825) {
        return 'road';
      }
    }
    // Тропа к мосту через Винокурку
    if (Math.abs(x - 1960) < 28 && y >= 240 && y <= 520) return 'road';
    // Дренажные канавы у 2-й, 5-й, 8-й линий
    if (Math.abs(y - 1680) < 16 && x > 220 && x < 2440 && Math.abs(x - 1200) > 48 && Math.abs(x - 640) > 40) {
      return 'ditch';
    }
    return 'grass';
  }

  function isBlocked(x, y, rad, ignoreHouse) {
    if (x < 32 || x > W - 32 || y < 32 || y > H - 24) return true;
    if (isInPond(x, y)) return true;
    if (isInRiver(x, y)) return true;
    // Забор вдоль А-120 (проход через КПП на x=1200)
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

  // Строим статичный фон карты 1 раз при смене сезона/режима
  function buildCache(seasonId, isNight, upgrades) {
    if (typeof document === 'undefined') return null;
    const key = `${seasonId}|${isNight ? 1 : 0}|${JSON.stringify(upgrades || {})}`;
    if (cacheCanvas && cacheKey === key) return cacheCanvas;
    cacheKey = key;

    if (!cacheCanvas) {
      cacheCanvas = document.createElement('canvas');
      cacheCanvas.width = W;
      cacheCanvas.height = H;
    }
    const c = cacheCanvas.getContext('2d');
    const pal = SEASONS[seasonId] || SEASONS.summer;

    // 1. Земля и клеточная сетка участков
    c.fillStyle = pal.grass;
    c.fillRect(0, 0, W, H);

    c.fillStyle = pal.grassAlt;
    for (let gx = 220; gx < 2450; gx += 280) {
      for (let gy = 480; gy < 1760; gy += 280) {
        c.fillRect(gx + 10, gy + 10, 240, 230);
      }
    }

    // 2. Дренажная канава вдоль А-120
    c.fillStyle = pal.water;
    c.fillRect(220, 1672, 2220, 18);

    // 3. Дороги и линии СНТ (1–8)
    c.fillStyle = pal.road;
    c.fillRect(280, 1012, 2140, 56);
    c.fillRect(280, 1292, 2140, 56);
    c.fillRect(280, 1572, 2140, 62);
    for (let i = 0; i < LANE_XS.length; i++) {
      c.fillRect(LANE_XS[i] - 26, 480, 52, 1345);
    }
    // Тропа к мосту через Винокурку
    c.fillRect(1934, 240, 52, 260);
    // Тропа к Роднику (Уч. 0)
    c.fillStyle = pal.roadMud;
    c.fillRect(475, 250, 44, 260);

    // Мостики через канаву
    c.fillStyle = '#735032';
    c.fillRect(600, 1664, 80, 34);
    c.fillRect(1148, 1664, 104, 34);
    c.fillRect(1720, 1664, 80, 34);

    // Грязные лужи (весна/осень) или сугробы (зима)
    if (pal.mudFactor > 0.3) {
      c.fillStyle = pal.roadMud;
      for (let i = 0; i < LANE_XS.length; i += 2) {
        c.beginPath();
        c.ellipse(LANE_XS[i], 880 + (i * 55) % 420, 22, 13, 0.2, 0, Math.PI * 2);
        c.fill();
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

    // Забор вдоль А-120 и КПП
    c.fillStyle = '#57412c';
    c.fillRect(0, 1780, 1140, 10);
    c.fillRect(1260, 1780, W - 1260, 10);

    // 5. Река Винокурка + мостик + плотина 1862 г.
    c.lineCap = 'round';
    c.strokeStyle = pal.waterEdge;
    c.lineWidth = 98;
    c.beginPath();
    for (let rx = 1000; rx <= W + 40; rx += 40) {
      const ry = riverCenterY(rx);
      if (rx === 1000) c.moveTo(rx, ry);
      else c.lineTo(rx, ry);
    }
    c.stroke();

    c.strokeStyle = pal.water;
    c.lineWidth = 76;
    c.beginPath();
    for (let rx = 1000; rx <= W + 40; rx += 40) {
      const ry = riverCenterY(rx);
      if (rx === 1000) c.moveTo(rx, ry);
      else c.lineTo(rx, ry);
    }
    c.stroke();

    // Мостик через Винокурку
    const bridgeY = riverCenterY(1960);
    c.fillStyle = '#855832';
    c.fillRect(1928, bridgeY - 56, 64, 112);
    c.strokeStyle = '#4f3117';
    c.lineWidth = 4;
    c.strokeRect(1928, bridgeY - 56, 64, 112);

    // Старая каменная плотина (1862)
    const damY = riverCenterY(2290);
    c.fillStyle = '#6c756d';
    c.fillRect(2235, damY - 48, 110, 38);
    c.fillStyle = '#4e594f';
    c.fillRect(2250, damY - 36, 30, 26);
    c.fillRect(2305, damY - 36, 26, 26);
    c.fillStyle = '#e4f0f5';
    c.fillRect(2284, damY - 20, 16, 28);

    // 6. Пожарный пруд
    c.fillStyle = pal.waterEdge;
    c.fillRect(POND_RECT.x - 6, POND_RECT.y - 6, POND_RECT.w + 12, POND_RECT.h + 12);
    c.fillStyle = pal.water;
    c.fillRect(POND_RECT.x, POND_RECT.y, POND_RECT.w, POND_RECT.h);
    c.fillStyle = '#7d532d';
    c.fillRect(POND_RECT.x + 12, POND_RECT.y + 38, 36, 24);

    // 7. Замурованный старый Родник (Уч. 0)
    c.fillStyle = '#5d6b61';
    c.beginPath();
    c.arc(500, 250, 28, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = pal.water;
    c.beginPath();
    c.arc(500, 250, 17, 0, Math.PI * 2);
    c.fill();

    // 8. Поляны и разметка Участка № 13
    const up = upgrades || {};
    c.strokeStyle = up.fence ? '#8c99a6' : '#856542';
    c.lineWidth = up.fence ? 5 : 3;
    c.strokeRect(510, 1348, 224, 214);
    if (up.greenhouse) {
      c.fillStyle = 'rgba(175, 232, 245, 0.72)';
      c.fillRect(654, 1368, 62, 92);
      c.strokeStyle = '#d7f4fa';
      c.lineWidth = 2;
      c.strokeRect(654, 1368, 62, 92);
    }
    if (up.well) {
      c.fillStyle = '#62737d';
      c.beginPath();
      c.arc(548, 1510, 16, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = pal.water;
      c.beginPath();
      c.arc(548, 1510, 10, 0, Math.PI * 2);
      c.fill();
    }
    if (up.generator) {
      c.fillStyle = '#d9822b';
      c.fillRect(674, 1484, 34, 26);
    }
    if (up.banya) {
      c.fillStyle = '#9c6838';
      c.fillRect(590, 1486, 56, 44);
      c.fillStyle = '#6e3b25';
      c.fillRect(586, 1480, 64, 12);
    }

    // 9. Все домики и объекты
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      let bodyCol = s.color || '#6a5b4a';
      let roofCol = s.roof || '#4d3e31';
      if (s.plot === 'player') {
        bodyCol = up.house ? '#d99e5b' : '#736556';
        roofCol = up.house ? '#b83c2a' : '#4a433b';
      }
      // Тень
      c.fillStyle = 'rgba(0,0,0,0.28)';
      c.fillRect(s.x + 5, s.y + 6, s.w, s.h);
      // Стены
      c.fillStyle = bodyCol;
      c.fillRect(s.x, s.y, s.w, s.h);
      // Крыша (у Коли зимой растаявший кусок крыши!)
      if (pal.snowFactor > 0.5 && !s.isKolya) {
        c.fillStyle = '#e8f1f5';
      } else {
        c.fillStyle = roofCol;
      }
      c.fillRect(s.x - 4, s.y - 6, s.w + 8, s.h * 0.62);
      if (s.isKolya && pal.snowFactor > 0.5) {
        // Комичная проталина на сарае Коли!
        c.fillStyle = '#4e5a6b';
        c.fillRect(s.x + 12, s.y + 4, s.w - 24, 26);
      }
      c.strokeStyle = 'rgba(0,0,0,0.45)';
      c.lineWidth = 2;
      c.strokeRect(s.x, s.y, s.w, s.h);
      // Подпись
      c.fillStyle = '#ffffff';
      c.fillText(s.label, s.x + s.w / 2, s.y + s.h + 13);
    }

    // Номера линий на перекрёстках
    c.font = 'bold 13px sans-serif';
    for (let i = 0; i < LANE_XS.length; i++) {
      const lx = LANE_XS[i];
      c.fillStyle = '#253528';
      c.beginPath();
      c.arc(lx, 515, 13, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f6c445';
      c.fillText(String(i + 1), lx, 520);
    }

    // 10. Деревья и берёзки
    for (let i = 0; i < TREES.length; i++) {
      const t = TREES[i];
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.beginPath();
      c.arc(t.x + 4, t.y + 5, t.r, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = t.birch ? pal.leafAlt : pal.forest;
      c.beginPath();
      c.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = t.birch ? '#eef3ee' : '#3e2d1d';
      c.beginPath();
      c.arc(t.x, t.y, t.r * 0.24, 0, Math.PI * 2);
      c.fill();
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
    ensureSprites,
    riverCenterY,
    isInRiver,
    isInPond,
    getGroundType,
    isBlocked,
    resolveMove,
    buildCache
  };
})();
