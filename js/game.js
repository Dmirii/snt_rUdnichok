'use strict';

(function () {
  const AudioFX = window.RODNICHOK.Audio;
  const WorldMod = window.RODNICHOK.World;

  const SAVE_KEY = 'rodnichok_save_v1';
  const TRACK_AUTO_DAY = 0;
  const TRACK_AUTO_NIGHT = 2;

  // ==================== КАТАЛОГ ПЕРСОНАЖЕЙ (9 ГЛАВНЫХ + 2 ГЕРОЯ + 2 ЛЕГЕНДЫ + 14 ВТОРОСТЕПЕННЫХ) ====================
  const CAST = {
    player_male:   { name: 'Дачник (Вы)', role: 'Участок № 13 · Новосёл', sheet: 'assets/chars/player_male.jpg', frames: 6, color: '#48bb78' },
    player_female: { name: 'Дачница (Вы)', role: 'Участок № 13 · Новосёл', sheet: 'assets/chars/player_female.jpg', frames: 6, color: '#ecc94b' },
    vitalich:      { name: 'Председатель Виталич', role: 'Правление у КПП · Главный по взносам', sheet: 'assets/chars/vitalich.jpg', frames: 6, color: '#e53e3e' },
    dyadya_dima:   { name: 'Дядя Дима', role: '1-я линия · Уч. 7 · Старожил с 1992 г.', sheet: 'assets/chars/dyadya_dima.jpg', frames: 6, color: '#38a169' },
    yura:          { name: 'Пожарный Юра', role: '3-я линия · Уч. 31 · «Жгу бочку — контроль!»', sheet: 'assets/chars/yura.jpg', frames: 6, color: '#dd6b20' },
    vasiliy:       { name: 'Василий', role: '5-я линия · Уч. 52 · Пилот (всегда в шлеме)', sheet: 'assets/chars/vasiliy.jpg', frames: 6, color: '#3182ce' },
    kolya:         { name: 'Коля', role: '4-я линия · Уч. 44 · Главный по RDC и фазам', sheet: 'assets/chars/kolya.jpg', frames: 6, color: '#319795' },
    baba_zina:     { name: 'Баба Зина', role: '7-я линия · Уч. 74 · Хранительница котов', sheet: 'assets/chars/baba_zina.jpg', frames: 6, color: '#d53f8c' },
    andrey:        { name: 'Андрей', role: '6-я линия · Уч. 62 · Охотник и романтик', sheet: 'assets/chars/andrey.jpg', frames: 6, color: '#805ad5' },
    kesha:         { name: 'Кеша («Кузя»)', role: '2-я линия · Уч. 18 · Самострой и сварка', sheet: 'assets/chars/kesha.jpg', frames: 6, color: '#d69e2e' },
    buhgalter:     { name: 'Елена Сергеевна', role: 'Бухгалтер СНТ · Правление / Уч. 22', sheet: 'assets/chars/buhgalter.jpg', frames: 6, color: '#2f855a' },
    chernyi:       { name: 'Чёрный дачник', role: 'Участок № 0 · Легенда 8-й линии', sheet: 'assets/chars/chernyi_dachnik.jpg', frames: 3, color: '#63b3ed' },
    chudishe:      { name: 'Чудище Винокурки', role: 'Старая плотина 1862 г. · Клептоман', sheet: 'assets/chars/chudishe_vinokurki.jpg', frames: 3, color: '#f6ad55' }
  };

  // 14 второстепенных жителей СНТ с векторными круглыми аватарками
  const SECONDARY_CAST = [
    { id: 'semyon',   name: 'Дед Семён',          plot: '2-я, уч. 19',  ini: 'ДС', bg: '#744210' },
    { id: 'tanya',    name: 'Тётя Таня',          plot: '1-я, уч. 4',   ini: 'ТТ', bg: '#2f855a' },
    { id: 'lyoha',    name: 'Лёха «Болгарка»',    plot: '4-я, уч. 41',  ini: 'ЛБ', bg: '#9c4221' },
    { id: 'petrovich',name: 'Охранник Петрович',  plot: 'КПП А-120',    ini: 'ОП', bg: '#2b6cb0' },
    { id: 'tolik',    name: 'Толик «Газель»',     plot: 'Поги-щебень',  ini: 'ТГ', bg: '#5a67d8' },
    { id: 'olya',     name: 'Оля «Тайга»',        plot: '8-я, уч. 88',  ini: 'ОТ', bg: '#285e61' },
    { id: 'sveta',    name: 'Мама Света',         plot: 'Площадка',     ini: 'МС', bg: '#b83280' },
    { id: 'grisha',   name: 'Гриша-Рыбак',        plot: 'р. Винокурка', ini: 'ГР', bg: '#2c5282' },
    { id: 'vadim',    name: 'Скептик Вадим',      plot: '3-я, уч. 33',  ini: 'СВ', bg: '#4a5568' },
    { id: 'lyuda',    name: 'Тётя Люда',          plot: '7-я, уч. 73',  ini: 'ТЛ', bg: '#975a16' },
    { id: 'puhtomen', name: 'Водитель ПУХТО',     plot: 'Вывоз ТКО',    ini: 'ТК', bg: '#276749' },
    { id: 'rosreestr',name: 'Дрон Росреестра',    plot: 'Надзор',       ini: 'ДР', bg: '#c53030' },
    { id: 'boris',    name: 'Радист Борис',       plot: '5-я, уч. 55',  ini: 'РБ', bg: '#4c51bf' },
    { id: 'ghost0',   name: 'Уч. № 0 (1992 г.)',  plot: 'Вне реестра',  ini: '№0', bg: '#1a202c' }
  ];

  const EVIDENCE = {
    img_0214: { src: 'assets/evidence/img_0214.jpg', title: '📷 IMG_0214.jpg · 8-я линия (02:14)', cap: 'Оля «Тайга»: «Мужики, кто стоит в плаще с лейкой под фонарём у леса?!»' },
    img_0219: { src: 'assets/evidence/img_0219.jpg', title: '📷 IMG_0219.jpg · Мост Винокурки', cap: 'Гриша-Рыбак: «ОНО утащило мой ключ на 17 в камыши у плотины!!»' },
    img_0227: { src: 'assets/evidence/img_0227.jpg', title: '📷 IMG_0227.jpg · Следы на 4-й линии', cap: 'Коля: «Тачку перевернуло, кабачки раскиданы — и лапища в луже!!»' }
  };

  const VEHICLES = [
    {
      id: 'wheelbarrow',
      name: 'Садовая тачка',
      icon: '🛞',
      img: 'assets/shop/wheelbarrow.webp?v=7',
      speed: 145,
      mudPenalty: 0.56,
      snowPenalty: 0.45,
      beamLen: 210,
      beamSpread: 0.44,
      cost: 0,
      desc: 'Скрипит, но бодро везёт рассаду, инструмент и свежие кабачки.'
    },
    {
      id: 'motoblock',
      name: 'Мотоблок с прицепом',
      icon: '🚜',
      img: 'assets/shop/motoblock.webp?v=7',
      speed: 205,
      mudPenalty: 0.85,
      snowPenalty: 0.65,
      beamLen: 270,
      beamSpread: 0.48,
      cost: 420,
      desc: 'Мощный протектор берёт весеннюю распутицу и возит щебень с Поги!'
    },
    {
      id: 'niva',
      name: '«Нива» с отвалом',
      icon: '🚙',
      img: 'assets/shop/niva.webp?v=7',
      speed: 272,
      mudPenalty: 0.96,
      snowPenalty: 0.95,
      beamLen: 360,
      beamSpread: 0.56,
      cost: 1050,
      desc: 'Дальний ксенон, отвал от зимних сугробов и гудок от лесной нечисти!'
    }
  ];

  const PLOT_UPGRADES = [
    {
      id: 'cleared',
      stage: 'Этап 1',
      name: 'Раскорчёвка участка',
      img: 'assets/shop/clearing.webp?v=7',
      desc: 'Срубить бурьян, выкорчевать старые пни и вывезти хлам. (Бесплатно: нажмите [E] 4 раза на участке!)',
      cost: 160
    },
    {
      id: 'bytovka',
      stage: 'Этап 2',
      name: 'Дачная бытовка',
      img: 'assets/shop/bytovka.webp?v=7',
      desc: 'Уютный деревянный вагончик с крылечком для ночёвки, чая и хранения лопаты (+Тепло зимой).',
      cost: 220,
      req: ['cleared']
    },
    {
      id: 'electric',
      stage: 'Этап 3',
      name: 'Электричество 220В',
      img: 'assets/shop/electric.webp?v=7',
      desc: 'Столб со щитком, кабель, тёплый уличный фонарь на участке и экономия батареи в блэкаут!',
      cost: 240,
      req: ['cleared']
    },
    {
      id: 'fence',
      stage: 'Этап 4',
      name: 'Забор и калитка «№ 13»',
      img: 'assets/shop/fence.webp?v=7',
      desc: 'Свежий штакетник с калиткой на кованых петлях и фонариком — защита двора и порядок.',
      cost: 260,
      req: ['cleared']
    },
    {
      id: 'beds',
      stage: 'Этап 5',
      name: 'Высокие грядки и рассада',
      img: 'assets/shop/beds.webp?v=7',
      desc: 'Ухоженные грядки с томатами, тыквой и кабачками — регулярный урожай (+140 ₽ за сбор)!',
      cost: 180,
      req: ['cleared']
    },
    {
      id: 'orchard',
      stage: 'Этап 6',
      name: 'Плодовый сад и кусты',
      img: 'assets/shop/orchard.webp?v=7',
      desc: 'Яблони с румяными яблоками и цветущие ягодные кусты (+90 ₽ к урожаю и +60 ₽ в день)!',
      cost: 240,
      req: ['cleared']
    },
    {
      id: 'house',
      stage: 'Этап 7',
      name: 'Большой дачный дом',
      img: 'assets/shop/house.webp?v=7',
      desc: 'Тёплый бревенчатый коттедж с верандой и печкой: держит Тепло зимой и даёт +25 Дзена!',
      cost: 480,
      req: ['bytovka']
    },
    {
      id: 'greenhouse',
      stage: 'Этап 8',
      name: 'Теплица из поликарбоната',
      img: 'assets/shop/greenhouse.webp?v=7',
      desc: 'Спелые овощи круглый год, +180 ₽ к сбору и +150 ₽ пассивного дохода каждое утро!',
      cost: 340,
      req: ['beds']
    },
    {
      id: 'well',
      stage: 'Этап 9',
      name: 'Колодец со срубом',
      img: 'assets/shop/well.webp?v=7',
      desc: 'Чистая вода прямо во дворе: полив грядок (+50 ₽ к урожаю) и быстрое умывание.',
      cost: 280,
      req: ['cleared']
    },
    {
      id: 'banya',
      stage: 'Этап 10',
      name: 'Русская дачная баня',
      img: 'assets/shop/banya.webp?v=7',
      desc: 'Настоящий сруб с парной и дровником — можно топить баньку [E] для 100% Дзена и Тепла!',
      cost: 600,
      req: ['house']
    }
  ];

  // ==================== РЕСУРСЫ ИЗОБРАЖЕНИЙ ====================
  const imgs = {};
  function loadImg(key, src) {
    const im = new Image();
    im.src = src;
    imgs[key] = im;
    return im;
  }
  Object.keys(CAST).forEach(k => loadImg(k, CAST[k].sheet));
  loadImg('logo', 'assets/logo-sheet.jpg');

  // ==================== DOM ====================
  const $ = id => document.getElementById(id);
  const el = {
    body: document.body,
    canvas: $('game-canvas'),
    stageWrap: $('stage-wrap'),
    minimap: $('minimap-canvas'),
    portraitCam: $('portrait-cam'),
    heroMiniCam: $('hero-mini-cam'),
    logoCanvas: $('logo-canvas'),
    pickMaleCam: $('pick-male-cam'),
    pickFemaleCam: $('pick-female-cam'),
    hudRubles: $('hud-rubles'),
    hudRdc: $('hud-rdc'),
    barZen: $('bar-zen'),
    valZen: $('val-zen'),
    barSec: $('bar-sec'),
    valSec: $('val-sec'),
    icoSec: $('ico-sec'),
    hudVehicle: $('hud-vehicle'),
    hudSign: $('hud-sign'),
    signRo: $('sign-ro'),
    signRest: $('sign-rest'),
    signSub: $('sign-sub'),
    missionToast: $('mission-toast'),
    missionText: $('mission-text'),
    missionNav: $('mission-nav'),
    actionPrompt: $('action-prompt'),
    speakerName: $('speaker-name'),
    speakerRole: $('speaker-role'),
    speakerQuote: $('speaker-quote'),
    radioLabel: $('radio-label'),
    radioTrackSub: $('radio-track-sub'),
    radioTrackName: $('radio-track-name'),
    sbTitle: $('sb-title'),
    sbSubtitle: $('sb-subtitle'),
    btnRadioToggle: $('btn-radio-toggle'),
    btnSayHi: $('btn-say-hi'),
    btnPingGoal: $('btn-ping-goal'),
    btnRadioNext: $('btn-radio-next'),
    mobPortraitCam: $('mob-portrait-cam'),
    mobSpName: $('mob-sp-name'),
    mobSpText: $('mob-sp-text'),
    mobModeTag: $('mob-mode-tag'),
    chatFeed: $('chat-feed'),
    chatPoll: $('chat-poll'),
    sidebar: $('sidebar'),
    sidebarBackdrop: $('sidebar-backdrop'),
    chatUnread: $('chat-unread'),
    startOverlay: $('start-overlay'),
    btnContinue: $('btn-continue'),
    shopOverlay: $('shop-overlay'),
    shopRubles: $('shop-rubles'),
    shopRdc: $('shop-rdc'),
    shopRate: $('shop-rate'),
    shopGrid: $('shop-grid'),
    bestiaryOverlay: $('bestiary-overlay'),
    bestiaryContent: $('bestiary-content'),
    photoOverlay: $('photo-overlay'),
    photoTitle: $('photo-title'),
    photoImg: $('photo-img'),
    photoLoading: $('photo-loading'),
    photoCaption: $('photo-caption'),
    pauseOverlay: $('pause-overlay'),
    creditsOverlay: $('credits-overlay'),
    btnToggleSfx: $('btn-toggle-sfx'),
    btnToggleMusic: $('btn-toggle-music'),
    touchJoy: $('touch-joy'),
    touchJoyKnob: $('touch-joy-knob')
  };

  const ctx = el.canvas.getContext('2d');
  const miniCtx = el.minimap.getContext('2d');
  const camCtx = el.portraitCam.getContext('2d');
  const mobCamCtx = el.mobPortraitCam.getContext('2d');
  const heroMiniCtx = el.heroMiniCam.getContext('2d');
  const lightCanvas = document.createElement('canvas');
  const lightCtx = lightCanvas.getContext('2d');
  const LIGHT_SCALE = 0.35;

  // ==================== СОСТОЯНИЕ ИГРЫ ====================
  let state = {
    started: false,
    paused: true,
    heroGender: 'male',
    season: 'summer',
    day: 1,
    timeMin: 620, // 10:20 утра
    rubles: 280,
    rdc: 12,
    rdcRate: 35,
    zen: 90,
    heat: 92,
    battery: 100,
    rep: 15,
    vehicleIdx: 0,
    upgrades: {
      cleared: false,
      clearedSteps: 0,
      bytovka: false,
      electric: false,
      fence: false,
      beds: false,
      orchard: false,
      house: false,
      greenhouse: false,
      well: false,
      banya: false
    },
    blackout: false,
    manualNight: false,
    flashlightOn: true,
    lettersFound: { r: false, o: false, springKey: false },
    bestiary: { chernyi: false, chudishe: false },
    snappedPhotos: 0
  };

  const player = { x: 640, y: 1510, r: 16, angle: -Math.PI / 2, speed: 0 };
  const cam = { x: 640, y: 1480 };
  const keys = Object.create(null);
  const joy = { active: false, pointerId: null, dx: 0, dy: 0 };

  let viewW = 800, viewH = 600, dpr = 1;
  let elapsed = 0;
  let lastFrameTs = 0;
  let uiAccum = 0;
  let miniAccum = 0;
  let camAccum = 0;
  let chatTimer = 6;
  let eventTimer = 11;
  let rateTimer = 28;
  let harvestReady = true;
  let harvestCooldown = 0;
  let flashAnim = 0;
  let activePrompt = null;
  let pingTarget = null;
  let goalCycleIdx = 0;
  let activePoll = null;
  let unreadCount = 0;

  // Текущий говорящий портрет
  let speaker = {
    id: 'dyadya_dima',
    frame: 0,
    quote: '«Привет, сосед! Заходи в чат, пока ТП-63 снова не вырубилась!»',
    talkTimer: 3.5,
    specialFrame: -1,
    specialTimer: 0
  };

  // Динамические объекты на карте
  let entities = {
    heli: null,         // пролетающий вертолёт Василия
    crates: [],         // парашютные ящики
    fires: [],          // искры сухой травы / бочки
    cats: [],           // сбежавшие коты Бабы Зины
    drone: null,        // дрон Росреестра
    monster: null,      // Чёрный дачник или Чудище Винокурки
    floatTexts: [],
    particles: []
  };

  function haptic(ms) {
    try {
      if (window.RODNICHOK_ANDROID && window.RODNICHOK_ANDROID.haptic) {
        window.RODNICHOK_ANDROID.haptic(ms);
      } else if (navigator.vibrate) {
        navigator.vibrate(ms);
      }
    } catch {}
  }

  function isNightMode() {
    if (state.manualNight || state.blackout) return true;
    return state.timeMin >= 21 * 60 || state.timeMin < 5 * 60 + 20;
  }

  function applyThemeBody() {
    const night = isNightMode();
    el.body.setAttribute('data-mode', night ? 'night' : 'day');
    el.body.setAttribute('data-season', state.season);

    document.querySelectorAll('.s-pill').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-season') === state.season);
    });

    if (night) {
      el.signRo.textContent = 'СНТ РО';
      el.signRest.textContent = '...ДНИЧОК';
      el.sbTitle.textContent = 'ДАЧНЫЙ ЧАТ';
      el.sbSubtitle.textContent = 'СБОЙ СЕТИ · ...ДНИЧОК';
      el.radioLabel.textContent = 'Рация «...Дничок»';
      el.btnSayHi.textContent = '✉ Отправить SOS';
      el.btnPingGoal.textContent = '📍 Позвать соседей';
      el.btnRadioNext.textContent = '📻 Слушать рацию';
      el.mobModeTag.textContent = 'СБОЙ СЕТИ';
      if (AudioFX.getTrack().style !== 'horror') {
        AudioFX.setTrack(TRACK_AUTO_NIGHT);
      }
    } else {
      el.signRo.textContent = 'СНТ РО';
      el.signRest.textContent = 'ДНИЧОК';
      el.sbTitle.textContent = 'Дачный чат';
      el.sbSubtitle.textContent = 'и Радио соседей 🌿';
      el.radioLabel.textContent = 'Радио «Родничок»';
      el.btnSayHi.textContent = '✉ Написать сообщение';
      el.btnPingGoal.textContent = '📍 Позвать соседа';
      el.btnRadioNext.textContent = '📻 Слушать радио';
      el.mobModeTag.textContent = 'ЧАТ СНТ';
      if (AudioFX.getTrack().style === 'horror') {
        AudioFX.setTrack(TRACK_AUTO_DAY);
      }
    }
    const tr = AudioFX.getTrack();
    el.radioTrackName.textContent = tr.code;
    if (el.radioTrackSub) {
      el.radioTrackSub.innerHTML = `Волна <b id="radio-track-name">${tr.code}</b> · ${tr.name}`;
      el.radioTrackName = $('radio-track-name');
    }
    el.btnRadioToggle.classList.toggle('on', AudioFX.isMusic());
  }

  function fmtTime(mins) {
    const m = Math.floor(mins) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(Math.floor(m % 60)).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function floatText(x, y, text, color) {
    entities.floatTexts.push({ x, y, text, color: color || '#ffe28a', life: 1.7 });
  }

  function setSpeaker(charId, quote, specialFrame) {
    const c = CAST[charId] || CAST.dyadya_dima;
    speaker.id = charId;
    speaker.quote = quote || speaker.quote;
    speaker.talkTimer = 3.6;
    if (typeof specialFrame === 'number' && specialFrame >= 0) {
      speaker.specialFrame = specialFrame;
      speaker.specialTimer = 2.6;
    } else {
      speaker.specialFrame = -1;
    }
    el.speakerName.textContent = c.name;
    el.speakerRole.textContent = c.role;
    el.speakerQuote.textContent = quote;
    el.mobSpName.textContent = c.name;
    el.mobSpText.textContent = quote;
  }

  function addChatMessage(opts) {
    const msg = document.createElement('div');
    msg.className = 'chat-msg' + (opts.type ? ' ' + opts.type : '');

    let avaEl;
    if (opts.charId && CAST[opts.charId]) {
      const cv = document.createElement('canvas');
      cv.width = 48;
      cv.height = 48;
      cv.className = 'c-ava';
      const c2 = cv.getContext('2d');
      const im = imgs[opts.charId];
      if (im && im.complete && im.naturalWidth > 0) {
        c2.drawImage(im, 0, 0, 192, 192, 0, 0, 48, 48);
      } else {
        c2.fillStyle = CAST[opts.charId].color;
        c2.fillRect(0, 0, 48, 48);
      }
      avaEl = cv;
    } else {
      const div = document.createElement('div');
      div.className = 'c-ava';
      div.style.background = opts.bg || '#4a5568';
      div.textContent = opts.ini || 'СН';
      avaEl = div;
    }

    const body = document.createElement('div');
    body.className = 'c-body';

    const head = document.createElement('div');
    head.className = 'c-head';
    const nm = document.createElement('span');
    nm.className = 'c-name';
    nm.textContent = opts.sender;
    const tm = document.createElement('span');
    tm.className = 'c-time';
    tm.textContent = opts.time || fmtTime(state.timeMin);
    head.appendChild(nm);
    head.appendChild(tm);

    const txt = document.createElement('div');
    txt.className = 'c-text';
    txt.textContent = opts.text;

    body.appendChild(head);
    body.appendChild(txt);

    if (opts.target) {
      const tgtBtn = document.createElement('button');
      tgtBtn.className = 'c-tag';
      tgtBtn.textContent = opts.target.tagLabel || `${opts.target.icon || '📍'} Показать на карте`;
      tgtBtn.addEventListener('click', () => {
        setPing(
          opts.target.x,
          opts.target.y,
          opts.target.label,
          95,
          opts.target.icon || '📍',
          opts.target.followRef || null,
          !!opts.target.urgent
        );
        closeMobileChat();
      });
      body.appendChild(tgtBtn);
    }

    if (opts.landmarkId) {
      const lm = WorldMod.LANDMARKS.find(l => l.id === opts.landmarkId);
      if (lm) {
        const tagBtn = document.createElement('button');
        tagBtn.className = 'c-tag';
        tagBtn.textContent = lm.tag;
        tagBtn.addEventListener('click', () => {
          setPing(lm.x, lm.y, lm.name, 65, '📍', null, false);
          closeMobileChat();
        });
        body.appendChild(tagBtn);
      }
    }

    if (opts.evidenceId && EVIDENCE[opts.evidenceId]) {
      const ev = EVIDENCE[opts.evidenceId];
      const pBtn = document.createElement('button');
      pBtn.className = 'c-photo-btn';
      const thumb = document.createElement('img');
      thumb.src = ev.src;
      thumb.alt = ev.title;
      const lbl = document.createElement('span');
      lbl.textContent = `${ev.title} — открыть`;
      pBtn.appendChild(thumb);
      pBtn.appendChild(lbl);
      pBtn.addEventListener('click', () => openPhotoEvidence(opts.evidenceId));
      body.appendChild(pBtn);
    }

    msg.appendChild(avaEl);
    msg.appendChild(body);
    el.chatFeed.appendChild(msg);

    while (el.chatFeed.children.length > 36) {
      el.chatFeed.removeChild(el.chatFeed.firstChild);
    }
    el.chatFeed.scrollTop = el.chatFeed.scrollHeight;

    if (opts.charId) {
      setSpeaker(opts.charId, opts.text, opts.specialFrame);
    }
    if (window.innerWidth <= 920 && !el.sidebar.classList.contains('open')) {
      unreadCount++;
      el.chatUnread.classList.remove('hidden');
      el.chatUnread.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    }
  }

  function getActiveGoals() {
    const goals = [];
    for (let i = 0; i < entities.fires.length; i++) {
      const f = entities.fires[i];
      goals.push({
        id: 'fire_' + i,
        icon: '🔥',
        label: 'Пожар: ' + f.label,
        x: f.x,
        y: f.y,
        followRef: f,
        urgent: true
      });
    }
    if (state.blackout) {
      goals.push({
        id: 'tp63',
        icon: '⚡',
        label: 'Блэкаут: рубильник ТП-63!',
        x: 1341,
        y: 1455,
        followRef: null,
        urgent: true
      });
    }
    for (let i = 0; i < entities.crates.length; i++) {
      const c = entities.crates[i];
      goals.push({
        id: 'crate_' + i,
        icon: '📦',
        label: 'Сброс Василия',
        x: c.x,
        y: c.y,
        followRef: c,
        urgent: true
      });
    }
    if (entities.monster) {
      const m = entities.monster;
      goals.push({
        id: 'monster',
        icon: '👁',
        label: (m.kind === 'chernyi' ? 'Чёрный дачник' : 'Чудище Винокурки') + ' [F]',
        x: m.x,
        y: m.y,
        followRef: m,
        urgent: true
      });
    }
    for (let i = 0; i < entities.cats.length; i++) {
      const c = entities.cats[i];
      goals.push({
        id: 'cat_' + i,
        icon: '🐈',
        label: 'Кот Бабы Зины',
        x: c.x,
        y: c.y,
        followRef: c,
        urgent: false
      });
    }
    if (!state.upgrades.cleared) {
      goals.push({
        id: 'clear_plot',
        icon: '🪓',
        label: `Раскорчевать Уч. № 13 (${state.upgrades.clearedSteps || 0}/4)`,
        x: 500,
        y: 1475,
        followRef: null,
        urgent: false
      });
    } else if (harvestReady && (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse)) {
      goals.push({
        id: 'harvest',
        icon: '🍅',
        label: 'Собрать урожай на Участке № 13',
        x: 455,
        y: 1515,
        followRef: null,
        urgent: false
      });
    } else if (!state.upgrades.bytovka || !state.upgrades.beds) {
      goals.push({
        id: 'build_plot',
        icon: '🏡',
        label: 'Поставить бытовку и свет ([B] Магазин)',
        x: 500,
        y: 1490,
        followRef: null,
        urgent: false
      });
    }
    if (!state.lettersFound.o) {
      goals.push({
        id: 'letter_o',
        icon: '🔎',
        label: 'Буква «О» на плотине Винокурки',
        x: 2290,
        y: 310,
        followRef: null,
        urgent: false
      });
    } else if (!state.lettersFound.r) {
      goals.push({
        id: 'letter_r',
        icon: '🔎',
        label: 'Буква «Р» у Родника (Уч. № 0)',
        x: 500,
        y: 260,
        followRef: null,
        urgent: false
      });
    }
    return goals;
  }

  function isFollowRefAlive(ref) {
    if (!ref) return true;
    return entities.fires.includes(ref) ||
      entities.crates.includes(ref) ||
      entities.cats.includes(ref) ||
      entities.monster === ref;
  }

  function resolvePingPos() {
    if (!pingTarget) return null;
    if (pingTarget.followRef) {
      if (!isFollowRefAlive(pingTarget.followRef)) {
        pingTarget = null;
        return null;
      }
      pingTarget.x = pingTarget.followRef.x;
      pingTarget.y = pingTarget.followRef.y;
    }
    return { x: pingTarget.x, y: pingTarget.y };
  }

  function setPing(x, y, label, duration, icon, followRef, urgent) {
    pingTarget = {
      x,
      y,
      label,
      icon: icon || '📍',
      ttl: duration || 75,
      followRef: followRef || null,
      urgent: !!urgent
    };
    const distM = Math.max(1, Math.round(Math.hypot(x - player.x, y - player.y) / 12));
    el.missionText.textContent = `${pingTarget.icon} ${label}`;
    if (el.missionNav) el.missionNav.textContent = `🧭 ${distM} м`;
    if (el.missionToast) el.missionToast.classList.toggle('urgent', !!urgent);
    AudioFX.playCoin();
  }

  function focusNextGoal(preferUrgent) {
    const goals = getActiveGoals();
    if (!goals.length) {
      setPing(500, 1520, 'Участок № 13', 45, '🏡', null, false);
      return;
    }
    let idx = 0;
    if (!preferUrgent && pingTarget) {
      goalCycleIdx = (goalCycleIdx + 1) % goals.length;
      idx = goalCycleIdx;
    } else {
      goalCycleIdx = 0;
    }
    const g = goals[idx];
    setPing(g.x, g.y, g.label, 85, g.icon, g.followRef, g.urgent);
  }

  function showPoll(title, options) {
    activePoll = { title, options };
    el.chatPoll.innerHTML = '';
    const t = document.createElement('div');
    t.className = 'poll-title';
    t.textContent = title;
    el.chatPoll.appendChild(t);

    options.forEach(opt => {
      const b = document.createElement('button');
      b.className = 'poll-btn';
      b.textContent = opt.label;
      b.addEventListener('click', () => {
        el.chatPoll.classList.add('hidden');
        activePoll = null;
        opt.onPick();
        saveGame();
      });
      el.chatPoll.appendChild(b);
    });
    el.chatPoll.classList.remove('hidden');
  }

  function openPhotoEvidence(evId) {
    const ev = EVIDENCE[evId];
    if (!ev) return;
    el.photoTitle.textContent = ev.title;
    el.photoImg.src = ev.src;
    el.photoCaption.textContent = ev.cap;
    const frame = el.photoImg.parentElement;
    frame.classList.add('loading');
    el.photoLoading.classList.remove('hidden');
    el.photoOverlay.classList.remove('hidden');
    setTimeout(() => {
      frame.classList.remove('loading');
      el.photoLoading.classList.add('hidden');
    }, 550);
  }

  // ==================== СОБЫТИЯ СНТ И РЕЖИМ «...ДНИЧОК» ====================
  function triggerBlackout(reason) {
    if (state.blackout) return;
    state.blackout = true;
    AudioFX.playSwitch(true);
    haptic(70);
    applyThemeBody();

    setPing(1341, 1455, 'Блэкаут: рубильник ТП-63!', 95, '⚡', null, true);
    addChatMessage({
      charId: 'kolya',
      sender: CAST.kolya.name,
      text: reason || 'Упс... На ТП-63 опять выбило фазу! Пойду проверю, у меня просто... чайник грелся...',
      target: { x: 1341, y: 1455, label: 'Блэкаут: рубильник ТП-63!', tagLabel: '⚡ К трансформатору ТП-63', icon: '⚡', urgent: true },
      type: 'alert',
      specialFrame: 2
    });
    spawnNightLegend();
  }

  function fixBlackout(byPlayer) {
    state.blackout = false;
    AudioFX.playSwitch(false);
    applyThemeBody();
    if (byPlayer) {
      state.rubles += 140;
      state.rep += 8;
      state.zen = Math.min(100, state.zen + 10);
      floatText(player.x, player.y - 24, '+140 ₽ Свет в СНТ!', '#68d391');
      addChatMessage({
        charId: 'vitalich',
        sender: CAST.vitalich.name,
        text: 'Молодец, сосед с 13-го! Рубильник на ТП-63 поднят, свет по линиям пошёл!',
        specialFrame: 4
      });
      AudioFX.playCoin();
    }
    if (!isNightMode()) {
      entities.monster = null;
    }
    if (pingTarget && pingTarget.icon === '⚡') {
      pingTarget = null;
      focusNextGoal(true);
    }
    saveGame();
  }

  function spawnNightLegend() {
    if (entities.monster) return;
    const isBeast = Math.random() > 0.45;
    if (isBeast) {
      const pBeast = WorldMod.findSafePoint(2065, 275, 22);
      const pHome = WorldMod.findSafePoint(2240, 265, 22);
      entities.monster = {
        kind: 'chudishe',
        x: pBeast.x,
        y: pBeast.y,
        homeX: pHome.x,
        homeY: pHome.y,
        vx: -40,
        vy: 12,
        r: 22,
        snapped: false,
        ttl: 65
      };
      if (!pingTarget || !pingTarget.urgent) {
        setPing(entities.monster.x, entities.monster.y, 'Чудище Винокурки [F]', 65, '👁', entities.monster, true);
      }
      addChatMessage({
        ini: 'ГР',
        bg: '#2c5282',
        sender: 'Гриша-Рыбак',
        text: 'ОНО опять вылезло у мостика через Винокурку!! Успейте щёлкнуть на камеру [F]!',
        target: { x: entities.monster.x, y: entities.monster.y, label: 'Чудище Винокурки [F]', tagLabel: '👁 Найти Чудище', icon: '👁', followRef: entities.monster, urgent: true },
        evidenceId: 'img_0219',
        type: 'legend'
      });
    } else {
      const pChernyi = WorldMod.findSafePoint(2320, 660, 20);
      entities.monster = {
        kind: 'chernyi',
        x: pChernyi.x,
        y: pChernyi.y,
        homeX: 500,
        homeY: 260,
        vx: -32,
        vy: -14,
        r: 20,
        snapped: false,
        ttl: 65
      };
      if (!pingTarget || !pingTarget.urgent) {
        setPing(entities.monster.x, entities.monster.y, 'Чёрный дачник [F]', 65, '👁', entities.monster, true);
      }
      addChatMessage({
        ini: '№0',
        bg: '#1a202c',
        sender: 'Уч. № 0 (в сети: 1992 г.)',
        text: 'Магазин ещё открыт?.. Кто сдвинул колышек на 8-й линии?..',
        target: { x: entities.monster.x, y: entities.monster.y, label: 'Чёрный дачник [F]', tagLabel: '👁 Найти на 8-й линии', icon: '👁', followRef: entities.monster, urgent: true },
        evidenceId: 'img_0214',
        type: 'legend'
      });
    }
    AudioFX.playAlert();
  }

  function spawnHelicopter() {
    if (entities.heli) return;
    entities.heli = {
      x: -120,
      y: 780 + Math.random() * 180,
      vx: 190,
      vy: -14,
      dropped: false
    };
    addChatMessage({
      charId: 'vasiliy',
      sender: CAST.vasiliy.name,
      text: 'Родничок, приём! Захожу на бреющем над 5-й линией, готовьте место под сброс!',
      landmarkId: 'vasiliy',
      specialFrame: 5
    });
    setTimeout(() => {
      addChatMessage({
        charId: 'andrey',
        sender: CAST.andrey.name,
        text: 'ВАСИЛИЙ, У МЕНЯ ТЕПЛИЦА ТРЯСЁТСЯ!! ОПЯТЬ НАД ГОЛОВОЙ ЛЕТАЕШЬ!!',
        specialFrame: 2
      });
    }, 1500);
  }

  function spawnFire() {
    if (entities.fires.length >= 2) return;
    const spots = [
      { x: 920, y: 780, label: 'бочка на 3-й линии' },
      { x: 1760, y: 1220, label: 'сухая трава на 6-й линии' },
      { x: 640, y: 690, label: 'мангал Кеши на 2-й линии' },
      { x: 1200, y: 1580, label: 'костёр у 4-й линии' }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    const fireObj = { x: sp.x, y: sp.y, r: 24, label: sp.label };
    entities.fires.push(fireObj);
    setPing(fireObj.x, fireObj.y, 'Пожар: ' + sp.label, 95, '🔥', fireObj, true);
    AudioFX.playAlert();
    addChatMessage({
      charId: 'yura',
      sender: CAST.yura.name,
      text: `Пожарная тревога! Горит ${sp.label}! Бегите тушить — ориентир отмечен стрелкой! «Жгу бочку — контроль!»`,
      target: { x: fireObj.x, y: fireObj.y, label: 'Пожар: ' + sp.label, tagLabel: '🔥 Найти пожар на карте', icon: '🔥', followRef: fireObj, urgent: true },
      type: 'alert',
      specialFrame: 2
    });
  }

  function spawnCat() {
    if (entities.cats.length >= 2) return;
    const catPos = WorldMod.findSafePoint(2040, 920 + Math.random() * 240, 14);
    const catObj = { x: catPos.x, y: catPos.y, r: 14, vx: 38, vy: 28 };
    entities.cats.push(catObj);
    AudioFX.playMeow();
    if (!pingTarget || !pingTarget.urgent) {
      setPing(catObj.x, catObj.y, 'Кот Бабы Зины (Рыжик)', 75, '🐈', catObj, false);
    }
    addChatMessage({
      charId: 'baba_zina',
      sender: CAST.baba_zina.name,
      text: 'Ой, батюшки!! Мой Рыжик с 74-го участка сбежал к 73-му! Верните котика, дам малинового варенья!',
      target: { x: catObj.x, y: catObj.y, label: 'Кот Бабы Зины', tagLabel: '🐈 Найти котика', icon: '🐈', followRef: catObj, urgent: false },
      specialFrame: 4
    });
  }

  function triggerRandomChatOrEvent() {
    const night = isNightMode();
    if (night) {
      if (!entities.monster && Math.random() < 0.72) {
        spawnNightLegend();
        return;
      }
      const nLines = [
        { ini: 'ОТ', bg: '#285e61', sender: 'Оля «Тайга»', text: 'На 8-й линии кто-то зашуршал за сараем! Сфоткала — смотрите!', landmarkId: 'lane8', evidenceId: 'img_0214' },
        { ini: 'ОТ', bg: '#285e61', sender: 'Оля «Тайга»', text: 'Чья тачка валяется на 4-й в луже? Там следы С ЛАПОЙ В ПОЛКОЛЕСА!', landmarkId: 'kolya', evidenceId: 'img_0227', type: 'legend' },
        { charId: 'vitalich', sender: CAST.vitalich.name, text: 'Без паники! Это не монстр, просто кто-то из должников свет с фонарём ворует!', specialFrame: 2 },
        { ini: 'РБ', bg: '#4c51bf', sender: 'Радист Борис', text: 'На частоте треск, как в 92-м. И экипаж ДПС стоит у колонии в Форносово!' }
      ];
      addChatMessage(nLines[Math.floor(Math.random() * nLines.length)]);
      return;
    }

    // Дневные события и байки
    const r = Math.random();
    if (r < 0.24) {
      spawnHelicopter();
    } else if (r < 0.44) {
      spawnFire();
    } else if (r < 0.64) {
      spawnCat();
    } else if (r < 0.80 && !activePoll) {
      showPoll('Опрос правления: что чиним первым?', [
        {
          label: 'Скинуться по 100 ₽ на щебень (Почёт и +15% Дзен)',
          onPick: () => {
            if (state.rubles >= 100) {
              state.rubles -= 100;
              state.rep += 12;
              state.zen = Math.min(100, state.zen + 15);
              addChatMessage({ charId: 'buhgalter', sender: CAST.buhgalter.name, text: 'Спасибо, сосед! Смета сошлась до копеечки, пени списаны 😉', specialFrame: 5 });
              setTimeout(() => addChatMessage({ charId: 'andrey', sender: CAST.andrey.name, text: 'Елена Сергеевна, я уже несу вам свежие розы с 6-й линии!! 🌹', specialFrame: 5 }), 1100);
            } else {
              addChatMessage({ charId: 'buhgalter', sender: CAST.buhgalter.name, text: 'А где квитанция?! Сначала заработайте 100 ₽ на урожае!', specialFrame: 2 });
            }
          }
        },
        {
          label: 'Запустить кешину сварку бесплатно (-Дзен, +60 ₽ за металл)',
          onPick: () => {
            state.rubles += 60;
            state.zen = Math.max(10, state.zen - 8);
            AudioFX.playWeld();
            addChatMessage({ charId: 'kesha', sender: CAST.kesha.name, text: 'Прихватил на века! Дымит немного, но держится намертво!', specialFrame: 5 });
          }
        }
      ]);
    } else {
      const chatter = [
        { ini: 'ДС', bg: '#744210', sender: 'Дед Семён', text: '07:05 утра — отличное время покосить одуванчики бензотриммером! Вжжжжж!!', landmarkId: 'semyon' },
        { charId: 'dyadya_dima', sender: CAST.dyadya_dima.name, text: 'Старожилы говорят, буквы «Р» и «О» утащила нечисть за старую плотину на Винокурке...', landmarkId: 'dam', specialFrame: 5 },
        { ini: 'ОП', bg: '#2b6cb0', sender: 'Охранник Петрович', text: 'У шлагбаума А-120 опять кто-то застрял без карты! И у тюрьмы в Форносово стоят ДПС!', landmarkId: 'kpp' },
        { ini: 'ТК', bg: '#276749', sender: 'Водитель ПУХТО', text: 'Если к ПУХТО не уберут синюю «девятку» — мусор не вывезу до среды!', landmarkId: 'puhto' },
        { ini: 'ТТ', bg: '#2f855a', sender: 'Тётя Таня', text: 'Свежие огурчики по 60 ₽! Кому занести на 13-й участок?', landmarkId: 'shop' },
        { charId: 'kolya', sender: CAST.kolya.name, text: `Курс «РодниКоина» сейчас ${state.rdcRate} ₽ за 1 RDC! Кто закупается на ферме?`, specialFrame: 4 }
      ];
      addChatMessage(chatter[Math.floor(Math.random() * chatter.length)]);
    }
  }

  // ==================== ОБНОВЛЕНИЕ ГЕЙМПЛЕЯ ====================
  function updatePlayer(dt) {
    let ix = 0, iy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    if (joy.active) {
      ix += joy.dx;
      iy += joy.dy;
    }

    const len = Math.hypot(ix, iy);
    if (len > 0.08) {
      ix /= Math.max(1, len);
      iy /= Math.max(1, len);
      player.angle = Math.atan2(iy, ix);

      const veh = VEHICLES[state.vehicleIdx] || VEHICLES[0];
      const pal = WorldMod.SEASONS[state.season] || WorldMod.SEASONS.summer;
      const g = WorldMod.getGroundType(player.x, player.y);

      let mult = 1.0;
      if (g === 'grass') mult = 0.86;
      else if (g === 'ditch') mult = 0.62;
      if (pal.mudFactor > 0.45 && g === 'road') mult *= veh.mudPenalty;
      if (pal.snowFactor > 0.5 && g !== 'asphalt') mult *= veh.snowPenalty;

      const spd = veh.speed * mult;
      player.speed = spd;
      WorldMod.resolveMove(player, ix * spd * dt, iy * spd * dt);
      AudioFX.updateEngine(Math.min(1, spd / 270), state.vehicleIdx > 0);
    } else {
      player.speed = 0;
      AudioFX.updateEngine(0, state.vehicleIdx > 0);
    }

    // Плавная камера
    const lerp = Math.min(1, dt * 8);
    cam.x += (player.x - cam.x) * lerp;
    cam.y += (player.y - cam.y) * lerp;
    const hw = viewW / 2, hh = viewH / 2;
    cam.x = Math.max(hw, Math.min(WorldMod.W - hw, cam.x));
    cam.y = Math.max(hh, Math.min(WorldMod.H - hh, cam.y));
    if (viewW > WorldMod.W) cam.x = WorldMod.W / 2;
    if (viewH > WorldMod.H) cam.y = WorldMod.H / 2;
  }

  function updateWorldSimulation(dt) {
    // Сутки идут плавно: 1 игровой час ~ 25 сек (полный цикл дня и ночи)
    state.timeMin += dt * 2.4;
    if (state.timeMin >= 1440) {
      state.timeMin -= 1440;
      state.day++;
      if (state.day % 3 === 1 && state.day > 1) {
        const order = ['spring', 'summer', 'autumn', 'winter'];
        const nextS = order[(order.indexOf(state.season) + 1) % order.length];
        setSeason(nextS);
      }
      // Начисление пассивного дохода с улучшений
      if (state.upgrades.greenhouse) {
        state.rubles += 150;
        floatText(player.x, player.y - 30, '+150 ₽ Теплица', '#68d391');
      }
      if (state.upgrades.orchard) {
        state.rubles += 60;
        floatText(player.x, player.y - 46, '+60 ₽ Фруктовый сад', '#f6c445');
      }
    }

    const night = isNightMode();
    applyThemeBody();

    // Батарея фонарика / Тепло зимой
    if (night && state.flashlightOn) {
      const genSave = (state.upgrades.electric || state.upgrades.generator) ? 0.35 : 1.0;
      state.battery = Math.max(5, state.battery - dt * 1.4 * genSave);
    } else {
      state.battery = Math.min(100, state.battery + dt * 4.2);
    }

    if (state.season === 'winter') {
      const nearHouse = Math.hypot(player.x - 500, player.y - 1470) < 155;
      if (nearHouse && (state.upgrades.house || state.upgrades.banya)) {
        state.heat = Math.min(100, state.heat + dt * 12);
      } else if (nearHouse && state.upgrades.bytovka) {
        state.heat = Math.min(82, state.heat + dt * 6);
      } else {
        state.heat = Math.max(8, state.heat - dt * 0.9);
      }
    } else {
      state.heat = 100;
    }

    // Шум от триммера Деда Семёна на 2-й линии днём
    if (!night && state.season === 'summer') {
      const distSemyon = Math.hypot(player.x - 502, player.y - 910);
      if (distSemyon < 170) {
        state.zen = Math.max(15, state.zen - dt * 3.5);
      }
    }

    // Урожай на Участке № 13
    if (!harvestReady) {
      harvestCooldown -= dt;
      if (harvestCooldown <= 0) harvestReady = true;
    }

    // Вертолёт Василия
    if (entities.heli) {
      const h = entities.heli;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      if (!h.dropped && h.x > 1420) {
        h.dropped = true;
        const dropPos = WorldMod.findSafePoint(h.x, h.y + 40, 18);
        const crateObj = { x: dropPos.x, y: dropPos.y, r: 22, bonus: 220 };
        entities.crates.push(crateObj);
        AudioFX.playHeliBlip();
        floatText(h.x, h.y + 10, '📦 Сброс Василия!', '#63b3ed');
        if (!pingTarget || !pingTarget.urgent) {
          setPing(crateObj.x, crateObj.y, 'Сброс Василия (+₽, +RDC)', 85, '📦', crateObj, true);
        }
        addChatMessage({
          charId: 'vasiliy',
          sender: CAST.vasiliy.name,
          text: 'Груз сброшен на парашюте! Кто первый заберёт — тому тушёнка и RDC!',
          target: { x: crateObj.x, y: crateObj.y, label: 'Сброс Василия', tagLabel: '📦 К посылке на карте', icon: '📦', followRef: crateObj, urgent: true },
          specialFrame: 5
        });
      }
      if (h.x > WorldMod.W + 180) entities.heli = null;
    }

    // Коты Бабы Зины гуляют вдоль проулков 7-й и 8-й линий, не проходя сквозь заборы и дома
    for (let i = 0; i < entities.cats.length; i++) {
      const c = entities.cats[i];
      const ox = c.x, oy = c.y;
      WorldMod.resolveMove(c, c.vx * dt, c.vy * dt);
      if (Math.abs(c.x - ox) < 0.05 || c.x < 1760 || c.x > 2340) c.vx *= -1;
      if (Math.abs(c.y - oy) < 0.05 || c.y < 760 || c.y > 1360) c.vy *= -1;
    }

    // Ночные легенды режима «...ДНИЧОК»
    if (entities.monster) {
      const m = entities.monster;
      m.ttl -= dt;
      const dx = player.x - m.x;
      const dy = player.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      if (m.kind === 'chudishe') {
        // Если гудим или светим фарами вплотную — убегает к плотине
        if (d < 220) {
          m.x += Math.cos(elapsed * 2) * 55 * dt - (dx / d) * 48 * dt;
          m.y += Math.sin(elapsed * 2) * 55 * dt - (dy / d) * 48 * dt;
        } else {
          m.x += (m.homeX - m.x) * 0.4 * dt + Math.sin(elapsed) * 30 * dt;
          m.y += (m.homeY - m.y) * 0.4 * dt + Math.cos(elapsed) * 30 * dt;
        }
      } else {
        // Чёрный дачник медленно плывёт между 8-й линией и лесом
        m.x += Math.sin(elapsed * 0.7) * 26 * dt;
        m.y += Math.cos(elapsed * 0.5) * 22 * dt;
      }
      if (m.ttl <= 0) entities.monster = null;
    }

    // Таймер случайного блэкаута (чаще осенью)
    eventTimer -= dt;
    if (eventTimer <= 0) {
      eventTimer = 24 + Math.random() * 14;
      const pal = WorldMod.SEASONS[state.season];
      if (!state.blackout && Math.random() < 0.35 * pal.blackoutRate) {
        triggerBlackout();
      }
    }

    chatTimer -= dt;
    if (chatTimer <= 0) {
      chatTimer = 11 + Math.random() * 8;
      triggerRandomChatOrEvent();
    }

    // Курс RDC Коли
    rateTimer -= dt;
    if (rateTimer <= 0) {
      rateTimer = 25;
      state.rdcRate = Math.max(18, Math.min(82, state.rdcRate + Math.round((Math.random() - 0.48) * 16)));
    }

    if (pingTarget) {
      resolvePingPos();
      if (pingTarget) {
        pingTarget.ttl -= dt;
        if (pingTarget.ttl <= 0) pingTarget = null;
      }
    }

    // Плавающий текст, частицы щепок и вспышка камеры
    if (flashAnim > 0) flashAnim = Math.max(0, flashAnim - dt * 3.5);
    for (let i = entities.particles.length - 1; i >= 0; i--) {
      const pt = entities.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
      pt.life -= dt;
      if (pt.life <= 0) entities.particles.splice(i, 1);
    }
    for (let i = entities.floatTexts.length - 1; i >= 0; i--) {
      entities.floatTexts[i].y -= 28 * dt;
      entities.floatTexts[i].life -= dt;
      if (entities.floatTexts[i].life <= 0) entities.floatTexts.splice(i, 1);
    }

    updateContextPrompt();
  }

  function spawnClearingBurst(cx, cy) {
    const cols = ['#8c5828', '#c68b42', '#4c9a32', '#7ed148', '#d4a656'];
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 95;
      entities.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        r: 2.5 + Math.random() * 3,
        color: cols[i % cols.length],
        life: 0.45 + Math.random() * 0.35
      });
    }
  }

  function getNearestInteractable() {
    // 1. ТП-63 при блэкауте
    if (state.blackout && Math.hypot(player.x - 1341, player.y - 1455) < 110) {
      return { id: 'fix_tp', label: '[E] Поднять рубильник на ТП-63!' };
    }
    // 2. Посылка Василия
    for (let i = 0; i < entities.crates.length; i++) {
      if (Math.hypot(player.x - entities.crates[i].x, player.y - entities.crates[i].y) < 75) {
        return { id: 'crate', idx: i, label: '[E] Забрать сброс Василия (+₽, +RDC)' };
      }
    }
    // 3. Пожар
    for (let i = 0; i < entities.fires.length; i++) {
      if (Math.hypot(player.x - entities.fires[i].x, player.y - entities.fires[i].y) < 88) {
        return { id: 'fire', idx: i, label: '[E] Потушить огонь («Жгу бочку — контроль!»)' };
      }
    }
    // 4. Кот Бабы Зины
    for (let i = 0; i < entities.cats.length; i++) {
      if (Math.hypot(player.x - entities.cats[i].x, player.y - entities.cats[i].y) < 75) {
        return { id: 'cat', idx: i, label: '[E] Поймать кота Бабы Зины (+варенье и ₽)' };
      }
    }
    // 5. Раскорчёвка Участка № 13 (первые 4 этапа расчистки бурьяна и пней!)
    if (!state.upgrades.cleared && Math.hypot(player.x - 500, player.y - 1465) < 150) {
      const step = state.upgrades.clearedSteps || 0;
      return { id: 'clear_plot', label: `[E] Раскорчевать бурьян и пни (${step}/4) (+45 ₽)` };
    }
    // 6. Баня на Участке № 13
    if (state.upgrades.banya && (state.zen < 96 || state.heat < 96) && Math.hypot(player.x - 555, player.y - 1522) < 82) {
      return { id: 'banya_rest', label: '[E] Затопить баньку (100% Дзен и Тепло!)' };
    }
    // 7. Урожай на Участке № 13 (когда есть грядки, сад или теплица)
    if (harvestReady && (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse) && Math.hypot(player.x - 500, player.y - 1495) < 155) {
      return { id: 'harvest', label: '[E] Собрать свежий урожай (+₽)' };
    }
    // 8. Старый Родник / Плотина (поиск букв «Р» и «О»)
    if (!state.lettersFound.o && Math.hypot(player.x - 2290, player.y - 310) < 95) {
      return { id: 'letter_o', label: '[E] Обыскать кладку плотины Винокурки' };
    }
    if (!state.lettersFound.r && Math.hypot(player.x - 500, player.y - 260) < 95) {
      return { id: 'letter_r', label: '[E] Осмотреть старый Родник (Уч. № 0)' };
    }
    // 9. Правление / Магазин
    if (Math.hypot(player.x - 1061, player.y - 1170) < 115 || Math.hypot(player.x - 781, player.y - 1170) < 115) {
      return { id: 'shop', label: '[E] Открыть Магазин и обустройство Участка (B)' };
    }
    return null;
  }

  function updateContextPrompt() {
    activePrompt = getNearestInteractable();
    if (activePrompt) {
      el.actionPrompt.textContent = activePrompt.label;
      el.actionPrompt.classList.remove('hidden');
    } else if (entities.monster && Math.hypot(player.x - entities.monster.x, player.y - entities.monster.y) < 230) {
      el.actionPrompt.textContent = '[F / 📷] Сфотографировать тварь в свете!';
      el.actionPrompt.classList.remove('hidden');
    } else {
      el.actionPrompt.classList.add('hidden');
    }
  }

  function performAction() {
    AudioFX.unlock();
    const act = getNearestInteractable();
    if (!act) {
      if (state.vehicleIdx === 2) {
        AudioFX.playHorn();
        floatText(player.x, player.y - 24, 'БИ-БИП!!', '#ffe28a');
      } else {
        floatText(player.x, player.y - 20, '«Красота...»', '#cbd6ce');
      }
      return;
    }

    haptic(35);
    if (act.id === 'fix_tp') {
      fixBlackout(true);
    } else if (act.id === 'crate') {
      const c = entities.crates.splice(act.idx, 1)[0];
      state.rubles += c.bonus;
      state.rdc += 4;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, `+${c.bonus} ₽ +4 RDC!`, '#f6c445');
      if (pingTarget && pingTarget.followRef === c) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'fire') {
      const f = entities.fires.splice(act.idx, 1)[0];
      state.rubles += 160;
      state.rep += 10;
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '+160 ₽ Пожар потушен!', '#68d391');
      addChatMessage({ charId: 'yura', sender: CAST.yura.name, text: 'Отлично сработано! Настоящий контроль, зачёт по пожарной!', specialFrame: 4 });
      if (pingTarget && pingTarget.followRef === f) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'cat') {
      const cat = entities.cats.splice(act.idx, 1)[0];
      state.rubles += 110;
      state.zen = Math.min(100, state.zen + 20);
      AudioFX.playMeow();
      floatText(player.x, player.y - 24, '+110 ₽ +20% Дзен!', '#f6ad55');
      addChatMessage({ charId: 'baba_zina', sender: CAST.baba_zina.name, text: 'Дай бог здоровья, милок! Вот тебе баночка малинового варенья!', specialFrame: 5 });
      if (pingTarget && pingTarget.followRef === cat) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'clear_plot') {
      const nextStep = Math.min(4, (state.upgrades.clearedSteps || 0) + 1);
      state.upgrades.clearedSteps = nextStep;
      const clumpCoords = [[460, 1410], [550, 1412], [458, 1506], [552, 1506]];
      const cc = clumpCoords[nextStep - 1] || [player.x, player.y];
      spawnClearingBurst(cc[0], cc[1]);
      state.rubles += 45;
      state.rep += 8;
      AudioFX.playWeld();
      if (nextStep >= 4) {
        state.upgrades.cleared = true;
        floatText(player.x, player.y - 26, '🌱 Участок расчищен! +45 ₽', '#68d391');
        addChatMessage({
          charId: 'kesha',
          sender: CAST.kesha.name,
          text: 'Ого, да у тебя золотые руки! Бурьян весь выкорчевал! Открывай [🏡 Магазин / B] — пора ставить бытовку и тянуть электричество!',
          specialFrame: 5
        });
        focusNextGoal(true);
      } else {
        floatText(cc[0], cc[1] - 18, `🪓 Раскорчёвка ${nextStep}/4 (+45 ₽)`, '#ffe28a');
      }
      WorldMod.invalidate();
    } else if (act.id === 'banya_rest') {
      state.zen = 100;
      state.heat = 100;
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '🧖 Пара в баньке! 100% Дзен и Тепло', '#68d391');
    } else if (act.id === 'harvest') {
      harvestReady = false;
      harvestCooldown = 14;
      const bonus =
        (state.upgrades.beds ? 140 : 60) +
        (state.upgrades.orchard ? 90 : 0) +
        (state.upgrades.greenhouse ? 180 : 0) +
        (state.upgrades.well ? 50 : 0);
      state.rubles += bonus;
      state.zen = Math.min(100, state.zen + 12);
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, `+${bonus} ₽ Урожай!`, '#68d391');
    } else if (act.id === 'letter_o') {
      state.lettersFound.o = true;
      state.rubles += 250;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, 'Найдена буква «О»!', '#f6c445');
      addChatMessage({ charId: 'dyadya_dima', sender: CAST.dyadya_dima.name, text: 'У плотины нашёл отвалившуюся букву «О» от вывески!! Загляни к старому Роднику за 1-й линией!', landmarkId: 'spring0', specialFrame: 5 });
    } else if (act.id === 'letter_r') {
      state.lettersFound.r = true;
      state.lettersFound.springKey = true;
      state.rubles += 350;
      state.rep += 25;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, 'Буква «Р» и Ключ Родника!', '#68d391');
      addChatMessage({ charId: 'vitalich', sender: CAST.vitalich.name, text: 'НЕВЕРОЯТНО!! Вывеска «СНТ РОДНИЧОК» полностью спасена! СНТ голосует за вас на следующих выборах!!', specialFrame: 5 });
    } else if (act.id === 'shop') {
      openShop();
    }
    updateHud();
    saveGame();
  }

  function triggerFlashOrSnap() {
    AudioFX.unlock();
    if (entities.monster) {
      const m = entities.monster;
      const dist = Math.hypot(player.x - m.x, player.y - m.y);
      if (dist < 260) {
        AudioFX.playShutter();
        flashAnim = 1.0;
        haptic(55);
        state.snappedPhotos++;
        state.rubles += 260;
        state.rdc += 6;
        state.rep += 15;
        state.bestiary[m.kind] = true;
        const mName = m.kind === 'chernyi' ? 'Чёрного дачника' : 'Чудища Винокурки';
        floatText(m.x, m.y - 28, `📷 ЧЁТКИЙ КАДР! +260 ₽`, '#ffe28a');
        addChatMessage({
          charId: m.kind === 'chernyi' ? 'chernyi' : 'chudishe',
          sender: m.kind === 'chernyi' ? 'КАДР ИЗ ЧАТА' : 'СРОЧНО В ЧАТ!',
          text: `УЧАСТОК № 13 ТОЛЬКО ЧТО СНЯЛ ${mName.toUpperCase()} ВПЛОТНУЮ!! Бестиарий открыт!`,
          evidenceId: m.kind === 'chernyi' ? 'img_0214' : 'img_0219',
          specialFrame: 1
        });
        setTimeout(() => {
          addChatMessage({
            charId: 'andrey',
            sender: CAST.andrey.name,
            text: 'Шляпу снимаю, сосед! Я думал у меня белка, а оно реально там ходит!',
            specialFrame: 4
          });
        }, 1200);
        entities.monster = null;
        saveGame();
        return;
      }
    }
    state.flashlightOn = !state.flashlightOn;
    AudioFX.playSwitch(!state.flashlightOn);
  }

  // ==================== РЕНДЕР КАРТЫ, ОСВЕЩЕНИЯ И ПОРТРЕТОВ ====================
  function renderWorld() {
    const pal = WorldMod.SEASONS[state.season] || WorldMod.SEASONS.summer;
    const night = isNightMode();
    const bgCanvas = WorldMod.buildCache(state.season, night, state.upgrades);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0c120e';
    ctx.fillRect(0, 0, viewW, viewH);

    const sx = Math.max(0, Math.floor(cam.x - viewW / 2));
    const sy = Math.max(0, Math.floor(cam.y - viewH / 2));
    const sw = Math.min(WorldMod.W - sx, Math.ceil(viewW) + 2);
    const sh = Math.min(WorldMod.H - sy, Math.ceil(viewH) + 2);
    const dx = Math.floor(viewW / 2 - cam.x + sx);
    const dy = Math.floor(viewH / 2 - cam.y + sy);

    if (bgCanvas && sw > 0 && sh > 0) {
      ctx.drawImage(bgCanvas, sx, sy, sw, sh, dx, dy, sw, sh);
    }

    ctx.translate(viewW / 2 - cam.x, viewH / 2 - cam.y);
    const sp = WorldMod.ensureSprites();

    // 0. Живое дыхание мира: блики воды, дымок из трубы и бабочки/светлячки
    if (pal.snowFactor < 0.5) {
      // Искры на пруду и плотине Винокурки
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      for (let w = 0; w < 5; w++) {
        const rx = 1435 + ((w * 37 + Math.sin(elapsed * 2 + w) * 18) % 95);
        const ry = 1152 + ((w * 29 + Math.cos(elapsed * 1.7 + w) * 14) % 58);
        const sz = 1.8 + Math.sin(elapsed * 5 + w) * 1.2;
        ctx.beginPath(); ctx.arc(rx, ry, Math.max(0.5, sz), 0, Math.PI * 2); ctx.fill();
      }
      // Брызги у плотины 1862 г.
      const dyDam = WorldMod.riverCenterY(2290) - 4;
      ctx.fillStyle = 'rgba(230, 250, 255, 0.68)';
      for (let b = 0; b < 4; b++) {
        const bx = 2280 + b * 8 + Math.sin(elapsed * 9 + b) * 4;
        const by = dyDam + ((elapsed * 26 + b * 6) % 16);
        ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Дымок из печной трубы дома № 13 (или бытовки, когда дом ещё строится!)
    if (sp && sp.smoke && state.upgrades.house) {
      for (let sm = 0; sm < 3; sm++) {
        const tSm = ((elapsed * 0.45 + sm * 0.33) % 1);
        const sxm = 466 + Math.sin(elapsed * 2 + sm) * 6 + tSm * 14;
        const sym = 1322 - tSm * 44;
        const sr = 10 + tSm * 16;
        ctx.globalAlpha = (1 - tSm) * 0.42;
        ctx.drawImage(sp.smoke, sxm - sr, sym - sr, sr * 2, sr * 2);
      }
      ctx.globalAlpha = 1;
    } else if (sp && sp.smoke && state.upgrades.bytovka && (state.season === 'winter' || night)) {
      for (let sm = 0; sm < 2; sm++) {
        const tSm = ((elapsed * 0.42 + sm * 0.5) % 1);
        const sxm = 458 + Math.sin(elapsed * 2 + sm) * 4 + tSm * 10;
        const sym = 1428 - tSm * 32;
        const sr = 7 + tSm * 11;
        ctx.globalAlpha = (1 - tSm) * 0.35;
        ctx.drawImage(sp.smoke, sxm - sr, sym - sr, sr * 2, sr * 2);
      }
      ctx.globalAlpha = 1;
    }

    // 1. Зона триммера Деда Семёна днём
    if (!night && state.season === 'summer') {
      const pulse = 135 + Math.sin(elapsed * 6) * 20;
      ctx.strokeStyle = 'rgba(246, 173, 85, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(502, 910, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Урожай на Участке № 13 (после расчистки и постройки грядок/сада/теплицы)
    if (harvestReady && (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse)) {
      if (state.upgrades.beds || state.upgrades.greenhouse) {
        for (let i = 0; i < 4; i++) {
          const tx = 432 + (i % 2) * 32;
          const ty = 1516 + Math.floor(i / 2) * 14;
          ctx.fillStyle = '#2f855a';
          ctx.beginPath();
          ctx.arc(tx, ty, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e53e3e';
          ctx.beginPath();
          ctx.arc(tx - 2, ty - 1, 3.2, 0, Math.PI * 2);
          ctx.arc(tx + 3, ty + 2, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (state.upgrades.orchard) {
        ctx.fillStyle = '#e53e3e';
        ctx.beginPath();
        ctx.arc(572, 1456, 3.5, 0, Math.PI * 2);
        ctx.arc(584, 1463, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Парящие круглые маркеры-пины как на макетах UI
    const pins = [
      { x: 781, y: 1094, ico: '🛒', col: '#38a169' },
      { x: 1061, y: 1094, ico: '🏠', col: '#d69e2e' },
      { x: 1341, y: 1134, ico: '🐟', col: '#3182ce' }
    ];
    if (!state.upgrades.cleared) {
      pins.push({ x: 500, y: 1412, ico: '🪓', col: '#dd6b20' });
    } else if (harvestReady && (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse)) {
      pins.push({ x: 454, y: 1482, ico: '🍅', col: '#e53e3e' });
    }
    if (state.blackout) pins.push({ x: 1341, y: 1388, ico: '⚡', col: '#e53e3e' });
    pins.forEach((p, idx) => {
      const bob = Math.sin(elapsed * 3.6 + idx) * 4;
      const py = p.y + bob;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 16, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9eb';
      ctx.strokeStyle = p.col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, py, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x - 5, py + 12);
      ctx.lineTo(p.x, py + 18);
      ctx.lineTo(p.x + 5, py + 12);
      ctx.fillStyle = p.col;
      ctx.fill();
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.ico, p.x, py + 4.5);
    });

    // 3. Буквы Р / О
    if (!state.lettersFound.o) {
      ctx.fillStyle = '#f6c445';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('О', 2290, 315 + Math.sin(elapsed * 4) * 4);
    }
    if (!state.lettersFound.r) {
      ctx.fillStyle = '#f6c445';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Р', 500, 260 + Math.cos(elapsed * 4) * 4);
    }

    // 4. Пожары (бочка с живым пламенем и дымом)
    entities.fires.forEach(f => {
      if (sp && sp.glowAmber) {
        ctx.drawImage(sp.glowAmber, f.x - 36, f.y - 36, 72, 72);
      }
      ctx.fillStyle = '#4a3525';
      ctx.fillRect(f.x - 10, f.y - 6, 20, 18);
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(f.x - 10, f.y - 2, 20, 3);
      const flick = Math.sin(elapsed * 18) * 3;
      ctx.fillStyle = '#ff6b35';
      ctx.beginPath();
      ctx.moveTo(f.x - 10, f.y - 5);
      ctx.quadraticCurveTo(f.x - 3, f.y - 24 - flick, f.x, f.y - 26 + flick);
      ctx.quadraticCurveTo(f.x + 5, f.y - 22 + flick, f.x + 10, f.y - 5);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(f.x, f.y - 10, 6 + flick * 0.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Армейские ящики Василия с парашютом
    entities.crates.forEach(c => {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(c.x + 2, c.y + 13, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecf4f8';
      ctx.beginPath();
      ctx.ellipse(c.x - 12, c.y + 4, 10, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4f6338';
      ctx.strokeStyle = '#28361a';
      ctx.lineWidth = 2;
      ctx.fillRect(c.x - 13, c.y - 12, 26, 24);
      ctx.strokeRect(c.x - 13, c.y - 12, 26, 24);
      ctx.fillStyle = '#f6c445';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', c.x, c.y + 4);
    });

    // 6. Рыжие коты Бабы Зины с ушками и хвостом
    entities.cats.forEach(c => {
      const wag = Math.sin(elapsed * 10 + c.x) * 4;
      ctx.strokeStyle = '#dd6b20';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(c.x - 6, c.y + 3);
      ctx.quadraticCurveTo(c.x - 15, c.y - 4 + wag, c.x - 13, c.y - 10);
      ctx.stroke();
      ctx.fillStyle = '#ed8936';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 2, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(c.x + 6, c.y - 4, 6.5, 0, Math.PI * 2);
      ctx.fill();
      // Ушки
      ctx.beginPath();
      ctx.moveTo(c.x + 2, c.y - 9); ctx.lineTo(c.x + 4, c.y - 15); ctx.lineTo(c.x + 7, c.y - 9);
      ctx.moveTo(c.x + 6, c.y - 9); ctx.lineTo(c.x + 10, c.y - 15); ctx.lineTo(c.x + 11, c.y - 8);
      ctx.fill();
      ctx.fillStyle = '#1a202c';
      ctx.fillRect(c.x + 5, c.y - 5, 1.8, 1.8);
      ctx.fillRect(c.x + 9, c.y - 5, 1.8, 1.8);
    });

    // 7. Монстры / Легенды режима «...ДНИЧОК» (детализированные силуэты!)
    if (entities.monster) {
      const m = entities.monster;
      const sway = Math.sin(elapsed * 4) * 2.5;
      if (m.kind === 'chernyi') {
        if (sp && sp.glowCool) ctx.drawImage(sp.glowCool, m.x - 36, m.y - 36, 72, 72);
        // Длинный чёрный плащ + шляпа + ржавая лейка
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(m.x, m.y + 18, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#10151c';
        ctx.beginPath();
        ctx.moveTo(m.x - 16, m.y + 18);
        ctx.lineTo(m.x - 10, m.y - 14);
        ctx.lineTo(m.x + 10, m.y - 14);
        ctx.lineTo(m.x + 16, m.y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#090c10';
        ctx.beginPath();
        ctx.arc(m.x, m.y - 16 + sway * 0.3, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(m.x - 14, m.y - 22 + sway * 0.3, 28, 4);
      } else {
        if (sp && sp.glowAmber) ctx.drawImage(sp.glowAmber, m.x - 40, m.y - 40, 80, 80);
        // Рогатое речное чудище Винокурки в тине
        ctx.fillStyle = 'rgba(20, 48, 36, 0.45)';
        ctx.beginPath();
        ctx.ellipse(m.x, m.y + 15, 22, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3d311f';
        ctx.beginPath();
        ctx.ellipse(m.x, m.y + 2, 18, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6b5539';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(m.x - 8, m.y - 8); ctx.lineTo(m.x - 18, m.y - 24 + sway);
        ctx.moveTo(m.x + 8, m.y - 8); ctx.lineTo(m.x + 18, m.y - 24 - sway);
        ctx.stroke();
      }
      ctx.fillStyle = m.kind === 'chernyi' ? '#63b3ed' : '#ffae42';
      ctx.beginPath();
      ctx.arc(m.x - 4.5, m.y - 14, 3, 0, Math.PI * 2);
      ctx.arc(m.x + 4.5, m.y - 14, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Игрок и транспорт
    drawPlayerVehicle(ctx);

    // 9. Пролетающий вертолёт Василия
    if (entities.heli) {
      const h = entities.heli;
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(h.x + 28, h.y + 44, 34, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      // Хвост
      ctx.fillStyle = '#1e4e8c';
      ctx.fillRect(h.x - 42, h.y - 4, 24, 8);
      ctx.fillStyle = '#f6c445';
      ctx.fillRect(h.x - 44, h.y - 8, 5, 16);
      // Фюзеляж
      ctx.fillStyle = '#2b6cb0';
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 24, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#90cdf4';
      ctx.beginPath();
      ctx.ellipse(h.x + 10, h.y, 10, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Вращающийся винт
      ctx.strokeStyle = 'rgba(240, 248, 255, 0.85)';
      ctx.lineWidth = 3;
      const rot = elapsed * 26;
      ctx.beginPath();
      ctx.moveTo(h.x + Math.cos(rot) * 38, h.y + Math.sin(rot) * 38);
      ctx.lineTo(h.x - Math.cos(rot) * 38, h.y - Math.sin(rot) * 38);
      ctx.moveTo(h.x + Math.cos(rot + Math.PI / 2) * 38, h.y + Math.sin(rot + Math.PI / 2) * 38);
      ctx.lineTo(h.x - Math.cos(rot + Math.PI / 2) * 38, h.y - Math.sin(rot + Math.PI / 2) * 38);
      ctx.stroke();
    }

    // 10. Пульсирующий маячок на активной цели / пожаре / квесте
    const targetPos = resolvePingPos();
    if (targetPos) {
      const pulseR = 20 + Math.sin(elapsed * 8) * 7;
      const col = pingTarget.urgent ? '#ff4d3b' : '#ffd454';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(targetPos.x, targetPos.y, pulseR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(targetPos.x, targetPos.y, pulseR * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      const bob = Math.sin(elapsed * 6) * 5;
      const by = targetPos.y - 38 + bob;
      ctx.fillStyle = col;
      ctx.strokeStyle = '#1b1106';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(targetPos.x, by + 13);
      ctx.lineTo(targetPos.x - 10, by);
      ctx.lineTo(targetPos.x + 10, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pingTarget.icon || '📍', targetPos.x, by - 5);
    }

    // 11. Бабочки днём / светлячки ночью / снег и дождь
    if (!night && (state.season === 'spring' || state.season === 'summer')) {
      for (let b = 0; b < 10; b++) {
        const bx = 340 + ((b * 237 + elapsed * 24) % 2100) + Math.sin(elapsed * 3.5 + b) * 28;
        const by = 680 + ((b * 183) % 960) + Math.cos(elapsed * 4.2 + b * 2) * 18;
        const flap = Math.abs(Math.sin(elapsed * 14 + b));
        ctx.fillStyle = b % 3 === 0 ? '#ffe566' : (b % 3 === 1 ? '#ffffff' : '#ff99c8');
        ctx.beginPath();
        ctx.ellipse(bx - 3, by, 3.5 * flap + 1, 2.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(bx + 3, by, 3.5 * flap + 1, 2.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (night && state.season !== 'winter') {
      for (let fl = 0; fl < 14; fl++) {
        const fx = 280 + ((fl * 211) % 2180) + Math.sin(elapsed * 1.4 + fl) * 24;
        const fy = 420 + ((fl * 167) % 1240) + Math.cos(elapsed * 1.8 + fl) * 18;
        const pulseF = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 2.5 + fl * 1.7));
        ctx.fillStyle = `rgba(218, 255, 112, ${pulseF.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (state.season === 'winter' || state.season === 'autumn') {
      ctx.fillStyle = state.season === 'winter' ? 'rgba(255,255,255,0.65)' : 'rgba(170,210,235,0.42)';
      for (let i = 0; i < 28; i++) {
        const px = cam.x - viewW / 2 + ((i * 193 + elapsed * 45) % viewW);
        const py = cam.y - viewH / 2 + ((i * 137 + elapsed * (state.season === 'winter' ? 65 : 220)) % viewH);
        ctx.fillRect(px, py, state.season === 'winter' ? 3 : 2, state.season === 'winter' ? 3 : 10);
      }
    }

    // 12. Частицы раскорчёвки и плавающий текст
    entities.particles.forEach(pt => {
      ctx.globalAlpha = Math.min(1, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    entities.floatTexts.forEach(ft => {
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;

    ctx.restore();

    // 13. Слой ночного блэкаута и конуса фонарика/фар (low-res lightCanvas, 0 createRadialGradient!)
    if (night) {
      renderNightLight(pal);
    }

    // 14. Вспышка фотокамеры при съёмке твари
    if (flashAnim > 0) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = `rgba(255, 250, 230, ${flashAnim * 0.72})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    // 15. Компас-указатель вокруг игрока + плавающий маркер у края экрана к цели/пожару
    const navPos = resolvePingPos();
    if (navPos) {
      const dxTarget = navPos.x - player.x;
      const dyTarget = navPos.y - player.y;
      const distPx = Math.hypot(dxTarget, dyTarget);
      if (distPx > 46) {
        const ang = Math.atan2(dyTarget, dxTarget);
        const col = pingTarget.urgent ? '#ff5538' : '#ffd454';
        const pxScr = player.x - cam.x + viewW / 2;
        const pyScr = player.y - cam.y + viewH / 2;

        // Маленькая яркая стрелочка-компас на орбите вокруг игрока (всегда на виду!)
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(pxScr + Math.cos(ang) * 44, pyScr + Math.sin(ang) * 44);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.strokeStyle = '#1c1208';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-7, -6.5);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 6.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      const sxp = navPos.x - cam.x + viewW / 2;
      const syp = navPos.y - cam.y + viewH / 2;
      if (sxp < 24 || sxp > viewW - 24 || syp < 24 || syp > viewH - 24) {
        const ang = Math.atan2(syp - viewH / 2, sxp - viewW / 2);
        const topPad = window.innerWidth <= 920 ? 114 : 62;
        const botPad = window.innerWidth <= 920 ? 95 : 54;
        const padX = 56;
        const tMaxX = Math.abs(Math.cos(ang)) > 0.001 ? ((viewW / 2 - padX) / Math.abs(Math.cos(ang))) : 9999;
        const tMaxY = Math.abs(Math.sin(ang)) > 0.001
          ? ((ang > 0 ? (viewH / 2 - botPad) : (viewH / 2 - topPad)) / Math.abs(Math.sin(ang)))
          : 9999;
        const rad = Math.min(tMaxX, tMaxY);
        const rx = viewW / 2 + Math.cos(ang) * rad;
        const ry = viewH / 2 + Math.sin(ang) * rad;
        const distM = Math.max(1, Math.round(distPx / 12));
        const badgeText = `${pingTarget.icon || '📍'} ${distM} м`;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Стрелка-носик к цели
        ctx.save();
        ctx.translate(rx + Math.cos(ang) * 24, ry + Math.sin(ang) * 24);
        ctx.rotate(ang);
        ctx.fillStyle = pingTarget.urgent ? '#ff4d3b' : '#ffd454';
        ctx.strokeStyle = '#1b1106';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Подписанная капсула с дистанцией
        ctx.font = 'bold 12px sans-serif';
        const bw = Math.max(66, ctx.measureText(badgeText).width + 16);
        ctx.fillStyle = pingTarget.urgent ? 'rgba(130, 24, 16, 0.94)' : 'rgba(34, 22, 10, 0.92)';
        ctx.strokeStyle = pingTarget.urgent ? '#ffd06b' : '#ffd454';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(rx - bw / 2, ry - 14, bw, 28, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff9e6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, rx, ry + 0.5);
        ctx.restore();
      }
    }
  }

  function drawPlayerVehicle(c) {
    const isFem = state.heroGender === 'female';
    const jacket = isFem ? '#c53030' : '#2b6cb0';
    const hatCol = isFem ? '#fbd38d' : '#2f855a';
    const step = player.speed > 5 ? Math.sin(elapsed * 12) * 2.5 : 0;

    c.save();
    c.translate(player.x, player.y);
    // Мягкая тень
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath();
    c.ellipse(2, 4, state.vehicleIdx === 2 ? 24 : 15, state.vehicleIdx === 2 ? 14 : 10, 0, 0, Math.PI * 2);
    c.fill();

    c.rotate(player.angle);
    if (state.vehicleIdx === 0) {
      // Садовая тачка впереди + дачник/дачница сзади
      c.strokeStyle = '#6b4226';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-2, -6); c.lineTo(10, -7);
      c.moveTo(-2, 6); c.lineTo(10, 7);
      c.stroke();
      // Корыто тачки
      c.fillStyle = '#38a169';
      c.strokeStyle = '#1c4532';
      c.lineWidth = 1.5;
      c.fillRect(6, -8, 15, 16);
      c.strokeRect(6, -8, 15, 16);
      c.fillStyle = '#e53e3e';
      c.beginPath();
      c.arc(13, -2, 3, 0, Math.PI * 2);
      c.arc(14, 3, 3, 0, Math.PI * 2);
      c.fill();
      // Колесо спереди
      c.fillStyle = '#1a202c';
      c.fillRect(20, -3, 5, 6);
      // Дачник (плечи + голова + кепка/шляпа)
      c.fillStyle = jacket;
      c.beginPath();
      c.ellipse(-6 + step * 0.3, 0, 7, 10, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fbd38d';
      c.beginPath();
      c.arc(-5, 0, 5.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = hatCol;
      c.beginPath();
      c.arc(-5, 0, 5.6, -Math.PI * 0.7, Math.PI * 0.7);
      c.fill();
      c.fillRect(-1, -4, 4, 8);
    } else if (state.vehicleIdx === 1) {
      // Оранжевый мотоблок с колёсами и рулём
      c.fillStyle = '#1a202c';
      c.fillRect(4, -14, 11, 4);
      c.fillRect(4, 10, 11, 4);
      c.fillStyle = '#dd6b20';
      c.strokeStyle = '#7b341e';
      c.lineWidth = 1.8;
      c.fillRect(-2, -10, 22, 20);
      c.strokeRect(-2, -10, 22, 20);
      c.fillStyle = '#e2e8f0';
      c.fillRect(14, -5, 6, 10);
      // Руль
      c.strokeStyle = '#cbd5e0';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(2, 0); c.lineTo(-9, -8);
      c.moveTo(2, 0); c.lineTo(-9, 8);
      c.stroke();
      // Герой
      c.fillStyle = jacket;
      c.beginPath();
      c.ellipse(-11, 0, 6.5, 9, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = hatCol;
      c.beginPath();
      c.arc(-10, 0, 5.5, 0, Math.PI * 2);
      c.fill();
    } else {
      // Лифтованная «Нива» с багажником на крыше, фарами и жёлтым отвалом!
      c.fillStyle = '#edf2f7';
      c.strokeStyle = '#2d3748';
      c.lineWidth = 2;
      c.fillRect(-22, -13, 40, 26);
      c.strokeRect(-22, -13, 40, 26);
      // Лобовое и заднее стёкла
      c.fillStyle = '#2b6cb0';
      c.fillRect(3, -10, 8, 20);
      c.fillRect(-19, -10, 5, 20);
      // Багажник и запаска
      c.strokeStyle = '#4a5568';
      c.lineWidth = 1.5;
      c.strokeRect(-13, -9, 14, 18);
      c.fillStyle = '#1a202c';
      c.beginPath();
      c.arc(-6, 0, 4.5, 0, Math.PI * 2);
      c.fill();
      // Жёлтый снегоотвал спереди
      c.fillStyle = '#f6c445';
      c.strokeStyle = '#975a16';
      c.lineWidth = 1.5;
      c.fillRect(18, -17, 7, 34);
      c.strokeRect(18, -17, 7, 34);
      // Фары / стопы
      c.fillStyle = '#ffe58f';
      c.fillRect(16, -11, 3, 5);
      c.fillRect(16, 6, 3, 5);
      c.fillStyle = '#f56565';
      c.fillRect(-23, -11, 2.5, 5);
      c.fillRect(-23, 6, 2.5, 5);
    }
    c.restore();
  }

  function renderNightLight(pal) {
    const sp = WorldMod.ensureSprites();
    const lw = Math.max(120, Math.floor(viewW * LIGHT_SCALE));
    const lh = Math.max(90, Math.floor(viewH * LIGHT_SCALE));
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
      lightCanvas.width = lw;
      lightCanvas.height = lh;
    }
    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.clearRect(0, 0, lw, lh);
    lightCtx.fillStyle = pal.nightAmbient;
    lightCtx.fillRect(0, 0, lw, lh);

    lightCtx.globalCompositeOperation = 'destination-out';
    const px = (player.x - cam.x + viewW / 2) * LIGHT_SCALE;
    const py = (player.y - cam.y + viewH / 2) * LIGHT_SCALE;

    // Ближний круг вокруг игрока
    if (sp && sp.glowWarm) {
      const r0 = 72 * LIGHT_SCALE;
      lightCtx.drawImage(sp.glowWarm, px - r0, py - r0, r0 * 2, r0 * 2);
    }

    // Конус фар / фонарика
    if (state.flashlightOn) {
      const veh = VEHICLES[state.vehicleIdx] || VEHICLES[0];
      const len = veh.beamLen * (0.65 + state.battery / 280) * LIGHT_SCALE;
      lightCtx.save();
      lightCtx.translate(px, py);
      lightCtx.rotate(player.angle);
      lightCtx.fillStyle = 'rgba(255,255,255,0.92)';
      lightCtx.beginPath();
      lightCtx.moveTo(0, 0);
      lightCtx.arc(0, 0, len, -veh.beamSpread, veh.beamSpread);
      lightCtx.closePath();
      lightCtx.fill();
      lightCtx.restore();
    }

    // Свет на Участке № 13 (фонарь столба 220В / бытовка / дом) + уличные фонари
    if ((state.upgrades.electric || state.upgrades.generator) && sp && sp.glowWarm) {
      const hx = (445 - cam.x + viewW / 2) * LIGHT_SCALE;
      const hy = (1470 - cam.y + viewH / 2) * LIGHT_SCALE;
      const hr = 165 * LIGHT_SCALE;
      lightCtx.drawImage(sp.glowWarm, hx - hr, hy - hr, hr * 2, hr * 2);
    } else if ((state.upgrades.house || state.upgrades.bytovka) && !state.blackout && sp && sp.glowWarm) {
      const hx = (455 - cam.x + viewW / 2) * LIGHT_SCALE;
      const hy = (1435 - cam.y + viewH / 2) * LIGHT_SCALE;
      const hr = 95 * LIGHT_SCALE;
      lightCtx.drawImage(sp.glowWarm, hx - hr, hy - hr, hr * 2, hr * 2);
    }
    if (!state.blackout && sp && sp.glowWarm) {
      const lamps = [[920, 1320], [1200, 1320], [1200, 1602], [640, 1320], [640, 1602]];
      for (let i = 0; i < lamps.length; i++) {
        const lx = (lamps[i][0] - cam.x + viewW / 2) * LIGHT_SCALE;
        const ly = (lamps[i][1] - cam.y + viewH / 2) * LIGHT_SCALE;
        const lr = 95 * LIGHT_SCALE;
        lightCtx.drawImage(sp.glowWarm, lx - lr, ly - lr, lr * 2, lr * 2);
      }
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(lightCanvas, 0, 0, lw, lh, 0, 0, viewW, viewH);

    // Светящиеся глаза чудищ поверх темноты!
    if (entities.monster) {
      const mx = entities.monster.x - cam.x + viewW / 2;
      const my = entities.monster.y - cam.y + viewH / 2;
      if (mx > -30 && mx < viewW + 30 && my > -30 && my < viewH + 30) {
        ctx.fillStyle = entities.monster.kind === 'chernyi' ? '#63b3ed' : '#ffae42';
        ctx.beginPath();
        ctx.arc(mx - 5, my - 3, 3.8, 0, Math.PI * 2);
        ctx.arc(mx + 5, my - 3, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function renderMinimap() {
    if (window.innerWidth <= 920) return;
    const mw = el.minimap.width, mh = el.minimap.height;
    const sx = mw / WorldMod.W, sy = mh / WorldMod.H;
    const pal = WorldMod.SEASONS[state.season] || WorldMod.SEASONS.summer;

    miniCtx.fillStyle = isNightMode() ? '#0d1519' : pal.grass;
    miniCtx.fillRect(0, 0, mw, mh);

    miniCtx.fillStyle = pal.water;
    miniCtx.fillRect(1260 * sx, 1110 * sy, 162 * sx, 120 * sy);
    miniCtx.beginPath();
    miniCtx.lineWidth = 4;
    miniCtx.strokeStyle = pal.water;
    for (let rx = 1000; rx <= WorldMod.W; rx += 120) {
      const x = rx * sx, y = WorldMod.riverCenterY(rx) * sy;
      if (rx === 1000) miniCtx.moveTo(x, y);
      else miniCtx.lineTo(x, y);
    }
    miniCtx.stroke();

    // Участок 13
    miniCtx.fillStyle = '#48bb78';
    miniCtx.fillRect(480 * sx, 1450 * sy, 6, 6);

    // Пожары на миникарте
    for (let i = 0; i < entities.fires.length; i++) {
      const f = entities.fires[i];
      miniCtx.fillStyle = '#ff6b35';
      miniCtx.beginPath();
      miniCtx.arc(f.x * sx, f.y * sy, 4, 0, Math.PI * 2);
      miniCtx.fill();
    }

    // Цель
    const mp = resolvePingPos();
    if (mp) {
      miniCtx.strokeStyle = pingTarget.urgent ? '#ff4d3b' : '#ffd454';
      miniCtx.lineWidth = 2;
      miniCtx.beginPath();
      miniCtx.arc(mp.x * sx, mp.y * sy, 5 + Math.sin(elapsed * 8) * 1.5, 0, Math.PI * 2);
      miniCtx.stroke();
    }

    // Игрок
    miniCtx.fillStyle = '#ffe28a';
    miniCtx.beginPath();
    miniCtx.arc(player.x * sx, player.y * sy, 3.5, 0, Math.PI * 2);
    miniCtx.fill();
  }

  function renderPortraitCam(dt) {
    if (speaker.specialTimer > 0) {
      speaker.specialTimer -= dt;
      speaker.frame = speaker.specialFrame;
    } else if (speaker.talkTimer > 0) {
      speaker.talkTimer -= dt;
      speaker.frame = Math.floor(elapsed * 6) % 2;
    } else {
      speaker.frame = 0;
    }

    const c = CAST[speaker.id] || CAST.dyadya_dima;
    const im = imgs[speaker.id];
    const fIdx = Math.min(c.frames - 1, Math.max(0, speaker.frame));
    camCtx.clearRect(0, 0, 112, 112);
    mobCamCtx.clearRect(0, 0, 64, 64);
    if (im && im.complete && im.naturalWidth > 0) {
      camCtx.drawImage(im, fIdx * 192, 0, 192, 192, 0, 0, 112, 112);
      mobCamCtx.drawImage(im, fIdx * 192, 0, 192, 192, 0, 0, 64, 64);
    }

    // Мини-портрет игрока в верхнем HUD
    const heroKey = state.heroGender === 'female' ? 'player_female' : 'player_male';
    const him = imgs[heroKey];
    if (him && him.complete && him.naturalWidth > 0) {
      let hf = 0;
      if (isNightMode()) hf = state.flashlightOn ? 3 : 2;
      else if (player.speed > 40 && state.vehicleIdx > 0) hf = 4;
      heroMiniCtx.clearRect(0, 0, 36, 36);
      heroMiniCtx.drawImage(him, hf * 192, 0, 192, 192, 0, 0, 36, 36);
    }
  }

  function renderStartPrevs() {
    const logoIm = imgs.logo;
    if (logoIm && logoIm.complete && logoIm.naturalWidth > 0) {
      const lc = el.logoCanvas.getContext('2d');
      const blinkOn = Math.floor(elapsed * 1.4) % 4 !== 1;
      const sy = blinkOn ? 0 : 360;
      lc.clearRect(0, 0, 520, 292);
      lc.drawImage(logoIm, 0, sy, 640, 360, 0, 0, 520, 292);
    }
    const drawPrev = (key, cnv) => {
      const im = imgs[key];
      if (im && im.complete && im.naturalWidth > 0) {
        const c = cnv.getContext('2d');
        const f = Math.floor(elapsed * 2.5) % 2;
        c.clearRect(0, 0, 96, 96);
        c.drawImage(im, f * 192, 0, 192, 192, 0, 0, 96, 96);
      }
    };
    drawPrev('player_male', el.pickMaleCam);
    drawPrev('player_female', el.pickFemaleCam);
  }

  // ==================== ОБНОВЛЕНИЕ HUD И МОДАЛОК ====================
  function updateHud() {
    el.hudRubles.textContent = `${state.rubles} ₽`;
    el.hudRdc.textContent = `${state.rdc} RDC`;

    const z = Math.round(state.zen);
    el.barZen.style.width = `${z}%`;
    el.valZen.textContent = `${z}%`;

    const isWin = state.season === 'winter';
    el.icoSec.textContent = isWin ? '🔥' : '🔋';
    const sv = Math.round(isWin ? state.heat : state.battery);
    el.barSec.style.width = `${sv}%`;
    el.valSec.textContent = `${sv}%`;

    const veh = VEHICLES[state.vehicleIdx] || VEHICLES[0];
    el.hudVehicle.textContent = `${veh.icon} ${veh.name}`;

    const pal = WorldMod.SEASONS[state.season] || WorldMod.SEASONS.summer;
    const statusTxt = state.blackout ? '⚡ БЛЭКАУТ ТП-63' : (isNightMode() ? 'Туман у Винокурки' : pal.name);
    el.signSub.textContent = `День ${state.day} · ${fmtTime(state.timeMin)} · ${statusTxt}`;

    const navPos = resolvePingPos();
    if (navPos && pingTarget) {
      const distM = Math.max(1, Math.round(Math.hypot(navPos.x - player.x, navPos.y - player.y) / 12));
      el.missionText.textContent = `${pingTarget.icon || '📍'} ${pingTarget.label}`;
      if (el.missionNav) el.missionNav.textContent = `🧭 ${distM} м`;
      if (el.missionToast) el.missionToast.classList.toggle('urgent', !!pingTarget.urgent);
    } else {
      const goals = getActiveGoals();
      if (goals.length) {
        const top = goals[0];
        const distM = Math.max(1, Math.round(Math.hypot(top.x - player.x, top.y - player.y) / 12));
        el.missionText.textContent = `${top.icon} ${top.label}`;
        if (el.missionNav) el.missionNav.textContent = `🧭 ${distM} м`;
        if (el.missionToast) el.missionToast.classList.toggle('urgent', !!top.urgent);
      } else {
        el.missionText.textContent = 'СНТ «Родничок» спокойно · Свободная прогулка';
        if (el.missionNav) el.missionNav.textContent = '🧭 Цель';
        if (el.missionToast) el.missionToast.classList.remove('urgent');
      }
    }
  }

  function openShop() {
    state.paused = true;
    el.shopRubles.textContent = `${state.rubles} ₽`;
    el.shopRdc.textContent = `${state.rdc} RDC`;
    el.shopRate.textContent = `1 RDC = ${state.rdcRate} ₽`;
    el.shopGrid.innerHTML = '';

    const upgradeNames = {};
    PLOT_UPGRADES.forEach(item => { upgradeNames[item.id] = item.name; });

    // Секция 1: Пошаговое обустройство Участка № 13 с иллюстрациями!
    const plotSec = document.createElement('div');
    plotSec.className = 'shop-section';
    const doneCount = PLOT_UPGRADES.filter(u => !!state.upgrades[u.id]).length;
    plotSec.innerHTML = `<div class="shop-sec-head"><h3>🏡 Обустройство Участка № 13</h3><span class="shop-progress">${doneCount} / ${PLOT_UPGRADES.length} этапов</span></div>`;
    const plotCards = document.createElement('div');
    plotCards.className = 'shop-cards-grid';

    PLOT_UPGRADES.forEach(u => {
      const owned = !!state.upgrades[u.id];
      const missingReq = (u.req || []).find(r => !state.upgrades[r]);
      const locked = !owned && !!missingReq;
      const actualCost = u.id === 'cleared'
        ? Math.max(40, (4 - (state.upgrades.clearedSteps || 0)) * 40)
        : u.cost;

      const card = document.createElement('div');
      card.className = 'shop-item' + (owned ? ' owned' : '') + (locked ? ' locked' : '');
      const statusBadge = owned
        ? '<span class="shop-badge done">Построено ✓</span>'
        : `<span class="shop-badge stage">${u.stage}</span>`;
      const reqNote = locked
        ? `<div class="shop-req">🔒 Сначала: ${upgradeNames[missingReq] || missingReq}</div>`
        : '';

      card.innerHTML = `
        <div class="shop-art-wrap">
          <img src="${u.img}" alt="${u.name}" loading="lazy" />
          ${statusBadge}
        </div>
        <div class="shop-body">
          <h4>${u.name}</h4>
          <p>${u.desc}</p>
          ${reqNote}
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = 'buy-btn';
      if (owned) {
        btn.textContent = u.id === 'cleared' ? 'Расчищено ✓' : 'Построено ✓';
        btn.disabled = true;
      } else if (locked) {
        btn.textContent = `Нужно: ${upgradeNames[missingReq] || 'предыдущий этап'}`;
        btn.disabled = true;
      } else {
        btn.textContent = u.id === 'cleared'
          ? `Нанять бригаду · ${actualCost} ₽`
          : `Построить · ${actualCost} ₽`;
        btn.disabled = state.rubles < actualCost;
        btn.addEventListener('click', () => {
          state.rubles -= actualCost;
          state.upgrades[u.id] = true;
          if (u.id === 'cleared') state.upgrades.clearedSteps = 4;
          if (u.id === 'beds' || u.id === 'orchard' || u.id === 'greenhouse') {
            harvestReady = true;
          }
          if (u.id === 'banya') {
            state.zen = 100;
            state.heat = 100;
          }
          if (u.id === 'house') {
            state.zen = Math.min(100, state.zen + 25);
          }
          state.rep += 12;
          AudioFX.playWeld();
          WorldMod.invalidate();
          WorldMod.buildCache(state.season, isNightMode(), state.upgrades);
          if (WorldMod.isBlocked(player.x, player.y, player.r)) {
            const safe = WorldMod.findSafePoint(player.x, player.y, player.r);
            player.x = safe.x;
            player.y = safe.y;
          }
          focusNextGoal(true);
          updateHud();
          openShop();
          saveGame();
        });
      }
      card.appendChild(btn);
      plotCards.appendChild(card);
    });
    plotSec.appendChild(plotCards);
    el.shopGrid.appendChild(plotSec);

    // Секция 2: Транспорт и гараж
    const vehSec = document.createElement('div');
    vehSec.className = 'shop-section';
    vehSec.innerHTML = '<div class="shop-sec-head"><h3>🚜 Гараж и дачная техника</h3><span class="shop-progress">Проходимость и фары</span></div>';
    const vehCards = document.createElement('div');
    vehCards.className = 'shop-cards-grid';

    VEHICLES.forEach((v, idx) => {
      const owned = idx <= state.vehicleIdx;
      const isActive = idx === state.vehicleIdx;
      const card = document.createElement('div');
      card.className = 'shop-item' + (owned ? ' owned' : '');
      const badge = isActive
        ? '<span class="shop-badge done">В гараже ★</span>'
        : (owned ? '<span class="shop-badge done">Пройдено ✓</span>' : '<span class="shop-badge stage">Техника</span>');

      card.innerHTML = `
        <div class="shop-art-wrap">
          <img src="${v.img}" alt="${v.name}" loading="lazy" />
          ${badge}
        </div>
        <div class="shop-body">
          <h4>${v.icon} ${v.name}</h4>
          <p>${v.desc}</p>
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = 'buy-btn';
      if (owned) {
        btn.textContent = isActive ? 'Используется ★' : 'Пройдено ✓';
        btn.disabled = true;
      } else {
        btn.textContent = `Купить · ${v.cost} ₽`;
        btn.disabled = state.rubles < v.cost || idx > state.vehicleIdx + 1;
        btn.addEventListener('click', () => {
          state.rubles -= v.cost;
          state.vehicleIdx = idx;
          AudioFX.playCoin();
          updateHud();
          openShop();
          saveGame();
        });
      }
      card.appendChild(btn);
      vehCards.appendChild(card);
    });
    vehSec.appendChild(vehCards);
    el.shopGrid.appendChild(vehSec);

    el.shopOverlay.classList.remove('hidden');
  }

  function openBestiary() {
    state.paused = true;
    el.bestiaryContent.innerHTML = '';

    const cards = [
      {
        title: state.bestiary.chernyi ? 'Чёрный дачник (СНЯТ!)' : 'Чёрный дачник (Уч. № 0)',
        img: 'assets/evidence/img_0214.jpg',
        desc: state.bestiary.chernyi
          ? 'Подтверждено! Бродит ночью по 8-й линии в плаще с керосинкой и ржавой лейкой.'
          : 'Байка старожилов. Подловите ночью в луч света на 8-й линии и нажмите [F]!'
      },
      {
        title: state.bestiary.chudishe ? 'Чудище Винокурки (СНЯТО!)' : 'Чудище реки Винокурки',
        img: 'assets/evidence/img_0219.jpg',
        desc: state.bestiary.chudishe
          ? 'Пойман в объектив у старой плотины! Крадёт ключи и кабачки, боится гудка Нивы.'
          : 'Ищите янтарные глаза в камышах у мостика через Винокурку и снимите на [F]!'
      },
      {
        title: `Тайна вывески: Р [${state.lettersFound.r ? '✓' : '?'}] · О [${state.lettersFound.o ? '✓' : '?'}]`,
        img: 'assets/evidence/img_0227.jpg',
        desc: `Репутация в СНТ: ${state.rep} · Снято ночных кадров: ${state.snappedPhotos}. Найдите буквы «Р» и «О» у Родника (Уч. 0) и плотины Винокурки!`
      }
    ];

    cards.forEach(c => {
      const div = document.createElement('div');
      div.className = 'best-card';
      div.innerHTML = `<img src="${c.img}" alt="${c.title}" /><h4>${c.title}</h4><p>${c.desc}</p>`;
      el.bestiaryContent.appendChild(div);
    });

    // Сводка 14 жителей чата
    const roster = document.createElement('div');
    roster.className = 'best-card';
    roster.innerHTML = `<h4>Соседи СНТ (9 главных + ${SECONDARY_CAST.length} в чате)</h4><p>${SECONDARY_CAST.map(s => `${s.name} (${s.plot})`).join(' · ')}</p>`;
    el.bestiaryContent.appendChild(roster);

    el.bestiaryOverlay.classList.remove('hidden');
  }

  function setSeason(sId) {
    if (!WorldMod.SEASONS[sId]) return;
    state.season = sId;
    applyThemeBody();
    const pal = WorldMod.SEASONS[sId];
    addChatMessage({
      charId: 'dyadya_dima',
      sender: CAST.dyadya_dima.name,
      text: `Наступил сезон: ${pal.icon} ${pal.name}! Следи за дорогами и погодой в «Родничке»!`,
      specialFrame: 1
    });
    saveGame();
  }

  // ==================== СОХРАНЕНИЕ ====================
  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ state, player: { x: player.x, y: player.y } }));
    } catch {}
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (d && d.state) {
        const baseUpgrades = Object.assign({}, state.upgrades);
        Object.assign(state, d.state);
        state.upgrades = Object.assign(baseUpgrades, d.state.upgrades || {});
        if (state.upgrades.generator && !state.upgrades.electric) {
          state.upgrades.electric = true;
        }
        if ((state.upgrades.house || state.upgrades.greenhouse || state.upgrades.well || state.upgrades.banya) && !state.upgrades.cleared) {
          state.upgrades.cleared = true;
          state.upgrades.clearedSteps = 4;
          if (state.upgrades.house) state.upgrades.bytovka = true;
          if (state.upgrades.greenhouse) state.upgrades.beds = true;
        }
        WorldMod.buildCache(state.season, isNightMode(), state.upgrades);
        if (d.player) {
          player.x = d.player.x;
          player.y = d.player.y;
          if (WorldMod.isBlocked(player.x, player.y, player.r)) {
            const safe = WorldMod.findSafePoint(player.x, player.y, player.r);
            player.x = safe.x;
            player.y = safe.y;
          }
        }
        return true;
      }
    } catch {}
    return false;
  }

  function startSession(resume) {
    if (resume) loadGame();
    state.started = true;
    state.paused = false;
    el.startOverlay.classList.add('hidden');
    AudioFX.unlock();
    AudioFX.setGameActive(true);
    applyThemeBody();
    updateHud();
    if (!pingTarget) {
      focusNextGoal(true);
    }

    if (el.chatFeed.children.length === 0) {
      const heroId = state.heroGender === 'female' ? 'player_female' : 'player_male';
      addChatMessage({
        charId: 'dyadya_dima',
        sender: CAST.dyadya_dima.name,
        text: 'С новосельем на 13-м! Участок 30 лет пустовал и зарос бурьяном — жми [E] на месте (раскорчевать 4 раза), а потом ставь бытовку, свет, забор и дом через [🏡 Магазин / B]!',
        landmarkId: 'plot13',
        specialFrame: 5
      });
      setTimeout(() => {
        addChatMessage({
          charId: heroId,
          sender: CAST[heroId].name,
          text: 'Понял, соседи! Топор в руках — сейчас расчистим 6 соток и отстроим усадьбу с нуля!',
          type: 'player'
        });
      }, 900);
    }
    saveGame();
  }

  // ==================== ЦИКЛ КАДРОВ И РЕСАЙЗ ====================
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const rect = el.stageWrap.getBoundingClientRect();
    viewW = Math.max(240, Math.floor(rect.width));
    viewH = Math.max(200, Math.floor(rect.height));
    el.canvas.width = Math.floor(viewW * dpr);
    el.canvas.height = Math.floor(viewH * dpr);
  }

  function closeMobileChat() {
    el.sidebar.classList.remove('open');
    el.sidebarBackdrop.classList.add('hidden');
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (ts - (lastFrameTs || ts)) / 1000));
    lastFrameTs = ts;
    elapsed += dt;

    if (!state.started) {
      renderStartPrevs();
      return;
    }

    if (!state.paused) {
      updatePlayer(dt);
      updateWorldSimulation(dt);
    }

    renderWorld();

    uiAccum += dt;
    if (uiAccum >= 0.16) {
      uiAccum = 0;
      updateHud();
    }

    miniAccum += dt;
    if (miniAccum >= 0.068) { // ~15 Hz
      miniAccum = 0;
      renderMinimap();
    }

    camAccum += dt;
    if (camAccum >= 0.05) { // ~20 Hz
      camAccum = 0;
      renderPortraitCam(0.05);
    }
  }

  // ==================== СОБЫТИЯ ВВОДА И КНОПОК ====================
  function bindEvents() {
    window.addEventListener('resize', resize);

    window.addEventListener('keydown', e => {
      keys[e.code] = true;
      if (e.code === 'KeyE' || e.code === 'Space') {
        if (state.started && !state.paused) {
          e.preventDefault();
          performAction();
        }
      } else if (e.code === 'KeyF') {
        if (state.started && !state.paused) triggerFlashOrSnap();
      } else if (e.code === 'KeyQ') {
        if (state.started && !state.paused) toggleManualNight();
      } else if (e.code === 'KeyB') {
        if (state.started) openShop();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (state.started) togglePause();
      }
    });

    window.addEventListener('keyup', e => {
      keys[e.code] = false;
    });

    // Тач-джойстик
    el.touchJoy.addEventListener('pointerdown', e => {
      joy.active = true;
      joy.pointerId = e.pointerId;
      el.touchJoy.setPointerCapture(e.pointerId);
      updateJoy(e);
    });
    el.touchJoy.addEventListener('pointermove', e => {
      if (joy.active && e.pointerId === joy.pointerId) updateJoy(e);
    });
    const endJoy = e => {
      if (joy.pointerId === e.pointerId) {
        joy.active = false;
        joy.dx = 0;
        joy.dy = 0;
        el.touchJoyKnob.style.transform = 'translate(0px, 0px)';
      }
    };
    el.touchJoy.addEventListener('pointerup', endJoy);
    el.touchJoy.addEventListener('pointercancel', endJoy);

    function updateJoy(e) {
      const r = el.touchJoy.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const maxR = r.width * 0.36;
      const dist = Math.hypot(dx, dy);
      const scale = dist > maxR ? maxR / dist : 1;
      joy.dx = (dx * scale) / maxR;
      joy.dy = (dy * scale) / maxR;
      el.touchJoyKnob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
    }

    $('btn-touch-act').addEventListener('click', performAction);
    $('btn-touch-flash').addEventListener('click', triggerFlashOrSnap);
    el.actionPrompt.addEventListener('click', performAction);

    // Выбор героя на старте
    $('pick-male').addEventListener('click', () => {
      state.heroGender = 'male';
      $('pick-male').classList.add('selected');
      $('pick-female').classList.remove('selected');
    });
    $('pick-female').addEventListener('click', () => {
      state.heroGender = 'female';
      $('pick-female').classList.add('selected');
      $('pick-male').classList.remove('selected');
    });

    $('btn-start-new').addEventListener('click', () => {
      localStorage.removeItem(SAVE_KEY);
      startSession(false);
    });
    el.btnContinue.addEventListener('click', () => startSession(true));

    // Верхние кнопки HUD
    function toggleManualNight() {
      state.manualNight = !state.manualNight;
      AudioFX.unlock();
      AudioFX.playSwitch(isNightMode());
      haptic(45);
      applyThemeBody();
      if (isNightMode() && !entities.monster) spawnNightLegend();
      updateHud();
    }
    $('btn-toggle-mode').addEventListener('click', toggleManualNight);
    el.hudSign.addEventListener('click', toggleManualNight);

    document.querySelectorAll('.s-pill').forEach(b => {
      b.addEventListener('click', () => setSeason(b.getAttribute('data-season')));
    });

    const cycleRadioTrack = () => {
      AudioFX.unlock();
      const tr = AudioFX.nextTrack();
      el.radioTrackName.textContent = tr.code;
      if (el.radioTrackSub) {
        el.radioTrackSub.innerHTML = `Волна <b id="radio-track-name">${tr.code}</b> · ${tr.name}`;
        el.radioTrackName = $('radio-track-name');
      }
      floatText(player.x, player.y - 26, `📻 ${tr.name}`, '#ffcf6e');
    };
    $('btn-audio-track').addEventListener('click', cycleRadioTrack);
    $('btn-mob-radio').addEventListener('click', cycleRadioTrack);
    el.btnRadioNext.addEventListener('click', cycleRadioTrack);

    el.btnRadioToggle.addEventListener('click', () => {
      AudioFX.unlock();
      const nextOn = !AudioFX.isMusic();
      AudioFX.setMusic(nextOn);
      el.btnRadioToggle.classList.toggle('on', nextOn);
      el.btnToggleMusic.textContent = `🎵 Музыка: ${nextOn ? 'ВКЛ' : 'ВЫКЛ'}`;
    });

    $('btn-shop').addEventListener('click', openShop);
    $('btn-hero-badge').addEventListener('click', openShop);
    $('btn-bestiary').addEventListener('click', openBestiary);

    $('btn-buy-rdc').addEventListener('click', () => {
      const cost = 5 * state.rdcRate;
      if (state.rubles >= cost) {
        state.rubles -= cost;
        state.rdc += 5;
        AudioFX.playCoin();
        openShop();
        saveGame();
      }
    });
    $('btn-sell-rdc').addEventListener('click', () => {
      if (state.rdc >= 5) {
        state.rdc -= 5;
        state.rubles += 5 * state.rdcRate;
        AudioFX.playCoin();
        openShop();
        saveGame();
      }
    });

    // Мобильный чат и мини-плашка
    const openMobileChat = () => {
      el.sidebar.classList.add('open');
      el.sidebarBackdrop.classList.remove('hidden');
      unreadCount = 0;
      el.chatUnread.classList.add('hidden');
    };
    $('btn-mobile-chat').addEventListener('click', openMobileChat);
    $('btn-mob-open-chat').addEventListener('click', openMobileChat);
    $('btn-close-chat').addEventListener('click', closeMobileChat);
    el.sidebarBackdrop.addEventListener('click', closeMobileChat);

    if (el.missionToast) {
      el.missionToast.addEventListener('click', () => {
        AudioFX.unlock();
        focusNextGoal(false);
      });
    }

    $('btn-ping-goal').addEventListener('click', () => {
      AudioFX.unlock();
      focusNextGoal(false);
      closeMobileChat();
    });

    $('btn-say-hi').addEventListener('click', () => {
      const heroId = state.heroGender === 'female' ? 'player_female' : 'player_male';
      addChatMessage({
        charId: heroId,
        sender: CAST[heroId].name,
        text: isNightMode() ? 'Кто-нибудь ещё видит свет у Винокурки?! Я иду проверять с фонарём!' : 'Всем доброго дня в СНТ «Родничок»! Отличной работы на грядках!',
        type: 'player',
        specialFrame: isNightMode() ? 3 : 1
      });
    });

    // Пауза и закрытие модалок
    function togglePause() {
      const anyOpen = ['shop-overlay', 'bestiary-overlay', 'photo-overlay', 'credits-overlay']
        .some(id => !$(id).classList.contains('hidden'));
      if (anyOpen) {
        ['shop-overlay', 'bestiary-overlay', 'photo-overlay', 'credits-overlay'].forEach(id => $(id).classList.add('hidden'));
        state.paused = false;
        return;
      }
      state.paused = !state.paused;
      el.pauseOverlay.classList.toggle('hidden', !state.paused);
    }

    $('btn-pause').addEventListener('click', togglePause);
    $('btn-resume').addEventListener('click', () => {
      state.paused = false;
      el.pauseOverlay.classList.add('hidden');
    });
    el.btnToggleSfx.addEventListener('click', () => {
      AudioFX.setSfx(!AudioFX.isSfx());
      el.btnToggleSfx.textContent = `🔊 Звуки: ${AudioFX.isSfx() ? 'ВКЛ' : 'ВЫКЛ'}`;
    });
    el.btnToggleMusic.addEventListener('click', () => {
      AudioFX.setMusic(!AudioFX.isMusic());
      el.btnToggleMusic.textContent = `🎵 Музыка: ${AudioFX.isMusic() ? 'ВКЛ' : 'ВЫКЛ'}`;
      el.btnRadioToggle.classList.toggle('on', AudioFX.isMusic());
    });

    $('btn-open-credits').addEventListener('click', () => el.creditsOverlay.classList.remove('hidden'));
    $('btn-pause-credits').addEventListener('click', () => el.creditsOverlay.classList.remove('hidden'));
    $('btn-reset-save').addEventListener('click', () => {
      localStorage.removeItem(SAVE_KEY);
      window.location.reload();
    });

    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-close');
        $(id).classList.add('hidden');
        if (state.started && el.pauseOverlay.classList.contains('hidden')) {
          state.paused = false;
        }
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        saveGame();
        AudioFX.onPause();
      } else {
        AudioFX.onResume();
      }
    });

    // Нативный Android-мост
    window.RODNICHOK_NATIVE = {
      onBackPressed() {
        const openModal = ['photo-overlay', 'credits-overlay', 'bestiary-overlay', 'shop-overlay', 'pause-overlay']
          .find(id => !$(id).classList.contains('hidden'));
        if (openModal) {
          $(openModal).classList.add('hidden');
          if (state.started) state.paused = false;
          return true;
        }
        if (el.sidebar.classList.contains('open')) {
          closeMobileChat();
          return true;
        }
        if (state.started) {
          state.paused = true;
          el.pauseOverlay.classList.remove('hidden');
          return true;
        }
        return false;
      },
      onAppPause() {
        saveGame();
        AudioFX.onPause();
      },
      onAppResume() {
        AudioFX.onResume();
      }
    };
  }

  // ==================== ИНИЦИАЛИЗАЦИЯ ====================
  WorldMod.onReady(() => {
    if (state.started) renderWorld();
  });
  bindEvents();
  resize();
  if (localStorage.getItem(SAVE_KEY)) {
    el.btnContinue.classList.remove('hidden');
  }
  applyThemeBody();
  requestAnimationFrame(loop);
})();
