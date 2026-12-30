'use strict';

(function () {
  const AudioFX = window.RODNICHOK.Audio;
  const WorldMod = window.RODNICHOK.World;

  const SAVE_KEY = 'rodnichok_save_v1';
  const VERSION = window.RODNICHOK_VERSION;
  const APP_VERSION = `${VERSION.label} · v${VERSION.versionName}`;
  const SETTINGS_KEY = 'rodnichok_settings_v1';
  const TIME_SPEEDS = [0.5, 1, 2, 4];
  const TRACK_AUTO_DAY = 0;
  const TRACK_AUTO_NIGHT = 2;

  // ==================== КАТАЛОГ ПЕРСОНАЖЕЙ (9 ГЛАВНЫХ + 2 ГЕРОЯ + 2 ЛЕГЕНДЫ + 14 ВТОРОСТЕПЕННЫХ) ====================
  const CAST = {
    player_male:   { name: 'Дачник (Вы)', role: 'Участок № 13 · Новосёл', sheet: 'assets/chars/player_male.jpg', frames: 6, color: '#48bb78' },
    player_female: { name: 'Дачница (Вы)', role: 'Участок № 13 · Новосёл', sheet: 'assets/chars/player_female.jpg', frames: 6, color: '#ecc94b' },
    vitalich:      { name: 'Председатель Виталич', role: 'Правление у КПП · Главный по взносам', sheet: 'assets/chars/vitalich.jpg', frames: 6, color: '#e53e3e' },
    dyadya_dima:   { name: 'Дядя Дима', role: '1-я линия · Уч. 7 · Старожил с 1992 г.', sheet: 'assets/chars/dyadya_dima.jpg?v=2', frames: 6, color: '#38a169' },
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

  // Придуманные контакты дачников (записаны в телефон так, как обычно записывают при знакомстве)
  const SECONDARY_CAST = [
    { id: 'sveta',    name: 'Светлана (уч. 29, ключи от ворот)',   plot: 'помогает в правлении, в курсе всех дел', ini: 'СВ', bg: '#2f855a' },
    { id: 'valera',   name: 'Валера уч.118 (инженер, с рулеткой)',  plot: '8-я линия, замеряет канавы и свет',     ini: 'ВЛ', bg: '#2b6cb0' },
    { id: 'denis',    name: 'Денис (44-й, шумная косилка)',         plot: '4-я линия, свой в доску',                ini: 'ДН', bg: '#319795' },
    { id: 'anatoliy', name: 'Анатолий Семёныч 63уч (яблоки/сидр)',  plot: 'угощает урожаем со старого сада',       ini: 'АС', bg: '#744210' },
    { id: 'anton',    name: 'Антон 31уч (перебирает моторы)',       plot: 'чинит всё, что тарахтит на бензине',     ini: 'АН', bg: '#9c4221' },
    { id: 'rafik',    name: 'Рафик (5-я линия, сварка и аргон)',    plot: 'варит баки для бани на совесть',         ini: 'РФ', bg: '#5a67d8' },
    { id: 'kirill',   name: 'Кирилл 84-й — кровля и желоба',        plot: 'вечно с лестницей и профилем',          ini: 'КР', bg: '#4a5568' },
    { id: 'katya',    name: 'Катя с 12-го (высокий рыжий пёс)',     plot: 'знает каждую собаку на массиве',        ini: 'КТ', bg: '#b83280' },
    { id: 'toma',     name: 'Тётя Тома уч.194 (кормит котов)',      plot: 'носит сухой корм к ПУХТО',               ini: 'ТТ', bg: '#d69e2e' },
    { id: 'dimon',    name: 'Димон «Эвакуатор» (трасса А-120)',     plot: 'первым предупреждает про засады ДПС',   ini: 'ДЭ', bg: '#276749' },
    { id: 'pasha',    name: 'Паша на белом универсале (уч. 77)',       plot: 'ездит через посёлок каждый день',       ini: 'ПЛ', bg: '#1e4e8c' },
    { id: 'oksana',   name: 'Оксана (156, рассада и торф)',         plot: 'возит перегной и биг-бэги с базы',      ini: 'ОК', bg: '#38a169' },
    { id: 'zoya',     name: 'Зоя Ивановна уч.38 (электричка 7:15)', plot: 'ходит на станцию пешком по утрам',      ini: 'ЗИ', bg: '#805ad5' },
    { id: 'marina',   name: 'Марина 6-я (такси/подбросить сумки)',  plot: 'всегда выручит до станции или КПП',     ini: 'МР', bg: '#dd6b20' },
    { id: 'mihalych', name: 'Михалыч 19уч (косит с 7 утра!!)',      plot: '2-я линия, бодрый сосед с триммером',   ini: 'МХ', bg: '#744210' },
    { id: 'alina',    name: 'Алина (уч. 88, с мощным фонарём)',     plot: '8-я у леса, всё замечает по ночам',     ini: 'АЛ', bg: '#285e61' },
    { id: 'sanya',    name: 'Саня-Рыбак (105, плотина и щука)',     plot: 'пропадает со спиннингом на Винокурке',  ini: 'СР', bg: '#2c5282' },
    { id: 'nikol',    name: 'Николаич (сторож на КПП, не спит)',    plot: 'открывает ворота и знает все номера',   ini: 'НК', bg: '#2b6cb0' },
    { id: 'maz',      name: 'Водитель грузовика (вывоз ПУХТО)',          plot: 'заезжает за контейнерами по графику',   ini: 'МЗ', bg: '#276749' },
    { id: 'vitya',    name: 'Витя (55-й, антенна на крыше, радио)', plot: 'ловит ночные помехи в эфире',           ini: 'ВТ', bg: '#4c51bf' },
    { id: 'ghost0',   name: 'Уч. № 0 (старый реестр 1992 г.)',      plot: 'заброшен в лесу за первой линией',      ini: '№0', bg: '#1a202c' }
  ];

  const SECONDARY_MAP = Object.create(null);
  SECONDARY_CAST.forEach(c => { SECONDARY_MAP[c.id] = c; });
  const RANDOM_NEIGHBOR_POOL = SECONDARY_CAST.filter(c => c.id !== 'ghost0' && c.id !== 'maz');

  function getContact(id) {
    return SECONDARY_MAP[id] || RANDOM_NEIGHBOR_POOL[Math.floor(Math.random() * RANDOM_NEIGHBOR_POOL.length)];
  }

  function pickRandomContact(excludeIds) {
    const pool = excludeIds && excludeIds.length
      ? RANDOM_NEIGHBOR_POOL.filter(c => !excludeIds.includes(c.id))
      : RANDOM_NEIGHBOR_POOL;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const EVIDENCE = {
    img_0214: { src: 'assets/evidence/img_0214.jpg', title: '📷 IMG_0214.jpg · 8-я линия (02:14)', cap: 'Алина (уч. 88): «Мужики, кто стоит в плаще с лейкой под фонарём у леса?!»' },
    img_0219: { src: 'assets/evidence/img_0219.jpg', title: '📷 IMG_0219.jpg · Мост Винокурки', cap: 'Саня-Рыбак (105): «ОНО утащило мой ключ на 17 в камыши у плотины!!»' },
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
      cost: 1250,
      desc: 'Мощный протектор берёт весеннюю распутицу и возит щебень по СНТ!'
    },
    {
      id: 'niva',
      name: 'Внедорожник с отвалом',
      icon: '🚙',
      img: 'assets/shop/niva.webp?v=8',
      speed: 272,
      mudPenalty: 0.96,
      snowPenalty: 0.95,
      beamLen: 360,
      beamSpread: 0.56,
      cost: 3400,
      desc: 'Дальний ксенон, отвал от зимних сугробов и гудок от лесной нечисти!'
    },
    {
      id: 'quad', name: 'Квадроцикл', icon: '🏞️', img: 'assets/shop/quad-bike.webp',
      speed: 245, mudPenalty: 0.94, snowPenalty: 0.84, beamLen: 285, beamSpread: 0.48,
      cost: 2800, desc: 'Четыре колеса для дачных дорог: хорошо проходит грязь и снег.'
    },
    {
      id: 'motorcycle', name: 'Мотоцикл', icon: '🏍️', img: 'assets/shop/motorcycle.webp',
      speed: 310, mudPenalty: 0.62, snowPenalty: 0.5, beamLen: 310, beamSpread: 0.38,
      cost: 2400, desc: 'Быстрый мотоцикл для сухой дороги; в распутицу и снег едет медленнее.'
    }
  ];

  const PLOT_UPGRADES = [
    {
      id: 'cleared',
      stage: 'Этап 1',
      name: 'Раскорчёвка участка',
      img: 'assets/shop/clearing.webp?v=7',
      desc: 'Срубить бурьян, выкорчевать старые пни и вывезти хлам. (Бесплатно: нажмите [E] 4 раза на участке!)',
      cost: 320
    },
    {
      id: 'bytovka',
      stage: 'Этап 2',
      name: 'Дачная бытовка',
      img: 'assets/shop/bytovka.webp?v=7',
      desc: 'Уютный деревянный вагончик с крылечком для ночёвки, чая и хранения лопаты (+Тепло зимой).',
      cost: 450,
      req: ['cleared']
    },
    {
      id: 'electric',
      stage: 'Этап 3',
      name: 'Электричество 220В',
      img: 'assets/shop/electric.webp?v=7',
      desc: 'Столб со щитком, кабель, тёплый уличный фонарь на участке и экономия батареи в блэкаут!',
      cost: 680,
      req: ['cleared']
    },
    {
      id: 'fence',
      stage: 'Этап 4',
      name: 'Забор и калитка «№ 13»',
      img: 'assets/shop/fence.webp?v=7',
      desc: 'Свежий штакетник с калиткой на кованых петлях и фонариком — защита двора и порядок.',
      cost: 780,
      req: ['cleared']
    },
    {
      id: 'beds',
      stage: 'Этап 5',
      name: 'Высокие грядки и рассада',
      img: 'assets/shop/beds.webp?v=7',
      desc: 'Ухоженные грядки с томатами, тыквой и кабачками — регулярный урожай (+65 ₽ за сбор)!',
      cost: 520,
      req: ['cleared']
    },
    {
      id: 'orchard',
      stage: 'Этап 6',
      name: 'Плодовый сад и кусты',
      img: 'assets/shop/orchard.webp?v=7',
      desc: 'Яблони с румяными яблоками и цветущие ягодные кусты (+55 ₽ к урожаю и +45 ₽ в день)!',
      cost: 950,
      req: ['cleared']
    },
    {
      id: 'house',
      stage: 'Этап 7',
      name: 'Большой дачный дом',
      img: 'assets/shop/house.webp?v=7',
      desc: 'Тёплый бревенчатый коттедж с верандой и печкой: держит Тепло зимой и даёт +25 Дзена!',
      cost: 2600,
      req: ['bytovka']
    },
    {
      id: 'greenhouse',
      stage: 'Этап 8',
      name: 'Теплица из поликарбоната',
      img: 'assets/shop/greenhouse.webp?v=7',
      desc: 'Спелые овощи круглый год, +110 ₽ к сбору и +120 ₽ пассивного дохода каждое утро!',
      cost: 1450,
      req: ['beds']
    },
    {
      id: 'well',
      stage: 'Этап 9',
      name: 'Колодец со срубом',
      img: 'assets/shop/well.webp?v=7',
      desc: 'Чистая вода прямо во дворе: полив грядок (+35 ₽ к урожаю) и быстрое умывание.',
      cost: 880,
      req: ['cleared']
    },
    {
      id: 'banya',
      stage: 'Этап 10',
      name: 'Русская дачная баня',
      img: 'assets/shop/banya.webp?v=7',
      desc: 'Настоящий сруб с парной и дровником — можно топить баньку [E] для 100% Дзена и Тепла!',
      cost: 3200,
      req: ['house']
    }
  ];

  const TOOLS_UPGRADES = [
    {
      id: 'trimmer',
      stage: 'Инструмент',
      name: 'Бензокоса',
      img: 'assets/shop/trimmer.webp?v=9',
      desc: 'Как у Дениса с 44-го — 5 лет пашет! Защита Дзена от триммера Михалыча и +25 ₽ к урожаю.',
      cost: 620
    },
    {
      id: 'powerbank',
      stage: 'Электрика',
      name: 'Станция «226 В» + Прожектор',
      img: 'assets/shop/powerbank.webp?v=9',
      desc: 'Заряжен к плановым отключениям электричества: вдвое экономит батарею и +35% к дальности луча!',
      cost: 780
    },
    {
      id: 'drainage',
      stage: 'Дренаж',
      name: 'Насос и водосточный жёлоб',
      img: 'assets/shop/drainage.webp?v=9',
      desc: 'Коричневый водосток и насос от потопов на Средней линии: +35 ₽ к урожаю и +60 ₽ в день!',
      cost: 980
    },
    {
      id: 'rdcfarm',
      stage: 'Крипта СНТ',
      name: 'Ферма RDC в сарае',
      img: 'assets/shop/rdcfarm.webp?v=9',
      desc: 'Тайный риг Коли в сарае: майнит +2 RDC каждое утро и поддерживает высокий курс биржи!',
      cost: 1850
    }
  ];

  const NEIGHBOR_ORDERS = [
    {
      id: 'apples',
      itemName: 'Ящики яблок и груш',
      sender: 'Анатолий Семёныч 63уч (яблоки/сидр)',
      ini: 'АС', bg: '#744210',
      askText: 'Соседи, доброго вечера! Если у кого есть лишние яблоки и груши — заберу с 4-й линии на сидр!',
      doneText: 'Вот это урожай!! Спасибо, сосед — варенья и сидра теперь до зимы хватит!',
      pickX: 500, pickY: 1495, pickPrompt: '[E] Собрать ящики яблок/груш на Уч. 13',
      dropX: 752, dropY: 1222, dropPrompt: '[E] Отдать яблоки Анатолию Семёнычу (+125 ₽)',
      reward: 125
    },
    {
      id: 'hose',
      itemName: 'Бензиновый шланг 15–20 см',
      sender: 'Антон 31уч (перебирает моторы)',
      ini: 'АН', bg: '#9c4221',
      askText: 'Народ, добрый день! Нет ли у кого куска бензошланга 15–20 см? Косилку перебираю, мой потрескался в хлам!',
      doneText: 'Выручил на все сто! Поставил шланг, мотор снова заурчал с пол-оборота!',
      pickX: 525, pickY: 720, pickPrompt: '[E] Взять кусок шланга в мастерской Кеши (Уч. 18)',
      dropX: 805, dropY: 720, dropPrompt: '[E] Занести бензошланг Антону на 3-ю линию (+115 ₽)',
      reward: 115
    },
    {
      id: 'banya_tank',
      itemName: 'Запаянный бак бани 80 л',
      sender: 'Рафик (5-я линия, сварка и аргон)',
      ini: 'РФ', bg: '#5a67d8',
      askText: 'Всем привет! Кто поможет доставить/запаять бак бани 80 л? На 6-й линии шов потёк!',
      doneText: 'Шов как заводской! Вечером заходите в баньку, с меня берёзовый веник!',
      pickX: 525, pickY: 720, pickPrompt: '[E] Запаять бак 80 л сваркой у Кеши (Уч. 18)',
      dropX: 1645, dropY: 720, dropPrompt: '[E] Доставить бак 80 л на 6-ю линию (+145 ₽)',
      reward: 145
    },
    {
      id: 'gutter',
      itemName: 'Водосточный жёлоб 1,5 м',
      sender: 'Кирилл 84-й — кровля и желоба',
      ini: 'КР', bg: '#4a5568',
      askText: 'У Магазина ждёт коричневый жёлоб полтора метра — кто подвезёт к 4-й линии?',
      doneText: 'Идеально состыковалось! Цвет один в один, выручили по-соседски!',
      pickX: 752, pickY: 1222, pickPrompt: '[E] Забрать жёлоб у Магазина',
      dropX: 1085, dropY: 720, dropPrompt: '[E] Привезти водосток Кириллу к 4-й (+120 ₽)',
      reward: 120
    },
    {
      id: 'strawberry',
      itemName: 'Усы клубники (8 шт.)',
      sender: 'Денис (44-й, шумная косилка)',
      ini: 'ДН', bg: '#319795',
      askText: 'Добрый вечер! Поделитесь усами клубники — нужно ровно 8 розеток к 18:40, пока въезжаю в ворота!',
      doneText: 'Отличные розеточки! Грядка на 44-м спасена, большое спасибо!',
      pickX: 500, pickY: 1495, pickPrompt: '[E] Накопать 8 усов клубники на Уч. 13',
      dropX: 1085, dropY: 720, dropPrompt: '[E] Передать усы клубники Денису на 44-й (+95 ₽)',
      reward: 95
    },
    {
      id: 'peat',
      itemName: 'Биг-бэг торфа с базы',
      sender: 'Оксана (156, рассада и торф)',
      ini: 'ОК', bg: '#38a169',
      askText: 'Соседи, привезли биг-бэг торфа к КПП А-120 — помогите дотащить до грядок на 2-ю линию!',
      doneText: 'Вот это доставка! Прям от шлагбаума к грядкам — огромный плюс к карме!',
      pickX: 1200, pickY: 1760, pickPrompt: '[E] Забрать биг-бэг торфа у КПП А-120',
      dropX: 775, dropY: 976, dropPrompt: '[E] Завезти торф Оксане на 2-ю линию (+135 ₽)',
      reward: 135
    },
    {
      id: 'trimmer_line',
      itemName: 'Леска 2,4 мм для триммера',
      sender: 'Михалыч 19уч (косит с 7 утра!!)',
      ini: 'МХ', bg: '#744210',
      askText: 'Сосед, выручай! Оборвалась леска на бензотриммере у крыльца — прихвати катушку от Магазина на Уч. 19!',
      doneText: 'Вооот спасибо, сосед!! Поставлю новую леску и до обеда шуметь не буду!',
      pickX: 752, pickY: 1222, pickPrompt: '[E] Взять катушку лески у Магазина для Михалыча',
      dropX: 500, dropY: 976, dropPrompt: '[E] Отдать леску Михалычу у крыльца Уч. 19 (+115 ₽)',
      reward: 115
    }
  ];

  // Каждое сезонное поручение — последовательность конкретных действий, а не реальные платежи.
  const SEASONAL_QUESTS = {
    winter: {
      title: 'Топим печь Бабы Зины', icon: '🔥', reward: 145, charId: 'baba_zina',
      intro: 'Сосед, мороз крепчает! Принеси дрова от магазина и помоги затопить мою печь на 7-й линии.',
      done: 'Ой, спасибо, милок! Печка разгорелась, теперь дома и котам тепло!',
      steps: [
        { x: 752, y: 1222, label: 'Взять дрова у магазина', action: 'Взять дрова для Бабы Зины' },
        { x: 1925, y: 976, label: 'Затопить печь на 7-й линии', action: 'Затопить печь Бабы Зины' }
      ]
    },
    autumn: {
      title: 'Заготовка дров на зиму', icon: '🪵', reward: 130, charId: 'kesha',
      intro: 'Осень! Помоги заготовить дрова: забери чурбаки у моей мастерской и сложи поленницу у Михалыча.',
      done: 'Поленница готова, теперь Михалычу зима не страшна! Спасибо, сосед!',
      steps: [
        { x: 525, y: 720, label: 'Заготовить дрова у Кеши', action: 'Наколоть и забрать дрова' },
        { x: 500, y: 976, label: 'Сложить дрова у Михалыча', action: 'Сложить дрова в поленницу' }
      ]
    },
    summer: {
      title: 'Помощь председателю со взносами', icon: '📋', reward: 160, charId: 'vitalich',
      intro: 'Сосед, помоги правлению собрать задолженности по взносам: зайди к Коле и Андрею, потом принеси ведомость в правление.',
      done: 'Спасибо! Ведомость и собранные взносы переданы в правление. Порядок в СНТ!',
      steps: [
        { x: 1085, y: 720, label: 'Зайти к Коле за взносом', action: 'Получить взнос у Коли' },
        { x: 1645, y: 720, label: 'Зайти к Андрею за взносом', action: 'Получить взнос у Андрея' },
        { x: 1061, y: 1222, label: 'Передать взносы в правление', action: 'Сдать взносы и ведомость председателю' }
      ]
    }
  };

  function currentSeasonalStep() {
    const q = state.seasonalQuest;
    const def = q && SEASONAL_QUESTS[q.kind];
    return def && Number.isInteger(q.step) ? def.steps[q.step] || null : null;
  }

  function postSeasonalQuest(restored) {
    const q = state.seasonalQuest;
    const step = currentSeasonalStep();
    if (!step) return;
    const def = SEASONAL_QUESTS[q.kind];
    addChatMessage({
      charId: def.charId, sender: CAST[def.charId].name,
      text: restored ? `Напоминаю: ${def.title}. Текущий этап: ${step.label}.` : def.intro,
      target: { x: step.x, y: step.y, label: step.label, tagLabel: `${def.icon} ${step.label}`,
        icon: def.icon, taskKind: 'seasonal', questRef: q, doneLabel: '✓ Поручение выполнено' }
    });
  }

  function startSeasonalQuest(kind) {
    if (state.seasonalQuest || !SEASONAL_QUESTS[kind] || state.seasonalLastStarted[kind] === state.day) return false;
    state.seasonalQuest = { kind, step: 0 };
    state.seasonalLastStarted[kind] = state.day;
    const def = SEASONAL_QUESTS[kind];
    const step = def.steps[0];
    postSeasonalQuest(false);
    if (!pingTarget || !pingTarget.urgent) setPing(step.x, step.y, step.label, 240, def.icon, null, false, { taskKind: 'seasonal' });
    saveGame();
    return true;
  }

  // ==================== РЕСУРСЫ ИЗОБРАЖЕНИЙ (ПРИОРИТЕТ: СТАРТ → КАРТА → СОСЕДИ) ====================
  const imgs = {};
  let restPreloaded = false;
  let castPreloaded = false;
  function loadImg(key, src, onLoad) {
    if (imgs[key]) return imgs[key];
    const im = new Image();
    if (onLoad) im.onload = onLoad;
    im.src = src;
    imgs[key] = im;
    return im;
  }
  function preloadCastAssets() {
    if (castPreloaded) return;
    castPreloaded = true;
    if (CAST.dyadya_dima) loadImg('dyadya_dima', CAST.dyadya_dima.sheet);
    Object.keys(CAST).forEach(k => loadImg(k, CAST[k].sheet));
  }
  function preloadRestAssets() {
    if (restPreloaded) return;
    restPreloaded = true;
    if (WorldMod && typeof WorldMod.whenReady === 'function') {
      WorldMod.whenReady(preloadCastAssets);
    } else if (WorldMod && typeof WorldMod.startPreload === 'function') {
      WorldMod.startPreload();
    }
    setTimeout(preloadCastAssets, 1100);
  }
  loadImg('logo', 'assets/logo-sheet.webp?v=15', () => {
    renderStartPrevs(true);
    preloadRestAssets();
  });
  loadImg('player_male', CAST.player_male.sheet, () => renderStartPrevs(true));
  loadImg('player_female', CAST.player_female.sheet, () => renderStartPrevs(true));
  setTimeout(preloadRestAssets, 250);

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
    btnTimeSlower: $('btn-time-slower'),
    btnTimeSpeed: $('btn-time-speed'),
    btnTimeFaster: $('btn-time-faster'),
    appVersionTag: $('app-version-tag'),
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
    rubles: 120,
    rdc: 2,
    rdcRate: 35,
    zen: 90,
    heat: 92,
    battery: 100,
    rep: 15,
    vehicleIdx: 0,
    ownedVehicles: [true, false, false, false, false],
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
    tools: {
      trimmer: false,
      powerbank: false,
      drainage: false,
      rdcfarm: false
    },
    blackout: false,
    manualNight: false,
    manualDay: false,
    flashlightOn: true,
    lettersFound: { r: false, o: false, springKey: false },
    bestiary: { chernyi: false, chudishe: false },
    story: { blackDachnik: 0, vinokurka: 0 },
    stats: { ordersDone: 0, floodsCleared: 0, petsSaved: 0, firesPutOut: 0, dpsChecked: 0, fishCaught: 0 },
    activeOrder: null,
    seasonalQuest: null,
    seasonalLastStarted: {},
    snappedPhotos: 0,
    extraPlot: { owned: false, greenhouse: false, cooldown: 0 },
    territory: { owned: {} },
    springPlot: { cleared: false, cooldown: 0 },
    plotHarvest: {},
    economy: { earned: 0 },
    errands: { active: null, completed: {}, total: 0 },
    loans: { mortgage: null, auto: null },
    kvass: { device: false, wort: 0, sugar: 0, yeast: 0, remaining: 0, stock: 0 },
    flagpole: { built: false, owned: {}, selected: '' },
    plotFlagpoles: {},
    festivals: { preview: '', claims: {} },
    homestead: { nextFeeDay: 6, debt: 0, damage: false, animal: null, lastVisitDay: 0, pet: null, kennel: false, toys: false },
    expansion: { fertilizer: false, pickaxe: false, coal: 0, mined: 0, mineStage: 0, mushroomsDay: -1, mushroomMask: 0, berriesDay: -1, berryMask: 0, delivery: 0, lastDeliveryDay: -1, roadWarnings: 0, gazebo: false, gardenLights: false, gnomes: false, swing: false, basket: false, betterPickaxe: false, forge: false, irrigation: false, nivaUpgrade: false, trailer: false, boating: false, garland: false, garlandOn: true }
  };

  const EXPANSION_DEFAULTS = { fertilizer: false, pickaxe: false, coal: 0, mined: 0, mineStage: 0, mushroomsDay: -1, mushroomMask: 0, berriesDay: -1, berryMask: 0, delivery: 0, lastDeliveryDay: -1, roadWarnings: 0, gazebo: false, gardenLights: false, gnomes: false, swing: false, basket: false, betterPickaxe: false, forge: false, irrigation: false, nivaUpgrade: false, trailer: false, boating: false, garland: false, garlandOn: true };
  // Никаких сетевых календарей: фиксированные даты по локальным часам устройства.
  const EXTRA_PLOT = { x: 1060, y: 900 };
  // Грядки в стороне от колодца: кнопка действия не перекрывает сюжет и воду.
  const SPRING_GARDEN = { x: 620, y: 390 };
  const SPECIAL_PLOT_ID = '3_nb';
  const LAND_PRICE_FACTOR = 1.7;
  const LAND_DAILY_INCOME = 100;
  const KVASS_BATCH_TIME = 60, KVASS_BATCH_SIZE = 3, KVASS_CAPACITY = 9, KVASS_SELL_PRICE = 100;
  const KVASS_SUPPLIES = [
    { id: 'wort', name: 'Квасное сусло', price: 50 },
    { id: 'sugar', name: 'Сахар', price: 30 },
    { id: 'yeast', name: 'Дрожжи', price: 20 }
  ];
  // Идентификаторы сохранены для совместимости старых покупок; названия нейтральны.
  const FLAGS = [
    { id: 'russia', name: 'Россия', group: 'Государственные и тематические', cost: 200, colors: ['#ffffff', '#1645a2', '#d72c31'] },
    { id: 'andreevsky', name: 'Андреевский флаг', group: 'Государственные и тематические', cost: 200, kind: 'saltire' },
    { id: 'vdv', name: 'ВДВ', group: 'Государственные и тематические', cost: 200, kind: 'airborne' },
    { id: 'pirate', name: 'Весёлый Роджер', group: 'Государственные и тематические', cost: 200, kind: 'pirate' },
    { id: 'football', name: 'Футбол', group: 'Государственные и тематические', cost: 180, kind: 'football' },
    { id: 'zenit', name: 'Голубой · белый · синий', group: 'Футбольные цвета', cost: 250, colors: ['#5eb4e5', '#ffffff', '#2268a0'] },
    { id: 'spartak', name: 'Красный · белый', group: 'Футбольные цвета', cost: 250, colors: ['#d4202a', '#ffffff', '#d4202a'] },
    { id: 'cska', name: 'Красный · синий', group: 'Футбольные цвета', cost: 250, colors: ['#cf2432', '#184996'], vertical: true },
    { id: 'loko', name: 'Зелёный · красный', group: 'Футбольные цвета', cost: 250, colors: ['#16814b', '#d82432'], vertical: true },
    { id: 'dinamo', name: 'Белый · синий', group: 'Футбольные цвета', cost: 250, colors: ['#ffffff', '#1d61af', '#ffffff'] },
    { id: 'krasnodar', name: 'Зелёный · чёрный', group: 'Футбольные цвета', cost: 250, colors: ['#1a7b50', '#18231e'], vertical: true },
    { id: 'rubin', name: 'Бордовый · зелёный', group: 'Футбольные цвета', cost: 250, colors: ['#861d32', '#20543d'], vertical: true },
    { id: 'rostov', name: 'Фиолетовый · белый', group: 'Футбольные цвета', cost: 250, colors: ['#833e9e', '#ffffff'] },
    { id: 'krylia', name: 'Бело-голубой', group: 'Футбольные цвета', cost: 250, colors: ['#ffffff', '#91d6ee', '#318bc3'] },
    { id: 'akhmat', name: 'Зелёный · белый', group: 'Футбольные цвета', cost: 250, colors: ['#158254', '#ffffff', '#158254'] },
    { id: 'newyear', name: 'Новый год', group: 'Праздничные', cost: 180, kind: 'newyear' },
    { id: 'spring', name: 'Весенний праздник', group: 'Праздничные', cost: 180, kind: 'spring' },
    { id: 'victory', name: 'День Победы', group: 'Праздничные', cost: 180, kind: 'victory' }
  ];
  const FLAGPOLE_PRICE = 900;
  let landCatalogOpen = false, flagCatalogOpen = false;
  let selectedFlagPlot = 'home13';

  // Один и тот же рисунок в каталоге и на участке; без сетевых изображений.
  function drawFlag(c, flag, x, y, w, h) {
    c.save(); c.translate(x, y); c.scale(w / 72, h / 48);
    c.beginPath(); c.rect(0, 0, 72, 48); c.clip();
    if (flag.colors) {
      flag.colors.forEach((color, i) => {
        c.fillStyle = color;
        if (flag.vertical) c.fillRect(72 * i / flag.colors.length, 0, 72 / flag.colors.length + 0.5, 48);
        else c.fillRect(0, 48 * i / flag.colors.length, 72, 48 / flag.colors.length + 0.5);
      });
    } else {
      c.fillStyle = flag.kind === 'pirate' ? '#171b21' : flag.kind === 'airborne' ? '#3d98d4' : flag.kind === 'newyear' ? '#235a47' : flag.kind === 'victory' ? '#c92d31' : '#f9f8f0';
      c.fillRect(0, 0, 72, 48);
      if (flag.kind === 'saltire') {
        c.strokeStyle = '#1960aa'; c.lineWidth = 7; c.beginPath();
        c.moveTo(0, 0); c.lineTo(72, 48); c.moveTo(72, 0); c.lineTo(0, 48); c.stroke();
      } else if (flag.kind === 'airborne') {
        c.fillStyle = '#4a9c50'; c.fillRect(0, 32, 72, 16);
        c.fillStyle = '#fff9d3'; c.beginPath(); c.arc(36, 16, 10, Math.PI, 0); c.closePath(); c.fill();
        c.strokeStyle = '#fff9d3'; c.lineWidth = 1.5; c.beginPath();
        c.moveTo(26, 16); c.lineTo(36, 29); c.lineTo(46, 16); c.moveTo(36, 16); c.lineTo(36, 29); c.stroke();
      } else if (flag.kind === 'pirate') {
        c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath();
        c.moveTo(23, 30); c.lineTo(49, 42); c.moveTo(49, 30); c.lineTo(23, 42); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(36, 19, 10, 0, Math.PI * 2); c.fill(); c.fillRect(30, 25, 12, 6);
        c.fillStyle = '#171b21'; c.beginPath(); c.arc(32, 19, 2.2, 0, Math.PI * 2); c.arc(40, 19, 2.2, 0, Math.PI * 2); c.fill();
      } else if (flag.kind === 'football') {
        c.fillStyle = '#2e8a4d'; c.fillRect(0, 0, 72, 48);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(36, 24, 13, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#202a28'; c.beginPath(); c.arc(36, 24, 5, 0, Math.PI * 2); c.fill();
      } else {
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 26px sans-serif';
        c.fillStyle = flag.kind === 'spring' ? '#db6087' : '#fff3a8';
        c.fillText(flag.kind === 'newyear' ? '✦' : flag.kind === 'victory' ? '★' : '✿', 36, 25);
      }
    }
    c.strokeStyle = 'rgba(35,45,38,0.65)'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, 71, 47); c.restore();
  }

  // Считаем только новые доходы после обновления; остаток, покупки и обмен RDC не доход.
  function earnRubles(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.rubles += amount;
    state.economy.earned += amount;
  }
  function priceLevel() { return [20000, 60000, 150000, 300000, 600000].filter(n => state.economy.earned >= n).length; }
  function shopPrice(base) { return Math.round(base * (1 + priceLevel() * 0.1) / 10) * 10; }
  function gardenPoint(lot) { return WorldMod.findSafePoint(lot.x, lot.y, 16); }
  function plotGarden(lot) { return lot.id !== SPECIAL_PLOT_ID && lot.id !== 'spring0'; }

  function plotOwned(plot) { return plot.id === SPECIAL_PLOT_ID ? !!state.extraPlot.owned : !!state.territory.owned[plot.id]; }
  function ownedPlotCount() { return WorldMod.PURCHASABLE_PLOTS.filter(plotOwned).length; }
  function nextPlotPrice() {
    let price = 5000;
    for (let i = 0; i < ownedPlotCount(); i++) price = Math.round(price * LAND_PRICE_FACTOR / 100) * 100;
    return price;
  }
  function money(amount) { return Math.round(amount).toLocaleString('ru-RU'); }
  function grantPlot(plot) {
    if (plot.id === SPECIAL_PLOT_ID) { state.extraPlot.owned = true; state.extraPlot.cooldown = 0; }
    else state.territory.owned[plot.id] = true;
    newChat(`Виталич: ${plot.name} теперь ваш! Соседи остаются в своих домах.`);
  }
  function buyPlot(plot) {
    const price = nextPlotPrice();
    if (!state.upgrades.cleared || plotOwned(plot) || state.rubles < price) return false;
    state.rubles -= price; grantPlot(plot);
    updateHud(); saveGame(); return true;
  }

  // Условное кредитование только в игровых рублях, без внешних сервисов.
  function creditProfile() {
    const count = value => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    const completed = count(state.stats.ordersDone) + count(state.stats.seasonalDone) + count(state.stats.firesPutOut) + count(state.stats.floodsCleared) + count(state.stats.petsSaved) + count(state.errands.total);
    const property = ownedPlotCount() * 2 + PLOT_UPGRADES.filter(u => u.id !== 'cleared' && state.upgrades[u.id]).length + state.ownedVehicles.slice(1).filter(Boolean).length;
    const score = completed + property;
    if (score >= 15) return { score, down: 10, rate: 8, wait: 20 };
    if (score >= 5) return { score, down: 15, rate: 14, wait: 40 };
    return { score, down: 20, rate: 20, wait: 60 };
  }
  function creditTarget(type, id) {
    if (type === 'mortgage' && id === 'house') {
      const item = PLOT_UPGRADES.find(u => u.id === 'house');
      return { name: item.name, price: shopPrice(item.cost), available: !state.upgrades.house && !!state.upgrades.bytovka };
    }
    if (type === 'mortgage') {
      const lot = WorldMod.PURCHASABLE_PLOTS.find(p => p.id === id);
      return lot ? { name: lot.name, price: nextPlotPrice(), available: !!state.upgrades.cleared && !plotOwned(lot), lot } : null;
    }
    if (type === 'auto') {
      const idx = VEHICLES.findIndex(v => v.id === id);
      if (idx <= 0) return null;
      return { name: VEHICLES[idx].name, price: shopPrice(VEHICLES[idx].cost), available: !state.ownedVehicles[idx] && (idx !== 2 || !!state.ownedVehicles[1]), idx };
    }
    return null;
  }
  function creditOffer(type, loan) {
    const target = creditTarget(type, loan.target);
    if (!target || !target.available) return null;
    const down = Math.ceil(target.price * loan.down / 100);
    const principal = target.price - down;
    const balance = Math.ceil(principal * (100 + loan.rate) / 100);
    return { ...target, down, balance, payment: Math.ceil(balance / 6) };
  }
  function creditGrant(type, loan, offer) {
    if (type === 'mortgage' && loan.target === 'house') {
      state.upgrades.house = true; state.zen = Math.min(100, state.zen + 25); state.rep += 12;
      WorldMod.invalidate();
      if (!expansion().boating && WorldMod.isBlocked(player.x, player.y, player.r)) {
        const safe = WorldMod.findSafePoint(player.x, player.y, player.r); player.x = safe.x; player.y = safe.y;
      }
      focusNextGoal(true);
    } else if (type === 'mortgage') grantPlot(offer.lot);
    else { state.ownedVehicles[offer.idx] = true; state.vehicleIdx = offer.idx; }
  }
  function creditTick(dt) {
    for (const type of ['mortgage', 'auto']) {
      const loan = state.loans[type];
      if (!loan || loan.status !== 'review') continue;
      loan.wait = Math.max(0, loan.wait - dt);
      if (loan.wait === 0) {
        loan.status = 'approved';
        newChat(`${type === 'mortgage' ? 'Ипотека' : 'Автокредит'}: заявка одобрена. Условия и оформление — в разделе «Кредиты».`);
        saveGame();
      }
    }
  }
  function creditNewDay() {
    // После начисления дохода и взносов; ипотека списывается первой.
    for (const type of ['mortgage', 'auto']) {
      const loan = state.loans[type];
      if (!loan || loan.status !== 'active' || state.day < loan.nextDay) continue;
      const due = Math.min(loan.balance, loan.overdue + loan.payment);
      const paid = Math.min(due, Math.max(0, Math.floor(state.rubles)));
      state.rubles -= paid; loan.balance -= paid; loan.overdue = due - paid; loan.nextDay = state.day + 1;
      if (loan.balance <= 0) { state.loans[type] = null; newChat(`${type === 'mortgage' ? 'Ипотека' : 'Автокредит'} погашен!`); }
      else if (loan.overdue > 0) newChat(`Платёж по кредиту: оплачено ${money(paid)} ₽, просрочено ${money(loan.overdue)} ₽. Пени нет.`);
    }
  }

  const FESTIVALS = [
    { id: 'newyear', name: 'Новый год', dates: '31 декабря, 1–6 и 8 января', icon: '🎄' },
    { id: 'christmas', name: 'Рождество Христово', dates: '7 января', icon: '⭐' },
    { id: 'defender', name: 'День защитника Отечества', dates: '23 февраля', icon: '🎖️' },
    { id: 'womens', name: 'Международный женский день', dates: '8 марта', icon: '🌷' },
    { id: 'spring', name: 'Праздник Весны и Труда', dates: '1 мая', icon: '🌿' },
    { id: 'victory', name: 'День Победы', dates: '9 мая', icon: '🌹' },
    { id: 'russia', name: 'День России', dates: '12 июня', icon: '🇷🇺' },
    { id: 'unity', name: 'День народного единства', dates: '4 ноября', icon: '🤝' }
  ];
  function realFestival(date = new Date()) {
    const m = date.getMonth() + 1, d = date.getDate();
    let id = '';
    if (m === 12 && d === 31) id = 'newyear';
    else if (m === 1 && d === 7) id = 'christmas';
    else if (m === 1 && d >= 1 && d <= 8) id = 'newyear';
    else if (m === 2 && d === 23) id = 'defender';
    else if (m === 3 && d === 8) id = 'womens';
    else if (m === 5 && d === 1) id = 'spring';
    else if (m === 5 && d === 9) id = 'victory';
    else if (m === 6 && d === 12) id = 'russia';
    else if (m === 11 && d === 4) id = 'unity';
    return FESTIVALS.find(f => f.id === id) || null;
  }
  function festivalYear(festival, date = new Date()) {
    return date.getFullYear() + (festival && festival.id === 'newyear' && date.getMonth() === 11 && date.getDate() === 31 ? 1 : 0);
  }
  function claimFestival() {
    const current = realFestival();
    if (!current) return false;
    const year = festivalYear(current);
    if ((state.festivals.claims[current.id] || 0) >= year) return false;
    state.festivals.claims[current.id] = year; earnRubles(150);
    newChat(`Соседи поздравляют: ${current.name}! Праздничный подарок +150 ₽.`);
    AudioFX.playCoin(); updateHud(); saveGame(); return true;
  }
  function displayedFestival() {
    return FESTIVALS.find(f => f.id === state.festivals.preview) || realFestival();
  }
  const DOG_BREEDS = {
    mongrel: { name: 'Дворняга', icon: '🐕', cost: 800, guard: 0.8 },
    shepherd: { name: 'Овчарка', icon: '🐕‍🦺', cost: 1800, guard: 0.95 },
    corgi: { name: 'Корги', icon: '🐶', cost: 1500, guard: 0.7 }
  };
  const WILD_ANIMALS = {
    hare: { name: 'Заяц', icon: '🐇' },
    fox: { name: 'Лиса', icon: '🦊' },
    boar: { name: 'Кабан', icon: '🐗' }
  };
  const HOME_POINT = { x: 505, y: 1545 };
  const KENNEL_POINT = { x: 414, y: 1540 };
  const TOY_POINT = { x: 585, y: 1540 };
  function homesteadDefaults(day) {
    return { nextFeeDay: Math.max(1, day || 1) + 5, debt: 0, damage: false, animal: null, lastVisitDay: 0, pet: null, kennel: false, toys: false };
  }
  function wildX(animal) { return 690 - Math.min(1, (25 - animal.remaining) / 20) * 90; }
  function petAtHome(pet) { return pet && Math.hypot(pet.x - HOME_POINT.x, pet.y - HOME_POINT.y) < 155; }
  function notifyHomestead(text) { newChat(text); }
  function clearWild(message) {
    state.homestead.animal = null;
    clearPingIfAt(630, 1550, 5, '🐾');
    notifyHomestead(message);
    saveGame();
  }
  function updateHomestead(wDt) {
    const h = state.homestead, p = h.pet;
    if (p) {
      const target = p.follow && !expansion().boating ? { x: player.x - 30, y: player.y + 15 } : HOME_POINT;
      const dx = target.x - p.x, dy = target.y - p.y, distance = Math.hypot(dx, dy);
      if (distance > 4) {
        const step = Math.min(distance, 100 * wDt);
        // Питомец следует за хозяином как спутник; на лодку не садится.
        p.x += dx / distance * step; p.y += dy / distance * step;
      }
      if (petAtHome(p)) p.rest = Math.min(100, p.rest + (h.kennel ? 0.12 : 0.04) * wDt);
      p.mood = Math.max(0, p.mood - 0.008 * wDt);
    }
    const animal = h.animal;
    if (!animal) return;
    animal.remaining -= wDt;
    if (!animal.guardTried && animal.remaining <= 20) {
      animal.guardTried = true;
      if (p && petAtHome(p) && p.rest >= 35 && p.mood >= 35) {
        p.rest = Math.max(0, p.rest - 18);
        AudioFX.playBark();
        floatText(p.x, p.y - 30, 'Гав-гав!', '#ffe28a');
        if (Math.random() < DOG_BREEDS[p.breed].guard) {
          clearWild(`${p.name}: гав-гав! Питомец отпугнул зверя и защитил урожай.`); return;
        }
        notifyHomestead(`${p.name} лает, но зверь пока не ушёл. Можно прогнать его действием!`);
      }
      saveGame();
    }
    if (animal.remaining <= 0) {
      h.damage = true;
      clearWild(`${WILD_ANIMALS[animal.kind].name} повредил урожай: следующий сбор будет меньше на 20%.`);
    }
  }
  function newHomesteadDay() {
    const h = state.homestead;
    if (state.day === h.nextFeeDay - 1) notifyHomestead('Виталич: завтра членский взнос 100 ₽. При нехватке денег остаток станет долгом.');
    if (state.day >= h.nextFeeDay) {
      h.debt += 100;
      const paid = Math.min(Math.max(0, Math.floor(state.rubles)), h.debt);
      state.rubles -= paid; h.debt -= paid; h.nextFeeDay = state.day + 5;
      notifyHomestead(`Виталич: членский взнос, списано ${paid} ₽. Долг: ${h.debt} ₽.`);
    }
    if (!h.animal && state.day >= 3 && state.day - h.lastVisitDay >= 2 &&
        (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse) &&
        Math.random() < (state.upgrades.fence ? 0.2 : 0.45)) {
      const kinds = Object.keys(WILD_ANIMALS);
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      h.animal = { kind, remaining: 25, guardTried: false }; h.lastVisitDay = state.day;
      notifyHomestead(`${WILD_ANIMALS[kind].name} идёт к участку! Поторопись прогнать зверя или положись на собаку.`);
      markDestination({ x: 630, y: 1550 }, 'Зверь у участка № 13', '🐾');
    }
  }
  // Безопасный участок реки с мостом; возврат доступен в любой точке.
  const BOAT_DOCK = { x: 2070, y: 0 };
  BOAT_DOCK.y = WorldMod.riverCenterY(BOAT_DOCK.x) + 78;
  const BOAT_MIN_X = 1450, BOAT_MAX_X = 2160;
  const MUSHROOMS = [{ x: 2350, y: 700 }, { x: 2420, y: 650 }, { x: 2450, y: 850 }];
  const BERRIES = [{ x: 2498, y: 714 }, { x: 2544, y: 800 }, { x: 2355, y: 850 }];
  const STOP = { x: 1160, y: 1710 };
  const JOBS = [
    { id: 'wiring', name: 'Починить проводку', x: 780, y: 1025, reward: 140 },
    { id: 'bulb', name: 'Поменять лампочку', x: 1060, y: 1025, reward: 90 },
    { id: 'antenna', name: 'Настроить антенну', x: 1620, y: 1025, reward: 130 },
    { id: 'gas', name: 'Помочь с газовым баллоном', x: 1900, y: 1025, reward: 150 },
    { id: 'battery', name: 'Помочь с аккумулятором', x: 1340, y: 1025, reward: 140 },
    { id: 'snow', name: 'Расчистить снег у соседа', x: 780, y: 515, reward: 180, vehicle: 2, winter: true },
    { id: 'quad', name: 'Прокатить соседа на квадроцикле', x: 780, y: 1025, reward: 160, vehicle: 3, destination: { x: 1620, y: 1025 } },
    { id: 'moto', name: 'Прокатить соседа на мотоцикле', x: 1620, y: 1025, reward: 160, vehicle: 4, destination: { x: 780, y: 1025 } },
    { id: 'stop', name: 'Отвезти соседа к остановке у КПП', x: 1060, y: 1025, reward: 70, zen: 20, motor: true, destination: STOP },
    { id: 'coal', name: 'Доставить 3 угля Бабе Зине', x: 1900, y: 1025, reward: 300, coal: 3 }
  ];
  function jobReward(job) { return job.reward + (expansion().forge ? 30 : 0); }
  const MINE = { x: 2420, y: 480 };
  const DELIVERY_BASE = { x: 2100, y: 1850 };
  const DELIVERY_HOME = { x: 700, y: 1600 };
  const walker = { x: 1000, y: 1300, dir: 1, active: 0, cooldown: 25, talk: 0 };
  let roadPenaltyCooldown = 0;
  function expansion() { return state.expansion; }
  function markDestination(point, label, icon) {
    setPing(point.x, point.y, label, 600, icon, null, false, { preserveSaved: true });
  }
  function newChat(text) { addChatMessage({ charId: 'dyadya_dima', sender: CAST.dyadya_dima.name, text }); }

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
  let startPrevAccum = 0;
  let timeSpeedIdx = 1;
  let timeScale = 1;
  let worldMin = 620;
  let nextChatMin = 650;
  let nextEventMin = 710;
  let nextBlackoutMin = 840;
  let nextMonsterMin = 720;
  let rateTimer = 28;
  let harvestReady = true;
  let harvestCooldown = 0;
  let fishCooldown = 0;
  let puhtoCooldown = 0;
  let springCooldown = 0;
  let wellCooldown = 0;
  let kppCooldown = 0;
  let tpCooldown = 0;
  let tractorDoneDay = -1;
  let flashAnim = 0;
  let activePrompt = null;
  let pingTarget = null;
  let savedPings = [];
  let goalCycleIdx = 0;
  let activePoll = null;
  let unreadCount = 0;
  let blackoutSeq = 0;
  let tpInspectSeq = 0;
  let mihalychSeq = 0;
  let mihalychQuietDay = 0;
  let autoSaveAccum = 0;
  let skipUnloadSave = false;
  const chatTasks = [];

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
    fires: [],          // искры сухой травы / бочки (лето / ранняя осень)
    snowdrifts: [],     // зимние снежные сугробы на проездах
    leafPiles: [],      // осенние завалы листвы и веток
    cats: [],           // сбежавшие коты Бабы Зины и котик у ПУХТО
    dog: null,          // большая чёрная собака без фосфора на центральной линии
    floods: [],         // потоп на Средней дороге (перепуск воды!)
    traffic: [],        // гражданский трафик на бетонке А-120
    dpsPost: null,      // патруль ДПС Форносово / у тюрьмы на А-120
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
    if (state.manualDay) return false;
    return state.timeMin >= 21 * 60 || state.timeMin < 5 * 60 + 20;
  }

  function applyThemeBody() {
    const night = isNightMode();
    el.body.setAttribute('data-mode', night ? 'night' : 'day');
    el.body.setAttribute('data-season', state.season);

    document.querySelectorAll('.s-pill').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-season') === state.season);
    });

    const toggleBtn = $('btn-toggle-mode');
    if (toggleBtn) {
      toggleBtn.textContent = night ? '☀️' : '🌙';
      toggleBtn.title = night
        ? 'Выключить режим «...ДНИЧОК» и вернуться в день [Q]'
        : 'Включить ночной режим «...ДНИЧОК» [Q]';
    }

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

  function resolveTaskDoneLabel(entry) {
    if (entry.doneLabel) return entry.doneLabel;
    const t = entry.target;
    if (!t) return '✓ Выполнено';
    switch (t.taskKind) {
      case 'blackout': return '✓ Свет восстановлен';
      case 'dps': return (t.followRef && t.followRef.checked) ? '✓ ДПС пройдено' : '⏱ Пост уехал';
      case 'flood': return '✓ Вода спущена';
      case 'dog': return '✓ Собака спасена';
      case 'cat': return '✓ Котик спасён';
      case 'order': return '✓ Помощь оказана';
      case 'crate': return '✓ Груз забран';
      case 'fire': return state.season === 'winter' ? '❄ Потухло под снегом' : '✓ Пожар потушен';
      case 'snow': return state.season === 'winter' ? '✓ Снег расчищен' : '☀ Растаяло';
      case 'leaves': return state.season === 'autumn' ? '✓ Проезд расчищен' : '❄ Сезон сменился';
      case 'monster': return (t.followRef && t.followRef.snapped) ? '✓ Снято' : '⏱ Исчезло';
      default: return '✓ Выполнено';
    }
  }

  function isChatTaskActive(entry) {
    if (!entry) return true;
    if (entry.doneCheck) return !entry.doneCheck();
    const t = entry.target;
    if (!t) return true;
    switch (t.taskKind) {
      case 'blackout': return !!state.blackout && blackoutSeq === t.seq;
      case 'dps': return entities.dpsPost === t.followRef && !(t.followRef && t.followRef.checked);
      case 'flood': return entities.floods.includes(t.followRef);
      case 'snow': return entities.snowdrifts.includes(t.followRef);
      case 'leaves': return entities.leafPiles.includes(t.followRef);
      case 'dog': return entities.dog === t.followRef;
      case 'cat': return entities.cats.includes(t.followRef);
      case 'order': return state.activeOrder === t.orderRef;
      case 'seasonal': return state.seasonalQuest === t.questRef;
      case 'crate': return entities.crates.includes(t.followRef);
      case 'fire': return entities.fires.includes(t.followRef);
      case 'monster': return entities.monster === t.followRef;
      default:
        return t.followRef ? isFollowRefAlive(t.followRef) : true;
    }
  }

  function syncChatTaskButtons() {
    for (let i = chatTasks.length - 1; i >= 0; i--) {
      const entry = chatTasks[i];
      if (!entry || !entry.msg || entry.msg.parentElement !== el.chatFeed) {
        chatTasks.splice(i, 1);
        continue;
      }
      if (!entry.done && entry.target && entry.target.taskKind === 'order' && state.activeOrder === entry.target.orderRef && state.activeOrder.picked) {
        const nextLbl = `📬 Отнести (${state.activeOrder.itemName})`;
        if (entry.btn.textContent !== nextLbl) entry.btn.textContent = nextLbl;
      }
      if (!entry.done && entry.target && entry.target.taskKind === 'seasonal' && state.seasonalQuest === entry.target.questRef) {
        const step = currentSeasonalStep();
        if (step) entry.btn.textContent = `${SEASONAL_QUESTS[state.seasonalQuest.kind].icon} ${step.label}`;
      }
      if (!entry.done && !isChatTaskActive(entry)) {
        entry.done = true;
        entry.btn.disabled = true;
        entry.btn.classList.add('done');
        entry.btn.textContent = resolveTaskDoneLabel(entry);
        entry.msg.classList.add('task-done');
      }
    }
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
      const taskEntry = {
        msg,
        btn: tgtBtn,
        target: opts.target,
        doneLabel: opts.target.doneLabel || opts.doneLabel || null,
        done: false
      };
      chatTasks.push(taskEntry);
      tgtBtn.addEventListener('click', () => {
        syncChatTaskButtons();
        if (taskEntry.done || tgtBtn.disabled || !isChatTaskActive(taskEntry)) return;
        const t = opts.target;
        let px = t.x;
        let py = t.y;
        let plabel = t.label;
        let picon = t.icon || '📍';
        if (t.taskKind === 'order' && state.activeOrder === t.orderRef && state.activeOrder.picked) {
          px = state.activeOrder.dropX;
          py = state.activeOrder.dropY;
          plabel = `Отнести: ${state.activeOrder.itemName}`;
          picon = '📬';
        }
        if (t.taskKind === 'seasonal' && state.seasonalQuest === t.questRef) {
          const step = currentSeasonalStep();
          if (!step) return;
          px = step.x; py = step.y; plabel = step.label;
          picon = SEASONAL_QUESTS[state.seasonalQuest.kind].icon;
        }
        setPing(
          px,
          py,
          plabel,
          240,
          picon,
          t.followRef || null,
          !!t.urgent,
          { manual: true, taskKind: t.taskKind || null, tpSeq: tpInspectSeq, mihSeq: mihalychSeq }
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
        let lmEntry = null;
        const lmKind = lm.id === 'semyon'
          ? 'mihalych'
          : (lm.id === 'tp63' ? 'tp_inspect' : (lm.id === 'dam' ? 'dam' : (lm.id === 'spring0' ? 'spring' : lm.id)));
        const curMihSeq = mihalychSeq;
        const doneCheckFn = opts.taskDoneCheck || (lm.id === 'semyon' ? () => mihalychSeq > curMihSeq : null);
        const doneLbl = opts.doneLabel || (lm.id === 'semyon' ? '✓ Вопрос с триммером решён' : '✓ Выполнено');
        if (doneCheckFn) {
          lmEntry = {
            msg,
            btn: tagBtn,
            taskKind: lmKind,
            doneCheck: doneCheckFn,
            doneLabel: doneLbl,
            done: false
          };
          chatTasks.push(lmEntry);
        }
        tagBtn.addEventListener('click', () => {
          if (lmEntry) {
            syncChatTaskButtons();
            if (lmEntry.done || tagBtn.disabled) return;
          }
          setPing(lm.x, lm.y, lm.name, 240, '📍', null, false, {
            manual: true,
            taskKind: lmKind,
            tpSeq: tpInspectSeq,
            mihSeq: curMihSeq
          });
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
    syncChatTaskButtons();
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
        y: 1516,
        followRef: null,
        urgent: true,
        taskKind: 'blackout'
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
    for (let i = 0; i < entities.floods.length; i++) {
      const fl = entities.floods[i];
      goals.push({
        id: 'flood_' + i,
        icon: '🌊',
        label: 'Перепуск воды на Средней дороге',
        x: fl.x,
        y: fl.y,
        followRef: fl,
        urgent: true
      });
    }
    for (let i = 0; i < entities.snowdrifts.length; i++) {
      const sn = entities.snowdrifts[i];
      goals.push({
        id: 'snow_' + i,
        icon: '❄',
        label: 'Убрать сугроб: ' + sn.label,
        x: sn.x,
        y: sn.y,
        followRef: sn,
        urgent: true
      });
    }
    if (currentSeasonalStep()) {
      const step = currentSeasonalStep();
      goals.push({ id: 'seasonal', icon: SEASONAL_QUESTS[state.seasonalQuest.kind].icon, label: step.label, x: step.x, y: step.y, followRef: null, urgent: false, taskKind: 'seasonal' });
    }
    if (state.activeOrder) {
      const ord = state.activeOrder;
      goals.push({
        id: 'order',
        icon: ord.picked ? '📬' : '🧺',
        label: ord.picked ? `Отнести: ${ord.itemName}` : `Забрать: ${ord.itemName}`,
        x: ord.picked ? ord.dropX : ord.pickX,
        y: ord.picked ? ord.dropY : ord.pickY,
        followRef: null,
        urgent: false,
        taskKind: 'order'
      });
    }
    for (let i = 0; i < entities.leafPiles.length; i++) {
      const lf = entities.leafPiles[i];
      goals.push({
        id: 'leaves_' + i,
        icon: '🍂',
        label: 'Убрать листву: ' + lf.label,
        x: lf.x,
        y: lf.y,
        followRef: lf,
        urgent: false
      });
    }
    if (entities.dog) {
      goals.push({
        id: 'dog',
        icon: '🐕',
        label: 'Большая чёрная собака-потеряшка',
        x: entities.dog.x,
        y: entities.dog.y,
        followRef: entities.dog,
        urgent: false
      });
    }
    for (let i = 0; i < entities.cats.length; i++) {
      const c = entities.cats[i];
      goals.push({
        id: 'cat_' + i,
        icon: '🐈',
        label: c.label || 'Кот Бабы Зины',
        x: c.x,
        y: c.y,
        followRef: c,
        urgent: false
      });
    }
    if (entities.dpsPost) {
      goals.push({
        id: 'dps',
        icon: '🚓',
        label: 'Пост ДПС у Форносово (А-120)',
        x: entities.dpsPost.x,
        y: entities.dpsPost.y,
        followRef: entities.dpsPost,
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
        y: 412,
        followRef: null,
        urgent: false
      });
    } else if (!state.lettersFound.r) {
      goals.push({
        id: 'letter_r',
        icon: '🔎',
        label: 'Буква «Р» у Родника (Уч. № 0)',
        x: 500,
        y: 294,
        followRef: null,
        urgent: false
      });
    } else if (state.story.blackDachnik >= 3 && state.story.blackDachnik < 4) {
      goals.push({
        id: 'story_8line',
        icon: '💡',
        label: 'Включить свет 8-й линии (финал Уч. № 0)',
        x: 2320,
        y: 860,
        followRef: null,
        urgent: false
      });
    } else if (state.lettersFound.r && state.lettersFound.o && state.story.vinokurka >= 3 && state.story.vinokurka < 4) {
      goals.push({
        id: 'story_dam',
        icon: '🏆',
        label: 'Закрепить вывеску СНТ у плотины (финал)',
        x: 2290,
        y: 412,
        followRef: null,
        urgent: false
      });
    }
    if (hasPendingMihalychChat()) {
      goals.push({
        id: 'mihalych_talk',
        icon: '🌿',
        label: 'Уладить триммер Михалыча (Уч. 19)',
        x: MIHALYCH_SPOT.x,
        y: MIHALYCH_SPOT.y,
        followRef: null,
        urgent: false,
        taskKind: 'mihalych'
      });
    }
    return goals;
  }

  const MIHALYCH_SPOT = { x: 500, y: 976 };
  const MIHALYCH_RECT = { x: 448, y: 868, w: 94, h: 76 };

  function hasPendingMihalychChat() {
    return chatTasks.some(t => !t.done && t.taskKind === 'mihalych');
  }

  function isMihalychTaskActive() {
    return hasPendingMihalychChat() || (!isNightMode() && state.season === 'summer' && mihalychQuietDay !== state.day);
  }

  function isFollowRefAlive(ref) {
    if (!ref) return true;
    return entities.fires.includes(ref) ||
      entities.crates.includes(ref) ||
      entities.cats.includes(ref) ||
      entities.floods.includes(ref) ||
      entities.snowdrifts.includes(ref) ||
      entities.leafPiles.includes(ref) ||
      entities.dog === ref ||
      entities.dpsPost === ref ||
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

  function scheduleEventRest(mins) {
    nextEventMin = Math.max(nextEventMin, worldMin + mins);
  }

  function scheduleMonsterRest(mins) {
    nextMonsterMin = Math.max(nextMonsterMin, worldMin + mins);
  }

  function activeMajorEventsCount() {
    return entities.fires.length +
      entities.floods.length +
      entities.snowdrifts.length +
      entities.leafPiles.length +
      (entities.dog ? 1 : 0) +
      (state.activeOrder ? 1 : 0) +
      (state.seasonalQuest ? 1 : 0) +
      (entities.dpsPost ? 1 : 0) +
      (state.blackout ? 1 : 0) +
      (entities.monster ? 1 : 0);
  }

  function isPingStillRelevant(p) {
    if (!p) return false;
    if (p.followRef) {
      if (!isFollowRefAlive(p.followRef)) return false;
      if (p.followRef === entities.dpsPost && entities.dpsPost.checked) return false;
      if (p.followRef === entities.monster && entities.monster.snapped) return false;
    }
    if (p.taskKind === 'blackout' || (p.icon === '⚡' && p.label && p.label.indexOf('Блэкаут') >= 0)) {
      return !!state.blackout;
    }
    if (p.taskKind === 'tp_inspect') {
      if (typeof p.tpSeq === 'number' && tpInspectSeq > p.tpSeq) return false;
    }
    if (p.taskKind === 'mihalych' || (p.label && p.label.indexOf('Михалыч') >= 0)) {
      if (typeof p.mihSeq === 'number' && mihalychSeq > p.mihSeq) return false;
      if (mihalychQuietDay === state.day) return false;
    }
    if (p.taskKind === 'seasonal') {
      const step = currentSeasonalStep();
      if (!step) return false;
      p.x = step.x; p.y = step.y; p.label = step.label;
      p.icon = SEASONAL_QUESTS[state.seasonalQuest.kind].icon;
      return true;
    }
    if (p.taskKind === 'order' || p.icon === '🧺' || p.icon === '📬') {
      if (!state.activeOrder) return false;
      if (state.activeOrder.picked) {
        p.x = state.activeOrder.dropX;
        p.y = state.activeOrder.dropY;
        p.icon = '📬';
        p.label = `Отнести: ${state.activeOrder.itemName}`;
      } else {
        p.x = state.activeOrder.pickX;
        p.y = state.activeOrder.pickY;
        p.icon = '🧺';
        p.label = `Забрать: ${state.activeOrder.itemName}`;
      }
      return true;
    }
    if (p.label) {
      if (p.label.indexOf('Расчистить') >= 0 || p.label.indexOf('Раскорчевать') >= 0) return !state.upgrades.cleared;
      if (p.label.indexOf('«О»') >= 0) return !state.lettersFound.o;
      if (p.label.indexOf('«Р»') >= 0) return !state.lettersFound.r;
      if (p.label.indexOf('8-й линии') >= 0) return state.story.blackDachnik < 4;
      if (p.label.indexOf('Закрепить вывеску') >= 0) return state.story.vinokurka < 4;
      if (p.label.indexOf('урожай') >= 0) return !!harvestReady;
    }
    return true;
  }

  function popRestorablePing() {
    while (savedPings.length > 0) {
      const prev = savedPings.pop();
      if (isPingStillRelevant(prev)) return prev;
    }
    return null;
  }

  function setPing(x, y, label, duration, icon, followRef, urgent, opts) {
    const o = opts || {};
    const nextIcon = icon || '📍';
    const isSamePing = pingTarget && (
      (followRef && pingTarget.followRef === followRef) ||
      (pingTarget.icon === nextIcon && Math.hypot(pingTarget.x - x, pingTarget.y - y) < 32 && pingTarget.label === label)
    );
    if (pingTarget && !isSamePing && !o.preserveSaved) {
      if ((urgent || o.interrupt) && isPingStillRelevant(pingTarget)) {
        savedPings = savedPings.filter(s => !(
          (pingTarget.followRef && s.followRef === pingTarget.followRef) ||
          (s.icon === pingTarget.icon && Math.hypot(s.x - pingTarget.x, s.y - pingTarget.y) < 32 && s.label === pingTarget.label)
        ));
        savedPings.push({ ...pingTarget });
        if (savedPings.length > 6) savedPings.shift();
      } else if (o.manual) {
        savedPings = [];
      }
    }

    const persistent = !!urgent || !!followRef || o.taskKind === 'order' || nextIcon === '🧺' || nextIcon === '📬';
    const ttlSec = persistent ? 9999 : Math.max(duration || 180, 180);
    pingTarget = {
      x,
      y,
      label,
      icon: nextIcon,
      ttl: ttlSec,
      followRef: followRef || null,
      urgent: !!urgent,
      manual: !!o.manual,
      taskKind: o.taskKind || (pingTarget && isSamePing ? pingTarget.taskKind : null),
      tpSeq: typeof o.tpSeq === 'number' ? o.tpSeq : tpInspectSeq,
      mihSeq: typeof o.mihSeq === 'number' ? o.mihSeq : mihalychSeq
    };
    const distM = Math.max(1, Math.round(Math.hypot(x - player.x, y - player.y) / 12));
    el.missionText.textContent = `${pingTarget.icon} ${label}`;
    if (el.missionNav) el.missionNav.textContent = `🧭 ${distM} м`;
    if (el.missionToast) el.missionToast.classList.toggle('urgent', !!urgent);
    AudioFX.playCoin();
  }

  function clearPingIfAt(x, y, rad, matchIcon) {
    if (!pingTarget) return false;
    const hitIcon = matchIcon && pingTarget.icon === matchIcon;
    const hitDist = Math.hypot(pingTarget.x - x, pingTarget.y - y) <= (rad || 85);
    if (hitIcon || (hitDist && (!pingTarget.urgent || !!matchIcon))) {
      pingTarget = null;
      focusNextGoal(true);
      return true;
    }
    return false;
  }

  function focusNextGoal(preferUrgent) {
    const goals = getActiveGoals();
    if (preferUrgent) {
      const hasUrgent = goals.some(g => g.urgent);
      if (!hasUrgent) {
        const restored = popRestorablePing();
        if (restored) {
          setPing(restored.x, restored.y, restored.label, restored.ttl, restored.icon, restored.followRef, restored.urgent, {
            preserveSaved: true,
            manual: restored.manual,
            taskKind: restored.taskKind,
            tpSeq: restored.tpSeq,
            mihSeq: restored.mihSeq
          });
          floatText(player.x, player.y - 34, `↩ Возврат: ${restored.label}`, '#ffe89e');
          return;
        }
      }
    }
    if (!goals.length) {
      setPing(500, 1520, 'Участок № 13', 180, '🏡', null, false, { preserveSaved: true });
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
    setPing(g.x, g.y, g.label, 200, g.icon, g.followRef, g.urgent, {
      preserveSaved: true,
      taskKind: g.taskKind || null
    });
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
    syncModalPause();
    setTimeout(() => {
      frame.classList.remove('loading');
      el.photoLoading.classList.add('hidden');
    }, 550);
  }

  // ==================== СОБЫТИЯ СНТ И РЕЖИМ «...ДНИЧОК» ====================
  function triggerBlackout(reason) {
    if (state.blackout) return;
    state.manualDay = false;
    state.blackout = true;
    blackoutSeq++;
    const curBlackoutSeq = blackoutSeq;
    AudioFX.playSwitch(true);
    haptic(70);
    applyThemeBody();

    setPing(1341, 1516, 'Блэкаут: рубильник ТП-63!', 240, '⚡', null, true, { taskKind: 'blackout' });
    nextBlackoutMin = worldMin + 300 + Math.random() * 140;
    scheduleEventRest(80);
    addChatMessage({
      charId: 'kolya',
      sender: CAST.kolya.name,
      text: reason || 'Упс... На ТП-1372/ТП-63 опять выбило фазу! Пойду проверю, у меня просто... чайник грелся...',
      target: {
        x: 1341, y: 1516,
        label: 'Блэкаут: рубильник ТП-63!',
        tagLabel: '⚡ К трансформатору ТП-63',
        icon: '⚡', urgent: true,
        taskKind: 'blackout', seq: curBlackoutSeq, doneLabel: '✓ Свет восстановлен'
      },
      type: 'alert',
      specialFrame: 2
    });
    // Живая перекличка по линиям от случайных соседей!
    const c6 = getContact('rafik');
    const c8 = getContact('valera');
    const cCall = pickRandomContact(['rafik', 'valera']);
    setTimeout(() => {
      if (!state.blackout) return;
      addChatMessage({ ini: c6.ini, bg: c6.bg, sender: c6.name, text: 'На 6 линии свет пропал. Кто в курсе? Заявку в электросети подавали?' });
    }, 1100);
    setTimeout(() => {
      if (!state.blackout) return;
      addChatMessage({ ini: c8.ini, bg: c8.bg, sender: c8.name, text: 'На 5 и 4 есть одна фаза, 8 линия — ждём 10 минут, потом звоним диспетчеру!' });
    }, 2300);
    setTimeout(() => {
      if (!state.blackout) return;
      addChatMessage({ ini: cCall.ini, bg: cCall.bg, sender: cCall.name, text: 'Соседи, скидывайте номер диспетчера вместе с СМС о свете — коллективный звонок быстрее сработает!' });
    }, 3500);
    if (worldMin >= nextMonsterMin && !entities.monster && Math.random() < 0.35) {
      spawnNightLegend();
    }
    saveGame();
  }

  function fixBlackout(byPlayer) {
    state.blackout = false;
    AudioFX.playSwitch(false);
    applyThemeBody();
    scheduleEventRest(75);
    if (byPlayer) {
      earnRubles(95);
      state.rep += 8;
      state.zen = Math.min(100, state.zen + 10);
      floatText(player.x, player.y - 24, '+95 ₽ Свет в СНТ!', '#68d391');
      const okContact = getContact('denis');
      addChatMessage({
        ini: okContact.ini,
        bg: okContact.bg,
        sender: okContact.name,
        text: 'Ура!! ТП починили! Сейчас 226 В по всем фазам, вечером живём со светом! ⚡',
        specialFrame: 4
      });
      AudioFX.playCoin();
    }
    if (!isNightMode()) {
      entities.monster = null;
    }
    tpInspectSeq++;
    clearPingIfAt(1341, 1485, 110, '⚡');
    syncChatTaskButtons();
    saveGame();
  }

  const TRAFFIC_TYPES = [
    { key: 'car_taxi', label: 'Такси (Форносово)', w: 68, h: 38, speed: 155 },
    { key: 'car_lada', label: 'Легковая машина (дачник)', w: 68, h: 36, speed: 132 },
    { key: 'car_gazelle', label: 'Грузовой фургон (доставка)', w: 74, h: 40, speed: 118 },
    { key: 'car_red', label: 'Хэтчбек', w: 66, h: 36, speed: 148 }
  ];

  function initTraffic() {
    if (entities.traffic.length > 0) return;
    const specs = [
      { lane: 0, x: 320, type: 0 },
      { lane: 0, x: 1150, type: 2 },
      { lane: 0, x: 2060, type: 3 },
      { lane: 1, x: 560, type: 1 },
      { lane: 1, x: 1620, type: 0 },
      { lane: 1, x: 2440, type: 2 }
    ];
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const t = TRAFFIC_TYPES[sp.type];
      const dir = sp.lane === 0 ? -1 : 1; // верхняя полоса <- (налево), нижняя -> (направо)
      const laneY = sp.lane === 0 ? 1864 : 1956;
      entities.traffic.push({
        key: t.key,
        x: sp.x,
        y: laneY,
        laneY,
        dir,
        angle: dir > 0 ? 0 : Math.PI,
        baseSpeed: t.speed,
        speed: t.speed,
        w: t.w,
        h: t.h,
        isDps: false
      });
    }
  }

  function updateTraffic(dt, worldDt) {
    const wDt = worldDt != null ? worldDt : dt;
    if (!entities.traffic.length) initTraffic();
    for (let i = 0; i < entities.traffic.length; i++) {
      const c = entities.traffic[i];
      let targetSpd = c.baseSpeed;

      // Притормаживаем перед впередиидущей машиной в своей полосе
      for (let j = 0; j < entities.traffic.length; j++) {
        if (i === j) continue;
        const o = entities.traffic[j];
        if (Math.abs(o.laneY - c.laneY) > 20) continue;
        const ahead = (o.x - c.x) * c.dir;
        if (ahead > 0 && ahead < 130) {
          targetSpd = Math.min(targetSpd, Math.max(0, o.speed * 0.85));
        }
      }

      // Притормаживаем перед игроком на полосе
      if (Math.abs(player.y - c.laneY) < 36) {
        const aheadP = (player.x - c.x) * c.dir;
        if (aheadP > 0 && aheadP < 120) {
          targetSpd = 0;
        }
      }

      c.speed += (targetSpd - c.speed) * Math.min(1, dt * 6);
      c.x += c.dir * c.speed * dt;
      if (c.dir > 0 && c.x > WorldMod.W + 140) c.x = -140;
      if (c.dir < 0 && c.x < -140) c.x = WorldMod.W + 140;
    }

    // Стоящий пост ДПС
    if (entities.dpsPost) {
      entities.dpsPost.ttl -= wDt;
      if (entities.dpsPost.ttl <= 0) {
        entities.dpsPost = null;
        scheduleEventRest(70);
        syncChatTaskButtons();
      }
    }
  }

  function spawnDpsRaid() {
    if (entities.dpsPost) return;
    const cDps1 = getContact('dimon');
    const cDps2 = getContact('pasha');
    const spots = [
      { x: 1440, y: 1842, label: 'ДПС Форносово · поворот к А-120', msg1: 'ДПС у поворота к А-120! Тормозят всех подряд — пристёгиваемся и включаем фары!', who1: cDps1.name, ini1: cDps1.ini, bg1: cDps1.bg },
      { x: 940, y: 1842, label: 'У поворота ДПС 🚓 (трасса А-120)', msg1: 'На трассе А-120 стоит экипаж ДПС 🚓 Сбавляйте скорость на выезде!', who1: cDps2.name, ini1: cDps2.ini, bg1: cDps2.bg }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    entities.dpsPost = {
      x: sp.x,
      y: sp.y,
      r: 28,
      checked: false,
      label: sp.label,
      ttl: 28
    };
    addChatMessage({
      ini: sp.ini1,
      bg: sp.bg1,
      sender: sp.who1,
      text: sp.msg1,
      target: { x: sp.x, y: sp.y, label: sp.label, tagLabel: '🚓 Пост ДПС на трассе', icon: '🚓', followRef: entities.dpsPost, urgent: false, taskKind: 'dps' },
      type: 'alert'
    });
    if (!entities.traffic.some(t => t.isDps)) {
      entities.traffic.push({
        key: 'car_dps',
        x: -120,
        y: 1956,
        laneY: 1956,
        dir: 1,
        angle: 0,
        baseSpeed: 165,
        speed: 165,
        w: 72,
        h: 34,
        isDps: true
      });
    }
  }

  function spawnFlood() {
    if (entities.floods.length >= 1) return;
    const fObj = { x: 1480, y: 1040, r: 46, label: 'Средняя дорога (затопление)' };
    entities.floods.push(fObj);
    setPing(fObj.x, fObj.y, 'Перепуск воды на Средней дороге', 240, '🌊', fObj, true, { taskKind: 'flood' });
    const cFl = getContact('sveta');
    addChatMessage({
      ini: cFl.ini,
      bg: cFl.bg,
      sender: cFl.name,
      text: 'По затоплению: Средняя дорога срабатывает как дамба — нет водоотведения через неё! Срочно нужен перепуск воды на 5-й/средней!',
      target: { x: fObj.x, y: fObj.y, label: 'Перепуск воды (Средняя дорога)', tagLabel: '🌊 К затору на Средней', icon: '🌊', followRef: fObj, urgent: true, taskKind: 'flood', doneLabel: '✓ Вода спущена' },
      type: 'alert'
    });
  }

  function spawnDog() {
    if (entities.dog) return;
    const p = WorldMod.findSafePoint(1160, 1040, 16);
    entities.dog = { x: p.x, y: p.y, r: 16, vx: 42, vy: 10 };
    if (!pingTarget) {
      setPing(p.x, p.y, 'Чёрная собака на Центральной', 200, '🐕', entities.dog, false);
    }
    const cDog = getContact('katya');
    addChatMessage({
      ini: cDog.ini,
      bg: cDog.bg,
      sender: cDog.name,
      text: 'Добрый день! По центральной линии бегает большая чёрная собака с коротким хвостиком, похожа на дога. Наверное чья-то потеряшка!',
      target: { x: p.x, y: p.y, label: 'Большая чёрная собака', tagLabel: '🐕 Найти потеряшку', icon: '🐕', followRef: entities.dog, urgent: false, taskKind: 'dog', doneLabel: '✓ Собака спасена' }
    });
    setTimeout(() => {
      addChatMessage({
        charId: 'andrey',
        sender: CAST.andrey.name,
        text: 'Если морда фосфором не намазана, то ничего страшного 😂 Заодно глянь ошейник — вдруг со старого Участка № 0!',
        specialFrame: 5
      });
    }, 1150);
  }

  function spawnTrashCat() {
    if (entities.cats.length >= 2) return;
    const p = WorldMod.findSafePoint(1622, 1525, 14);
    const catObj = { x: p.x, y: p.y, r: 14, vx: -34, vy: 22, label: 'Рыжий котик у ПУХТО' };
    entities.cats.push(catObj);
    AudioFX.playMeow();
    if (!pingTarget) {
      setPing(catObj.x, catObj.y, 'Рыжий котик у помойки (ПУХТО)', 200, '🐈', catObj, false);
    }
    const cCat = getContact('toma');
    addChatMessage({
      ini: cCat.ini,
      bg: cCat.bg,
      sender: cCat.name,
      text: 'Здравствуйте! Видела рыжего котика у контейнеров ПУХТО, никто не терял? Сидит у баков, мурлычет!',
      target: { x: catObj.x, y: catObj.y, label: 'Рыжий котик у ПУХТО', tagLabel: '🐈 К контейнерам ПУХТО', icon: '🐈', followRef: catObj, urgent: false, taskKind: 'cat', doneLabel: '✓ Котик спасён' }
    });
  }

  function spawnNeighborOrder() {
    if (state.activeOrder) return;
    const tmpl = NEIGHBOR_ORDERS[Math.floor(Math.random() * NEIGHBOR_ORDERS.length)];
    state.activeOrder = {
      id: tmpl.id,
      itemName: tmpl.itemName,
      sender: tmpl.sender,
      ini: tmpl.ini,
      bg: tmpl.bg,
      doneText: tmpl.doneText,
      pickX: tmpl.pickX,
      pickY: tmpl.pickY,
      pickPrompt: tmpl.pickPrompt,
      dropX: tmpl.dropX,
      dropY: tmpl.dropY,
      dropPrompt: tmpl.dropPrompt,
      reward: tmpl.reward,
      picked: false
    };
    if (!pingTarget) {
      setPing(tmpl.pickX, tmpl.pickY, `Забрать: ${tmpl.itemName}`, 240, '🧺', null, false, { taskKind: 'order' });
    }
    addChatMessage({
      ini: tmpl.ini,
      bg: tmpl.bg,
      sender: tmpl.sender,
      text: tmpl.askText,
      target: { x: tmpl.pickX, y: tmpl.pickY, label: `Забрать: ${tmpl.itemName}`, tagLabel: `🧺 Помочь (${tmpl.itemName})`, icon: '🧺', urgent: false, taskKind: 'order', orderRef: state.activeOrder, doneLabel: '✓ Помощь оказана' }
    });
    saveGame();
  }

  function spawnNightLegend() {
    if (entities.monster) return;
    scheduleMonsterRest(260 + Math.random() * 120);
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
        ttl: 38
      };
      if (!pingTarget || !pingTarget.urgent) {
        setPing(entities.monster.x, entities.monster.y, 'Чудище Винокурки [F]', 240, '👁', entities.monster, true, { taskKind: 'monster' });
      }
      const cFish = getContact('sanya');
      addChatMessage({
        ini: cFish.ini,
        bg: cFish.bg,
        sender: cFish.name,
        text: 'ОНО опять вылезло у мостика через Винокурку!! Успейте щёлкнуть на камеру [F]!',
        target: { x: entities.monster.x, y: entities.monster.y, label: 'Чудище Винокурки [F]', tagLabel: '👁 Найти Чудище', icon: '👁', followRef: entities.monster, urgent: true, taskKind: 'monster' },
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
        ttl: 38
      };
      if (!pingTarget || !pingTarget.urgent) {
        setPing(entities.monster.x, entities.monster.y, 'Чёрный дачник [F]', 240, '👁', entities.monster, true, { taskKind: 'monster' });
      }
      addChatMessage({
        ini: '№0',
        bg: '#1a202c',
        sender: 'Уч. № 0 (в сети: 1992 г.)',
        text: 'Магазин ещё открыт?.. Кто сдвинул колышек на 8-й линии?..',
        target: { x: entities.monster.x, y: entities.monster.y, label: 'Чёрный дачник [F]', tagLabel: '👁 Найти на 8-й линии', icon: '👁', followRef: entities.monster, urgent: true, taskKind: 'monster' },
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
    if (state.season === 'winter') return;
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
    setPing(fireObj.x, fireObj.y, 'Пожар: ' + sp.label, 240, '🔥', fireObj, true, { taskKind: 'fire' });
    AudioFX.playAlert();
    addChatMessage({
      charId: 'yura',
      sender: CAST.yura.name,
      text: `Пожарная тревога! Горит ${sp.label}! Бегите тушить — ориентир отмечен стрелкой! «Жгу бочку — контроль!»`,
      target: { x: fireObj.x, y: fireObj.y, label: 'Пожар: ' + sp.label, tagLabel: '🔥 Найти пожар на карте', icon: '🔥', followRef: fireObj, urgent: true, taskKind: 'fire' },
      type: 'alert',
      specialFrame: 2
    });
  }

  function spawnSnowdrift() {
    if (state.season !== 'winter' || entities.snowdrifts.length >= 2) return;
    const spots = [
      { x: 1200, y: 1685, label: 'въезд у КПП А-120' },
      { x: 781, y: 1320, label: 'Центральная у Магазина' },
      { x: 1341, y: 1320, label: 'проезд у ТП-63 (4-я/5-я)' },
      { x: 560, y: 1600, label: 'выезд с Участка № 13' }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    const snowObj = { x: sp.x, y: sp.y, r: 34, label: sp.label };
    entities.snowdrifts.push(snowObj);
    setPing(snowObj.x, snowObj.y, 'Убрать сугроб: ' + sp.label, 240, '❄', snowObj, true, { taskKind: 'snow' });
    AudioFX.playAlert();
    const cSnow = getContact('valera');
    addChatMessage({
      ini: cSnow.ini,
      bg: cSnow.bg,
      sender: cSnow.name,
      text: `❄ Замело проезд (${sp.label}) — сугроб по колено, машины и скорая не проедут! Нужна лопата!`,
      target: { x: snowObj.x, y: snowObj.y, label: 'Убрать сугроб: ' + sp.label, tagLabel: '❄ Найти сугроб на карте', icon: '❄', followRef: snowObj, urgent: true, taskKind: 'snow' },
      type: 'alert'
    });
  }

  function spawnLeafPile() {
    if (state.season !== 'autumn' || entities.leafPiles.length >= 2) return;
    const spots = [
      { x: 1061, y: 1320, label: 'дорога у Правления' },
      { x: 1480, y: 1040, label: 'водосток на Средней дороге' },
      { x: 1740, y: 1320, label: 'проезд на 6-й линии' },
      { x: 1200, y: 1600, label: 'дорога к КПП А-120' }
    ];
    const sp = spots[Math.floor(Math.random() * spots.length)];
    const leafObj = { x: sp.x, y: sp.y, r: 32, label: sp.label };
    entities.leafPiles.push(leafObj);
    if (!pingTarget) {
      setPing(leafObj.x, leafObj.y, 'Завал листвы: ' + sp.label, 220, '🍂', leafObj, false);
    }
    const cLeaf = getContact('sveta');
    addChatMessage({
      ini: cLeaf.ini,
      bg: cLeaf.bg,
      sender: cLeaf.name,
      text: `🍂 Шквальный ветер навалил мокрую листву и ветки (${sp.label}) — забит водосток! Помогите расчистить проезд!`,
      target: { x: leafObj.x, y: leafObj.y, label: 'Завал листвы: ' + sp.label, tagLabel: '🍂 К завалу на карте', icon: '🍂', followRef: leafObj, urgent: false, taskKind: 'leaves' },
      type: 'alert'
    });
  }

  function spawnCat() {
    if (entities.cats.length >= 2) return;
    const catPos = WorldMod.findSafePoint(2040, 920 + Math.random() * 240, 14);
    const catObj = { x: catPos.x, y: catPos.y, r: 14, vx: 38, vy: 28 };
    entities.cats.push(catObj);
    AudioFX.playMeow();
    if (!pingTarget) {
      setPing(catObj.x, catObj.y, 'Кот Бабы Зины (Рыжик)', 200, '🐈', catObj, false);
    }
    addChatMessage({
      charId: 'baba_zina',
      sender: CAST.baba_zina.name,
      text: 'Ой, батюшки!! Мой Рыжик с 74-го участка сбежал к 73-му! Верните котика, дам малинового варенья!',
      target: { x: catObj.x, y: catObj.y, label: 'Кот Бабы Зины', tagLabel: '🐈 Найти котика', icon: '🐈', followRef: catObj, urgent: false, taskKind: 'cat', doneLabel: '✓ Котик спасён' },
      specialFrame: 4
    });
  }

  function triggerRandomChatter() {
    const night = isNightMode();
    if (night) {
      const c8n = getContact('alina');
      const cEng = getContact('valera');
      const cRad = getContact('vitya');
      const cRndN = pickRandomContact(['alina', 'valera', 'vitya']);
      const nLines = [
        { ini: c8n.ini, bg: c8n.bg, sender: c8n.name, text: 'На 8-й линии кто-то зашуршал за сараем! Уличного света от средней к лесу нет, сфоткала — смотрите!', landmarkId: 'lane8', evidenceId: 'img_0214' },
        { ini: c8n.ini, bg: c8n.bg, sender: c8n.name, text: 'Чья тачка валяется на 4-й в луже? Там следы С ЛАПОЙ В ПОЛКОЛЕСА!', landmarkId: 'kolya', evidenceId: 'img_0227', type: 'legend' },
        { ini: cEng.ini, bg: cEng.bg, sender: cEng.name, text: 'По 8 линии от средней дороги к лесу освещение пока отсутствует — фонарь в ремонте. Будьте внимательны!' },
        { charId: 'vitalich', sender: CAST.vitalich.name, text: 'Без паники! Это не монстр, просто кто-то из должников свет с фонарём ворует!', specialFrame: 2 },
        { ini: cRad.ini, bg: cRad.bg, sender: cRad.name, text: 'На частоте треск, как в 92-м. И экипаж ДПС стоит у поворота на А-120!' },
        { ini: cRndN.ini, bg: cRndN.bg, sender: cRndN.name, text: 'Слышал шаги вдоль канавы за 7-й линией... Это ёжик или опять Чудище у мостика?' }
      ];
      addChatMessage(nLines[Math.floor(Math.random() * nLines.length)]);
      return;
    }

    const cEng = getContact('valera');
    const cBoard = getContact('sveta');
    const cMower = getContact('denis');
    const cCat = getContact('toma');
    const cTrain = getContact('zoya');
    const cTaxi = getContact('marina');
    const cMorning = getContact('mihalych');
    const cRnd = pickRandomContact();

    const curTpSeq = tpInspectSeq;
    const curMihSeq = mihalychSeq;
    const chatter = [
      { ini: cEng.ini, bg: cEng.bg, sender: cEng.name, text: '✅ Информация по трассе: основной проезд у КПП будет свободен с 6:00!', landmarkId: 'kpp' },
      {
        ini: cEng.ini, bg: cEng.bg, sender: cEng.name,
        text: '✅ Сегодня плановый осмотр ТП-63 с 10:00 до 17:00. Подойдите к трансформатору проверить фазы (+20 ₽)!',
        landmarkId: 'tp63',
        onPost: () => { tpCooldown = 0; },
        taskDoneCheck: () => tpInspectSeq > curTpSeq,
        doneLabel: '✓ ТП-63 проверена'
      },
      { ini: cBoard.ini, bg: cBoard.bg, sender: cBoard.name, text: 'По вывозу мусора ПУХТО — машина задерживается, контейнер скоро заберут!', landmarkId: 'puhto' },
      { ini: cMower.ini, bg: cMower.bg, sender: cMower.name, text: 'У меня бензокоса уже 5 лет пашет, не нарадуюсь! Въезжать в СНТ буду к 18:40.' },
      { ini: cCat.ini, bg: cCat.bg, sender: cCat.name, text: 'Здравствуйте, подымлю немного мангалом на 194-м, спасибо за понимание! 🌿' },
      { ini: cTrain.ini, bg: cTrain.bg, sender: cTrain.name, text: 'Соседи! Подскажите, кто знает, актуальное расписание утренней электрички на завтра?' },
      { ini: cTaxi.ini, bg: cTaxi.bg, sender: cTaxi.name, text: 'Кто едет от станции до КПП «Родничок» в ближайший час? Застряла с пакетами рассады!' },
      {
        ini: cMorning.ini, bg: cMorning.bg, sender: cMorning.name,
        text: '07:05 утра — отличное время покосить одуванчики бензотриммером! Вжжжжж!!',
        landmarkId: 'semyon',
        onPost: () => { if (mihalychQuietDay === state.day) mihalychQuietDay = 0; },
        taskDoneCheck: () => mihalychSeq > curMihSeq,
        doneLabel: '✓ Вопрос с триммером решён'
      },
      { ini: cRnd.ini, bg: cRnd.bg, sender: cRnd.name, text: 'Кто оставил кабачки в коробке у Магазина «Берите, кому надо»? Спасибо, очень вкусные! 🥒', landmarkId: 'shop' },
      { ini: cRnd.ini, bg: cRnd.bg, sender: cRnd.name, text: 'У пожарного пруда сегодня отличный клёв на червя, карасик идёт как по часам! 🐟', landmarkId: 'pond' },
      { ini: cRnd.ini, bg: cRnd.bg, sender: cRnd.name, text: 'Только записал ваш номер в телефон, теперь не потеряемся! Если что — я на линии до вечера.' },
      { ini: cRnd.ini, bg: cRnd.bg, sender: cRnd.name, text: 'Погода шепчет — самое время протопить баньку или пойти погулять с чаем у Винокурки! ☕' },
      {
        charId: 'dyadya_dima', sender: CAST.dyadya_dima.name,
        text: 'Старожилы говорят, буквы «Р» и «О» утащила нечисть за старую плотину на Винокурке...',
        landmarkId: 'dam',
        taskDoneCheck: () => !!state.lettersFound.o,
        doneLabel: '✓ Буква «О» найдена',
        specialFrame: 5
      },
      { charId: 'kolya', sender: CAST.kolya.name, text: `Курс «РодниКоина» сейчас ${state.rdcRate} ₽ за 1 RDC! Кто ставит риг в сарае?`, specialFrame: 4 }
    ];
    if (state.season === 'winter') {
      chatter.push(
        { ini: cEng.ini, bg: cEng.bg, sender: cEng.name, text: '❄ На А-120 гололёд, а линии заметает снегом — кто с лопатой, расчищайте проезды! После работы грейтесь в баньке!' },
        { charId: 'dyadya_dima', sender: CAST.dyadya_dima.name, text: 'Зимой следи за шкалой тепла 🔥 сверху! Погреться можно в доме или в баньке на Уч. 13!', landmarkId: 'plot13', specialFrame: 5 }
      );
    } else if (state.season === 'spring') {
      chatter.push(
        { ini: cBoard.ini, bg: cBoard.bg, sender: cBoard.name, text: '🌱 Весенний паводок пошёл с полей! Проверяйте перепуски воды на Средней дороге, чтобы не затопило участки!' },
        { ini: cRnd.ini, bg: cRnd.bg, sender: cRnd.name, text: 'Кто привозил торф и рассаду томатов — самое время засадить грядки и теплицу!' }
      );
    } else if (state.season === 'summer') {
      chatter.push(
        { charId: 'yura', sender: CAST.yura.name, text: '☀ Жара в «Родничке»! Следите за кострами и бочками по линиям — тушить сразу!', specialFrame: 2 },
        {
          ini: cMorning.ini, bg: cMorning.bg, sender: cMorning.name,
          text: 'С утра покосил сныть триммером — аромат на всю 2-ю линию! Вжжжжж!!',
          landmarkId: 'semyon',
          onPost: () => { if (mihalychQuietDay === state.day) mihalychQuietDay = 0; },
          taskDoneCheck: () => mihalychSeq > curMihSeq,
          doneLabel: '✓ Вопрос с триммером решён'
        }
      );
    } else if (state.season === 'autumn') {
      chatter.push(
        { ini: cEng.ini, bg: cEng.bg, sender: cEng.name, text: '🍂 Осенью ветки бьют по проводам у ТП-63, да и мокрая листва забивает канавы! Будьте начеку!' },
        { ini: cRnd.ini, bg: cRnd.bg, sender: cRnd.name, text: 'Собрал два ведра антоновки на участке — можно и сидр поставить на зиму 🍎' }
      );
    }
    const picked = chatter[Math.floor(Math.random() * chatter.length)];
    if (picked.onPost) picked.onPost();
    addChatMessage(picked);
  }

  // Привязанные ко времени суток и СЕЗОНУ события дачников и редкие ночные легенды
  function triggerTimedWorldEvent() {
    const night = isNightMode();
    if (night) {
      if (!entities.dog && state.story.blackDachnik >= 1 && state.story.blackDachnik < 2 && Math.random() < 0.7) {
        spawnDog();
        return;
      }
      const bothSolved = state.story.blackDachnik >= 4 && state.story.vinokurka >= 4;
      const monsterChance = bothSolved ? 0.25 : 0.48;
      if (!entities.monster && worldMin >= nextMonsterMin && Math.random() < monsterChance) {
        spawnNightLegend();
        if (bothSolved) scheduleMonsterRest(360 + Math.random() * 140);
      } else {
        triggerRandomChatter();
      }
      return;
    }

    if (startSeasonalQuest(state.season)) return;
    const hour = state.timeMin / 60;
    const r = Math.random();
    const s = state.season;

    if (s === 'winter') {
      // Зима: уборка сугробов, скользкая трасса ДПС, котики и помощь соседям (пожаров нет!)
      if (hour >= 6 && hour < 17) {
        if (r < 0.44 && entities.snowdrifts.length < 2) spawnSnowdrift();
        else if (r < 0.70) spawnDpsRaid();
        else if (!state.activeOrder) spawnNeighborOrder();
        else spawnSnowdrift();
      } else {
        if (r < 0.42) {
          if (Math.random() < 0.5) spawnCat();
          else spawnTrashCat();
        } else if (r < 0.72 && entities.snowdrifts.length < 2) spawnSnowdrift();
        else if (!state.activeOrder) spawnNeighborOrder();
        else triggerRandomChatter();
      }
      return;
    }

    if (s === 'spring') {
      // Весна: половодье и перепуск талой воды на Средней, заказы рассады/торфа, потеряшки
      if (hour >= 6 && hour < 17) {
        if (r < 0.42 && entities.floods.length < 1) spawnFlood();
        else if (r < 0.70 && !state.activeOrder) spawnNeighborOrder();
        else if (r < 0.85) spawnDpsRaid();
        else if (!entities.dog) spawnDog();
        else spawnFlood();
      } else {
        if (r < 0.42) {
          if (Math.random() < 0.5) spawnCat();
          else spawnTrashCat();
        } else if (r < 0.75 && !state.activeOrder) spawnNeighborOrder();
        else triggerRandomChatter();
      }
      return;
    }

    if (s === 'autumn') {
      // Осень: уборка мокрой листвы и веток, дождевой перепуск воды, ДПС и опрос правления
      if (hour >= 6 && hour < 17) {
        if (r < 0.40 && entities.leafPiles.length < 2) spawnLeafPile();
        else if (r < 0.65 && entities.floods.length < 1) spawnFlood();
        else if (r < 0.84 && !state.activeOrder) spawnNeighborOrder();
        else spawnDpsRaid();
      } else {
        if (r < 0.35 && entities.leafPiles.length < 2) spawnLeafPile();
        else if (r < 0.65) {
          if (Math.random() < 0.5) spawnCat();
          else spawnTrashCat();
        } else if (!state.activeOrder) spawnNeighborOrder();
        else triggerRandomChatter();
      }
      return;
    }

    // Лето (жара, костры/бочка Юры, вертолёты Василия, потеряшка и заказы)
    if (hour >= 6 && hour < 11.5) {
      if (r < 0.32) spawnDpsRaid();
      else if (r < 0.66 && !state.activeOrder) spawnNeighborOrder();
      else if (!entities.dog) spawnDog();
      else spawnHelicopter();
    } else if (hour >= 11.5 && hour < 17) {
      if (r < 0.34) spawnHelicopter();
      else if (r < 0.74) spawnFire();
      else if (r < 0.88 && !state.activeOrder) spawnNeighborOrder();
      else spawnFlood();
    } else {
      if (r < 0.42) {
        if (Math.random() < 0.5) spawnCat();
        else spawnTrashCat();
      } else if (r < 0.75 && !state.activeOrder) {
        spawnNeighborOrder();
      } else if (!activePoll) {
        showPoll('Опрос правления и ревизионной комиссии:', [
          {
            label: 'Скинуться по 100 ₽ на щебень и перепуск воды (+Почёт, +15% Дзен)',
            onPick: () => {
              if (state.rubles >= 100) {
                state.rubles -= 100;
                state.rep += 12;
                state.zen = Math.min(100, state.zen + 15);
                addChatMessage({ charId: 'buhgalter', sender: CAST.buhgalter.name, text: 'Спасибо, сосед! Ревизионная комиссия проверила смету — всё до копеечки сходится 😉', specialFrame: 5 });
                setTimeout(() => addChatMessage({ charId: 'andrey', sender: CAST.andrey.name, text: 'Елена Сергеевна, я уже несу вам свежие розы с 6-й линии!! 🌹', specialFrame: 5 }), 1100);
              } else {
                addChatMessage({ charId: 'buhgalter', sender: CAST.buhgalter.name, text: 'А где квитанция?! Сначала заработайте 100 ₽ на урожае!', specialFrame: 2 });
              }
            }
          },
          {
            label: 'Починить сваркой у Кеши бесплатно (-Дзен, +40 ₽)',
            onPick: () => {
              earnRubles(40);
              state.zen = Math.max(10, state.zen - 8);
              AudioFX.playWeld();
              addChatMessage({ charId: 'kesha', sender: CAST.kesha.name, text: 'Прихватил на века! Дымит немного, но держится намертво!', specialFrame: 5 });
            }
          }
        ]);
      } else {
        triggerRandomChatter();
      }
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
    if (expansion().boating) {
      if (len > 0.08) {
        ix /= Math.max(1, len); iy /= Math.max(1, len);
        player.angle = Math.atan2(iy, ix);
        player.x = Math.max(BOAT_MIN_X, Math.min(BOAT_MAX_X, player.x + ix * 100 * dt));
        const cy = WorldMod.riverCenterY(player.x);
        player.y = Math.max(cy - 23, Math.min(cy + 23, player.y + iy * 100 * dt));
        player.speed = 100;
      } else player.speed = 0;
      AudioFX.updateEngine(0, false);
      updateCamera(dt);
      return;
    }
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
      if (!state.tools.drainage) {
        for (let i = 0; i < entities.floods.length; i++) {
          if (Math.hypot(player.x - entities.floods[i].x, player.y - entities.floods[i].y) < 75) {
            mult *= 0.48;
            break;
          }
        }
      }
      for (let i = 0; i < entities.snowdrifts.length; i++) {
        if (Math.hypot(player.x - entities.snowdrifts[i].x, player.y - entities.snowdrifts[i].y) < 58) {
          mult *= 0.55;
          break;
        }
      }
      for (let i = 0; i < entities.leafPiles.length; i++) {
        if (Math.hypot(player.x - entities.leafPiles[i].x, player.y - entities.leafPiles[i].y) < 55) {
          mult *= 0.64;
          break;
        }
      }
      if (pal.mudFactor > 0.45 && g === 'road') mult *= veh.mudPenalty;
      if (pal.snowFactor > 0.5 && g !== 'asphalt') mult *= veh.snowPenalty;

      const spd = veh.speed * mult * (state.vehicleIdx === 2 && expansion().nivaUpgrade ? 1.2 : 1);
      player.speed = spd;
      WorldMod.resolveMove(player, ix * spd * dt, iy * spd * dt);
      AudioFX.updateEngine(Math.min(1, spd / 270), state.vehicleIdx > 0);
    } else {
      player.speed = 0;
      AudioFX.updateEngine(0, state.vehicleIdx > 0);
    }

    // Лёгкое физическое отталкивание от машин на трассе А-120 и поста ДПС
    for (let i = 0; i < entities.traffic.length; i++) {
      const c = entities.traffic[i];
      const hw = c.w * 0.48 + player.r;
      const hh = c.h * 0.48 + player.r;
      const dx = player.x - c.x;
      const dy = player.y - c.y;
      if (Math.abs(dx) < hw && Math.abs(dy) < hh) {
        // Считаем только столкновение при движении на технике, не пешехода.
        if (state.vehicleIdx > 0 && player.speed > 20 && roadPenaltyCooldown <= 0) {
          roadPenaltyCooldown = 30;
          if (expansion().roadWarnings === 0) {
            expansion().roadWarnings = 1;
            newChat('ДПС: осторожнее на А-120! Первое столкновение — предупреждение.');
            floatText(player.x, player.y - 35, '🚓 Предупреждение за столкновение', '#ffe28a');
          } else {
            const fine = Math.min(50, Math.max(0, state.rubles));
            state.rubles -= fine;
            floatText(player.x, player.y - 35, `🚓 Столкновение: штраф ${fine} ₽`, '#fc8181');
            newChat(`ДПС: столкновение на А-120, штраф ${fine} игровых рублей.`);
          }
          saveGame();
        }
        const py = dy >= 0 ? c.y + hh : c.y - hh;
        if (!WorldMod.isBlocked(player.x, py, player.r)) player.y = py;
      }
    }
    if (entities.dpsPost) {
      const d = entities.dpsPost;
      const dx = player.x - d.x, dy = player.y - d.y;
      const dist = Math.hypot(dx, dy) || 1;
      const minD = d.r + player.r;
      if (dist < minD) {
        const push = (minD - dist) + 1;
        WorldMod.resolveMove(player, (dx / dist) * push, (dy / dist) * push);
      }
    }

    updateCamera(dt);
  }

  function updateCamera(dt) {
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
    const wDt = dt * timeScale;
    // Сутки привязаны к скорости времени: при 1x — 1 игровой час = 25 реальных сек
    const dMin = wDt * 2.4;
    state.timeMin += dMin;
    worldMin += dMin;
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
        earnRubles(120);
        floatText(player.x, player.y - 30, '+120 ₽ Теплица', '#68d391');
      }
      if (state.upgrades.orchard) {
        earnRubles(45);
        floatText(player.x, player.y - 46, '+45 ₽ Фруктовый сад', '#f6c445');
      }
      if (state.tools.drainage) {
        earnRubles(60);
        floatText(player.x, player.y - 60, '+60 ₽ Насос и дренаж', '#63b3ed');
      }
      if (state.tools.rdcfarm) {
        state.rdc += 2;
        floatText(player.x, player.y - 74, '+2 RDC Ферма в сарае', '#90cdf4');
      }
      const landIncome = ownedPlotCount() * LAND_DAILY_INCOME;
      if (landIncome) {
        earnRubles(landIncome);
        floatText(player.x, player.y - 88, `🏡 Участки: +${money(landIncome)} ₽`, '#68d391');
      }
      newHomesteadDay();
      creditNewDay();
      saveGame();
    }

    creditTick(wDt);
    updateHomestead(wDt);
    if (state.extraPlot.cooldown > 0) state.extraPlot.cooldown = Math.max(0, state.extraPlot.cooldown - wDt);
    if (state.springPlot.cooldown > 0) state.springPlot.cooldown = Math.max(0, state.springPlot.cooldown - wDt);
    Object.keys(state.plotHarvest).forEach(id => { state.plotHarvest[id] = Math.max(0, state.plotHarvest[id] - wDt); });
    if (state.kvass.remaining > 0) {
      state.kvass.remaining = Math.max(0, state.kvass.remaining - wDt);
      if (state.kvass.remaining === 0) {
        state.kvass.stock += KVASS_BATCH_SIZE;
        newChat('СамоКВАС: партия безалкогольного кваса готова! Её можно продать в магазине.');
        saveGame();
      }
    }
    autoSaveAccum += dt;
    if (autoSaveAccum >= 6) {
      autoSaveAccum = 0;
      saveGame();
    }

    // На рассвете (05:20–20:59) автоматически снимаем ручное удержание дня, чтобы следующая ночь пришла по расписанию
    if (state.timeMin >= 5 * 60 + 20 && state.timeMin < 21 * 60 && state.manualDay) {
      state.manualDay = false;
    }

    const night = isNightMode();
    applyThemeBody();
    if (!night && entities.monster) {
      entities.monster = null;
      scheduleMonsterRest(240 + Math.random() * 120);
    }

    // Батарея фонарика / Тепло зимой
    if (night && state.flashlightOn) {
      let genSave = (state.upgrades.electric || state.upgrades.generator) ? 0.45 : 1.0;
      if (state.tools.powerbank) genSave *= 0.45;
      state.battery = Math.max(5, state.battery - wDt * 1.4 * genSave);
    } else {
      state.battery = Math.min(100, state.battery + wDt * 4.2);
    }

    if (state.season === 'winter') {
      const nearHouse = Math.hypot(player.x - 500, player.y - 1470) < 155;
      if (nearHouse && (state.upgrades.house || state.upgrades.banya)) {
        state.heat = Math.min(100, state.heat + wDt * 12);
      } else if (nearHouse && state.upgrades.bytovka) {
        state.heat = Math.min(82, state.heat + wDt * 6);
      } else {
        state.heat = Math.max(8, state.heat - wDt * 0.9);
      }
    } else {
      state.heat = 100;
    }

    // Шум от триммера Михалыча на 2-й линии днём (бензокоса защищает Дзен!)
    if (!night && state.season === 'summer' && !state.tools.trimmer && mihalychQuietDay !== state.day) {
      const distTrim = Math.hypot(player.x - 500, player.y - 976);
      if (distTrim < 165) {
        state.zen = Math.max(15, state.zen - dt * 3.5);
      }
    }

    // Прогуливающийся сосед: игрок свободен уйти или вежливо завершить разговор.
    roadPenaltyCooldown = Math.max(0, roadPenaltyCooldown - dt);
    walker.cooldown = Math.max(0, walker.cooldown - dt);
    if (walker.active > 0) {
      walker.active = Math.max(0, walker.active - dt);
      walker.talk -= dt;
      const dx = player.x - walker.x, dy = player.y - walker.y, dist = Math.hypot(dx, dy);
      if (dist > 48) WorldMod.resolveMove(walker, dx / dist * Math.min(dist - 48, 90 * dt), dy / dist * Math.min(dist - 48, 90 * dt));
      if (walker.talk <= 0 && walker.active > 0) {
        walker.talk = 8;
        floatText(walker.x, walker.y - 34, 'Сосед, а помнишь прошлое лето?', '#ffe28a');
      }
      if (!walker.active) walker.cooldown = 120;
    } else {
      WorldMod.resolveMove(walker, walker.dir * 28 * dt, 0);
      if (walker.x > 1130) walker.dir = -1;
      if (walker.x < 930) walker.dir = 1;
      if (!walker.cooldown && Math.hypot(player.x - walker.x, player.y - walker.y) < 48) {
        walker.active = 30; walker.talk = 8;
        floatText(walker.x, walker.y - 34, 'О, сосед! Поговорим? [E] — попрощаться', '#ffe28a');
      }
    }

    // Трафик на бетонке А-120 (движется в реальном времени, таймер ДПС — в игровом)
    updateTraffic(dt, wDt);

    // Собака-потеряшка на центральной линии
    if (entities.dog) {
      const d = entities.dog;
      const ox = d.x, oy = d.y;
      WorldMod.resolveMove(d, d.vx * dt, d.vy * dt);
      if (Math.abs(d.x - ox) < 0.05 || d.x < 680 || d.x > 1920) d.vx *= -1;
      if (Math.abs(d.y - oy) < 0.05 || d.y < 980 || d.y > 1100) d.vy *= -1;
    }

    // Кулдауны урожая, пруда и построек привязаны к игровому времени
    if (!harvestReady) {
      harvestCooldown -= wDt;
      if (harvestCooldown <= 0) harvestReady = true;
    }
    if (fishCooldown > 0) fishCooldown = Math.max(0, fishCooldown - wDt);
    if (puhtoCooldown > 0) puhtoCooldown = Math.max(0, puhtoCooldown - wDt);
    if (springCooldown > 0) springCooldown = Math.max(0, springCooldown - wDt);
    if (wellCooldown > 0) wellCooldown = Math.max(0, wellCooldown - wDt);
    if (kppCooldown > 0) kppCooldown = Math.max(0, kppCooldown - wDt);
    if (tpCooldown > 0) tpCooldown = Math.max(0, tpCooldown - wDt);

    // Вертолёт Василия
    if (entities.heli) {
      const h = entities.heli;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      if (!h.dropped && h.x > 1420) {
        h.dropped = true;
        const dropPos = WorldMod.findSafePoint(h.x, h.y + 40, 18);
        const crateObj = { x: dropPos.x, y: dropPos.y, r: 22, bonus: 130 };
        entities.crates.push(crateObj);
        AudioFX.playHeliBlip();
        floatText(h.x, h.y + 10, '📦 Сброс Василия!', '#63b3ed');
        if (!pingTarget || !pingTarget.urgent) {
          setPing(crateObj.x, crateObj.y, 'Сброс Василия (+₽, +RDC)', 240, '📦', crateObj, true, { taskKind: 'crate' });
        }
        addChatMessage({
          charId: 'vasiliy',
          sender: CAST.vasiliy.name,
          text: 'Груз сброшен на парашюте! Кто первый заберёт — тому тушёнка и RDC!',
          target: { x: crateObj.x, y: crateObj.y, label: 'Сброс Василия', tagLabel: '📦 К посылке на карте', icon: '📦', followRef: crateObj, urgent: true, taskKind: 'crate', doneLabel: '✓ Груз забран' },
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

    // Ночные легенды режима «...ДНИЧОК» (уменьшенная длительность + длинный отдых после)
    if (entities.monster) {
      const m = entities.monster;
      m.ttl -= wDt;
      const dx = player.x - m.x;
      const dy = player.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      if (m.kind === 'chudishe') {
        if (d < 220) {
          m.x += Math.cos(elapsed * 2) * 55 * dt - (dx / d) * 48 * dt;
          m.y += Math.sin(elapsed * 2) * 55 * dt - (dy / d) * 48 * dt;
        } else {
          m.x += (m.homeX - m.x) * 0.4 * dt + Math.sin(elapsed) * 30 * dt;
          m.y += (m.homeY - m.y) * 0.4 * dt + Math.cos(elapsed) * 30 * dt;
        }
      } else {
        m.x += Math.sin(elapsed * 0.7) * 26 * dt;
        m.y += Math.cos(elapsed * 0.5) * 22 * dt;
      }
      if (m.ttl <= 0) {
        entities.monster = null;
        scheduleMonsterRest(240 + Math.random() * 120);
        scheduleEventRest(75);
        syncChatTaskButtons();
      }
    }

    // Блэкауты, чат и события — строго привязаны к игровому времени (worldMin) с передышкой!
    if (worldMin >= nextBlackoutMin) {
      nextBlackoutMin = worldMin + 290 + Math.random() * 150;
      const pal = WorldMod.SEASONS[state.season];
      if (!state.blackout && !state.manualDay && activeMajorEventsCount() < 2 && Math.random() < 0.42 * pal.blackoutRate) {
        triggerBlackout();
      }
    }

    if (worldMin >= nextChatMin) {
      nextChatMin = worldMin + 34 + Math.random() * 22;
      triggerRandomChatter();
    }

    if (worldMin >= nextEventMin) {
      if (activeMajorEventsCount() >= 2) {
        nextEventMin = worldMin + 70;
      } else {
        nextEventMin = worldMin + 115 + Math.random() * 55;
        triggerTimedWorldEvent();
      }
    }

    // Курс RDC Коли (ферма RDC в сарае поддерживает курс выше!)
    rateTimer -= wDt;
    if (rateTimer <= 0) {
      rateTimer = 25;
      const drift = state.tools.rdcfarm ? -0.35 : -0.48;
      state.rdcRate = Math.max(18, Math.min(88, state.rdcRate + Math.round((Math.random() + drift) * 16)));
    }

    if (pingTarget) {
      if (!resolvePingPos()) {
        focusNextGoal(true);
      } else if (pingTarget.ttl < 9000) {
        pingTarget.ttl -= dt;
        if (pingTarget.ttl <= 0) {
          pingTarget = null;
          focusNextGoal(true);
        }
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

  function spawnSeasonalBurst(cx, cy, kind) {
    const cols = kind === 'snow'
      ? ['#ffffff', '#e6f4ff', '#bfe2ff', '#d6ecff']
      : ['#e38329', '#f2b830', '#b8501c', '#8c4416'];
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      entities.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 52,
        r: 2.8 + Math.random() * 3.2,
        color: cols[i % cols.length],
        life: 0.5 + Math.random() * 0.38
      });
    }
  }

  function distToRect(px, py, r) {
    const dx = Math.max(r.x - px, 0, px - (r.x + r.w));
    const dy = Math.max(r.y - py, 0, py - (r.y + r.h));
    return Math.hypot(dx, dy);
  }

  const TP63_RECT = { x: 1302, y: 1418, w: 78, h: 74 };
  const DAM_RECT = { x: 2164, y: 242, w: 248, h: 178 };

  function getNearestInteractable() {
    const ex = expansion();
    const h = state.homestead, p = h.pet;
    if (ex.boating) return { id: 'boat_return', label: '[E] Вернуть лодку и выйти на причале' };
    if (state.extraPlot.owned && state.extraPlot.cooldown <= 0 && Math.hypot(player.x - EXTRA_PLOT.x, player.y - EXTRA_PLOT.y) < 75)
      return { id: 'extra_harvest', label: `[E] Собрать урожай на участке № 45 (+${state.extraPlot.greenhouse ? 240 : 140} ₽)` };
    if (state.territory.owned.spring0 && Math.hypot(player.x - SPRING_GARDEN.x, player.y - SPRING_GARDEN.y) < 38) {
      if (!state.springPlot.cleared) return { id: 'spring_clear', label: '[E] Расчистить грядки у Родника (бесплатно)' };
      if (state.springPlot.cooldown <= 0) return { id: 'spring_harvest', label: '[E] Собрать урожай у Родника (+140 ₽)' };
      return { id: 'spring_growing', label: `[E] Урожай растёт · ${Math.ceil(state.springPlot.cooldown)} с игрового времени` };
    }
    const job = state.errands.active && JOBS.find(j => j.id === state.errands.active.id);
    if (job) {
      const step = state.errands.active.step;
      const point = step && job.destination ? job.destination : job;
      if (Math.hypot(player.x - point.x, player.y - point.y) < 42) {
        if (job.motor && state.vehicleIdx === 0) return { id: 'job_wait', label: '[E] Для поездки к остановке нужна техника' };
        if (job.vehicle && state.vehicleIdx !== job.vehicle) return { id: 'job_wait', label: `[E] Для задания нужна техника: ${VEHICLES[job.vehicle].name}` };
        if (job.winter && state.season !== 'winter') return { id: 'job_wait', label: '[E] Уборка снега доступна зимой' };
        if (job.coal && expansion().coal < job.coal) return { id: 'job_wait', label: `[E] Нужно угля: ${job.coal} (у вас ${expansion().coal})` };
        return { id: 'job_action', label: `[E] ${job.destination && !step ? 'Посадить соседа' : job.name}` };
      }
    }
    // Грядки расположены у ворот, не закрывают дома и сюжетные объекты.
    for (const lot of WorldMod.PURCHASABLE_PLOTS) {
      if (!plotGarden(lot) || !plotOwned(lot)) continue;
      const point = gardenPoint(lot);
      if (Math.hypot(player.x - point.x, player.y - point.y) < 30 && !(state.plotHarvest[lot.id] > 0))
        return { id: 'land_harvest', lotId: lot.id, label: `[E] Собрать урожай: ${lot.name} (+100 ₽)` };
    }
    if (h.animal && Math.hypot(player.x - wildX(h.animal), player.y - 1550) < 60)
      return { id: 'wild_scare', label: `[E] Прогнать: ${WILD_ANIMALS[h.animal.kind].name}` };
    if (p && p.mood < 95 && Math.hypot(player.x - p.x, player.y - p.y) < 35)
      return { id: 'pet_pat', label: `[E] Погладить ${p.name} (+настроение)` };
    if (p && h.kennel && p.rest < 95 && Math.hypot(player.x - KENNEL_POINT.x, player.y - KENNEL_POINT.y) < 35)
      return { id: 'pet_rest', label: '[E] Отдохнуть с собакой у будки (+отдых)' };
    if (p && h.toys && p.mood < 95 && Math.hypot(player.x - TOY_POINT.x, player.y - TOY_POINT.y) < 35)
      return { id: 'pet_play', label: '[E] Поиграть с собакой (+настроение)' };
    if (Math.hypot(player.x - BOAT_DOCK.x, player.y - BOAT_DOCK.y) < 70) {
      if (state.season === 'winter') return { id: 'boat_closed', label: '[E] Прокат лодок закрыт зимой' };
      if (state.rubles < 100) return { id: 'boat_poor', label: '[E] Прокат лодки: нужно 100 ₽' };
      return { id: 'boat_rent', label: '[E] Взять лодку напрокат · 100 ₽' };
    }
    if (ex.gazebo && state.zen < 95 && Math.hypot(player.x - 423, player.y - 1524) < 50)
      return { id: 'gazebo_rest', label: '[E] Отдохнуть в беседке (+Дзен)' };
    if (ex.swing && state.zen < 95 && Math.hypot(player.x - 570, player.y - 1435) < 45)
      return { id: 'swing_rest', label: '[E] Покачаться на качелях (+Дзен)' };
    if (walker.active > 0 && Math.hypot(player.x - walker.x, player.y - walker.y) < 100)
      return { id: 'walker_bye', label: '[E] Попрощаться с разговорчивым соседом' };
    if (ex.delivery === 1 && Math.hypot(player.x - DELIVERY_BASE.x, player.y - DELIVERY_BASE.y) < 100)
      return { id: 'delivery_pick', label: '[E] Забрать стройматериалы на базе А-120' };
    if (ex.delivery === 2 && Math.hypot(player.x - DELIVERY_HOME.x, player.y - DELIVERY_HOME.y) < 90)
      return { id: 'delivery_finish', label: `[E] Доставить стройматериалы (+${ex.trailer && state.vehicleIdx === 1 ? 250 : 180} ₽)` };
    if (ex.mineStage === 2 && ex.coal >= 2 && Math.hypot(player.x - 1925, player.y - 976) < 110)
      return { id: 'coal_zina', label: '[E] Передать 2 угля Бабе Зине' };
    if (ex.coal > 0 && state.upgrades.house && state.season === 'winter' && state.heat < 80 && Math.hypot(player.x - 610, player.y - 1530) < 90)
      return { id: 'coal_heat', label: '[E] Протопить дом углём (+Тепло)' };
    if (Math.hypot(player.x - MINE.x, player.y - MINE.y) < 90 && ex.pickaxe)
      return { id: 'mine_coal', label: ex.mineStage === 3 ? '[E] Раскопать странный объект в шахте' : ex.mineStage === 4 ? '[E] Пригласить соседей к НЛО' : '[E] Добыть уголь киркой' };
    if (state.season === 'summer' || state.season === 'autumn') {
      for (let i = 0; i < MUSHROOMS.length; i++) {
        const m = MUSHROOMS[i], collected = ex.mushroomsDay === state.day && (ex.mushroomMask & (1 << i));
        if (!collected && Math.hypot(player.x - m.x, player.y - m.y) < 55)
          return { id: 'mushroom', idx: i, label: `[E] Собрать гриб (+${ex.basket ? 55 : 35} ₽)` };
      }
    }
    if (state.season === 'summer' || state.season === 'autumn') {
      for (let i = 0; i < BERRIES.length; i++) {
        const b = BERRIES[i], collected = ex.berriesDay === state.day && (ex.berryMask & (1 << i));
        if (!collected && Math.hypot(player.x - b.x, player.y - b.y) < 38)
          return { id: 'berry', idx: i, label: '[E] Собрать ягоды (+30 ₽)' };
      }
    }
    // 1. ТП-63 при блэкауте (широкий радиус, достаёт со всех сторон и с проулка)
    if (state.blackout && (distToRect(player.x, player.y, TP63_RECT) < 118 || Math.hypot(player.x - 1341, player.y - 1455) < 145)) {
      return { id: 'fix_tp', label: '[E] Поднять рубильник на ТП-63!' };
    }
    // 2. Посылка Василия
    for (let i = 0; i < entities.crates.length; i++) {
      if (Math.hypot(player.x - entities.crates[i].x, player.y - entities.crates[i].y) < 78) {
        return { id: 'crate', idx: i, label: '[E] Забрать сброс Василия (+₽, +RDC)' };
      }
    }
    // 3. Пожар
    for (let i = 0; i < entities.fires.length; i++) {
      if (Math.hypot(player.x - entities.fires[i].x, player.y - entities.fires[i].y) < 88) {
        return { id: 'fire', idx: i, label: '[E] Потушить огонь («Жгу бочку — контроль!»)' };
      }
    }
    // 4. Перепуск воды на Средней дороге (потоп)
    for (let i = 0; i < entities.floods.length; i++) {
      if (Math.hypot(player.x - entities.floods[i].x, player.y - entities.floods[i].y) < 95) {
        return { id: 'flood', idx: i, label: '[E] Прочистить перепуск воды на Средней (+120 ₽)' };
      }
    }
    // 4б. Зимние снежные сугробы
    for (let i = 0; i < entities.snowdrifts.length; i++) {
      if (Math.hypot(player.x - entities.snowdrifts[i].x, player.y - entities.snowdrifts[i].y) < 92) {
        return { id: 'snowdrift', idx: i, label: '[E] Расчистить сугроб лопатой (+115 ₽)' };
      }
    }
    // 4в. Осенние завалы листвы и веток
    for (let i = 0; i < entities.leafPiles.length; i++) {
      if (Math.hypot(player.x - entities.leafPiles[i].x, player.y - entities.leafPiles[i].y) < 90) {
        return { id: 'leaf_pile', idx: i, label: '[E] Убрать завал листвы и веток (+95 ₽)' };
      }
    }
    // 5. Потерявшаяся большая чёрная собака
    if (entities.dog && Math.hypot(player.x - entities.dog.x, player.y - entities.dog.y) < 86) {
      return { id: 'dog', label: '[E] Успокоить большую чёрную собаку (+90 ₽)' };
    }
    // 6. Кот Бабы Зины или рыжий котик у ПУХТО
    for (let i = 0; i < entities.cats.length; i++) {
      if (Math.hypot(player.x - entities.cats[i].x, player.y - entities.cats[i].y) < 78) {
        return { id: 'cat', idx: i, label: `[E] Погладить и вернуть котика (+65 ₽)` };
      }
    }
    // Сезонные поручения можно завершить даже после смены сезона.
    const seasonalStep = currentSeasonalStep();
    if (seasonalStep && Math.hypot(player.x - seasonalStep.x, player.y - seasonalStep.y) < 125) {
      return { id: 'seasonal', label: `[E] ${seasonalStep.action}` };
    }
    const celebration = realFestival();
    if (celebration && (state.festivals.claims[celebration.id] || 0) < festivalYear(celebration) && Math.hypot(player.x - 1061, player.y - 1222) < 48)
      return { id: 'festival_gift', label: `[E] Поздравить соседей: ${celebration.name} (+150 ₽)` };
    // 7. Заказ взаимовыручки из дачного чата (достаёт прямо с дороги вдоль забора)
    if (state.activeOrder) {
      const ord = state.activeOrder;
      if (!ord.picked && Math.hypot(player.x - ord.pickX, player.y - ord.pickY) < 135) {
        return { id: 'order_pick', label: ord.pickPrompt };
      }
      if (ord.picked && Math.hypot(player.x - ord.dropX, player.y - ord.dropY) < 135) {
        return { id: 'order_drop', label: ord.dropPrompt };
      }
    }
    // 7б. Михалыч и триммер на Участке № 19 (достаёт с дороги и со всех сторон забора)
    if (isMihalychTaskActive() && (distToRect(player.x, player.y, MIHALYCH_RECT) < 88 || Math.hypot(player.x - MIHALYCH_SPOT.x, player.y - MIHALYCH_SPOT.y) < 105)) {
      return { id: 'mihalych_talk', label: '[E] Уладить дело с триммером Михалыча (+55 ₽, +12% Дзен)' };
    }
    // 8. Пост ДПС на трассе А-120
    if (entities.dpsPost && !entities.dpsPost.checked && Math.hypot(player.x - entities.dpsPost.x, player.y - entities.dpsPost.y) < 98) {
      return { id: 'dps_check', label: '[E] Показать документы экипажу ДПС (+35 ₽)' };
    }
    // 9. Раскорчёвка Участка № 13 (первые 4 этапа расчистки бурьяна и пней!)
    if (!state.upgrades.cleared && Math.hypot(player.x - 500, player.y - 1465) < 150) {
      const step = state.upgrades.clearedSteps || 0;
      return { id: 'clear_plot', label: `[E] Раскорчевать бурьян и пни (${step}/4) (+20 ₽)` };
    }
    // 10. Баня на Участке № 13
    if (state.upgrades.banya && (state.zen < 96 || state.heat < 96) && Math.hypot(player.x - 555, player.y - 1522) < 68) {
      return { id: 'banya_rest', label: '[E] Затопить баньку (100% Дзен и Тепло!)' };
    }
    // 11. Урожай на Участке № 13 (когда есть грядки, сад или теплица)
    if (harvestReady && (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse) && Math.hypot(player.x - 500, player.y - 1495) < 155) {
      return { id: 'harvest', label: '[E] Собрать свежий урожай (+₽)' };
    }
    // 12. Финал Чёрного Дачника: включение освещения 8-й линии у леса
    if (state.story.blackDachnik >= 3 && state.story.blackDachnik < 4 && Math.hypot(player.x - 2320, player.y - 860) < 135) {
      return { id: 'story_8line', label: '[E] Включить свет 8-й линии и закрепить табличку Уч. 0 (+300 ₽)' };
    }
    // 13. Старый Родник / Плотина (с учётом реального контура плотины и обоих берегов!)
    if (!state.lettersFound.o && (distToRect(player.x, player.y, DAM_RECT) < 95 || Math.hypot(player.x - 2290, player.y - 325) < 165)) {
      return { id: 'letter_o', label: '[E] Обыскать кладку плотины Винокурки (буква «О»)' };
    }
    if (state.lettersFound.o && state.lettersFound.r && state.story.vinokurka >= 3 && state.story.vinokurka < 4 && (distToRect(player.x, player.y, DAM_RECT) < 98 || Math.hypot(player.x - 2290, player.y - 325) < 168)) {
      return { id: 'story_dam', label: '[E] Забрать тайник плотины и закрепить вывеску СНТ (+380 ₽)' };
    }
    if (!state.lettersFound.r && Math.hypot(player.x - 500, player.y - 255) < 125) {
      return { id: 'letter_r', label: '[E] Осмотреть старый Родник (Уч. № 0, буква «Р»)' };
    }
    // 14. Пожарный пруд — рыбалка с любого берега!
    if (fishCooldown <= 0 && distToRect(player.x, player.y, WorldMod.POND_RECT) < 72) {
      return {
        id: 'pond_fish',
        label: state.season === 'winter'
          ? '[E] Порыбачить из лунки на пруду 🐟'
          : '[E] Закинуть удочку в Пожарный пруд 🐟'
      };
    }
    // 15. Трактор у магазина (вплотную — 1 раз в день!)
    if (tractorDoneDay !== state.day && distToRect(player.x, player.y, { x: 800, y: 1184, w: 94, h: 42 }) < 44) {
      return { id: 'tractor_check', label: '[E] Подкачать колесо трактора СНТ (+25 ₽)' };
    }
    // 16. Магазин и Правление
    if (distToRect(player.x, player.y, { x: 716, y: 1104, w: 126, h: 90 }) < 72 || Math.hypot(player.x - 781, player.y - 1170) < 115) {
      return { id: 'shop', label: '[E] Открыть Магазин «Родничок» (B)' };
    }
    if (distToRect(player.x, player.y, { x: 994, y: 1104, w: 126, h: 90 }) < 72 || Math.hypot(player.x - 1061, player.y - 1170) < 115) {
      return { id: 'shop', label: '[E] Правление СНТ: Магазин и обустройство (B)' };
    }
    // 17. Контейнеры ПУХТО — сдача вторсырья и уборка
    if (puhtoCooldown <= 0 && distToRect(player.x, player.y, { x: 1564, y: 1422, w: 112, h: 66 }) < 76) {
      return { id: 'puhto_sort', label: '[E] Сдать вторсырьё и хлам у ПУХТО (+20 ₽)' };
    }
    // 18. Старый Родник (после нахождения буквы «Р» — напиться воды)
    if (state.lettersFound.r && springCooldown <= 0 && Math.hypot(player.x - 500, player.y - 250) < 92) {
      return { id: 'spring_drink', label: '[E] Напиться родниковой воды (+15% Дзен)' };
    }
    // 19. Колодец на Участке № 13
    if (state.upgrades.well && wellCooldown <= 0 && Math.hypot(player.x - 534, player.y - 1460) < 56) {
      return { id: 'well_drink', label: '[E] Набрать студёной воды из колодца (+12% Дзен)' };
    }
    // 20. КПП А-120
    if (kppCooldown <= 0 && Math.hypot(player.x - 1200, player.y - 1756) < 60) {
      return { id: 'kpp_wave', label: '[E] Поздороваться со сторожем КПП А-120' };
    }
    // 21. ТП-63 в штатном режиме — осмотр щитка и проверка напряжения
    if (!state.blackout && (distToRect(player.x, player.y, TP63_RECT) < 96 || Math.hypot(player.x - 1341, player.y - 1455) < 122)) {
      return {
        id: 'tp_inspect',
        label: tpCooldown <= 0
          ? '[E] Проверить щиток и фазы на ТП-63 (+20 ₽)'
          : '[E] Щиток ТП-63 (проверить напряжение)'
      };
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
    if (act.id === 'festival_gift') {
      if (claimFestival()) floatText(player.x, player.y - 26, '🎁 С праздником! +150 ₽', '#ffe28a');
    } else if (act.id === 'extra_harvest') {
      const plot = state.extraPlot;
      const reward = plot.greenhouse ? 240 : 140;
      earnRubles(reward); plot.cooldown = 90;
      if (pingTarget && pingTarget.icon === '🌻' && pingTarget.x === EXTRA_PLOT.x && pingTarget.y === EXTRA_PLOT.y) clearPingIfAt(EXTRA_PLOT.x, EXTRA_PLOT.y, 5, '🌻');
      state.zen = Math.min(100, state.zen + 8);
      floatText(player.x, player.y - 26, `🌻 Участок № 45: +${reward} ₽`, '#68d391');
      AudioFX.playCoin(); saveGame();
    } else if (act.id === 'job_wait') {
      floatText(player.x, player.y - 25, act.label.replace('[E] ', ''), '#ffe28a');
    } else if (act.id === 'job_action') {
      const progress = state.errands.active, job = progress && JOBS.find(j => j.id === progress.id);
      if (job && (!job.motor || state.vehicleIdx !== 0) && (!job.vehicle || state.vehicleIdx === job.vehicle) && (!job.winter || state.season === 'winter') && (!job.coal || expansion().coal >= job.coal)) {
        if (job.destination && !progress.step) {
          progress.step = 1; markDestination(job.destination, job.name, '🚏');
          newChat('Сосед сел! Отвезите его к отмеченному месту.');
        } else {
          if (job.coal) expansion().coal -= job.coal;
          const reward = jobReward(job); earnRubles(reward); state.rep += 5; state.zen = Math.min(100, state.zen + (job.zen || 5));
          state.errands.completed[job.id] = state.day; state.errands.total++; state.errands.active = null;
          floatText(player.x, player.y - 26, `🤝 Выполнено: +${reward} ₽`, '#68d391');
          newChat('Спасибо за помощь, сосед!'); pingTarget = null; focusNextGoal(true);
        }
        saveGame();
      }
    } else if (act.id === 'land_harvest') {
      const lot = WorldMod.PURCHASABLE_PLOTS.find(p => p.id === act.lotId);
      if (lot && plotGarden(lot) && plotOwned(lot) && !(state.plotHarvest[lot.id] > 0)) {
        state.plotHarvest[lot.id] = 90; earnRubles(100); state.zen = Math.min(100, state.zen + 5);
        floatText(player.x, player.y - 26, '🌱 Урожай участка: +100 ₽', '#68d391'); AudioFX.playCoin(); saveGame();
      }
    } else if (act.id === 'spring_clear') {
      state.springPlot.cleared = true; state.springPlot.cooldown = 0;
      floatText(player.x, player.y - 26, '🌱 Грядки расчищены! Соберите первый урожай.', '#68d391');
      newChat('Виталич: Отлично расчистил грядки! Родник остаётся доступным всем.');
      saveGame();
    } else if (act.id === 'spring_harvest') {
      earnRubles(140); state.springPlot.cooldown = 90; state.zen = Math.min(100, state.zen + 8);
      floatText(player.x, player.y - 26, '🌱 Участок № 0: +140 ₽', '#68d391');
      AudioFX.playCoin(); saveGame();
    } else if (act.id === 'spring_growing') {
      floatText(player.x, player.y - 26, `🌱 Урожай растёт: ${Math.ceil(state.springPlot.cooldown)} с`, '#ffe28a');
    } else if (act.id === 'wild_scare') {
      clearWild('Зверь убежал в лес, урожай цел!');
    } else if (act.id === 'pet_pat' || act.id === 'pet_play' || act.id === 'pet_rest') {
      const p = state.homestead.pet;
      if (act.id === 'pet_rest') p.rest = Math.min(100, p.rest + 35);
      else p.mood = Math.min(100, p.mood + (act.id === 'pet_play' ? 35 : 12));
      state.zen = Math.min(100, state.zen + (p.breed === 'corgi' ? 12 : 7));
      floatText(player.x, player.y - 30, `${p.name}: настроение ${Math.round(p.mood)}%, отдых ${Math.round(p.rest)}%`, '#ffe28a'); saveGame();
    } else if (act.id === 'boat_rent') {
      state.rubles -= 100; expansion().boating = true;
      player.x = BOAT_DOCK.x; player.y = WorldMod.riverCenterY(player.x);
      player.speed = 0; newChat('Лодочник: гуляй по реке до плотины! Нажми действие, чтобы вернуться на причал.');
      saveGame();
    } else if (act.id === 'boat_return') {
      expansion().boating = false;
      const safe = WorldMod.findSafePoint(BOAT_DOCK.x, BOAT_DOCK.y, player.r);
      player.x = safe.x; player.y = safe.y; player.speed = 0;
      floatText(player.x, player.y - 26, '🛶 Лодка возвращена!', '#81e6d9'); saveGame();
    } else if (act.id === 'boat_closed' || act.id === 'boat_poor') {
      floatText(player.x, player.y - 26, act.id === 'boat_closed' ? 'Зимой прокат закрыт' : 'Нужно 100 ₽', '#ffe28a');
    } else if (act.id === 'gazebo_rest' || act.id === 'swing_rest') {
      state.zen = Math.min(100, state.zen + 30);
      floatText(player.x, player.y - 26, '🌿 Отдохнули! +30 Дзена', '#68d391'); saveGame();
    } else if (act.id === 'walker_bye') {
      walker.active = 0; walker.cooldown = 120;
      floatText(walker.x, walker.y - 35, 'До встречи, сосед!', '#ffe28a');
    } else if (act.id === 'mushroom') {
      const ex = expansion();
      if (ex.mushroomsDay !== state.day) { ex.mushroomsDay = state.day; ex.mushroomMask = 0; }
      ex.mushroomMask |= 1 << act.idx;
      const reward = ex.basket ? 55 : 35; earnRubles(reward);
      floatText(player.x, player.y - 26, `🍄 Гриб в корзине! +${reward} ₽`, '#ffe28a');
      saveGame();
    } else if (act.id === 'berry') {
      const ex = expansion();
      if (ex.berriesDay !== state.day) { ex.berriesDay = state.day; ex.berryMask = 0; }
      ex.berryMask |= 1 << act.idx; earnRubles(30);
      floatText(player.x, player.y - 26, 'Ягоды собраны! +30 ₽', '#ba96ed'); saveGame();
    } else if (act.id === 'delivery_pick') {
      expansion().delivery = 2;
      markDestination(DELIVERY_HOME, 'Разгрузить стройматериалы у участка № 13', '📦');
      newChat('Материалы забраны на базе А-120! Везите их к участку № 13.');
      saveGame();
    } else if (act.id === 'delivery_finish') {
      expansion().delivery = 0; expansion().lastDeliveryDay = state.day;
      const reward = expansion().trailer && state.vehicleIdx === 1 ? 250 : 180;
      earnRubles(reward); state.rep += 5;
      floatText(player.x, player.y - 26, `📦 Доставка завершена! +${reward} ₽`, '#ffe28a');
      newChat('Спасибо за стройматериалы! Следующий заказ будет доступен завтра.');
      pingTarget = null; focusNextGoal(true); saveGame();
    } else if (act.id === 'coal_zina') {
      const ex = expansion(); ex.coal -= 2; ex.mineStage = 3;
      newChat('Баба Зина: спасибо за уголь! А в шахте что-то светится — загляни ещё раз.');
      markDestination(MINE, 'Вернуться к шахте Винокурки', '⛏'); saveGame();
    } else if (act.id === 'coal_heat') {
      expansion().coal--; state.heat = 100;
      floatText(player.x, player.y - 26, '🔥 Печь разгорелась! Тепло 100%', '#ffe28a'); saveGame();
    } else if (act.id === 'mine_coal') {
      const ex = expansion();
      if (ex.mineStage === 3) {
        ex.mineStage = 4;
        newChat('Под углём обнаружился странный металлический диск! Позови соседей к шахте.');
        floatText(player.x, player.y - 26, '🛸 Обнаружен таинственный объект!', '#81e6d9');
      } else if (ex.mineStage === 4) {
        ex.mineStage = 5;
        newChat('Все соседи собрались у шахты: корабль засиял, и СНТ отправилось к звёздам!');
        $('ufo-overlay').classList.remove('hidden');
        syncModalPause();
        $('btn-ufo-continue').focus();
      } else {
        const amount = ex.betterPickaxe ? 2 : 1; ex.coal += amount; ex.mined += amount;
        floatText(player.x, player.y - 26, `⛏ Добыто угля: ${ex.coal}`, '#ffe28a');
        if (ex.mineStage === 0) { ex.mineStage = 1; newChat('Кеша: в шахте есть уголь! Добудь три куска, а потом поможем Бабе Зине.'); }
        if (ex.mineStage === 1 && ex.mined >= 3) {
          ex.mineStage = 2; newChat('Отнеси два угля Бабе Зине на 7-ю линию — растопим печь!');
          markDestination({x: 1925, y: 976}, 'Отнести уголь Бабе Зине', '🔥');
        }
      }
      saveGame();
    } else if (act.id === 'fix_tp') {
      fixBlackout(true);
    } else if (act.id === 'crate') {
      const c = entities.crates.splice(act.idx, 1)[0];
      earnRubles(c.bonus);
      state.rdc += 2;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, `+${c.bonus} ₽ +2 RDC!`, '#f6c445');
      scheduleEventRest(60);
      if (pingTarget && pingTarget.followRef === c) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'fire') {
      const f = entities.fires.splice(act.idx, 1)[0];
      earnRubles(110);
      state.rep += 10;
      state.stats.firesPutOut = (state.stats.firesPutOut || 0) + 1;
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '+110 ₽ Пожар потушен!', '#68d391');
      addChatMessage({ charId: 'yura', sender: CAST.yura.name, text: 'Отлично сработано! Настоящий контроль, зачёт по пожарной!', specialFrame: 4 });
      scheduleEventRest(75);
      if (pingTarget && pingTarget.followRef === f) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'flood') {
      const fl = entities.floods.splice(act.idx, 1)[0];
      earnRubles(120);
      state.rep += 12;
      state.stats.floodsCleared = (state.stats.floodsCleared || 0) + 1;
      if (state.story.vinokurka < 2) state.story.vinokurka = 2;
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '+120 ₽ Перепуск воды открыт!', '#63b3ed');
      const cFlDone = getContact('sveta');
      addChatMessage({ ini: cFlDone.ini, bg: cFlDone.bg, sender: cFlDone.name, text: 'Вода пошла через Среднюю линию, труба свободна! Огромное спасибо, сосед! 🌊' });
      scheduleEventRest(75);
      if (pingTarget && pingTarget.followRef === fl) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'snowdrift') {
      const sn = entities.snowdrifts.splice(act.idx, 1)[0];
      spawnSeasonalBurst(sn.x, sn.y, 'snow');
      earnRubles(115);
      state.rep += 12;
      state.heat = Math.min(100, state.heat + 8);
      AudioFX.playCoin();
      floatText(sn.x, sn.y - 24, '+115 ₽ Проезд расчищен!', '#90cdf4');
      const cSnowOk = getContact('valera');
      addChatMessage({ ini: cSnowOk.ini, bg: cSnowOk.bg, sender: cSnowOk.name, text: `❄ Спасибо, сосед! Сугроб (${sn.label}) убран — проезд снова чистый!` });
      scheduleEventRest(70);
      if (pingTarget && pingTarget.followRef === sn) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'leaf_pile') {
      const lf = entities.leafPiles.splice(act.idx, 1)[0];
      spawnSeasonalBurst(lf.x, lf.y, 'leaves');
      earnRubles(95);
      state.rep += 10;
      AudioFX.playCoin();
      floatText(lf.x, lf.y - 24, '+95 ₽ Листва убрана!', '#f6ad55');
      const cLeafOk = getContact('sveta');
      addChatMessage({ ini: cLeafOk.ini, bg: cLeafOk.bg, sender: cLeafOk.name, text: `🍂 Чистота! Завал листвы (${lf.label}) разобран, водосток не забьёт!` });
      scheduleEventRest(70);
      if (pingTarget && pingTarget.followRef === lf) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'dog') {
      const dog = entities.dog;
      entities.dog = null;
      earnRubles(90);
      state.zen = Math.min(100, state.zen + 15);
      state.rep += 10;
      state.stats.petsSaved = (state.stats.petsSaved || 0) + 1;
      if (state.story.blackDachnik < 2) state.story.blackDachnik = 2;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, '+90 ₽ Пёс спасён! Бирка «Уч. 0»', '#f6c445');
      const cDogDone = getContact('katya');
      addChatMessage({ ini: cDogDone.ini, bg: cDogDone.bg, sender: cDogDone.name, text: 'Собака нашлась, хозяин счастлив! А на ошейнике у него была старая бирка «Участок № 0 · 1992» — проверь Родник за 1-й линией!' });
      scheduleEventRest(70);
      if (pingTarget && pingTarget.followRef === dog) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'cat') {
      const cat = entities.cats.splice(act.idx, 1)[0];
      earnRubles(65);
      state.zen = Math.min(100, state.zen + 20);
      state.stats.petsSaved = (state.stats.petsSaved || 0) + 1;
      AudioFX.playMeow();
      floatText(player.x, player.y - 24, '+65 ₽ +20% Дзен!', '#f6ad55');
      if (cat.label && cat.label.indexOf('ПУХТО') >= 0) {
        const cCatDone = getContact('toma');
        addChatMessage({ ini: cCatDone.ini, bg: cCatDone.bg, sender: cCatDone.name, text: 'Рыжика у контейнеров подобрали и отогрели! Спасибо вам, добрые соседи! 🧡' });
      } else {
        addChatMessage({ charId: 'baba_zina', sender: CAST.baba_zina.name, text: 'Дай бог здоровья, милок! Вот тебе баночка малинового варенья!', specialFrame: 5 });
      }
      scheduleEventRest(65);
      if (pingTarget && pingTarget.followRef === cat) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'seasonal') {
      const q = state.seasonalQuest;
      const def = SEASONAL_QUESTS[q.kind];
      q.step++;
      if (q.step < def.steps.length) {
        const step = def.steps[q.step];
        floatText(player.x, player.y - 24, `✓ ${step.label}`, '#ffe28a');
        setPing(step.x, step.y, step.label, 240, def.icon, null, false, { taskKind: 'seasonal', manual: true });
      } else {
        state.seasonalQuest = null;
        earnRubles(def.reward);
        state.rep += 12;
        state.zen = Math.min(100, state.zen + 10);
        if (q.kind === 'winter') state.heat = Math.min(100, state.heat + 15);
        state.stats.seasonalDone = (state.stats.seasonalDone || 0) + 1;
        AudioFX.playCoin();
        floatText(player.x, player.y - 24, `+${def.reward} ₽ · ${def.title}`, '#68d391');
        addChatMessage({ charId: def.charId, sender: CAST[def.charId].name, text: def.done });
        scheduleEventRest(75);
        if (pingTarget && pingTarget.taskKind === 'seasonal') pingTarget = null;
        focusNextGoal(true);
      }
      syncChatTaskButtons();
    } else if (act.id === 'order_pick') {
      state.activeOrder.picked = true;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, `🧺 Взято: ${state.activeOrder.itemName}`, '#ffe28a');
      setPing(state.activeOrder.dropX, state.activeOrder.dropY, `Отнести: ${state.activeOrder.itemName}`, 240, '📬', null, false, { taskKind: 'order', manual: true });
    } else if (act.id === 'mihalych_talk') {
      mihalychQuietDay = state.day;
      mihalychSeq++;
      earnRubles(55);
      state.rep += 6;
      state.zen = Math.min(100, state.zen + 12);
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, '🤫 +55 ₽ +12% Дзен · Триммер затих!', '#68d391');
      const cMih = getContact('mihalych');
      addChatMessage({
        ini: cMih.ini,
        bg: cMih.bg,
        sender: cMih.name,
        text: 'Ладно-ладно, сосед, глушу бензотриммер на сегодня! Отдыхай спокойно на 13-м! ☕'
      });
      syncChatTaskButtons();
      if (pingTarget && pingTarget.icon !== '🧺' && pingTarget.icon !== '📬') {
        clearPingIfAt(MIHALYCH_SPOT.x, MIHALYCH_SPOT.y, 115);
      }
    } else if (act.id === 'order_drop') {
      const ord = state.activeOrder;
      state.activeOrder = null;
      earnRubles(ord.reward);
      state.rep += 12;
      state.zen = Math.min(100, state.zen + 8);
      state.stats.ordersDone = (state.stats.ordersDone || 0) + 1;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, `+${ord.reward} ₽ Помощь соседу!`, '#68d391');
      addChatMessage({ ini: ord.ini, bg: ord.bg, sender: ord.sender, text: ord.doneText });
      scheduleEventRest(75);
      pingTarget = null;
      focusNextGoal(true);
    } else if (act.id === 'dps_check') {
      entities.dpsPost.checked = true;
      state.stats.dpsChecked = (state.stats.dpsChecked || 0) + 1;
      scheduleEventRest(65);
      if (isNightMode() && !state.flashlightOn) {
        state.zen = Math.max(10, state.zen - 10);
        floatText(player.x, player.y - 24, '🚓 ДПС: Включите фары/фонарик!', '#fc8181');
      } else {
        earnRubles(35);
        state.rep += 5;
        AudioFX.playCoin();
        floatText(player.x, player.y - 24, '+35 ₽ Документы в порядке!', '#63b3ed');
        const cDpsOk = getContact('pasha');
        addChatMessage({ ini: cDpsOk.ini, bg: cDpsOk.bg, sender: cDpsOk.name, text: 'Инспектор похвалил за фары и порядок на А-120 — СНТ «Родничок» держит марку! 🚓' });
      }
      if (pingTarget && pingTarget.followRef === entities.dpsPost) { pingTarget = null; focusNextGoal(true); }
    } else if (act.id === 'clear_plot') {
      const inc = state.tools.trimmer ? 2 : 1;
      const nextStep = Math.min(4, (state.upgrades.clearedSteps || 0) + inc);
      state.upgrades.clearedSteps = nextStep;
      const clumpCoords = [[460, 1410], [550, 1412], [458, 1506], [552, 1506]];
      const cc = clumpCoords[nextStep - 1] || [player.x, player.y];
      spawnClearingBurst(cc[0], cc[1]);
      earnRubles(20 * inc);
      state.rep += 8 * inc;
      AudioFX.playWeld();
      if (nextStep >= 4) {
        state.upgrades.cleared = true;
        floatText(player.x, player.y - 26, '🌱 Участок расчищен!', '#68d391');
        addChatMessage({
          charId: 'kesha',
          sender: CAST.kesha.name,
          text: 'Ого, да у тебя золотые руки! Бурьян весь выкорчевал! Открывай [🏡 Магазин / B] — пора ставить бытовку и тянуть электричество!',
          specialFrame: 5
        });
        focusNextGoal(true);
      } else {
        floatText(cc[0], cc[1] - 18, `🪓 Раскорчёвка ${nextStep}/4 (+${20 * inc} ₽)`, '#ffe28a');
      }
      WorldMod.invalidate();
    } else if (act.id === 'banya_rest') {
      state.zen = 100;
      state.heat = 100;
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '🧖 Пара в баньке! 100% Дзен и Тепло', '#68d391');
    } else if (act.id === 'harvest') {
      harvestReady = false;
      harvestCooldown = expansion().irrigation ? 50 : 75;
      const fertilizerBonus = expansion().fertilizer ? 55 : 0;
      expansion().fertilizer = false;
      const gross = fertilizerBonus +
        (state.upgrades.beds ? 65 : 45) +
        (state.upgrades.orchard ? 55 : 0) +
        (state.upgrades.greenhouse ? 110 : 0) +
        (state.upgrades.well ? 35 : 0) +
        (state.tools.trimmer ? 25 : 0) +
        (state.tools.drainage ? 35 : 0);
      const bonus = state.homestead.damage ? Math.floor(gross * 0.8) : gross;
      state.homestead.damage = false;
      earnRubles(bonus);
      state.zen = Math.min(100, state.zen + 12);
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, `+${bonus} ₽ Урожай!`, '#68d391');
    } else if (act.id === 'letter_o') {
      state.lettersFound.o = true;
      if (state.story.vinokurka < 3) state.story.vinokurka = 3;
      earnRubles(180);
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, 'Найдена буква «О» и ключ Сани-Рыбака! +180 ₽', '#f6c445');
      addChatMessage({
        charId: 'dyadya_dima',
        sender: CAST.dyadya_dima.name,
        text: 'У плотины нашёл отвалившуюся букву «О» и ключ на 17 Сани-Рыбака!! Загляни к старому Роднику за 1-й линией!',
        landmarkId: 'spring0',
        taskDoneCheck: () => !!state.lettersFound.r,
        doneLabel: '✓ Родник пройден',
        specialFrame: 5
      });
      if (pingTarget && Math.hypot(pingTarget.x - 2290, pingTarget.y - 360) < 130) pingTarget = null;
      focusNextGoal(true);
    } else if (act.id === 'letter_r') {
      state.lettersFound.r = true;
      state.lettersFound.springKey = true;
      if (state.story.blackDachnik < 3) state.story.blackDachnik = 3;
      earnRubles(240);
      state.rep += 25;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, 'Буква «Р» и Реестр Уч. № 0! +240 ₽', '#68d391');
      addChatMessage({
        charId: 'vitalich',
        sender: CAST.vitalich.name,
        text: 'НЕВЕРОЯТНО!! На Роднике найден старый реестр Участка № 0 и буква «Р»! Осталось включить свет на 8-й линии у леса!',
        landmarkId: 'lane8',
        taskDoneCheck: () => state.story.blackDachnik >= 4,
        doneLabel: '✓ Свет 8-й линии включён',
        specialFrame: 5
      });
      if (pingTarget && Math.hypot(pingTarget.x - 500, pingTarget.y - 275) < 120) pingTarget = null;
      focusNextGoal(true);
    } else if (act.id === 'story_8line') {
      state.story.blackDachnik = 4;
      earnRubles(300);
      state.rep += 40;
      state.zen = 100;
      AudioFX.playCoin();
      floatText(player.x, player.y - 26, '💡 Глава 4/4: Свет 8-й линии включён! +300 ₽', '#8ce6b0');
      const c8done = getContact('valera');
      addChatMessage({ ini: c8done.ini, bg: c8done.bg, sender: c8done.name, text: '✅ УРА!! Уличное освещение по 8-й линии от средней дороги к лесу восстановлено! Табличка Уч. № 0 установлена — дух Чёрного дачника обрёл покой!' });
      pingTarget = null;
      focusNextGoal(true);
    } else if (act.id === 'story_dam') {
      state.story.vinokurka = 4;
      earnRubles(380);
      state.rdc += 6;
      state.rep += 40;
      AudioFX.playCoin();
      floatText(player.x, player.y - 26, '🏆 Глава 4/4: Вывеска спасена! +380 ₽ +6 RDC', '#ffe89e');
      addChatMessage({ charId: 'vitalich', sender: CAST.vitalich.name, text: 'СНТ «РОДНИЧОК» сияет без сбоев, а за плотиной 1862 г. найден старый сундук мельника! Слава почётному дачнику с 13-го участка!!', specialFrame: 5 });
      pingTarget = null;
      focusNextGoal(true);
    } else if (act.id === 'pond_fish') {
      fishCooldown = 42;
      const catches = [
        { name: 'Золотистый карасик', val: 30 },
        { name: 'Полосатый окунёк', val: 40 },
        { name: 'Крупная щучка Винокурки', val: 50 },
        { name: 'Зеркальный карп', val: 65 },
        { name: 'Пожарное ведро с блёснами', val: 25 },
        { name: 'Тот самый поплавок Василия', val: 45 }
      ];
      const loot = catches[Math.floor(Math.random() * catches.length)];
      earnRubles(loot.val);
      state.zen = Math.min(100, state.zen + 10);
      state.rep += 4;
      state.stats.fishCaught = (state.stats.fishCaught || 0) + 1;
      AudioFX.playWater();
      setTimeout(() => AudioFX.playCoin(), 140);
      floatText(player.x, player.y - 26, `🐟 ${loot.name}! +${loot.val} ₽ +10% Дзен`, '#81e6d9');
      clearPingIfAt(1341, 1252, 125);
    } else if (act.id === 'puhto_sort') {
      puhtoCooldown = 45;
      earnRubles(20);
      state.rep += 3;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, '♻ Сортировка у ПУХТО! +20 ₽ +3 Реп', '#68d391');
      clearPingIfAt(1622, 1514, 110);
    } else if (act.id === 'spring_drink') {
      springCooldown = 20;
      state.zen = Math.min(100, state.zen + 15);
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '💧 Ледяная вода Родника! +15% Дзен', '#90cdf4');
      clearPingIfAt(500, 294, 110);
    } else if (act.id === 'well_drink') {
      wellCooldown = 20;
      state.zen = Math.min(100, state.zen + 12);
      AudioFX.playWater();
      floatText(player.x, player.y - 24, '🪣 Водичка из своего колодца! +12% Дзен', '#90cdf4');
      clearPingIfAt(534, 1460, 95);
    } else if (act.id === 'tractor_check') {
      tractorDoneDay = state.day;
      earnRubles(25);
      state.rep += 3;
      AudioFX.playCoin();
      floatText(player.x, player.y - 24, '🚜 Колесо подкачано! +25 ₽', '#f6c445');
      clearPingIfAt(845, 1220, 95);
    } else if (act.id === 'kpp_wave') {
      kppCooldown = 20;
      state.zen = Math.min(100, state.zen + 3);
      AudioFX.playSwitch(false);
      floatText(player.x, player.y - 24, '🚧 Сторож КПП: «Доброго пути, сосед!»', '#cbd6ce');
      clearPingIfAt(1200, 1760, 95);
    } else if (act.id === 'tp_inspect') {
      AudioFX.playSwitch(false);
      if (tpCooldown <= 0) {
        tpCooldown = 60;
        earnRubles(20);
        state.rep += 3;
        AudioFX.playCoin();
        floatText(player.x, player.y - 24, '⚡ +20 ₽ ТП-63: 228 В на всех фазах!', '#68d391');
      } else {
        floatText(player.x, player.y - 24, '⚡ ТП-63: 228 В · Автоматы в норме', '#90cdf4');
      }
      tpInspectSeq++;
      syncChatTaskButtons();
      clearPingIfAt(1341, 1485, 110, '⚡');
    } else if (act.id === 'shop') {
      if (pingTarget && pingTarget.icon !== '🧺' && pingTarget.icon !== '📬') {
        clearPingIfAt(752, 1222, 110) || clearPingIfAt(1061, 1222, 110);
      }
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
        earnRubles(160);
        state.rdc += 3;
        state.rep += 15;
        state.bestiary[m.kind] = true;
        m.snapped = true;
        if (m.kind === 'chernyi' && state.story.blackDachnik < 1) {
          state.story.blackDachnik = 1;
        }
        if (m.kind === 'chudishe' && state.story.vinokurka < 1) {
          state.story.vinokurka = 1;
        }
        const mName = m.kind === 'chernyi' ? 'Чёрного дачника' : 'Чудища Винокурки';
        floatText(m.x, m.y - 28, `📷 ЧЁТКИЙ КАДР! +160 ₽ +3 RDC`, '#ffe28a');
        addChatMessage({
          charId: m.kind === 'chernyi' ? 'chernyi' : 'chudishe',
          sender: m.kind === 'chernyi' ? 'КАДР ИЗ ЧАТА' : 'СРОЧНО В ЧАТ!',
          text: `УЧАСТОК № 13 ТОЛЬКО ЧТО СНЯЛ ${mName.toUpperCase()} ВПЛОТНУЮ!! Расследование перешло на следующую главу!`,
          evidenceId: m.kind === 'chernyi' ? 'img_0214' : 'img_0219',
          specialFrame: 1
        });
        setTimeout(() => {
          addChatMessage({
            charId: 'andrey',
            sender: CAST.andrey.name,
            text: m.kind === 'chernyi'
              ? 'Шляпу снимаю, сосед! Поищи теперь потерявшуюся чёрную собаку с биркой и загляни к Роднику на Уч. 0!'
              : 'Вот это кадр!! Только Чудище ветками забило трубу под Средней дорогой — скоро затопит, проверь перепуск!',
            specialFrame: 4
          });
        }, 1200);
        entities.monster = null;
        scheduleMonsterRest(240 + Math.random() * 120);
        scheduleEventRest(75);
        if (m.kind === 'chudishe' && entities.floods.length === 0) spawnFlood();
        if (m.kind === 'chernyi' && !entities.dog) spawnDog();
        updateHud();
        saveGame();
        return;
      }
    }
    state.flashlightOn = !state.flashlightOn;
    AudioFX.playSwitch(!state.flashlightOn);
  }

  // ==================== РЕНДЕР КАРТЫ, ОСВЕЩЕНИЯ И ПОРТРЕТОВ ====================
  function drawNewDecor(c) {
    const ex = expansion();
    c.save(); c.textAlign = 'center';
    // Дополнительный участок: свободный до покупки, затем грядки и теплица.
    const plot = state.extraPlot;
    c.save();
    c.fillStyle = plot.owned ? 'rgba(102, 67, 38, 0.32)' : 'rgba(117, 99, 68, 0.24)';
    c.fillRect(975, 815, 170, 165);
    c.strokeStyle = '#9d7141'; c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeRect(969, 802, 182, 188); c.setLineDash([]);
    if (plot.owned) {
      for (let row = 0; row < 3; row++) {
        c.fillStyle = '#765032'; c.fillRect(990, 835 + row * 35, 90, 23);
        c.fillStyle = plot.cooldown <= 0 ? '#e65f3f' : '#77a955';
        for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(1001 + i * 18, 847 + row * 35, 5, 0, Math.PI * 2); c.fill(); }
      }
      if (plot.greenhouse) {
        c.fillStyle = 'rgba(183, 234, 221, 0.8)'; c.fillRect(1094, 831, 42, 91);
        c.strokeStyle = '#e9f5d6'; c.lineWidth = 3; c.strokeRect(1094, 831, 42, 91);
        c.beginPath(); c.moveTo(1094, 853); c.lineTo(1136, 853); c.moveTo(1115, 832); c.lineTo(1115, 922); c.stroke();
      }
    }
    c.textAlign = 'center'; c.font = 'bold 15px sans-serif'; c.lineWidth = 4; c.strokeStyle = '#342317'; c.fillStyle = '#fff5cd';
    const lotLabel = plot.owned ? (plot.cooldown <= 0 ? '🌻 Урожай готов · № 45' : '🌱 Растёт · № 45') : '📜 Участок № 45 продаётся';
    c.strokeText(lotLabel, 1060, 971); c.fillText(lotLabel, 1060, 971);
    c.restore();
    // Грядки у Родника расположены отдельно от воды и не создают коллизий.
    if (state.territory.owned.spring0) {
      c.save();
      c.fillStyle = state.springPlot.cleared ? 'rgba(107, 70, 40, 0.34)' : 'rgba(80, 105, 38, 0.30)';
      c.fillRect(575, 365, 90, 54);
      c.strokeStyle = '#a8864e'; c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeRect(573, 363, 94, 58); c.setLineDash([]);
      if (state.springPlot.cleared) {
        for (let row = 0; row < 2; row++) {
          c.fillStyle = '#765032'; c.fillRect(583, 370 + row * 23, 74, 17);
          c.fillStyle = state.springPlot.cooldown <= 0 ? '#ef7754' : '#8bc66b';
          for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(592 + i * 14, 378 + row * 23, 4, 0, Math.PI * 2); c.fill(); }
        }
      } else {
        c.strokeStyle = '#607b30'; c.lineWidth = 3;
        for (let i = 0; i < 7; i++) { const x = 584 + i * 12, y = 394 + (i % 2) * 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y - 12); c.moveTo(x, y); c.lineTo(x + 4, y - 14); c.stroke(); }
      }
      const label = !state.springPlot.cleared ? '🌿 Расчистить грядки · № 0' : (state.springPlot.cooldown <= 0 ? '🌱 Урожай готов · № 0' : '🌱 Урожай растёт · № 0');
      c.textAlign = 'center'; c.font = 'bold 13px sans-serif'; c.lineWidth = 4; c.strokeStyle = '#342317'; c.fillStyle = '#fff5cd';
      c.strokeText(label, SPRING_GARDEN.x, 354); c.fillText(label, SPRING_GARDEN.x, 354);
      c.restore();
    }
    // Таблички у ворот: строения и живущие в них соседи остаются на месте.
    c.save(); c.textAlign = 'center'; c.font = 'bold 12px sans-serif'; c.lineWidth = 4;
    for (const lot of WorldMod.PURCHASABLE_PLOTS) {
      if (!plotOwned(lot) || lot.id === SPECIAL_PLOT_ID) continue;
      const point = gardenPoint(lot);
      if (plotGarden(lot)) {
        c.fillStyle = '#765032'; c.fillRect(point.x - 14, point.y + 7, 28, 10);
        c.fillStyle = (state.plotHarvest[lot.id] || 0) > 0 ? '#8fba72' : '#e87c57';
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(point.x - 9 + i * 9, point.y + 12, 3, 0, Math.PI * 2); c.fill(); }
      }
      c.fillStyle = '#ffe172'; c.strokeStyle = '#40301b';
      const text = plotGarden(lot) ? ((state.plotHarvest[lot.id] || 0) > 0 ? '🌱 Растёт' : '🌱 Урожай +100 ₽') : '🏡 Ваш участок';
      c.strokeText(text, point.x, point.y - 8); c.fillText(text, point.x, point.y - 8);
    }
    c.restore();
    const holiday = displayedFestival();
    if (holiday) {
      c.font = '28px sans-serif'; c.fillText(holiday.icon, 496, 1382); c.fillText(holiday.icon, 1045, 1245);
      c.strokeStyle = '#ffca5f'; c.lineWidth = 2; c.beginPath(); c.moveTo(407, 1550); c.quadraticCurveTo(500, 1580, 593, 1550); c.stroke();
      const colors = ['#f48770', '#ffe989', '#8ed3ad', '#8bc9ef'];
      for (let i = 0; i < 11; i++) {
        const t = i / 10; c.fillStyle = colors[i % colors.length]; c.beginPath();
        c.arc(407 + 186 * t, 1550 + 60 * t * (1 - t), 3.5, 0, Math.PI * 2); c.fill();
      }
    }
    // Декоративные флагштоки не изменяют коллизии и не перекрывают действия.
    function drawPole(pole, poleX, poleY) {
      if (!pole || !pole.built) return;
      c.save(); c.strokeStyle = '#e9e6d4'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(poleX, poleY); c.lineTo(poleX, poleY - 68); c.stroke();
      c.fillStyle = '#e7bd62'; c.beginPath(); c.arc(poleX, poleY - 69, 3, 0, Math.PI * 2); c.fill();
      const flag = FLAGS.find(item => item.id === pole.selected && pole.owned[item.id]);
      if (flag) drawFlag(c, flag, poleX + 2, poleY - 66, 43, 29);
      c.restore();
    }
    drawPole(state.flagpole, 548, 1546);
    WorldMod.PURCHASABLE_PLOTS.forEach(lot => {
      if (!plotOwned(lot)) return;
      const pole = state.plotFlagpoles[lot.id];
      if (!pole || !pole.built) return;
      // У ворот внутри участка; особые участки имеют собственные координаты.
      const x = lot.id === 'spring0' ? 665 : lot.id === SPECIAL_PLOT_ID ? 982 : lot.x - 48;
      const y = lot.id === 'spring0' ? 425 : lot.id === SPECIAL_PLOT_ID ? 975 : lot.id.endsWith('_nt') ? lot.y + 55 : lot.y - 45;
      drawPole(pole, x, y);
    });
    // Простые рисунки не добавляют непроходимых стен на тесный участок.
    if (ex.gazebo) {
      c.fillStyle = '#ba8951'; c.fillRect(406, 1511, 34, 22);
      c.fillStyle = '#69402a'; c.beginPath(); c.moveTo(402, 1511); c.lineTo(423, 1494); c.lineTo(444, 1511); c.closePath(); c.fill();
      c.fillStyle = '#f6dfab'; c.fillRect(419, 1517, 9, 16);
    }
    if (ex.swing) {
      c.strokeStyle = '#68452f'; c.lineWidth = 3; c.beginPath();
      c.moveTo(553, 1443); c.lineTo(560, 1419); c.lineTo(580, 1419); c.lineTo(587, 1443);
      c.moveTo(564, 1420); c.lineTo(564, 1437); c.lineTo(576, 1437); c.lineTo(576, 1420); c.stroke();
    }
    if (ex.garland) {
      const lit = ex.garlandOn && !state.blackout;
      const colors = ['#ff6374', '#ffe46b', '#6fe9a3', '#8dcfff', '#ed9bff'];
      function strand(x1, y1, x2, y2, count) {
        c.strokeStyle = '#354939'; c.lineWidth = 1.5; c.beginPath();
        c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 9, x2, y2); c.stroke();
        for (let i = 0; i <= count; i++) {
          const t = i / count, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 18 * t * (1 - t);
          c.fillStyle = lit ? colors[(i + Math.floor(elapsed * 2)) % colors.length] : '#7b7e75';
          c.beginPath(); c.arc(x, y + 2, lit ? 3 : 2, 0, Math.PI * 2); c.fill();
        }
      }
      if (state.upgrades.house) strand(407, 1379, 510, 1379, 12);
      else if (state.upgrades.bytovka) strand(408, 1450, 482, 1450, 9);
      strand(408, 1545, 490, 1545, 9); strand(510, 1545, 592, 1545, 9);
    }
    const h = state.homestead;
    c.font = '26px sans-serif';
    if (h.kennel) c.fillText('🏠', KENNEL_POINT.x, KENNEL_POINT.y);
    if (h.toys) c.fillText('🎾', TOY_POINT.x, TOY_POINT.y);
    if (h.pet) { c.fillText(DOG_BREEDS[h.pet.breed].icon, h.pet.x, h.pet.y); }
    if (state.season === 'winter' && h.lastVisitDay > 0 && state.day - h.lastVisitDay <= 1) {
      c.fillStyle = 'rgba(86, 106, 125, 0.65)';
      for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(680 - i * 13, 1554 + (i % 2) * 7, 3, 2, 0, 0, Math.PI * 2); c.fill(); }
    }
    if (h.animal) c.fillText(WILD_ANIMALS[h.animal.kind].icon, wildX(h.animal), 1550);
    c.font = '22px sans-serif';
    if (state.kvass.device) { c.fillText('🥤', 465, 1540); }
    if (ex.gnomes) { c.fillText('🧙', 412, 1460); c.fillText('🍄', 590, 1510); }
    if (ex.gardenLights) { c.fillText('🏮', 409, 1540); c.fillText('🏮', 590, 1540); }
    c.font = '24px sans-serif'; c.fillText('🛶', BOAT_DOCK.x, BOAT_DOCK.y - 10);
    c.font = 'bold 13px sans-serif'; c.fillStyle = '#fff'; c.strokeStyle = '#3b281a'; c.lineWidth = 4;
    c.strokeText('Прокат лодок', BOAT_DOCK.x, BOAT_DOCK.y + 12); c.fillText('Прокат лодок', BOAT_DOCK.x, BOAT_DOCK.y + 12);
    c.restore();
  }

  // Рисуем куст без emoji: старые Android-шрифты могут не содержать символ ягод.
  function drawBerryBush(c, x, y) {
    c.save();
    c.fillStyle = 'rgba(20, 42, 19, 0.28)';
    c.beginPath(); c.ellipse(x, y - 2, 12, 4, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#245c27';
    c.beginPath(); c.ellipse(x - 6, y - 10, 7, 3.2, -0.55, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + 6, y - 11, 7, 3.2, 0.55, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#498e3b';
    c.beginPath(); c.ellipse(x, y - 16, 6, 3, -1.15, 0, Math.PI * 2); c.fill();
    for (const [dx, dy] of [[-5, -7], [2, -7], [-2, -13], [6, -13]]) {
      c.fillStyle = '#292c70'; c.beginPath(); c.arc(x + dx, y + dy, 4.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#596cbd'; c.beginPath(); c.arc(x + dx - 1, y + dy - 1.2, 1.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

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
    drawNewDecor(ctx);
    const sp = WorldMod.ensureSprites();
    ctx.save();
    ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⛏️', MINE.x, MINE.y); ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3b281a'; ctx.lineWidth = 4;
    ctx.strokeText('Шахта Винокурки', MINE.x, MINE.y + 19); ctx.fillText('Шахта Винокурки', MINE.x, MINE.y + 19);
    ctx.font = '24px sans-serif'; ctx.fillText('🧱', DELIVERY_BASE.x, DELIVERY_BASE.y);
    ctx.font = 'bold 13px sans-serif'; ctx.strokeText('База стройматериалов', DELIVERY_BASE.x, DELIVERY_BASE.y + 19); ctx.fillText('База стройматериалов', DELIVERY_BASE.x, DELIVERY_BASE.y + 19);
    if (state.season === 'summer' || state.season === 'autumn') {
      ctx.font = '22px sans-serif';
      MUSHROOMS.forEach((m, i) => { if (expansion().mushroomsDay !== state.day || !(expansion().mushroomMask & (1 << i))) ctx.fillText('🍄', m.x, m.y); });
      BERRIES.forEach((b, i) => { if (expansion().berriesDay !== state.day || !(expansion().berryMask & (1 << i))) drawBerryBush(ctx, b.x, b.y); });
    }
    ctx.font = '24px sans-serif'; ctx.fillText('🚏', STOP.x, STOP.y);
    ctx.font = 'bold 13px sans-serif'; ctx.strokeText('Остановка КПП', STOP.x, STOP.y + 18); ctx.fillText('Остановка КПП', STOP.x, STOP.y + 18);
    if (state.errands.active && state.errands.active.step === 1) { ctx.font = '22px sans-serif'; ctx.fillText('🧑', player.x + 24, player.y - 20); }
    ctx.font = '26px sans-serif'; ctx.fillText('🚶', walker.x, walker.y);
    ctx.restore();

    // 0. Живое дыхание мира: блики воды, дымок из трубы и бабочки/светлячки
    if (pal.snowFactor < 0.5) {
      // Искры на Пожарном пруду (1260..1422 × 1110..1230) и плотине Винокурки
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      for (let w = 0; w < 5; w++) {
        const rx = 1286 + ((w * 27 + Math.sin(elapsed * 2 + w) * 14) % 108);
        const ry = 1138 + ((w * 19 + Math.cos(elapsed * 1.7 + w) * 10) % 62);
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

    // 1. Зона триммера Михалыча днём
    if (!night && state.season === 'summer' && mihalychQuietDay !== state.day) {
      const pulse = 135 + Math.sin(elapsed * 6) * 20;
      ctx.strokeStyle = 'rgba(246, 173, 85, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(500, 945, pulse, 0, Math.PI * 2);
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

    // Парящие круглые маркеры-пины как на макетах UI (кликабельны на карте!)
    const pins = [
      { x: 781, y: 1094, ico: '🛒', col: '#38a169' },
      { x: 1061, y: 1094, ico: '🏠', col: '#d69e2e' },
      { x: 1341, y: 1134, ico: '🐟', col: fishCooldown <= 0 ? '#3182ce' : '#718096' }
    ];
    if (!state.upgrades.cleared) {
      pins.push({ x: 500, y: 1412, ico: '🪓', col: '#dd6b20' });
    } else if (harvestReady && (state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse)) {
      pins.push({ x: 454, y: 1482, ico: '🍅', col: '#e53e3e' });
    }
    if (state.blackout) pins.push({ x: 1341, y: 1388, ico: '⚡', col: '#e53e3e' });
    if (isMihalychTaskActive()) pins.push({ x: 500, y: 928, ico: '🌿', col: '#dd6b20' });
    if (state.activeOrder) {
      const ord = state.activeOrder;
      pins.push({
        x: ord.picked ? ord.dropX : ord.pickX,
        y: (ord.picked ? ord.dropY : ord.pickY) - 22,
        ico: ord.picked ? '📬' : '🧺',
        col: '#f6ad55'
      });
    }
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

    // 5б. Затопленная Средняя дорога (перепуск воды!)
    entities.floods.forEach(fl => {
      ctx.fillStyle = 'rgba(34, 96, 134, 0.56)';
      ctx.beginPath();
      ctx.ellipse(fl.x, fl.y, 64 + Math.sin(elapsed * 2) * 4, 34 + Math.cos(elapsed * 2) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(138, 214, 245, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(fl.x, fl.y, 44 + Math.sin(elapsed * 4) * 5, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fff5cf';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌊 ЗАТОПЛЕНИЕ · [E] Перепуск', fl.x, fl.y - 38);
    });

    // 5б2. Зимние сугробы и осенние завалы листвы
    entities.snowdrifts.forEach(sn => {
      ctx.fillStyle = 'rgba(20, 48, 72, 0.24)';
      ctx.beginPath(); ctx.ellipse(sn.x, sn.y + 8, 42, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#edf6ff';
      ctx.strokeStyle = '#9ec6e6';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sn.x - 10, sn.y, 26, 15, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(sn.x + 12, sn.y + 2, 22, 13, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(sn.x, sn.y - 6, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0f4ff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❄ СУГРОБ · [E] Убрать снег', sn.x, sn.y - 24);
    });

    entities.leafPiles.forEach(lf => {
      ctx.fillStyle = 'rgba(25, 18, 8, 0.24)';
      ctx.beginPath(); ctx.ellipse(lf.x, lf.y + 7, 38, 16, 0, 0, Math.PI * 2); ctx.fill();
      const leafCols = ['#c9621d', '#e58e26', '#9e4716', '#f2b830'];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = leafCols[i];
        ctx.beginPath();
        ctx.ellipse(lf.x + (i - 1.5) * 10, lf.y + (i % 2 ? 3 : -2), 16, 10, i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#5c3114';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lf.x - 20, lf.y + 4); ctx.lineTo(lf.x + 18, lf.y - 5); ctx.stroke();
      ctx.fillStyle = '#ffe8b5';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🍂 ЛИСТВА · [E] Убрать', lf.x, lf.y - 22);
    });

    // 5в. Гражданские машины трассы А-120 + Патруль ДПС (Форносово / у тюрьмы)
    entities.traffic.forEach(car => {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(car.x + 2, car.y + 4, car.w * 0.44, car.h * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!WorldMod.drawVehicleSprite(ctx, car.key, car.x, car.y, car.w, car.h, car.angle, false)) {
        ctx.fillStyle = car.isDps ? '#edf2f7' : '#3182ce';
        ctx.fillRect(car.x - car.w / 2, car.y - car.h / 2, car.w, car.h);
      }
      if (car.isDps) {
        const redOn = Math.floor(elapsed * 10) % 2 === 0;
        ctx.fillStyle = redOn ? '#ff3b30' : '#007aff';
        ctx.beginPath();
        ctx.arc(car.x, car.y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    if (entities.dpsPost) {
      const d = entities.dpsPost;
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(d.x + 2, d.y + 5, 34, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!WorldMod.drawVehicleSprite(ctx, 'car_dps', d.x, d.y, 74, 34, 0, false)) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(d.x - 34, d.y - 16, 68, 32);
      }
      const redOn = Math.floor(elapsed * 11) % 2 === 0;
      const gx = redOn ? (sp && sp.glowRed) : (sp && sp.glowBlue);
      if (gx) ctx.drawImage(gx, d.x - 32, d.y - 32, 64, 64);
      ctx.fillStyle = redOn ? '#ff3b30' : '#1e90ff';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe89e';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚓 Пост ДПС', d.x, d.y - 23);
    }

    // 6. Рыжие коты (Бабы Зины и ПУХТО) + Большая чёрная собака без фосфора
    entities.cats.forEach(c => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 8, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!WorldMod.drawVehicleSprite(ctx, 'pet_cat', c.x, c.y, 40, 27, 0, c.vx < 0)) {
        ctx.fillStyle = '#ed8936';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 2, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    if (entities.dog) {
      const dg = entities.dog;
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.beginPath();
      ctx.ellipse(dg.x, dg.y + 9, 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!WorldMod.drawVehicleSprite(ctx, 'pet_dog', dg.x, dg.y, 48, 26, 0, dg.vx < 0)) {
        ctx.fillStyle = '#1a202c';
        ctx.beginPath();
        ctx.ellipse(dg.x, dg.y, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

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

    // 9. Пролетающий вертолёт Василия (спрайт + вращающийся винт)
    if (entities.heli) {
      const h = entities.heli;
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.beginPath();
      ctx.ellipse(h.x + 28, h.y + 44, 38, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!WorldMod.drawVehicleSprite(ctx, 'heli', h.x, h.y, 106, 38, 0, false)) {
        ctx.fillStyle = '#2b6cb0';
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, 24, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Вращающийся винт поверх втулки
      const hubX = h.x + 14;
      const rot = elapsed * 28;
      ctx.strokeStyle = 'rgba(240, 248, 255, 0.80)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hubX + Math.cos(rot) * 44, h.y + Math.sin(rot) * 44);
      ctx.lineTo(hubX - Math.cos(rot) * 44, h.y - Math.sin(rot) * 44);
      ctx.moveTo(hubX + Math.cos(rot + Math.PI / 2) * 44, h.y + Math.sin(rot + Math.PI / 2) * 44);
      ctx.lineTo(hubX - Math.cos(rot + Math.PI / 2) * 44, h.y - Math.sin(rot + Math.PI / 2) * 44);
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
    if (expansion().boating) {
      c.save(); c.translate(player.x, player.y); c.rotate(player.angle);
      c.fillStyle = '#77482a'; c.beginPath(); c.ellipse(0, 0, 25, 11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d5ac72'; c.beginPath(); c.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#315d7c'; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#e4c491'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -16); c.lineTo(5, 16); c.stroke();
      c.restore(); return;
    }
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
      if (!WorldMod.drawVehicleSprite(c, 'veh_wheelbarrow', 11, 0, 38, 20, 0, false)) {
        c.fillStyle = '#38a169';
        c.fillRect(4, -8, 16, 16);
      }
      // Дачник/дачница за ручками тачки
      c.fillStyle = jacket;
      c.beginPath();
      c.ellipse(-8 + step * 0.3, 0, 7, 10, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fbd38d';
      c.beginPath();
      c.arc(-7, 0, 5.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = hatCol;
      c.beginPath();
      c.arc(-7, 0, 5.6, -Math.PI * 0.7, Math.PI * 0.7);
      c.fill();
      c.fillRect(-3, -4, 4, 8);
    } else if (state.vehicleIdx === 1) {
      if (!WorldMod.drawVehicleSprite(c, 'veh_motoblock', 4, 0, 56, 22, 0, false)) {
        c.fillStyle = '#dd6b20';
        c.fillRect(-4, -10, 24, 20);
      }
      // Водитель верхом на сиденье/прицепе
      c.fillStyle = jacket;
      c.beginPath();
      c.ellipse(-12, 0, 6.5, 9, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = hatCol;
      c.beginPath();
      c.arc(-11, 0, 5.5, 0, Math.PI * 2);
      c.fill();
    } else if (state.vehicleIdx === 3 || state.vehicleIdx === 4) {
      // Вид сверху: самостоятельные силуэты техники вместо спрайта внедорожника.
      if (state.vehicleIdx === 3) {
        c.fillStyle = '#1c2520';
        [[-16, -12], [-16, 7], [12, -12], [12, 7]].forEach(([x, y]) => c.fillRect(x, y, 10, 7));
        c.fillStyle = '#6aa835'; c.beginPath(); c.roundRect(-18, -9, 38, 18, 5); c.fill();
        c.fillStyle = '#35442c'; c.fillRect(-20, -7, 7, 14); c.fillRect(14, -7, 6, 14);
      } else {
        c.fillStyle = '#1b2024'; c.beginPath(); c.roundRect(-25, -4, 13, 8, 4); c.fill();
        c.beginPath(); c.roundRect(13, -4, 13, 8, 4); c.fill();
        c.fillStyle = '#bc3030'; c.beginPath(); c.ellipse(1, 0, 17, 6, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#d5d9d1'; c.lineWidth = 2; c.beginPath(); c.moveTo(12, -9); c.lineTo(15, 0); c.lineTo(12, 9); c.stroke();
      }
      c.fillStyle = jacket; c.beginPath(); c.ellipse(-5, 0, 7, 7, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = hatCol; c.beginPath(); c.arc(1, 0, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff2b1'; c.fillRect(19, -3, 3, 6);
    } else {
      if (!WorldMod.drawVehicleSprite(c, 'veh_niva', 2, 0, 64, 30, 0, false)) {
        c.fillStyle = '#edf2f7';
        c.fillRect(-22, -13, 40, 26);
      }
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
      const beamMult = state.tools.powerbank ? 1.38 : 1.0;
      const len = veh.beamLen * beamMult * (0.65 + state.battery / 280) * LIGHT_SCALE;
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

    // Конусы фар машин на А-120 и поста ДПС ночью
    for (let i = 0; i < entities.traffic.length; i++) {
      const car = entities.traffic[i];
      const cx = (car.x - cam.x + viewW / 2) * LIGHT_SCALE;
      const cy = (car.y - cam.y + viewH / 2) * LIGHT_SCALE;
      if (cx < -120 || cx > lw + 120) continue;
      lightCtx.save();
      lightCtx.translate(cx, cy);
      lightCtx.rotate(car.angle);
      lightCtx.fillStyle = 'rgba(255,248,200,0.88)';
      lightCtx.beginPath();
      lightCtx.moveTo(12 * LIGHT_SCALE, 0);
      lightCtx.arc(12 * LIGHT_SCALE, 0, 145 * LIGHT_SCALE, -0.35, 0.35);
      lightCtx.closePath();
      lightCtx.fill();
      lightCtx.restore();
    }
    if (entities.dpsPost && sp && sp.glowWarm) {
      const dx = (entities.dpsPost.x - cam.x + viewW / 2) * LIGHT_SCALE;
      const dy = (entities.dpsPost.y - cam.y + viewH / 2) * LIGHT_SCALE;
      const dr = 115 * LIGHT_SCALE;
      lightCtx.drawImage(sp.glowWarm, dx - dr, dy - dr, dr * 2, dr * 2);
    }

    // Свет на Участке № 13 (фонарь столба 220В / бытовка / дом) + уличные фонари ТП-1372/1373 и 8-й линии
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
      const lamps = [
        [920, 1320], [1200, 1320], [1200, 1602], [640, 1320], [640, 1602],
        [1480, 1040], [1760, 1040], [2040, 1040]
      ];
      if (expansion().gardenLights) lamps.push([409, 1540], [590, 1540]);
      if (expansion().garland && expansion().garlandOn) lamps.push([455, state.upgrades.house ? 1379 : 1450], [450, 1545], [550, 1545]);
      if (state.story.blackDachnik >= 4) {
        lamps.push([2320, 860], [2320, 1040]); // Свет по 8-й линии к лесу после 4-й главы!
      }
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

  let showPlotMarkers = true;
  function ownedMapPlots() {
    return [{ id: 'home13', name: 'Участок № 13 · ваш дом', x: 600, y: 1510 },
      ...WorldMod.PURCHASABLE_PLOTS.filter(plotOwned)];
  }
  function mapHarvestReady(lot) {
    if (lot.id === 'home13') return harvestReady && !!(state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse);
    if (lot.id === SPECIAL_PLOT_ID) return state.extraPlot.owned && state.extraPlot.cooldown <= 0;
    if (lot.id === 'spring0') return !!state.territory.owned.spring0 && state.springPlot.cleared && state.springPlot.cooldown <= 0;
    return plotOwned(lot) && plotGarden(lot) && !(state.plotHarvest[lot.id] > 0);
  }
  function drawPlotMarkers(ctx, width, height, radius) {
    if (!showPlotMarkers) return;
    ownedMapPlots().forEach(lot => {
      ctx.beginPath(); ctx.arc(lot.x * width / WorldMod.W, lot.y * height / WorldMod.H, radius, 0, Math.PI * 2);
      ctx.fillStyle = mapHarvestReady(lot) ? '#f04343' : '#35e389'; ctx.fill(); ctx.strokeStyle = '#102d1b'; ctx.lineWidth = 1.5; ctx.stroke();
    });
  }
  function renderPlotsMap() {
    const canvas = $('plots-map-canvas'), c = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height, sx = w / WorldMod.W, sy = h / WorldMod.H;
    c.fillStyle = '#315a39'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#957b54'; c.lineWidth = 8;
    WorldMod.LANE_XS.forEach(x => { c.beginPath(); c.moveTo(x * sx, 486 * sy); c.lineTo(x * sx, 1825 * sy); c.stroke(); });
    [486, 1040, 1320, 1602, 1825].forEach(y => { c.beginPath(); c.moveTo(220 * sx, y * sy); c.lineTo(2440 * sx, y * sy); c.stroke(); });
    c.strokeStyle = '#4c9abd'; c.lineWidth = 10; c.beginPath();
    for (let x = 1000; x <= WorldMod.W; x += 50) {
      if (x === 1000) c.moveTo(x * sx, WorldMod.riverCenterY(x) * sy);
      else c.lineTo(x * sx, WorldMod.riverCenterY(x) * sy);
    }
    c.stroke();
    c.fillStyle = '#dfebcc'; c.font = 'bold 13px sans-serif';
    c.fillText('Родник', 430 * sx, 275 * sy); c.fillText('А-120', 15, h - 12); c.fillText('Винокурка', w - 115, 40);
    drawPlotMarkers(c, w, h, 7);
    const goal = resolvePingPos();
    if (goal) { c.strokeStyle = '#fff0a0'; c.lineWidth = 3; c.beginPath(); c.arc(goal.x * sx, goal.y * sy, 10, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#ffe052'; c.strokeStyle = '#332900'; c.lineWidth = 2;
    c.beginPath(); c.arc(player.x * sx, player.y * sy, 6, 0, Math.PI * 2); c.fill(); c.stroke();
    $('map-toggle-plots').textContent = showPlotMarkers ? 'Скрыть участки' : 'Показать участки';
    $('map-toggle-plots').setAttribute('aria-pressed', String(showPlotMarkers));
  }
  function openPlotsMap() {
    const select = $('map-plot-select'); select.innerHTML = '';
    ownedMapPlots().forEach(lot => { const option = document.createElement('option'); option.value = lot.id; option.textContent = lot.name + (mapHarvestReady(lot) ? ' · урожай готов' : ''); select.appendChild(option); });
    $('map-overlay').classList.remove('hidden'); syncModalPause(); renderPlotsMap();
  }
  function routeToMapPlot() {
    const lot = ownedMapPlots().find(p => p.id === $('map-plot-select').value);
    if (!lot) return;
    const target = lot.id === 'spring0' ? SPRING_GARDEN : lot.id === SPECIAL_PLOT_ID ? EXTRA_PLOT : lot;
    const dest = WorldMod.findSafePoint(target.x, target.y, player.r);
    // Сохраняем прерванную цель, чтобы она вернулась после истечения маршрута.
    setPing(dest.x, dest.y, lot.name, 600, '🏡', null, false, { interrupt: true });
    saveGame(); closeModal('map-overlay');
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

    drawPlotMarkers(miniCtx, mw, mh, 3);

    // Потопы на Средней дороге, пост ДПС и машины на трассе А-120 на миникарте
    for (let i = 0; i < entities.floods.length; i++) {
      const fl = entities.floods[i];
      miniCtx.fillStyle = '#4299e1';
      miniCtx.beginPath();
      miniCtx.arc(fl.x * sx, fl.y * sy, 4, 0, Math.PI * 2);
      miniCtx.fill();
    }
    for (let i = 0; i < entities.traffic.length; i++) {
      const car = entities.traffic[i];
      miniCtx.fillStyle = car.isDps ? '#63b3ed' : '#e2e8f0';
      miniCtx.fillRect(car.x * sx - 2, car.y * sy - 1.5, 4, 3);
    }
    if (entities.dpsPost) {
      miniCtx.fillStyle = Math.floor(elapsed * 8) % 2 === 0 ? '#fc8181' : '#63b3ed';
      miniCtx.beginPath();
      miniCtx.arc(entities.dpsPost.x * sx, entities.dpsPost.y * sy, 4, 0, Math.PI * 2);
      miniCtx.fill();
    }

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

  let startLogoPlaceholderDrawn = false;

  function renderStartPrevs(force) {
    const logoIm = imgs.logo;
    const lc = el.logoCanvas && el.logoCanvas.getContext ? el.logoCanvas.getContext('2d') : null;
    if (lc) {
      if (logoIm && logoIm.complete && logoIm.naturalWidth > 0) {
        // Базовый выровненный кадр (табличка, ветки и вертолёт стоят абсолютно неподвижно)
        lc.drawImage(logoIm, 0, 0, 640, 360, 0, 0, 520, 292);
        // Мягкое плавное дыхание тёплого света в треснувших буквах «Р» и «О» — без скачков и лагов
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.1);
        const glowAlpha = 0.16 + 0.84 * Math.pow(pulse, 1.5);
        lc.save();
        lc.globalAlpha = glowAlpha;
        lc.drawImage(logoIm, 112, 360 + 92, 144, 114, 112 * 520 / 640, 92 * 292 / 360, 144 * 520 / 640, 114 * 292 / 360);
        lc.restore();
      } else if (!startLogoPlaceholderDrawn || force) {
        startLogoPlaceholderDrawn = true;
        lc.fillStyle = '#1d4e3b';
        lc.fillRect(0, 0, 520, 292);
        lc.strokeStyle = '#68d391';
        lc.lineWidth = 3;
        lc.beginPath();
        lc.roundRect(76, 86, 368, 116, 14);
        lc.fillStyle = '#263a2c';
        lc.fill();
        lc.stroke();
        lc.fillStyle = '#ffe599';
        lc.font = 'bold 34px sans-serif';
        lc.textAlign = 'center';
        lc.fillText('СНТ «РОДНИЧОК»', 260, 152);
        lc.fillStyle = '#a9d3b6';
        lc.font = 'bold 13px sans-serif';
        lc.fillText('Загрузка вывески…', 260, 182);
      }
    }
    const drawPrev = (key, cnv) => {
      if (!cnv || !cnv.getContext) return;
      const im = imgs[key];
      const c = cnv.getContext('2d');
      if (im && im.complete && im.naturalWidth > 0) {
        const f = Math.floor(elapsed * 2.2) % 2;
        c.clearRect(0, 0, 96, 96);
        c.drawImage(im, f * 192, 0, 192, 192, 0, 0, 96, 96);
      } else if (force) {
        c.fillStyle = '#1f3326';
        c.fillRect(0, 0, 96, 96);
      }
    };
    drawPrev('player_male', el.pickMaleCam);
    drawPrev('player_female', el.pickFemaleCam);
  }

  // ==================== ОБНОВЛЕНИЕ HUD И МОДАЛОК ====================
  function updateHud() {
    syncChatTaskButtons();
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
    const festival = displayedFestival();
    el.hudVehicle.textContent = expansion().boating ? '🛶 Прокатная лодка' : `${veh.icon} ${veh.name}`;

    const pal = WorldMod.SEASONS[state.season] || WorldMod.SEASONS.summer;
    const statusTxt = state.blackout ? '⚡ БЛЭКАУТ ТП-63' : (isNightMode() ? 'Туман у Винокурки' : pal.name);
    el.signSub.textContent = `День ${state.day} · ${fmtTime(state.timeMin)} · ${statusTxt}${festival ? ` · ${festival.icon} ${festival.name}${state.festivals.preview ? ' (просмотр)' : ''}` : ''}`;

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

  function updateTimeSpeedUI() {
    if (!el.btnTimeSpeed) return;
    el.btnTimeSpeed.textContent = `${timeScale}×`;
    el.btnTimeSpeed.classList.toggle('fast', timeScale > 1);
    el.btnTimeSpeed.classList.toggle('slow', timeScale < 1);
  }

  function setTimeSpeedIdx(idx, quiet) {
    timeSpeedIdx = Math.max(0, Math.min(TIME_SPEEDS.length - 1, idx));
    timeScale = TIME_SPEEDS[timeSpeedIdx];
    updateTimeSpeedUI();
    if (!quiet) {
      AudioFX.unlock();
      AudioFX.playSwitch(false);
      floatText(player.x, player.y - 26, `⏱ Скорость времени: ${timeScale}×`, '#ffe28a');
    }
  }

  let activeShopTab = 'quick';
  const creditSelection = { mortgage: '', auto: '' };
  function creditSection() {
    const section = document.createElement('div'); section.className = 'shop-section homestead-section';
    section.dataset.shopCategory = 'credit';
    const heading = document.createElement('h3'); heading.textContent = '🏦 Ипотека и автокредит'; section.appendChild(heading);
    const profile = creditProfile();
    const info = document.createElement('p');
    info.textContent = `Игровой рейтинг: ${profile.score} (выполненные задания и имущество). Текущие условия: взнос ${profile.down}%, фиксированная переплата ${profile.rate}% от суммы займа, рассмотрение ${profile.wait} с игрового времени. Больше заданий и имущества улучшают условия. Это игровые рубли, не реальные финансовые услуги.`;
    section.appendChild(info);
    const rules = document.createElement('p');
    rules.textContent = 'Одновременно можно иметь по одной заявке или кредиту каждого вида. Сумма и платежи показываются до оформления. После выдачи — до шести ежедневных платежей; при нехватке денег остаток становится просрочкой без пени и конфискации. Досрочное погашение без комиссии. На паузе и в закрытой игре время не идёт.';
    section.appendChild(rules);
    for (const type of ['mortgage', 'auto']) {
      const loan = state.loans[type];
      const box = document.createElement('div'); box.className = 'shop-item'; box.dataset.credit = type;
      const title = document.createElement('h4'); title.textContent = type === 'mortgage' ? '🏡 Ипотека · дом или участок' : '🚗 Автокредит · техника'; box.appendChild(title);
      const status = document.createElement('p'); status.dataset.creditStatus = type; box.appendChild(status);
      function action(id, label, disabled, fn) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'mini-btn'; button.dataset.creditAction = `${type}-${id}`;
        button.textContent = label; button.disabled = disabled; button.addEventListener('click', fn); box.appendChild(button);
      }
      if (!loan) {
        const ids = type === 'mortgage' ? ['house', ...WorldMod.PURCHASABLE_PLOTS.map(lot => lot.id)] : VEHICLES.slice(1).map(v => v.id);
        const choices = ids.map(id => ({ id, target: creditTarget(type, id) })).filter(entry => entry.target && entry.target.available);
        if (!choices.some(entry => entry.id === creditSelection[type])) creditSelection[type] = choices.length ? choices[0].id : '';
        const select = document.createElement('select'); select.dataset.creditTarget = type; select.setAttribute('aria-label', type === 'mortgage' ? 'Объект ипотеки' : 'Техника в кредит');
        choices.forEach(entry => { const option = document.createElement('option'); option.value = entry.id; option.textContent = `${entry.target.name} · ${money(entry.target.price)} ₽`; select.appendChild(option); });
        select.value = creditSelection[type];
        select.addEventListener('change', () => { creditSelection[type] = select.value; openShop(); const next = document.querySelector(`[data-credit-target="${type}"]`); if (next) next.focus(); });
        box.appendChild(select);
        const offer = creditOffer(type, { target: creditSelection[type], down: profile.down, rate: profile.rate });
        status.textContent = offer
          ? `Стоимость ${money(offer.price)} ₽ · взнос ${money(offer.down)} ₽ · долг ${money(offer.balance)} ₽ · платёж до ${money(offer.payment)} ₽ в игровой день. Условия фиксируются в заявке, цена может измениться до оформления.`
          : 'Нет доступных объектов. Для участка нужна расчистка, для дома — бытовка, для внедорожника — мотоблок.';
        action('apply', 'Подать заявку', !offer, () => {
          if (state.loans[type] || !creditOffer(type, { target: creditSelection[type], down: profile.down, rate: profile.rate })) return;
          state.loans[type] = { status: 'review', target: creditSelection[type], down: profile.down, rate: profile.rate, wait: profile.wait };
          saveGame(); openShop();
        });
      } else if (loan.status === 'review' || loan.status === 'approved') {
        const target = creditTarget(type, loan.target);
        const offer = creditOffer(type, loan);
        status.textContent = !offer ? `Объект «${target ? target.name : 'недоступен'}» уже куплен или недоступен. Отмените заявку.`
          : loan.status === 'review' ? `Заявка: ${target.name}. Рассмотрение: ${Math.ceil(loan.wait)} с игрового времени. Закройте магазин, чтобы время шло. Взнос ${loan.down}%, переплата ${loan.rate}% от займа.`
          : `Одобрено: ${target.name}. Цена ${money(offer.price)} ₽; взнос ${money(offer.down)} ₽; долг ${money(offer.balance)} ₽, до ${money(offer.payment)} ₽ в день. Переплата за весь срок: ${money(offer.balance - (offer.price - offer.down))} ₽. Цена проверяется при оформлении.`;
        if (loan.status === 'approved') action('accept', 'Оформить и получить', !offer || state.rubles < offer.down, () => {
          const current = state.loans[type]; const now = current && creditOffer(type, current);
          if (current !== loan || !now || !offer || now.price !== offer.price || state.rubles < now.down) { openShop(); return; }
          state.rubles -= now.down; creditGrant(type, loan, now);
          state.loans[type] = { status: 'active', target: loan.target, balance: now.balance, payment: now.payment, overdue: 0, nextDay: state.day + 1 };
          updateHud(); saveGame(); openShop();
        });
        action('cancel', 'Отменить заявку', false, () => { if (state.loans[type] === loan) state.loans[type] = null; saveGame(); openShop(); });
      } else {
        const target = creditTarget(type, loan.target);
        status.textContent = `${target ? target.name : 'Объект'}: остаток ${money(loan.balance)} ₽ · платёж до ${money(loan.payment)} ₽ в день · просрочка ${money(loan.overdue)} ₽ · следующий платёж: день ${loan.nextDay}.`;
        action('repay', `Погасить сейчас до ${money(Math.min(loan.balance, Math.max(0, Math.floor(state.rubles))))} ₽`, state.rubles < 1, () => {
          if (state.loans[type] !== loan) return;
          const paid = Math.min(loan.balance, Math.max(0, Math.floor(state.rubles)));
          state.rubles -= paid; loan.balance -= paid; loan.overdue = Math.max(0, loan.overdue - paid);
          if (loan.balance <= 0) state.loans[type] = null;
          updateHud(); saveGame(); openShop();
        });
      }
      section.appendChild(box);
    }
    return section;
  }
  function openShop() {
    state.paused = true;
    el.shopRubles.textContent = `${state.rubles} ₽`;
    el.shopRdc.textContent = `${state.rdc} RDC`;
    el.shopRate.textContent = `1 RDC = ${state.rdcRate} ₽`;
    el.shopGrid.innerHTML = '';

    const upgradeNames = {};
    PLOT_UPGRADES.forEach(item => { upgradeNames[item.id] = item.name; });

    const inflationInfo = document.createElement('p'); inflationInfo.dataset.economy = 'true';
    inflationInfo.textContent = `Цены магазина: +${priceLevel() * 10}% · заработано после обновления: ${money(state.economy.earned)} ₽. Максимум +50%; участки продаются по отдельной шкале.`;
    el.shopGrid.appendChild(inflationInfo);
    const property = state.extraPlot;
    const propertySec = document.createElement('div'); propertySec.className = 'shop-section homestead-section';
    const pHead = document.createElement('div'); pHead.className = 'shop-sec-head';
    const pTitle = document.createElement('h3'); pTitle.textContent = '🌻 Дополнительный участок № 45'; pHead.appendChild(pTitle); propertySec.appendChild(pHead);
    const pInfo = document.createElement('p'); pInfo.textContent = property.owned
      ? `Ваш участок на 4-й линии. ${property.cooldown > 0 ? 'Урожай растёт.' : 'Урожай готов!'} Сбор: ${property.greenhouse ? 240 : 140} ₽; новый через 90 секунд игрового времени.`
      : 'Отдельный участок на 4-й линии: грядки и самостоятельный урожай 140 ₽ каждые 90 секунд игрового времени. Защита собаки и урон на участке № 13 сюда не распространяются.';
    propertySec.appendChild(pInfo);
    const pControls = document.createElement('div'); pControls.className = 'homestead-controls';
    function plotButton(id, label, disabled, callback) {
      const button = document.createElement('button'); button.className = 'mini-btn'; button.dataset.plot = id;
      button.textContent = label; button.disabled = disabled; button.addEventListener('click', callback); pControls.appendChild(button);
    }
    const specialPlot = WorldMod.PURCHASABLE_PLOTS.find(lot => lot.id === SPECIAL_PLOT_ID);
    plotButton('buy', property.owned ? 'Куплен ✓' : `Купить участок · ${money(nextPlotPrice())} ₽`, property.owned || !state.upgrades.cleared || state.rubles < nextPlotPrice(), () => {
      if (buyPlot(specialPlot)) openShop();
    });
    if (!state.upgrades.cleared && !property.owned) { const note = document.createElement('p'); note.textContent = 'Сначала расчистите участок № 13.'; propertySec.appendChild(note); }
    const extraGreenhousePrice = shopPrice(2000);
    plotButton('greenhouse', property.greenhouse ? 'Теплица куплена ✓' : `Теплица · ${money(extraGreenhousePrice)} ₽ (+100 ₽ к сбору)`, !property.owned || property.greenhouse || state.rubles < extraGreenhousePrice, () => {
      if (!property.owned || property.greenhouse || state.rubles < extraGreenhousePrice) return;
      state.rubles -= extraGreenhousePrice; property.greenhouse = true; updateHud(); saveGame(); openShop();
    });
    plotButton('route', '📍 Показать участок', false, () => { markDestination(EXTRA_PLOT, 'Дополнительный участок № 45', '🌻'); closeModal('shop-overlay'); });
    propertySec.appendChild(pControls);
    const ledger = document.createElement('p'); ledger.dataset.landStatus = 'true';
    const ownedCount = ownedPlotCount(), totalPlots = WorldMod.PURCHASABLE_PLOTS.length;
    ledger.textContent = `Куплено дополнительных участков: ${ownedCount} из ${totalPlots}. Доход: ${money(ownedCount * LAND_DAILY_INCOME)} ₽ каждый игровой день.` +
      (ownedCount < totalPlots ? ` Следующий участок: ${money(nextPlotPrice())} ₽; цена увеличивается в ${LAND_PRICE_FACTOR.toLocaleString('ru-RU')} раза после покупки (округление до 100 ₽).` : ' Все участки выкуплены!');
    propertySec.appendChild(ledger);
    const detail = document.createElement('details'); detail.open = landCatalogOpen; detail.className = 'land-catalog';
    detail.addEventListener('toggle', () => { landCatalogOpen = detail.open; });
    const summary = document.createElement('summary'); summary.textContent = '🗺️ Все участки СНТ — открыть список'; detail.appendChild(summary);
    const note = document.createElement('p'); note.textContent = 'Можно выкупить участки с соседями: они останутся жить на месте, здания и задания сохранятся. Правление, магазин, пруд и А-120 не продаются. Родник остаётся общедоступным; участок № 13 уже ваш.'; detail.appendChild(note);
    const landCards = document.createElement('div'); landCards.className = 'shop-cards-grid';
    WorldMod.PURCHASABLE_PLOTS.forEach(lot => {
      const owned = plotOwned(lot), price = nextPlotPrice();
      const card = document.createElement('div'); card.className = 'shop-item' + (owned ? ' owned' : '');
      const body = document.createElement('div'); body.className = 'shop-body';
      const title = document.createElement('h4'); title.textContent = lot.name;
      const desc = document.createElement('p'); desc.textContent = (lot.resident ? 'Сосед останется жить на участке. ' : '') + 'Доход: 100 ₽ в игровой день.' + (lot.id === SPECIAL_PLOT_ID ? ' На этом участке также есть отдельный урожай.' : '') + (plotGarden(lot) ? ' Собирайте урожай у ворот: 100 ₽ каждые 90 секунд игрового времени.' : '') + (lot.id === 'spring0' ? ' После покупки подойдите к заросшим грядкам по маршруту и расчистите их бесплатно кнопкой действия. Затем собирайте 140 ₽ каждые 90 секунд игрового времени. Родник и задания сохраняются.' : '');
      const button = document.createElement('button'); button.className = 'buy-btn'; button.dataset.land = lot.id;
      button.textContent = owned ? 'Куплен ✓' : `Выкупить · ${money(price)} ₽`;
      button.disabled = owned || !state.upgrades.cleared || state.rubles < price;
      button.addEventListener('click', () => { if (buyPlot(lot)) { landCatalogOpen = true; openShop(); } });
      const route = document.createElement('button'); route.className = 'mini-btn'; route.dataset.landRoute = lot.id; route.textContent = '📍 Показать на карте';
      route.addEventListener('click', () => {
        const target = lot.id === 'spring0' ? SPRING_GARDEN : lot;
        const dest = WorldMod.findSafePoint(target.x, target.y, player.r);
        markDestination(dest, lot.name, '🏡'); closeModal('shop-overlay');
      });
      body.append(title, desc, button, route); card.appendChild(body); landCards.appendChild(card);
    });
    detail.appendChild(landCards); propertySec.appendChild(detail); el.shopGrid.appendChild(propertySec);

    const flagSec = document.createElement('div'); flagSec.className = 'shop-section homestead-section';
    const flagHead = document.createElement('h3'); flagHead.textContent = '🚩 Флагшток и флаги'; flagSec.appendChild(flagHead);
    const flagHelp = document.createElement('p'); flagHelp.textContent = 'Выберите свой участок. Флагшток и флаги покупаются отдельно для каждого участка; купленные флаги на нём можно менять бесплатно. Праздничные флаги поднимаются вручную. Футбольные полотнища без официальных эмблем и названий клубов.'; flagSec.appendChild(flagHelp);
    const plotLabel = document.createElement('label'); plotLabel.htmlFor = 'flag-plot-select'; plotLabel.textContent = 'Участок для флагштока: ';
    const plotSelect = document.createElement('select'); plotSelect.id = 'flag-plot-select';
    const flagPlots = [{ id: 'home13', name: 'Участок № 13 · ваш дом' }, ...WorldMod.PURCHASABLE_PLOTS.filter(plotOwned)];
    if (!flagPlots.some(lot => lot.id === selectedFlagPlot)) selectedFlagPlot = 'home13';
    flagPlots.forEach(lot => { const option = document.createElement('option'); option.value = lot.id; option.textContent = lot.name; plotSelect.appendChild(option); });
    plotSelect.value = selectedFlagPlot;
    plotSelect.addEventListener('change', () => {
      if (!flagPlots.some(lot => lot.id === plotSelect.value)) return;
      selectedFlagPlot = plotSelect.value; openShop(); document.getElementById('flag-plot-select').focus();
    });
    const plotControls = document.createElement('div'); plotControls.className = 'homestead-controls'; plotControls.append(plotLabel, plotSelect); flagSec.appendChild(plotControls);
    const isHomeFlagPlot = selectedFlagPlot === 'home13';
    const activePole = isHomeFlagPlot ? state.flagpole : (state.plotFlagpoles[selectedFlagPlot] || { built: false, owned: {}, selected: '' });
    const pole = document.createElement('button'); pole.className = 'mini-btn'; pole.dataset.flagpole = 'build';
    pole.textContent = activePole.built ? 'Флагшток построен ✓' : `Построить флагшток · ${money(shopPrice(FLAGPOLE_PRICE))} ₽`;
    pole.disabled = activePole.built || (isHomeFlagPlot && !state.upgrades.cleared) || state.rubles < shopPrice(FLAGPOLE_PRICE);
    pole.addEventListener('click', () => {
      const price = shopPrice(FLAGPOLE_PRICE);
      if (activePole.built || (isHomeFlagPlot && !state.upgrades.cleared) || state.rubles < price) return;
      state.rubles -= price; activePole.built = true; if (!isHomeFlagPlot) state.plotFlagpoles[selectedFlagPlot] = activePole; flagCatalogOpen = true; updateHud(); saveGame(); openShop();
    }); flagSec.appendChild(pole);
    if ((isHomeFlagPlot && !state.upgrades.cleared) && !activePole.built) { const msg = document.createElement('p'); msg.textContent = 'Сначала расчистите участок № 13.'; flagSec.appendChild(msg); }
    const flagStatus = document.createElement('p'); flagStatus.dataset.flagStatus = 'true';
    const currentFlag = FLAGS.find(item => item.id === activePole.selected && activePole.owned[item.id]);
    flagStatus.textContent = currentFlag ? `Поднят флаг: ${currentFlag.name}.` : 'Флаг не поднят.'; flagSec.appendChild(flagStatus);
    if (currentFlag) {
      const lower = document.createElement('button'); lower.className = 'mini-btn'; lower.dataset.flagLower = 'true'; lower.textContent = 'Снять флаг';
      lower.addEventListener('click', () => { activePole.selected = ''; flagCatalogOpen = true; saveGame(); openShop(); }); flagSec.appendChild(lower);
    }
    const flagCatalog = document.createElement('details'); flagCatalog.className = 'flag-catalog'; flagCatalog.open = flagCatalogOpen;
    flagCatalog.addEventListener('toggle', () => { flagCatalogOpen = flagCatalog.open; });
    const flagSummary = document.createElement('summary'); flagSummary.textContent = '🏳️ Каталог флагов'; flagCatalog.appendChild(flagSummary);
    const flagCards = document.createElement('div'); flagCards.className = 'shop-cards-grid';
    FLAGS.forEach(flag => {
      const owned = !!activePole.owned[flag.id], selected = flag.id === activePole.selected && owned;
      const card = document.createElement('div'); card.className = 'shop-item' + (owned ? ' owned' : '');
      const body = document.createElement('div'); body.className = 'shop-body';
      const preview = document.createElement('canvas'); preview.width = 144; preview.height = 96; preview.className = 'flag-preview';
      preview.setAttribute('aria-label', `Предпросмотр: ${flag.name}`); drawFlag(preview.getContext('2d'), flag, 0, 0, 144, 96);
      const title = document.createElement('h4'); title.textContent = flag.name;
      const description = document.createElement('p'); description.textContent = flag.group;
      const button = document.createElement('button'); button.className = 'buy-btn'; button.dataset.flag = flag.id;
      button.textContent = selected ? 'Поднят ✓' : owned ? 'Поднять' : `Купить · ${money(shopPrice(flag.cost))} ₽`;
      button.disabled = !activePole.built || selected || (!owned && state.rubles < shopPrice(flag.cost));
      button.addEventListener('click', () => {
        if (!activePole.built || activePole.selected === flag.id) return;
        if (!activePole.owned[flag.id]) {
          const price = shopPrice(flag.cost); if (state.rubles < price) return;
          state.rubles -= price; activePole.owned[flag.id] = true;
        }
        activePole.selected = flag.id; flagCatalogOpen = true; updateHud(); saveGame(); openShop();
      });
      body.append(preview, title, description, button); card.appendChild(body); flagCards.appendChild(card);
    });
    flagCatalog.appendChild(flagCards); flagSec.appendChild(flagCatalog); el.shopGrid.appendChild(flagSec);

    // Полностью условная игровая механика: управление и продажа из магазина.
    const kv = state.kvass;
    const kvSec = document.createElement('div'); kvSec.className = 'shop-section homestead-section';
    const kvHead = document.createElement('h3'); kvHead.textContent = '🥤 СамоКВАС — безалкогольный квас'; kvSec.appendChild(kvHead);
    const kvInfo = document.createElement('p'); kvInfo.dataset.kvassStatus = 'true';
    kvInfo.textContent = `Сусло: ${kv.wort} · Сахар: ${kv.sugar} · Дрожжи: ${kv.yeast} · Готово бутылок: ${kv.stock}/${KVASS_CAPACITY}. ` +
      (kv.remaining > 0 ? `Партия готовится: осталось ${Math.ceil(kv.remaining)} с игрового времени.` : 'Аппарат свободен.');
    kvSec.appendChild(kvInfo);
    const kvHelp = document.createElement('p');
    kvHelp.textContent = `Купите аппарат и по одной единице каждого ингредиента. Партия из ${KVASS_BATCH_SIZE} бутылок готовится ${KVASS_BATCH_TIME} секунд игрового времени. Закройте магазин, чтобы время шло; на паузе и в закрытой игре оно остановлено. Продажа в магазине — ${KVASS_SELL_PRICE} игровых ₽ за бутылку.`;
    kvSec.appendChild(kvHelp);
    const kvControls = document.createElement('div'); kvControls.className = 'homestead-controls';
    function kvButton(id, label, disabled, action) {
      const button = document.createElement('button'); button.className = 'mini-btn'; button.dataset.kvass = id;
      button.textContent = label; button.disabled = disabled;
      button.addEventListener('click', () => { if (action()) { updateHud(); saveGame(); openShop(); } }); kvControls.appendChild(button);
    }
    kvButton('device', kv.device ? 'Аппарат куплен ✓' : `Аппарат «СамоКВАС» · ${money(shopPrice(1800))} ₽`, kv.device || !state.upgrades.cleared || state.rubles < shopPrice(1800), () => {
      const price = shopPrice(1800);
      if (kv.device || !state.upgrades.cleared || state.rubles < price) return false;
      state.rubles -= price; kv.device = true; return true;
    });
    if (!state.upgrades.cleared && !kv.device) { const msg = document.createElement('p'); msg.textContent = 'Для аппарата сначала расчистите участок № 13.'; kvSec.appendChild(msg); }
    KVASS_SUPPLIES.forEach(item => {
      kvButton(item.id, `${item.name} · ${money(shopPrice(item.price))} ₽`, !kv.device || kv[item.id] >= 99 || state.rubles < shopPrice(item.price), () => {
        const price = shopPrice(item.price);
        if (!kv.device || kv[item.id] >= 99 || state.rubles < price) return false;
        state.rubles -= price; kv[item.id]++; return true;
      });
    });
    const missingKvSupplies = KVASS_SUPPLIES.filter(item => kv[item.id] < 1).map(item => item.name.toLowerCase());
    const kvStartLabel = !kv.device ? 'Сначала купите аппарат' : kv.remaining > 0 ? 'Партия готовится…' : kv.stock + KVASS_BATCH_SIZE > KVASS_CAPACITY ? 'Сначала продайте готовый квас' : missingKvSupplies.length ? `Нужно: ${missingKvSupplies.join(', ')}` : 'Приготовить партию';
    kvButton('start', kvStartLabel, !kv.device || kv.remaining > 0 || kv.stock + KVASS_BATCH_SIZE > KVASS_CAPACITY || missingKvSupplies.length > 0, () => {
      if (!kv.device || kv.remaining > 0 || kv.stock + KVASS_BATCH_SIZE > KVASS_CAPACITY || KVASS_SUPPLIES.some(item => kv[item.id] < 1)) return false;
      KVASS_SUPPLIES.forEach(item => { kv[item.id]--; }); kv.remaining = KVASS_BATCH_TIME; return true;
    });
    kvButton('sell', `Продать бутылку · +${KVASS_SELL_PRICE} ₽`, kv.stock < 1, () => {
      if (kv.stock < 1) return false;
      kv.stock--; earnRubles(KVASS_SELL_PRICE); return true;
    });
    kvSec.appendChild(kvControls); el.shopGrid.appendChild(kvSec);

    const festivalSec = document.createElement('div'); festivalSec.className = 'shop-section homestead-section';
    const fTitle = document.createElement('h3'); fTitle.textContent = '🎉 Праздники СНТ'; festivalSec.appendChild(fTitle);
    const actual = realFestival(), preview = FESTIVALS.find(f => f.id === state.festivals.preview);
    const fInfo = document.createElement('p'); fInfo.dataset.festivalStatus = 'true';
    fInfo.textContent = actual ? `Сегодня по дате устройства: ${actual.icon} ${actual.name}. Поздравьте соседей у правления или получите подарок в магазине — 150 игровых ₽.` : 'Сегодня по дате устройства нет праздника из календаря игры.';
    if (preview) fInfo.textContent += ` Просмотр оформления: ${preview.icon} ${preview.name} (без подарка).`;
    festivalSec.appendChild(fInfo);
    const fControls = document.createElement('div'); fControls.className = 'homestead-controls';
    const claim = document.createElement('button'); claim.className = 'mini-btn'; claim.dataset.festival = 'claim';
    const year = festivalYear(actual);
    const claimed = actual && (state.festivals.claims[actual.id] || 0) >= year;
    claim.textContent = claimed ? 'Подарок получен ✓' : '🎁 Получить подарок · 150 ₽'; claim.disabled = !actual || !!claimed;
    claim.addEventListener('click', () => {
      if (claimFestival()) openShop();
    }); fControls.appendChild(claim);
    const select = document.createElement('select'); select.dataset.festival = 'preview'; select.setAttribute('aria-label', 'Просмотр праздничного оформления');
    const reset = document.createElement('option'); reset.value = ''; reset.textContent = 'По дате устройства'; select.appendChild(reset);
    FESTIVALS.forEach(f => { const option = document.createElement('option'); option.value = f.id; option.textContent = `${f.icon} ${f.name} — ${f.dates}`; select.appendChild(option); });
    select.value = state.festivals.preview; select.addEventListener('change', () => { state.festivals.preview = select.value; saveGame(); updateHud(); openShop(); });
    fControls.appendChild(select); festivalSec.appendChild(fControls);
    const help = document.createElement('p'); help.textContent = 'Можно заранее посмотреть оформление любого праздника. Подарок доступен только в настоящую дату по часам устройства, раз в год; переносы выходных не учитываются.'; festivalSec.appendChild(help);
    el.shopGrid.appendChild(festivalSec);

    const home = state.homestead;
    const homeSec = document.createElement('div'); homeSec.className = 'shop-section homestead-section';
    const head = document.createElement('div'); head.className = 'shop-sec-head';
    const title = document.createElement('h3'); title.textContent = '🐾 Питомец и взносы СНТ'; head.appendChild(title); homeSec.appendChild(head);
    const fee = document.createElement('p'); fee.textContent = `Взнос 100 ₽ каждые 5 игровых дней. Следующий: день ${home.nextFeeDay}. Долг: ${home.debt} ₽.`; homeSec.appendChild(fee);
    const pay = document.createElement('button'); pay.className = 'buy-btn'; pay.dataset.homestead = 'pay';
    pay.textContent = 'Погасить долг'; pay.disabled = home.debt <= 0 || state.rubles < 1;
    pay.addEventListener('click', () => { const amount = Math.min(home.debt, Math.max(0, Math.floor(state.rubles))); state.rubles -= amount; home.debt -= amount; saveGame(); updateHud(); openShop(); }); homeSec.appendChild(pay);
    const cards = document.createElement('div'); cards.className = 'shop-cards-grid';
    function addHomeCard(name, desc, id, label, disabled, action) {
      const card = document.createElement('div'); card.className = 'shop-item';
      const body = document.createElement('div'); body.className = 'shop-body';
      const n = document.createElement('h4'); n.textContent = name;
      const d = document.createElement('p'); d.textContent = desc;
      const button = document.createElement('button'); button.className = 'buy-btn'; button.dataset.homestead = id; button.textContent = label; button.disabled = disabled;
      button.addEventListener('click', action); body.append(n, d, button); card.appendChild(body); cards.appendChild(card);
    }
    Object.entries(DOG_BREEDS).forEach(([id, breed]) => {
      const owned = home.pet && home.pet.breed === id;
      const reason = !state.upgrades.cleared ? 'Сначала расчистите участок.' : home.pet && !owned ? 'У вас уже есть питомец.' : '';
      addHomeCard(`${breed.icon} ${breed.name}`, `Шанс отпугнуть зверя при отдыхе и настроении не ниже 35%: ${Math.round(breed.guard * 100)}%. ${id === 'corgi' ? 'Даёт больше дзена при ласке. ' : ''}${reason}`, 'dog-' + id,
        owned ? 'Ваш питомец ✓' : `Завести · ${shopPrice(breed.cost)} ₽`, !!home.pet || !state.upgrades.cleared || state.rubles < shopPrice(breed.cost), () => {
          if (home.pet || !state.upgrades.cleared || state.rubles < shopPrice(breed.cost)) return;
          state.rubles -= shopPrice(breed.cost); home.pet = { breed: id, name: breed.name, rest: 100, mood: 100, follow: false, x: HOME_POINT.x, y: HOME_POINT.y };
          notifyHomestead(`${breed.name} теперь живёт на участке! Его можно погладить и назвать в магазине.`); saveGame(); updateHud(); openShop();
        });
    });
    for (const item of [{ id: 'kennel', name: '🏠 Будка', cost: 700, desc: 'Участок: собака быстрее восстанавливает отдых; у будки можно отдохнуть вместе.' }, { id: 'toys', name: '🎾 Игрушки', cost: 350, desc: 'Мяч на участке: игра повышает настроение собаки.' }]) {
      addHomeCard(item.name, `${item.desc}${home.pet ? '' : ' Сначала заведите собаку.'}`, item.id, home[item.id] ? 'Куплено ✓' : `Купить · ${shopPrice(item.cost)} ₽`, !!home[item.id] || !home.pet || state.rubles < shopPrice(item.cost), () => {
        if (home[item.id] || !home.pet || state.rubles < shopPrice(item.cost)) return;
        state.rubles -= shopPrice(item.cost); home[item.id] = true; saveGame(); updateHud(); openShop();
      });
    }
    homeSec.appendChild(cards);
    if (home.pet) {
      const p = home.pet;
      const info = document.createElement('p'); info.dataset.petStatus = 'true';
      info.textContent = `${p.name}: отдых ${Math.round(p.rest)}%, настроение ${Math.round(p.mood)}%. Охраняет, когда находится рядом с участком и оба показателя не ниже 35%.`;
      homeSec.appendChild(info);
      const name = document.createElement('input'); name.maxLength = 20; name.value = p.name; name.setAttribute('aria-label', 'Кличка собаки'); name.dataset.petName = 'true';
      const rename = document.createElement('button'); rename.className = 'mini-btn'; rename.textContent = 'Сохранить кличку'; rename.dataset.homestead = 'rename';
      rename.addEventListener('click', () => { p.name = name.value.trim().slice(0, 20) || DOG_BREEDS[p.breed].name; saveGame(); openShop(); });
      const follow = document.createElement('button'); follow.className = 'mini-btn'; follow.dataset.homestead = 'follow'; follow.textContent = p.follow ? 'Оставить охранять участок' : 'Позвать с собой';
      follow.addEventListener('click', () => { p.follow = !p.follow; saveGame(); openShop(); });
      const controls = document.createElement('div'); controls.className = 'homestead-controls';
      controls.append(name, rename, follow); homeSec.appendChild(controls);
      const care = document.createElement('div'); care.className = 'homestead-controls';
      for (const entry of [
        { id: 'play', label: '🎾 Поиграть', ready: home.toys, action() { p.mood = Math.min(100, p.mood + 35); } },
        { id: 'rest', label: '🏠 Отдохнуть', ready: home.kennel, action() { p.rest = Math.min(100, p.rest + 35); } }
      ]) {
        const button = document.createElement('button'); button.className = 'mini-btn'; button.dataset.homestead = entry.id;
        button.textContent = entry.label; button.disabled = !entry.ready;
        button.title = entry.ready ? '' : 'Сначала купите будку или игрушки';
        button.addEventListener('click', () => { entry.action(); saveGame(); openShop(); }); care.appendChild(button);
      }
      homeSec.appendChild(care);
    }
    el.shopGrid.appendChild(homeSec);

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
      const actualCost = shopPrice(u.id === 'cleared'
        ? Math.max(80, (4 - (state.upgrades.clearedSteps || 0)) * 80)
        : u.cost);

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
          if (!expansion().boating && WorldMod.isBlocked(player.x, player.y, player.r)) {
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

    // Секция 2: Транспорт и гараж (можно покупать и переключаться!)
    const vehSec = document.createElement('div');
    vehSec.className = 'shop-section';
    vehSec.innerHTML = '<div class="shop-sec-head"><h3>🚜 Гараж и дачная техника</h3><span class="shop-progress">Проходимость, переключение и фары</span></div>';
    const vehCards = document.createElement('div');
    vehCards.className = 'shop-cards-grid';

    const ownedArr = Array.isArray(state.ownedVehicles) ? state.ownedVehicles : [true, state.vehicleIdx >= 1, state.vehicleIdx >= 2];

    VEHICLES.forEach((v, idx) => {
      const owned = !!ownedArr[idx] || idx === state.vehicleIdx;
      const isActive = idx === state.vehicleIdx;
      const card = document.createElement('div');
      card.className = 'shop-item' + (owned ? ' owned' : '');
      const badge = isActive
        ? '<span class="shop-badge done">За рулём ★</span>'
        : (owned ? '<span class="shop-badge done">В гараже ✓</span>' : '<span class="shop-badge stage">Техника</span>');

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
      btn.dataset.vehicle = v.id;
      if (isActive) {
        btn.className = 'buy-btn';
        btn.textContent = 'Используется ★';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'buy-btn select';
        btn.textContent = 'Выбрать ★';
        btn.addEventListener('click', () => {
          state.vehicleIdx = idx;
          AudioFX.playCoin();
          updateHud();
          openShop();
          saveGame();
        });
      } else {
        btn.className = 'buy-btn';
        const locked = idx === 2 && !ownedArr[1];
        btn.textContent = locked ? 'Сначала купите мотоблок' : `Купить · ${shopPrice(v.cost)} ₽`;
        btn.disabled = state.rubles < shopPrice(v.cost) || locked;
        btn.addEventListener('click', () => {
          if (state.ownedVehicles[idx] || state.rubles < shopPrice(v.cost) || (idx === 2 && !state.ownedVehicles[1])) return;
          state.rubles -= shopPrice(v.cost);
          state.ownedVehicles = state.ownedVehicles.slice();
          state.ownedVehicles[idx] = true;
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

    // Секция 3: Инструменты и Снаряжение СНТ
    const toolsSec = document.createElement('div');
    toolsSec.className = 'shop-section';
    const toolsDone = TOOLS_UPGRADES.filter(t => !!state.tools[t.id]).length;
    toolsSec.innerHTML = `<div class="shop-sec-head"><h3>🛠 Снаряжение и дачная смекалка</h3><span class="shop-progress">${toolsDone} / ${TOOLS_UPGRADES.length} куплено</span></div>`;
    const toolsCards = document.createElement('div');
    toolsCards.className = 'shop-cards-grid';

    TOOLS_UPGRADES.forEach(t => {
      const owned = !!state.tools[t.id];
      const card = document.createElement('div');
      card.className = 'shop-item' + (owned ? ' owned' : '');
      const badge = owned
        ? '<span class="shop-badge done">Куплено ✓</span>'
        : `<span class="shop-badge stage">${t.stage}</span>`;
      card.innerHTML = `
        <div class="shop-art-wrap">
          <img src="${t.img}" alt="${t.name}" loading="lazy" />
          ${badge}
        </div>
        <div class="shop-body">
          <h4>${t.name}</h4>
          <p>${t.desc}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'buy-btn';
      if (owned) {
        btn.textContent = 'Активно ✓';
        btn.disabled = true;
      } else {
        btn.textContent = `Купить · ${shopPrice(t.cost)} ₽`;
        btn.disabled = state.rubles < shopPrice(t.cost);
        btn.addEventListener('click', () => {
          state.rubles -= shopPrice(t.cost);
          state.tools[t.id] = true;
          state.rep += 10;
          if (t.id === 'rdcfarm') state.rdc += 3;
          AudioFX.playCoin();
          updateHud();
          openShop();
          saveGame();
        });
      }
      card.appendChild(btn);
      toolsCards.appendChild(card);
    });
    toolsSec.appendChild(toolsCards);
    el.shopGrid.appendChild(toolsSec);

    const upgrades = [
      { id: 'gazebo', name: '🏡 Беседка', cost: 2500, desc: 'Беседка на участке: отдых восстанавливает 30 Дзена.', req: () => state.upgrades.cleared, need: 'Сначала расчистите участок.' },
      { id: 'garland', name: '🎄 Новогодние гирлянды', cost: 1400, desc: 'Разноцветные огоньки на доме и участке. Можно включать и выключать; при блэкауте не светятся.', req: () => (state.upgrades.house || state.upgrades.bytovka) && state.upgrades.electric, need: 'Нужны дом или бытовка и электричество.' },
      { id: 'gardenLights', name: '🏮 Садовые фонари', cost: 1200, desc: 'Два фонаря освещают участок ночью при включённом электричестве.', req: () => state.upgrades.cleared && state.upgrades.electric, need: 'Нужны расчистка и электричество.' },
      { id: 'gnomes', name: '🧙 Садовые гномы', cost: 600, desc: 'Весёлые украшения для участка.', req: () => state.upgrades.cleared, need: 'Сначала расчистите участок.' },
      { id: 'swing', name: '🎠 Качели', cost: 1600, desc: 'Качели на участке: отдых восстанавливает 30 Дзена.', req: () => state.upgrades.cleared, need: 'Сначала расчистите участок.' },
      { id: 'basket', name: '🍄 Корзина грибника', cost: 900, desc: 'Каждый гриб приносит 55 ₽ вместо 35 ₽.' },
      { id: 'betterPickaxe', name: '⛏ Улучшенная кирка', cost: 1200, desc: 'За действие добывается по два куска угля.', req: () => expansion().pickaxe, need: 'Сначала купите обычную кирку.' },
      { id: 'irrigation', name: '💧 Поливальная система', cost: 1800, desc: 'Урожай восстанавливается за 50 вместо 75 секунд игрового времени.', req: () => state.upgrades.beds, need: 'Сначала обустройте грядки.' },
      { id: 'nivaUpgrade', name: '🚙 Тюнинг внедорожника', cost: 2200, desc: 'Скорость внедорожника увеличивается на 20%.', req: () => !!state.ownedVehicles[2], need: 'Сначала купите внедорожник.' },
      { id: 'trailer', name: '🚜 Прицеп для мотоблока', cost: 1500, desc: 'Доставка на мотоблоке приносит 250 ₽ вместо 180 ₽.', req: () => !!state.ownedVehicles[1], need: 'Сначала купите мотоблок.' }
    ];
    const newSection = document.createElement('div'); newSection.className = 'shop-section';
    newSection.innerHTML = '<div class="shop-sec-head"><h3>✨ Новинки для дачи и техники</h3></div>';
    upgrades.forEach(item => {
      const row = document.createElement('div'); row.className = 'shop-item';
      const body = document.createElement('div'); body.className = 'shop-body';
      const title = document.createElement('h4'); title.textContent = item.name;
      const desc = document.createElement('p'); desc.textContent = item.desc;
      const locked = item.req && !item.req();
      if (locked) desc.textContent += ' ' + item.need;
      const button = document.createElement('button'); button.className = 'buy-btn'; button.dataset.upgrade = item.id;
      button.disabled = !!expansion()[item.id] || !!locked || state.rubles < shopPrice(item.cost);
      button.textContent = expansion()[item.id] ? 'Куплено ✓' : locked ? 'Пока недоступно' : `Купить · ${shopPrice(item.cost)} ₽`;
      button.addEventListener('click', () => {
        if (expansion()[item.id] || (item.req && !item.req()) || state.rubles < shopPrice(item.cost)) return;
        state.rubles -= shopPrice(item.cost); expansion()[item.id] = true;
        AudioFX.playCoin(); updateHud(); saveGame(); openShop();
      });
      body.append(title, desc, button);
      if (item.id === 'garland' && expansion().garland) {
        const toggle = document.createElement('button'); toggle.className = 'buy-btn select';
        toggle.dataset.upgradeToggle = 'garland';
        toggle.textContent = expansion().garlandOn ? 'Выключить огоньки' : 'Включить огоньки';
        toggle.addEventListener('click', () => { expansion().garlandOn = !expansion().garlandOn; saveGame(); openShop(); });
        body.appendChild(toggle);
      }
      row.appendChild(body); newSection.appendChild(row);
    });
    el.shopGrid.appendChild(newSection);

    const jobsSec = document.createElement('div'); jobsSec.className = 'shop-section';
    jobsSec.innerHTML = '<div class="shop-sec-head"><h3>🤝 Шабашки и поездки соседей</h3></div>';
    const forge = document.createElement('button'); forge.className = 'buy-btn'; forge.dataset.coalwork = 'forge';
    const forgePrice = shopPrice(400);
    forge.textContent = expansion().forge ? '🛠 Мастерская улучшена ✓' : `🛠 Улучшить мастерскую · ${money(forgePrice)} ₽ и 4 угля (+30 ₽ за шабашку)`;
    forge.disabled = !!expansion().forge || expansion().coal < 4 || state.rubles < forgePrice;
    forge.addEventListener('click', () => {
      if (expansion().forge || expansion().coal < 4 || state.rubles < forgePrice) return;
      expansion().coal -= 4; state.rubles -= forgePrice; expansion().forge = true; saveGame(); updateHud(); openShop();
    }); jobsSec.appendChild(forge);
    const jobsNote = document.createElement('p'); jobsNote.textContent = 'Выберите одно поручение, затем следуйте по метке. Каждое доступно раз в игровой день. Перевозка — условная игровая механика.'; jobsSec.appendChild(jobsNote);
    JOBS.forEach(job => {
      const active = state.errands.active, selected = active && active.id === job.id;
      const completed = state.errands.completed[job.id] === state.day;
      const row = document.createElement('div'); row.className = 'shop-item';
      const body = document.createElement('div'); body.className = 'shop-body';
      const title = document.createElement('h4'); title.textContent = job.name;
      const desc = document.createElement('p'); desc.textContent = `Награда: ${jobReward(job)} ₽${job.zen ? ' и +20 Дзена' : ''}.` + (job.vehicle ? ` Нужен транспорт: ${VEHICLES[job.vehicle].name}.` : '') + (job.motor ? ' Нужна техника из гаража.' : '') + (job.winter ? ' Только зимой.' : '') + (job.coal ? ' Понадобится 3 куска угля.' : '') + (job.id === 'gas' ? ' Поручение условное, без инструкций по работе с газом.' : '');
      const b = document.createElement('button'); b.className = 'buy-btn'; b.dataset.job = job.id;
      b.textContent = selected ? '📍 Продолжить' : completed ? 'Выполнено сегодня ✓' : 'Взять поручение';
      b.disabled = !!(active && !selected) || (!selected && completed);
      b.addEventListener('click', () => {
        if (!state.errands.active) state.errands.active = { id: job.id, step: 0 };
        if (state.errands.active.id !== job.id) return;
        const dest = state.errands.active.step && job.destination ? job.destination : job;
        markDestination(WorldMod.findSafePoint(dest.x, dest.y, player.r), job.name, '🤝'); saveGame(); closeModal('shop-overlay');
      });
      body.append(title, desc, b);
      if (selected) {
        const cancel = document.createElement('button'); cancel.className = 'mini-btn'; cancel.dataset.jobCancel = 'true'; cancel.textContent = 'Отменить поручение';
        cancel.addEventListener('click', () => { state.errands.active = null; pingTarget = null; saveGame(); openShop(); }); body.appendChild(cancel);
      }
      row.appendChild(body); jobsSec.appendChild(row);
    });
    el.shopGrid.appendChild(jobsSec);

    const extra = document.createElement('div');
    extra.className = 'shop-section';
    extra.innerHTML = '<div class="shop-sec-head"><h3>🍄 Дела и находки СНТ</h3></div>';
    const choices = [
      { id: 'fertilizer', label: `🌱 Удобрение · ${shopPrice(40)} ₽`, desc: 'На следующий урожай: +55 ₽; если он растёт — ожидание сокращается вдвое.', disabled: expansion().fertilizer || state.rubles < shopPrice(40) || !(state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse), action() { state.rubles -= shopPrice(40); expansion().fertilizer = true; if (!harvestReady) harvestCooldown *= 0.5; } },
      { id: 'pickaxe', label: `⛏ Кирка · ${shopPrice(250)} ₽`, desc: 'Откройте добычу угля и тайну шахты у Винокурки.', disabled: expansion().pickaxe || state.rubles < shopPrice(250), action() { state.rubles -= shopPrice(250); expansion().pickaxe = true; newChat('Кеша: купил кирку? Шахта на берегу Винокурки, за мостом!'); } },
      { id: 'mine-route', label: expansion().mineStage === 2 && expansion().coal >= 2 ? '📍 Отнести уголь Бабе Зине' : '📍 Показать шахту', desc: `Уголь: ${expansion().coal} · Шахта у Винокурки.`, navigate: expansion().mineStage === 2 && expansion().coal >= 2 ? { x: 1925, y: 976 } : MINE, icon: '⛏', action() {} },
      { id: 'boat-route', label: '📍 Прокат лодок на Винокурке', desc: '100 ₽ за прогулку по реке до плотины; зимой прокат закрыт. Вернуться на причал можно в любой момент.', navigate: BOAT_DOCK, icon: '🛶', action() {} },
      { id: 'mushroom-route', label: '📍 Грибы у леса', desc: 'Грибы и ягоды появляются летом и осенью; новые — на следующий игровой день.', navigate: MUSHROOMS[0], icon: '🍄', action() {} },
      { id: 'delivery', label: expansion().delivery ? '📍 Продолжить доставку' : '🚚 Заказ: стройматериалы', desc: 'Съездите на базу А-120 и отвезите груз к участку № 13. Награда 180 ₽, раз в игровой день.', disabled: !expansion().delivery && expansion().lastDeliveryDay === state.day, navigate: expansion().delivery === 2 ? DELIVERY_HOME : DELIVERY_BASE, icon: '📦', action() { if (!expansion().delivery) expansion().delivery = 1; } }
    ];
    choices.forEach(item => {
      const row = document.createElement('div'); row.className = 'shop-item';
      const body = document.createElement('div'); body.className = 'shop-body';
      const title = document.createElement('h4'); title.textContent = item.label;
      const desc = document.createElement('p'); desc.textContent = item.desc;
      if (item.id === 'fertilizer' && !(state.upgrades.beds || state.upgrades.orchard || state.upgrades.greenhouse)) desc.textContent += ' Сначала обустройте грядки, сад или теплицу.';
      const button = document.createElement('button'); button.className = 'buy-btn'; button.dataset.expansion = item.id;
      button.textContent = item.disabled ? (item.id === 'pickaxe' && expansion().pickaxe ? 'Куплено ✓' : item.id === 'fertilizer' && expansion().fertilizer ? 'Удобрено ✓' : 'Недоступно') : item.navigate ? 'Показать путь' : 'Купить';
      button.disabled = !!item.disabled;
      button.addEventListener('click', () => {
        item.action(); saveGame();
        if (item.navigate) { markDestination(item.navigate, item.label, item.icon); closeModal('shop-overlay'); }
        else { openShop(); }
      });
      body.append(title, desc, button); row.appendChild(body);
      if (item.id === 'fertilizer') { row.dataset.shopCategory = 'quick'; el.shopGrid.appendChild(row); }
      else extra.appendChild(row);
    });
    el.shopGrid.appendChild(extra);
    el.shopGrid.appendChild(creditSection());
    // Один раздел виден за раз; DOM и обработчики покупок остаются прежними.
    [[propertySec, 'plots'], [flagSec, 'garden'], [kvSec, 'kvass'], [festivalSec, 'festival'],
      [homeSec, 'pets'], [plotSec, 'build'], [vehSec, 'vehicles'], [toolsSec, 'tools'],
      [newSection, 'garden'], [jobsSec, 'jobs'], [extra, 'jobs']].forEach(([section, category]) => { section.dataset.shopCategory = category; });
    updateShopTab();
    el.shopOverlay.classList.remove('hidden');
  }

  function updateShopTab() {
    document.querySelectorAll('[data-shop-tab]').forEach(button => {
      const selected = button.dataset.shopTab === activeShopTab;
      button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected));
    });
    el.shopGrid.querySelectorAll('[data-shop-category]').forEach(section => { section.hidden = section.dataset.shopCategory !== activeShopTab; });
  }

  function openBestiary() {
    state.paused = true;
    el.bestiaryContent.innerHTML = '';

    const plotDone = PLOT_UPGRADES.filter(u => !!state.upgrades[u.id]).length;
    const chernyiCh = state.story.blackDachnik || (state.bestiary.chernyi ? 1 : 0);
    const vinoCh = state.story.vinokurka || (state.bestiary.chudishe ? 1 : 0);
    const helpScore = (state.stats.ordersDone || 0) + (state.stats.floodsCleared || 0) + (state.stats.petsSaved || 0) + (state.stats.firesPutOut || 0) + (state.stats.fishCaught || 0);

    const overview = document.createElement('div');
    overview.className = 'story-overview';
    const tracks = [
      {
        title: '🏡 Участок № 13',
        val: `${plotDone}/10`,
        pct: Math.round((plotDone / 10) * 100),
        desc: plotDone >= 10 ? 'Усадьба мечты с баней и теплицей построена!' : 'От бурьяна (4 этапа [E]) до бани и большого дома.'
      },
      {
        title: '🕯 Чёрный Дачник (Уч. № 0)',
        val: `Гл. ${chernyiCh}/4`,
        pct: Math.round((chernyiCh / 4) * 100),
        desc: chernyiCh === 0 ? 'Снимите тень на 8-й линии [F].' : (chernyiCh === 1 ? 'Найдите чёрную собаку с биркой Уч. 0.' : (chernyiCh === 2 ? 'Осмотрите Родник (Уч. 0) ради буквы «Р».' : (chernyiCh === 3 ? 'Включите свет 8-й линии у леса!' : 'Свет 8-й линии горит, Уч. 0 увековечен!')))
      },
      {
        title: '🌊 Чудище Винокурки',
        val: `Гл. ${vinoCh}/4`,
        pct: Math.round((vinoCh / 4) * 100),
        desc: vinoCh === 0 ? 'Снимите Чудище у мостика [F].' : (vinoCh === 1 ? 'Прочистите перепуск воды на Средней дороге!' : (vinoCh === 2 ? 'Найдите букву «О» в плотине 1862 г.' : (vinoCh === 3 ? 'Соберите «Р» и «О» — и к плотине за кладом!' : 'Вывеска «СНТ РОДНИЧОК» спасена навечно!')))
      },
      {
        title: '🤝 Народный садовод',
        val: `${helpScore} дел`,
        pct: Math.min(100, helpScore * 12),
        desc: `Заказы: ${state.stats.ordersDone || 0} · Потопы: ${state.stats.floodsCleared || 0} · Питомцы: ${state.stats.petsSaved || 0} · Рыбалка: ${state.stats.fishCaught || 0} · ДПС: ${state.stats.dpsChecked || 0}`
      }
    ];
    tracks.forEach(tr => {
      const box = document.createElement('div');
      box.className = 'story-pill-card';
      box.innerHTML = `<h5><span>${tr.title}</span><span>${tr.val}</span></h5><div class="story-bar"><div class="story-fill" style="width:${tr.pct}%"></div></div><p>${tr.desc}</p>`;
      overview.appendChild(box);
    });
    el.bestiaryContent.appendChild(overview);

    const cards = [
      {
        title: state.bestiary.chernyi ? `Чёрный дачник (Глава ${chernyiCh}/4)` : 'Чёрный дачник (Уч. № 0)',
        img: 'assets/evidence/img_0214.jpg',
        desc: state.bestiary.chernyi
          ? 'Снят в луч фонаря! След ведёт через потерявшуюся собаку к Роднику (Уч. № 0) и выключенному свету на 8-й линии.'
          : 'Байка старожилов. Подловите ночью в луч света на 8-й линии и нажмите [F]!'
      },
      {
        title: state.bestiary.chudishe ? `Чудище Винокурки (Глава ${vinoCh}/4)` : 'Чудище реки Винокурки',
        img: 'assets/evidence/img_0219.jpg',
        desc: state.bestiary.chudishe
          ? 'Поймано в объектив! Забивает трубу под Средней дорогой, а ключ Гриши и букву «О» прячет в плотине 1862 г.'
          : 'Ищите янтарные глаза в камышах у мостика через Винокурку и снимите на [F]!'
      },
      {
        title: `Тайна вывески: Р [${state.lettersFound.r ? '✓' : '?'}] · О [${state.lettersFound.o ? '✓' : '?'}]`,
        img: 'assets/evidence/img_0227.jpg',
        desc: `Репутация в СНТ: ${state.rep} · Пожаров: ${state.stats.firesPutOut || 0} · Кадров: ${state.snappedPhotos}. Найдите обе буквы, чтобы вернуть «СНТ РОДНИЧОК»!`
      }
    ];

    cards.forEach(c => {
      const div = document.createElement('div');
      div.className = 'best-card';
      div.innerHTML = `<img src="${c.img}" alt="${c.title}" /><h4>${c.title}</h4><p>${c.desc}</p>`;
      el.bestiaryContent.appendChild(div);
    });

    // Телефонная книга СНТ «Родничок» (соседи при знакомстве)
    const roster = document.createElement('div');
    roster.className = 'best-card';
    roster.innerHTML = `<h4>Телефонная книга СНТ (9 главных + ${SECONDARY_CAST.length} контактов соседей)</h4><p>${SECONDARY_CAST.map(s => `<b>${s.name}</b> — ${s.plot}`).join(' · ')}</p>`;
    el.bestiaryContent.appendChild(roster);

    el.bestiaryOverlay.classList.remove('hidden');
  }

  function setSeason(sId) {
    if (!WorldMod.SEASONS[sId]) return;
    const prev = state.season;
    state.season = sId;
    applyThemeBody();

    // Убираем сезонно-чуждые явления при смене времени года
    if (sId !== 'winter' && entities.snowdrifts.length) {
      entities.snowdrifts.length = 0;
    }
    if (sId !== 'autumn' && entities.leafPiles.length) {
      entities.leafPiles.length = 0;
    }
    if (sId === 'winter' && entities.fires.length) {
      entities.fires.length = 0;
    }
    if (pingTarget && pingTarget.followRef && !isFollowRefAlive(pingTarget.followRef)) {
      pingTarget = null;
      focusNextGoal(true);
    }

    const pal = WorldMod.SEASONS[sId];
    const seasonTips = {
      spring: 'Тает снег — следи за половодьем на Средней дороге, открывай перепуски воды и засаживай грядки!',
      summer: 'Жаркое лето — поливай огород, туши бочки и траву, встречай вертолёт Василия!',
      autumn: 'Дожди и ветер — убирай завалы листвы с дорог и следи за рубильником ТП-63!',
      winter: 'Мороз и метель — убирай сугробы на проездах и грейся в доме или баньке!'
    };
    addChatMessage({
      charId: 'dyadya_dima',
      sender: CAST.dyadya_dima.name,
      text: `Наступил сезон: ${pal.icon} ${pal.name}! ${seasonTips[sId] || ''}`,
      specialFrame: 1
    });

    if (prev !== sId && state.started && !state.blackout && activeMajorEventsCount() < 2) {
      if (sId === 'winter' && entities.snowdrifts.length === 0) spawnSnowdrift();
      else if (sId === 'autumn' && entities.leafPiles.length === 0) spawnLeafPile();
      else if (sId === 'spring' && entities.floods.length === 0) spawnFlood();
      else if (sId === 'summer' && entities.fires.length === 0) spawnFire();
    }

    if (prev !== sId && state.started) startSeasonalQuest(sId);
    syncChatTaskButtons();
    saveGame();
  }

  // ==================== СОХРАНЕНИЕ ====================
  function getEntityRefKey(ref) {
    if (!ref) return null;
    let idx = entities.fires.indexOf(ref); if (idx >= 0) return `fire:${idx}`;
    idx = entities.floods.indexOf(ref); if (idx >= 0) return `flood:${idx}`;
    idx = entities.snowdrifts.indexOf(ref); if (idx >= 0) return `snow:${idx}`;
    idx = entities.leafPiles.indexOf(ref); if (idx >= 0) return `leaf:${idx}`;
    idx = entities.crates.indexOf(ref); if (idx >= 0) return `crate:${idx}`;
    idx = entities.cats.indexOf(ref); if (idx >= 0) return `cat:${idx}`;
    if (entities.dog === ref) return 'dog';
    if (entities.dpsPost === ref) return 'dps';
    return null;
  }

  function resolveEntityRefKey(key) {
    if (!key || typeof key !== 'string') return null;
    if (key === 'dog') return entities.dog || null;
    if (key === 'dps') return entities.dpsPost || null;
    const parts = key.split(':');
    const idx = parseInt(parts[1], 10);
    if (Number.isNaN(idx) || idx < 0) return null;
    switch (parts[0]) {
      case 'fire': return entities.fires[idx] || null;
      case 'flood': return entities.floods[idx] || null;
      case 'snow': return entities.snowdrifts[idx] || null;
      case 'leaf': return entities.leafPiles[idx] || null;
      case 'crate': return entities.crates[idx] || null;
      case 'cat': return entities.cats[idx] || null;
      default: return null;
    }
  }

  function serializePing(p) {
    if (!p) return null;
    const refKey = p.followRef ? getEntityRefKey(p.followRef) : null;
    if (p.followRef && !refKey) return null;
    return {
      x: p.x,
      y: p.y,
      label: p.label,
      icon: p.icon,
      ttl: p.ttl,
      urgent: !!p.urgent,
      manual: !!p.manual,
      taskKind: p.taskKind || null,
      tpSeq: typeof p.tpSeq === 'number' ? p.tpSeq : 0,
      mihSeq: typeof p.mihSeq === 'number' ? p.mihSeq : 0,
      refKey
    };
  }

  function deserializePing(p) {
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return null;
    let followRef = null;
    if (p.refKey) {
      followRef = resolveEntityRefKey(p.refKey);
      if (!followRef) return null;
    }
    const obj = {
      x: followRef ? followRef.x : p.x,
      y: followRef ? followRef.y : p.y,
      label: p.label || 'Цель',
      icon: p.icon || '📍',
      ttl: typeof p.ttl === 'number' && p.ttl > 0 ? p.ttl : 180,
      followRef,
      urgent: !!p.urgent,
      manual: !!p.manual,
      taskKind: p.taskKind || null,
      tpSeq: typeof p.tpSeq === 'number' ? p.tpSeq : tpInspectSeq,
      mihSeq: typeof p.mihSeq === 'number' ? p.mihSeq : mihalychSeq
    };
    return isPingStillRelevant(obj) ? obj : null;
  }

  function saveGame() {
    if (skipUnloadSave || !state.started) return;
    try {
      const tasks = {
        fires: entities.fires.map(f => ({ x: f.x, y: f.y, r: f.r, label: f.label })),
        floods: entities.floods.map(fl => ({ x: fl.x, y: fl.y, r: fl.r, label: fl.label })),
        snowdrifts: entities.snowdrifts.map(sn => ({ x: sn.x, y: sn.y, r: sn.r, label: sn.label })),
        leafPiles: entities.leafPiles.map(lf => ({ x: lf.x, y: lf.y, r: lf.r, label: lf.label })),
        crates: entities.crates.map(c => ({ x: c.x, y: c.y, r: c.r, bonus: c.bonus })),
        cats: entities.cats.map(c => ({ x: c.x, y: c.y, r: c.r, vx: c.vx, vy: c.vy, label: c.label || '' })),
        dog: entities.dog ? { x: entities.dog.x, y: entities.dog.y, r: entities.dog.r, vx: entities.dog.vx, vy: entities.dog.vy } : null,
        dpsPost: (entities.dpsPost && !entities.dpsPost.checked)
          ? { x: entities.dpsPost.x, y: entities.dpsPost.y, r: entities.dpsPost.r, checked: false, label: entities.dpsPost.label, ttl: entities.dpsPost.ttl }
          : null
      };
      const meta = {
        mihalychQuietDay,
        tractorDoneDay,
        harvestReady,
        harvestCooldown,
        fishCooldown,
        puhtoCooldown,
        springCooldown,
        wellCooldown,
        kppCooldown,
        tpCooldown,
        tpInspectSeq,
        mihalychSeq,
        blackoutSeq,
        timeSpeedIdx,
        rateTimer,
        goalCycleIdx
      };
      const pings = {
        current: serializePing(pingTarget),
        saved: savedPings.map(serializePing).filter(Boolean)
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        state,
        player: { x: player.x, y: player.y, angle: player.angle },
        meta,
        tasks,
        pings
      }));
    } catch {}
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (d && d.state) {
        const baseUpgrades = Object.assign({}, state.upgrades);
        const baseTools = Object.assign({}, state.tools);
        const baseStory = Object.assign({}, state.story);
        const baseStats = Object.assign({}, state.stats);
        const baseLetters = Object.assign({}, state.lettersFound);
        const baseBestiary = Object.assign({}, state.bestiary);
        Object.assign(state, d.state);
        // Старый активный заказ содержит отображаемые тексты в сохранении.
        // Обновляем только их, не меняя этап, награду, координаты и остальные покупки.
        if (state.activeOrder && state.activeOrder.id === 'gutter') {
          const gutter = NEIGHBOR_ORDERS.find(order => order.id === 'gutter');
          state.activeOrder.itemName = gutter.itemName;
          state.activeOrder.pickPrompt = gutter.pickPrompt;
          state.activeOrder.dropPrompt = gutter.dropPrompt;
        }
        state.extraPlot = Object.assign({ owned: false, greenhouse: false, cooldown: 0 }, d.state.extraPlot && typeof d.state.extraPlot === 'object' ? d.state.extraPlot : {});
        state.extraPlot.cooldown = Number.isFinite(state.extraPlot.cooldown) ? Math.max(0, state.extraPlot.cooldown) : 0;
        if (!state.extraPlot.owned) state.extraPlot.greenhouse = false;
        const owned = d.state.territory && typeof d.state.territory === 'object' && d.state.territory.owned && typeof d.state.territory.owned === 'object' ? d.state.territory.owned : {};
        state.territory = { owned: {} };
        WorldMod.PURCHASABLE_PLOTS.forEach(lot => {
          if (lot.id !== SPECIAL_PLOT_ID && owned[lot.id] === true) state.territory.owned[lot.id] = true;
        });
        const springPlot = d.state.springPlot && typeof d.state.springPlot === 'object' ? d.state.springPlot : {};
        state.springPlot = { cleared: !!state.territory.owned.spring0 && springPlot.cleared === true, cooldown: 0 };
        if (state.springPlot.cleared && Number.isFinite(springPlot.cooldown)) state.springPlot.cooldown = Math.max(0, springPlot.cooldown);
        const harvest = d.state.plotHarvest && typeof d.state.plotHarvest === 'object' ? d.state.plotHarvest : {};
        state.plotHarvest = {};
        WorldMod.PURCHASABLE_PLOTS.forEach(lot => { if (plotGarden(lot) && state.territory.owned[lot.id] && Number.isFinite(harvest[lot.id]) && harvest[lot.id] > 0) state.plotHarvest[lot.id] = Math.min(90, harvest[lot.id]); });
        const savedKvass = d.state.kvass && typeof d.state.kvass === 'object' ? d.state.kvass : {};
        const limitedInt = (value, max) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
        state.kvass = { device: savedKvass.device === true, wort: limitedInt(savedKvass.wort, 99), sugar: limitedInt(savedKvass.sugar, 99), yeast: limitedInt(savedKvass.yeast, 99), remaining: 0, stock: limitedInt(savedKvass.stock, KVASS_CAPACITY) };
        if (state.kvass.device && Number.isFinite(savedKvass.remaining) && savedKvass.remaining > 0 && state.kvass.stock + KVASS_BATCH_SIZE <= KVASS_CAPACITY)
          state.kvass.remaining = Math.min(KVASS_BATCH_TIME, savedKvass.remaining);
        function loadPole(rawPole) {
          const saved = rawPole && typeof rawPole === 'object' ? rawPole : {};
          const pole = { built: saved.built === true, owned: {}, selected: '' };
          FLAGS.forEach(flag => { if (saved.owned && Object.prototype.hasOwnProperty.call(saved.owned, flag.id) && saved.owned[flag.id] === true) pole.owned[flag.id] = true; });
          if (pole.built && typeof saved.selected === 'string' && FLAGS.some(flag => flag.id === saved.selected && pole.owned[flag.id] === true)) pole.selected = saved.selected;
          return pole;
        }
        state.flagpole = loadPole(d.state.flagpole);
        const extraPoles = d.state.plotFlagpoles && typeof d.state.plotFlagpoles === 'object' ? d.state.plotFlagpoles : {};
        state.plotFlagpoles = {};
        WorldMod.PURCHASABLE_PLOTS.forEach(lot => {
          if (plotOwned(lot) && Object.prototype.hasOwnProperty.call(extraPoles, lot.id)) state.plotFlagpoles[lot.id] = loadPole(extraPoles[lot.id]);
        });
        const earned = d.state.economy && d.state.economy.earned;
        state.economy = { earned: Number.isFinite(earned) ? Math.max(0, Math.min(1e15, earned)) : 0 };
        const errands = d.state.errands && typeof d.state.errands === 'object' ? d.state.errands : {};
        const activeJob = errands.active && JOBS.find(j => j.id === errands.active.id);
        state.errands = { active: activeJob ? { id: activeJob.id, step: activeJob.destination && errands.active.step === 1 ? 1 : 0 } : null, completed: {}, total: Number.isSafeInteger(errands.total) && errands.total >= 0 ? Math.min(errands.total, 1000000) : 0 };
        JOBS.forEach(j => { const day = errands.completed && errands.completed[j.id]; if (Number.isInteger(day) && day > 0 && day <= state.day) state.errands.completed[j.id] = day; });
        state.festivals = Object.assign({ preview: '', claims: {} }, d.state.festivals && typeof d.state.festivals === 'object' ? d.state.festivals : {});
        if (!FESTIVALS.some(f => f.id === state.festivals.preview)) state.festivals.preview = '';
        if (!state.festivals.claims || typeof state.festivals.claims !== 'object' || Array.isArray(state.festivals.claims)) state.festivals.claims = {};
        state.homestead = Object.assign(homesteadDefaults(state.day), d.state.homestead && typeof d.state.homestead === 'object' ? d.state.homestead : {});
        if (state.homestead.pet) {
          const p = state.homestead.pet;
          if (!DOG_BREEDS[p.breed]) state.homestead.pet = null;
          else {
            p.name = typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 20) : DOG_BREEDS[p.breed].name;
            p.rest = Number.isFinite(p.rest) ? Math.max(0, Math.min(100, p.rest)) : 100;
            p.mood = Number.isFinite(p.mood) ? Math.max(0, Math.min(100, p.mood)) : 100;
            p.x = Number.isFinite(p.x) ? p.x : HOME_POINT.x; p.y = Number.isFinite(p.y) ? p.y : HOME_POINT.y;
          }
        }
        if (state.homestead.animal && (!WILD_ANIMALS[state.homestead.animal.kind] || !Number.isFinite(state.homestead.animal.remaining))) state.homestead.animal = null;
        state.expansion = Object.assign({}, EXPANSION_DEFAULTS, d.state.expansion && typeof d.state.expansion === 'object' ? d.state.expansion : {});
        if (!state.seasonalLastStarted || typeof state.seasonalLastStarted !== 'object') state.seasonalLastStarted = {};
        if (state.seasonalQuest && !currentSeasonalStep()) state.seasonalQuest = null;
        state.upgrades = Object.assign(baseUpgrades, d.state.upgrades || {});
        state.tools = Object.assign(baseTools, d.state.tools || {});
        state.story = Object.assign(baseStory, d.state.story || {});
        state.stats = Object.assign(baseStats, d.state.stats || {});
        state.lettersFound = Object.assign(baseLetters, d.state.lettersFound || {});
        state.bestiary = Object.assign(baseBestiary, d.state.bestiary || {});
        // В старом гараже техника до выбранной считалась купленной неявно.
        if (!Number.isInteger(state.vehicleIdx) || state.vehicleIdx < 0 || state.vehicleIdx >= VEHICLES.length) state.vehicleIdx = 0;
        if (!Array.isArray(state.ownedVehicles)) state.ownedVehicles = [true, false, false];
        state.ownedVehicles[0] = true;
        if (state.vehicleIdx <= 2) {
          for (let i = 1; i <= state.vehicleIdx; i++) state.ownedVehicles[i] = true;
        }
        state.ownedVehicles[state.vehicleIdx] = true;
        const savedLoans = d.state.loans && typeof d.state.loans === 'object' ? d.state.loans : {};
        state.loans = { mortgage: null, auto: null };
        for (const type of ['mortgage', 'auto']) {
          const loan = savedLoans[type];
          if (!loan || typeof loan !== 'object' || !creditTarget(type, loan.target)) continue;
          if (loan.status === 'review' || loan.status === 'approved') {
            if (![10, 15, 20].includes(loan.down) || ![8, 14, 20].includes(loan.rate) || !Number.isFinite(loan.wait)) continue;
            state.loans[type] = { status: loan.status, target: loan.target, down: loan.down, rate: loan.rate, wait: Math.max(0, Math.min(60, loan.wait)) };
          } else if (loan.status === 'active' && Number.isSafeInteger(loan.balance) && loan.balance > 0 && loan.balance <= 1e15 && Number.isSafeInteger(loan.payment) && loan.payment > 0 && Number.isSafeInteger(loan.nextDay) && loan.nextDay > 0) {
            state.loans[type] = { status: 'active', target: loan.target, balance: loan.balance, payment: loan.payment, nextDay: loan.nextDay,
              overdue: Number.isSafeInteger(loan.overdue) ? Math.max(0, Math.min(loan.balance, loan.overdue)) : 0 };
          }
        }
        if (state.bestiary.chernyi && state.story.blackDachnik < 1) state.story.blackDachnik = 1;
        if (state.bestiary.chudishe && state.story.vinokurka < 1) state.story.vinokurka = 1;
        if (state.lettersFound.r && state.story.blackDachnik < 3) state.story.blackDachnik = 3;
        if (state.lettersFound.o && state.story.vinokurka < 3) state.story.vinokurka = 3;
        if (state.upgrades.generator && !state.upgrades.electric) {
          state.upgrades.electric = true;
        }
        if ((state.upgrades.house || state.upgrades.greenhouse || state.upgrades.well || state.upgrades.banya) && !state.upgrades.cleared) {
          state.upgrades.cleared = true;
          state.upgrades.clearedSteps = 4;
          if (state.upgrades.house) state.upgrades.bytovka = true;
          if (state.upgrades.greenhouse) state.upgrades.beds = true;
        }
        if (d.meta && typeof d.meta === 'object') {
          const m = d.meta;
          if (typeof m.mihalychQuietDay === 'number') mihalychQuietDay = m.mihalychQuietDay;
          if (typeof m.tractorDoneDay === 'number') tractorDoneDay = m.tractorDoneDay;
          if (typeof m.harvestReady === 'boolean') harvestReady = m.harvestReady;
          if (typeof m.harvestCooldown === 'number') harvestCooldown = m.harvestCooldown;
          if (typeof m.fishCooldown === 'number') fishCooldown = m.fishCooldown;
          if (typeof m.puhtoCooldown === 'number') puhtoCooldown = m.puhtoCooldown;
          if (typeof m.springCooldown === 'number') springCooldown = m.springCooldown;
          if (typeof m.wellCooldown === 'number') wellCooldown = m.wellCooldown;
          if (typeof m.kppCooldown === 'number') kppCooldown = m.kppCooldown;
          if (typeof m.tpCooldown === 'number') tpCooldown = m.tpCooldown;
          if (typeof m.tpInspectSeq === 'number') tpInspectSeq = m.tpInspectSeq;
          if (typeof m.mihalychSeq === 'number') mihalychSeq = m.mihalychSeq;
          if (typeof m.blackoutSeq === 'number') blackoutSeq = m.blackoutSeq;
          if (typeof m.timeSpeedIdx === 'number' && m.timeSpeedIdx >= 0 && m.timeSpeedIdx < TIME_SPEEDS.length) {
            timeSpeedIdx = m.timeSpeedIdx;
            timeScale = TIME_SPEEDS[timeSpeedIdx] || 1;
          }
          if (typeof m.rateTimer === 'number') rateTimer = m.rateTimer;
          if (typeof m.goalCycleIdx === 'number') goalCycleIdx = m.goalCycleIdx;
        }
        if (d.tasks && typeof d.tasks === 'object') {
          const t = d.tasks;
          entities.fires = Array.isArray(t.fires) ? t.fires.map(f => ({ ...f })) : [];
          entities.floods = Array.isArray(t.floods) ? t.floods.map(fl => ({ ...fl })) : [];
          entities.snowdrifts = Array.isArray(t.snowdrifts) ? t.snowdrifts.map(sn => ({ ...sn })) : [];
          entities.leafPiles = Array.isArray(t.leafPiles) ? t.leafPiles.map(lf => ({ ...lf })) : [];
          entities.crates = Array.isArray(t.crates) ? t.crates.map(c => ({ ...c })) : [];
          entities.cats = Array.isArray(t.cats) ? t.cats.map(c => ({ ...c })) : [];
          entities.dog = t.dog ? { ...t.dog } : null;
          entities.dpsPost = t.dpsPost ? { ...t.dpsPost } : null;
        }
        if (d.pings && typeof d.pings === 'object') {
          savedPings = Array.isArray(d.pings.saved) ? d.pings.saved.map(deserializePing).filter(Boolean) : [];
          pingTarget = deserializePing(d.pings.current);
        } else {
          savedPings = [];
          pingTarget = null;
        }
        WorldMod.invalidate();
        if (d.player) {
          player.x = d.player.x;
          player.y = d.player.y;
          if (expansion().boating) {
            player.x = Math.max(BOAT_MIN_X, Math.min(BOAT_MAX_X, Number.isFinite(player.x) ? player.x : BOAT_DOCK.x));
            const cy = WorldMod.riverCenterY(player.x);
            player.y = Math.max(cy - 23, Math.min(cy + 23, Number.isFinite(player.y) ? player.y : cy));
          }
          if (typeof d.player.angle === 'number') player.angle = d.player.angle;
          if (!expansion().boating && WorldMod.isBlocked(player.x, player.y, player.r)) {
            const safe = WorldMod.findSafePoint(player.x, player.y, player.r);
            player.x = safe.x;
            player.y = safe.y;
          }
          cam.x = player.x;
          cam.y = player.y;
        }
        return true;
      }
    } catch {}
    return false;
  }

  let pendingStart = false;

  function finishStartSession(resume, opts) {
    skipUnloadSave = false;
    let loadedSave = false;
    if (resume) {
      const previous = {
        state: JSON.parse(JSON.stringify(state)),
        entities: JSON.parse(JSON.stringify(entities)),
        player: { ...player },
        meta: [mihalychQuietDay, tractorDoneDay, harvestReady, harvestCooldown, fishCooldown,
          puhtoCooldown, springCooldown, wellCooldown, kppCooldown, tpCooldown, tpInspectSeq,
          mihalychSeq, blackoutSeq, timeSpeedIdx, timeScale, rateTimer, goalCycleIdx],
        savedPings, pingTarget
      };
      loadedSave = loadGame();
      if (!loadedSave) {
        state = previous.state;
        entities = previous.entities;
        Object.assign(player, previous.player);
        [mihalychQuietDay, tractorDoneDay, harvestReady, harvestCooldown, fishCooldown,
          puhtoCooldown, springCooldown, wellCooldown, kppCooldown, tpCooldown, tpInspectSeq,
          mihalychSeq, blackoutSeq, timeSpeedIdx, timeScale, rateTimer, goalCycleIdx] = previous.meta;
        savedPings = previous.savedPings;
        pingTarget = previous.pingTarget;
        // Не перезаписываем повреждённое сохранение новой игрой.
        $('start-error').textContent = 'Не удалось прочитать сохранение. Оно не удалено; можно начать новую игру после подтверждения.';
        return;
      }
    }
    worldMin = (Math.max(1, state.day) - 1) * 1440 + state.timeMin;
    nextChatMin = worldMin + 28;
    nextEventMin = worldMin + 90;
    nextBlackoutMin = worldMin + 220 + Math.random() * 90;
    nextMonsterMin = Math.max(nextMonsterMin, worldMin + 70);
    state.started = true;
    state.paused = false;
    initTraffic();
    updateTimeSpeedUI();
    AudioFX.setGameActive(true);
    applyThemeBody();
    updateHud();
    if (pingTarget) {
      const distM = Math.max(1, Math.round(Math.hypot(pingTarget.x - player.x, pingTarget.y - player.y) / 12));
      el.missionText.textContent = `${pingTarget.icon} ${pingTarget.label}`;
      if (el.missionNav) el.missionNav.textContent = `🧭 ${distM} м`;
      if (el.missionToast) el.missionToast.classList.toggle('urgent', !!pingTarget.urgent);
    } else {
      focusNextGoal(true);
    }

    if (viewW > 0 && viewH > 0) {
      renderWorld();
    }
    el.startOverlay.classList.add('hidden');

    if (el.chatFeed.children.length === 0) {
      const heroId = state.heroGender === 'female' ? 'player_female' : 'player_male';
      const hasSavedProgress = loadedSave && (
        state.day > 1 ||
        state.upgrades.cleared ||
        (state.upgrades.clearedSteps || 0) > 0 ||
        state.story.blackDachnik > 0 ||
        state.story.vinokurka > 0 ||
        (state.stats.ordersDone || 0) > 0 ||
        !!state.activeOrder ||
        state.blackout
      );
      if (hasSavedProgress) {
        const plotDone = PLOT_UPGRADES.filter(u => !!state.upgrades[u.id]).length;
        addChatMessage({
          charId: 'dyadya_dima',
          sender: CAST.dyadya_dima.name,
          text: `С возвращением на Участок № 13! День ${state.day}, построек: ${plotDone}/${PLOT_UPGRADES.length}, баланс ${Math.round(state.rubles)} ₽.`,
          landmarkId: !state.upgrades.cleared ? 'plot13' : undefined,
          taskDoneCheck: !state.upgrades.cleared ? (() => !!state.upgrades.cleared) : undefined,
          doneLabel: '✓ Участок расчищен',
          specialFrame: 5
        });
        if (state.blackout) {
          addChatMessage({
            charId: 'kolya',
            sender: CAST.kolya.name,
            text: 'Напоминаю: на ТП-63 выбило фазу — в СНТ всё ещё блэкаут!',
            target: {
              x: 1341, y: 1516,
              label: 'Блэкаут: рубильник ТП-63!',
              tagLabel: '⚡ К трансформатору ТП-63',
              icon: '⚡', urgent: true,
              taskKind: 'blackout', seq: blackoutSeq, doneLabel: '✓ Свет восстановлен'
            },
            type: 'alert',
            specialFrame: 2
          });
        }
        if (state.activeOrder) {
          const ord = state.activeOrder;
          addChatMessage({
            ini: ord.ini,
            bg: ord.bg,
            sender: ord.sender,
            text: `Жду помощи по заказу: «${ord.itemName}» (+${ord.reward} ₽)!`,
            target: {
              x: ord.picked ? ord.dropX : ord.pickX,
              y: ord.picked ? ord.dropY : ord.pickY,
              label: ord.picked ? `Отнести: ${ord.itemName}` : `Забрать: ${ord.itemName}`,
              tagLabel: ord.picked ? `📬 Отнести (${ord.itemName})` : `🧺 Помочь (${ord.itemName})`,
              icon: ord.picked ? '📬' : '🧺',
              urgent: false,
              taskKind: 'order',
              orderRef: ord,
              doneLabel: '✓ Помощь оказана'
            }
          });
        }
        if (entities.fires.length > 0) {
          const f = entities.fires[0];
          addChatMessage({
            charId: 'yura',
            sender: CAST.yura.name,
            text: `Горит ${f.label}! Поторопитесь потушить!`,
            target: { x: f.x, y: f.y, label: 'Пожар: ' + f.label, tagLabel: '🔥 Найти пожар на карте', icon: '🔥', followRef: f, urgent: true, taskKind: 'fire' },
            type: 'alert',
            specialFrame: 2
          });
        }
      } else {
        addChatMessage({
          charId: 'dyadya_dima',
          sender: CAST.dyadya_dima.name,
          text: 'С новосельем на 13-м! Участок 30 лет пустовал и зарос бурьяном — жми [E] на месте (раскорчевать 4 раза), а потом ставь бытовку, свет, забор и дом через [🏡 Магазин / B]!',
          landmarkId: 'plot13',
          taskDoneCheck: () => !!state.upgrades.cleared,
          doneLabel: '✓ Участок расчищен',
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
    }
    if (loadedSave && state.seasonalQuest && currentSeasonalStep()) postSeasonalQuest(true);
    saveGame();
    if (opts && opts.showTutorial) {
      startTutorial();
    }
  }

  function startSession(resume, opts) {
    if (pendingStart) return;
    AudioFX.unlock();
    preloadRestAssets();

    const canWaitWorld = WorldMod && typeof WorldMod.isReady === 'function' && typeof WorldMod.whenReady === 'function';
    if (!canWaitWorld || WorldMod.isReady()) {
      finishStartSession(resume, opts);
      return;
    }

    pendingStart = true;
    const btnNew = $('btn-start-new');
    const btnCont = el.btnContinue;
    const activeBtn = resume ? btnCont : btnNew;
    const prevText = activeBtn ? activeBtn.textContent : '';
    if (activeBtn) {
      activeBtn.classList.add('is-loading');
      activeBtn.textContent = '⏳ Загружаем дома и дороги…';
    }
    if (btnNew) btnNew.disabled = true;
    if (btnCont) btnCont.disabled = true;

    let launched = false;
    const launch = () => {
      if (launched) return;
      launched = true;
      pendingStart = false;
      if (activeBtn) {
        activeBtn.classList.remove('is-loading');
        activeBtn.textContent = prevText;
      }
      if (btnNew) btnNew.disabled = false;
      if (btnCont) btnCont.disabled = false;
      finishStartSession(resume, opts);
    };

    WorldMod.whenReady(launch);
    setTimeout(launch, 4500);
  }

  // ==================== ПОШАГОВЫЙ ТУТОРИАЛ ПРИ НОВОЙ ИГРЕ ====================
  let tutStep = 0;
  let tutActive = false;

  const TUTORIAL_STEPS = [
    {
      getTarget: () => $('touch-joy'),
      showTouchControls: true,
      isRound: true,
      title: '🕹 Джойстик — движение',
      desc: 'Води пальцем по кругу слева внизу, чтобы ходить по СНТ и рулить тачкой, великом или квадриком. На компьютере двигайся клавишами WASD или стрелками!'
    },
    {
      getTarget: () => $('btn-touch-act'),
      showTouchControls: true,
      isRound: true,
      title: '✋ Рука — действие',
      desc: 'Главная кнопка для дел рядом: расчистить участок, собрать урожай, порыбачить, потушить пожар, починить ТП-63 и сдать заказ (в пути — сигнал). На ПК — [E] или Пробел!'
    },
    {
      getTarget: () => $('btn-touch-flash'),
      showTouchControls: true,
      isRound: true,
      title: '🔦 Фонарик и съёмка',
      desc: 'Ночью и при блэкауте включает или гасит фонарик, чтобы беречь Дзен. А если рядом монстр «...ДНИЧКА» — жми сюда, чтобы сделать фото-улику за награду! На ПК — [F].'
    },
    {
      getTarget: () => el.missionToast,
      title: '🧭 Главная цель и задания',
      desc: 'Здесь всегда показан главный шаг: расчисть Участок № 13 кнопкой [E / ✋], ищи буквы «Р» и «О», туши пожары и чини свет. Нажми сюда, чтобы переключить стрелку к цели!'
    },
    {
      getTarget: () => (window.innerWidth <= 920 ? $('mobile-mini-bar') : el.sidebar),
      title: '💬 Тут чат с заданиями',
      getDesc: () => (window.innerWidth <= 920
        ? 'Нажимай на верхнюю плашку (или 💬), чтобы открыть чат СНТ: соседи шлют дела и тревоги, а кнопки под сообщениями ведут к месту.'
        : 'Справа живой чат СНТ: соседи присылают задания, блэкауты, пожары и посты ДПС. Нажимай кнопки прямо под сообщениями — стрелка покажет дорогу!')
    },
    {
      getTarget: () => $('btn-shop'),
      title: '🏡 Нужно строить дачу',
      desc: 'Заработанные рубли вкладывай в Участок № 13: открой [🏡 Магазин / B] и по очереди строй бытовку, электричество, грядки, баньку, забор и дом. Там же велосипед и квадрик!'
    },
    {
      getTarget: () => $('btn-toggle-mode'),
      title: '🌙 Задания и «...ДНИЧОК»',
      desc: 'Днём строй, рыбачь в пруду и выполняй просьбы соседей. А переключателем 🌙 / [Q] можно в любой момент включить ночной режим «...ДНИЧОК» (или вернуть день ☀)!'
    }
  ];

  function buildArrowSvg(dir) {
    const rot = dir === 'up' ? 0 : dir === 'right' ? 90 : dir === 'down' ? 180 : 270;
    return `<svg viewBox="0 0 44 44" width="44" height="44" style="transform:rotate(${rot}deg)"><path d="M22 4 L38 22 H27 V40 H17 V22 H6 Z" fill="#f6c445" stroke="#18261b" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  }

  function positionTutorial() {
    if (!tutActive) return;
    const ov = $('tutorial-overlay');
    const spot = $('tut-spotlight');
    const arrow = $('tut-arrow');
    const card = $('tut-card');
    if (!ov || !spot || !arrow || !card || ov.classList.contains('hidden')) return;

    const step = TUTORIAL_STEPS[tutStep];
    const targetEl = step.getTarget && step.getTarget();
    const vw = window.innerWidth || 800;
    const vh = window.innerHeight || 600;
    const r = targetEl && targetEl.getBoundingClientRect
      ? targetEl.getBoundingClientRect()
      : { left: vw / 2 - 90, top: vh / 2 - 30, right: vw / 2 + 90, bottom: vh / 2 + 30, width: 180, height: 60 };

    const pad = 6;
    const sx = Math.max(4, r.left - pad);
    const sy = Math.max(4, r.top - pad);
    const sw = Math.min(vw - sx - 4, Math.max(36, r.width + pad * 2));
    const sh = Math.min(vh - sy - 4, Math.max(32, r.height + pad * 2));
    spot.classList.toggle('round', !!step.isRound);
    spot.style.left = `${sx}px`;
    spot.style.top = `${sy}px`;
    spot.style.width = `${sw}px`;
    spot.style.height = `${sh}px`;

    const cw = Math.min(318, vw - 24);
    const ch = card.offsetHeight || 190;
    let cx, cy, dir, ax, ay;

    // Если подсвечена правая панель чата на ПК — ставим карточку слева со стрелкой вправо!
    if (sx > cw + 70 && sh > vh * 0.45) {
      dir = 'right';
      ax = sx - 52;
      ay = Math.max(24, Math.min(vh - 68, sy + sh * 0.36));
      cx = Math.max(12, ax - cw - 12);
      cy = Math.max(12, Math.min(vh - ch - 12, ay - ch * 0.35));
    } else if (sy + sh + ch + 68 <= vh) {
      // Ставим карточку снизу под подсвеченным блоком, стрелка указывает ВВЕРХ
      dir = 'up';
      ax = Math.max(18, Math.min(vw - 62, sx + sw / 2 - 22));
      ay = sy + sh + 8;
      cx = Math.max(12, Math.min(vw - cw - 12, sx + sw / 2 - cw / 2));
      cy = ay + 48;
    } else {
      // Ставим карточку сверху, стрелка указывает ВНИЗ
      dir = 'down';
      ax = Math.max(18, Math.min(vw - 62, sx + sw / 2 - 22));
      ay = Math.max(12, sy - 52);
      cx = Math.max(12, Math.min(vw - cw - 12, sx + sw / 2 - cw / 2));
      cy = Math.max(12, ay - ch - 8);
    }

    card.style.left = `${Math.round(cx)}px`;
    card.style.top = `${Math.round(cy)}px`;
    arrow.style.left = `${Math.round(ax)}px`;
    arrow.style.top = `${Math.round(ay)}px`;
    arrow.className = `dir-${dir}`;
    arrow.innerHTML = buildArrowSvg(dir);
  }

  function renderTutorialStep() {
    const step = TUTORIAL_STEPS[tutStep];
    if (!step) return;
    if (window.innerWidth <= 920 && el.sidebar.classList.contains('open')) {
      closeMobileChat();
    }
    const tc = $('touch-controls');
    if (tc) tc.classList.toggle('tut-preview', !!step.showTouchControls);
    if (el.stageWrap) el.stageWrap.classList.toggle('tut-touch-mode', !!step.showTouchControls);
    $('tut-step-badge').textContent = `Шаг ${tutStep + 1} из ${TUTORIAL_STEPS.length}`;
    $('tut-title').textContent = step.title;
    $('tut-desc').textContent = typeof step.getDesc === 'function' ? step.getDesc() : step.desc;
    $('btn-tut-prev').style.display = tutStep === 0 ? 'none' : '';
    $('btn-tut-next').textContent = tutStep === TUTORIAL_STEPS.length - 1 ? '🌱 Поехали!' : 'Далее →';
    positionTutorial();
    setTimeout(positionTutorial, 30);
  }

  function startTutorial() {
    const ov = $('tutorial-overlay');
    if (!ov) return;
    tutStep = 0;
    tutActive = true;
    state.paused = true;
    el.pauseOverlay.classList.add('hidden');
    ov.classList.remove('hidden');
    renderTutorialStep();
  }

  function closeTutorial() {
    const ov = $('tutorial-overlay');
    if (!ov) return;
    tutActive = false;
    ov.classList.add('hidden');
    const tc = $('touch-controls');
    if (tc) tc.classList.remove('tut-preview');
    if (el.stageWrap) el.stageWrap.classList.remove('tut-touch-mode');
    syncModalPause();
  }

  const MODAL_ORDER = ['ufo-overlay', 'photo-overlay', 'credits-overlay', 'bestiary-overlay', 'map-overlay', 'shop-overlay', 'pause-overlay'];
  let confirmAction = null;
  let confirmPreviousFocus = null;

  function syncModalPause() {
    if (!state.started) return;
    state.paused = tutActive || !$('confirm-overlay').classList.contains('hidden') ||
      MODAL_ORDER.some(id => !$(id).classList.contains('hidden'));
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    syncModalPause();
  }

  function showConfirmation(title, message, acceptLabel, action) {
    confirmPreviousFocus = document.activeElement;
    confirmAction = action;
    $('confirm-title').textContent = title;
    $('confirm-message').textContent = message;
    $('confirm-accept').textContent = acceptLabel;
    $('confirm-overlay').classList.remove('hidden');
    syncModalPause();
    $('confirm-cancel').focus();
  }

  function cancelConfirmation() {
    confirmAction = null;
    $('confirm-overlay').classList.add('hidden');
    syncModalPause();
    if (confirmPreviousFocus && confirmPreviousFocus.focus) confirmPreviousFocus.focus();
    confirmPreviousFocus = null;
  }

  function closeTopModal() {
    if (!$('confirm-overlay').classList.contains('hidden')) { cancelConfirmation(); return true; }
    if (tutActive) { closeTutorial(); return true; }
    const open = MODAL_ORDER.find(id => !$(id).classList.contains('hidden'));
    if (!open) return false;
    closeModal(open);
    return true;
  }

  function saveAudioSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ sfx: AudioFX.isSfx(), music: AudioFX.isMusic() })); } catch {}
  }

  function restoreAudioSettings() {
    try {
      const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (settings && typeof settings.sfx === 'boolean') AudioFX.setSfx(settings.sfx);
      if (settings && typeof settings.music === 'boolean') AudioFX.setMusic(settings.music);
    } catch {}
  }

  function updateAudioSettingsUI() {
    el.btnToggleSfx.textContent = `🔊 Звуки: ${AudioFX.isSfx() ? 'ВКЛ' : 'ВЫКЛ'}`;
    el.btnToggleMusic.textContent = `🎵 Музыка: ${AudioFX.isMusic() ? 'ВКЛ' : 'ВЫКЛ'}`;
    el.btnRadioToggle.classList.toggle('on', AudioFX.isMusic());
  }

  // ==================== ЦИКЛ КАДРОВ И РЕСАЙЗ ====================
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const rect = el.stageWrap.getBoundingClientRect();
    viewW = Math.max(240, Math.floor(rect.width));
    viewH = Math.max(200, Math.floor(rect.height));
    el.canvas.width = Math.floor(viewW * dpr);
    el.canvas.height = Math.floor(viewH * dpr);
    if (tutActive) positionTutorial();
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
      startPrevAccum += dt;
      if (startPrevAccum >= 0.042) {
        startPrevAccum = 0;
        renderStartPrevs(false);
      }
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
        if (state.started && !state.paused) openShop();
      } else if (e.code === 'BracketLeft' || e.code === 'Minus') {
        if (state.started && !state.paused && el.btnTimeSlower) el.btnTimeSlower.click();
      } else if (e.code === 'BracketRight' || e.code === 'Equal') {
        if (state.started && !state.paused && el.btnTimeFaster) el.btnTimeFaster.click();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (closeTopModal()) {
          e.preventDefault();
        } else if (state.started) {
          togglePause();
        }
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

    // Прямой клик / тап по значкам-пинам и интерактивным объектам на карте
    el.canvas.addEventListener('pointerdown', e => {
      if (!state.started || state.paused || e.button > 0) return;
      const rect = el.canvas.getBoundingClientRect();
      const sx = (e.clientX - rect.left) * (viewW / Math.max(1, rect.width));
      const sy = (e.clientY - rect.top) * (viewH / Math.max(1, rect.height));
      const wx = sx - viewW / 2 + cam.x;
      const wy = sy - viewH / 2 + cam.y;

      // 1. Клик прямо по ночному монстру
      if (entities.monster && Math.hypot(wx - entities.monster.x, wy - entities.monster.y) < 75) {
        triggerFlashOrSnap();
        return;
      }

      // 2. Если рядом с игроком уже активна кнопка [E], и нажали рядом с игроком или в зоне объекта — выполняем действие!
      const act = getNearestInteractable();
      if (act && Math.hypot(wx - player.x, wy - player.y) < 110) {
        performAction();
        return;
      }

      // 3. Проверка клика по стационарным/динамическим точкам карты (пины 🐟, 🛒, 🏠, 🪓, 🍅, ⚡, объекты и берега)
      const clickTargets = [
        { x: 1341, y: 1160, r: 95, id: 'pond_fish', label: 'Пожарный пруд (рыбалка 🐟)', ico: '🐟', pinX: 1341, pinY: 1252 },
        { x: 847, y: 1205, r: 48, id: 'tractor_check', label: 'Трактор СНТ у Магазина', ico: '🚜', pinX: 845, pinY: 1244 },
        { x: 781, y: 1140, r: 75, id: 'shop', label: 'Магазин «Родничок»', ico: '🛒', pinX: 752, pinY: 1222 },
        { x: 1061, y: 1140, r: 75, id: 'shop', label: 'Правление СНТ', ico: '🏠', pinX: 1061, pinY: 1222 },
        { x: 1620, y: 1455, r: 68, id: 'puhto_sort', label: 'Контейнеры ПУХТО', ico: '♻', pinX: 1622, pinY: 1514 },
        { x: 1341, y: 1425, r: 88, id: 'tp_node', label: 'Трансформатор ТП-63', ico: '⚡', pinX: 1341, pinY: 1516, taskKind: state.blackout ? 'blackout' : 'tp_inspect' },
        { x: 2290, y: 325, r: 145, rect: { x: 2152, y: 232, w: 272, h: 198 }, id: 'dam', label: 'Старая плотина (1862 г.)', ico: '🌊', pinX: 2290, pinY: 412 },
        { x: 500, y: 255, r: 105, id: 'spring', label: 'Старый Родник (Уч. № 0)', ico: '💧', pinX: 500, pinY: 294 },
        { x: 500, y: 1465, r: 95, id: 'plot13', label: 'Участок № 13', ico: '🏡', pinX: 500, pinY: 1520 }
      ];

      if (isMihalychTaskActive()) {
        clickTargets.unshift({ x: 495, y: 928, r: 85, rect: MIHALYCH_RECT, id: 'mihalych_talk', label: 'Михалыч (Уч. 19 · Триммер)', ico: '🌿', pinX: MIHALYCH_SPOT.x, pinY: MIHALYCH_SPOT.y, taskKind: 'mihalych' });
      }
      if (state.activeOrder) {
        const ord = state.activeOrder;
        if (!ord.picked) {
          clickTargets.unshift({ x: ord.pickX, y: ord.pickY - 12, r: 66, id: 'order_pick', label: `Забрать: ${ord.itemName}`, ico: '🧺', pinX: ord.pickX, pinY: ord.pickY, taskKind: 'order' });
        } else {
          clickTargets.unshift({ x: ord.dropX, y: ord.dropY - 12, r: 66, id: 'order_drop', label: `Отнести: ${ord.itemName}`, ico: '📬', pinX: ord.dropX, pinY: ord.dropY, taskKind: 'order' });
        }
      }
      if (entities.dog) clickTargets.unshift({ x: entities.dog.x, y: entities.dog.y, r: 58, id: 'dog', label: 'Потерявшаяся собака', ico: '🐶', pinX: entities.dog.x, pinY: entities.dog.y });
      entities.cats.forEach(c => clickTargets.unshift({ x: c.x, y: c.y, r: 52, id: 'cat', label: c.label || 'Котик', ico: '🐈', pinX: c.x, pinY: c.y }));
      entities.floods.forEach(fl => clickTargets.unshift({ x: fl.x, y: fl.y, r: 72, id: 'flood', label: 'Перепуск воды на Средней', ico: '🌊', pinX: fl.x, pinY: fl.y }));
      entities.snowdrifts.forEach(sn => clickTargets.unshift({ x: sn.x, y: sn.y, r: 68, id: 'snowdrift', label: 'Сугроб: ' + sn.label, ico: '❄', pinX: sn.x, pinY: sn.y }));
      entities.leafPiles.forEach(lf => clickTargets.unshift({ x: lf.x, y: lf.y, r: 66, id: 'leaf_pile', label: 'Листва: ' + lf.label, ico: '🍂', pinX: lf.x, pinY: lf.y }));
      entities.fires.forEach(f => clickTargets.unshift({ x: f.x, y: f.y, r: 60, id: 'fire', label: 'Пожар', ico: '🔥', pinX: f.x, pinY: f.y }));
      entities.crates.forEach(c => clickTargets.unshift({ x: c.x, y: c.y, r: 56, id: 'crate', label: 'Сброс Василия', ico: '📦', pinX: c.x, pinY: c.y }));
      if (entities.dpsPost) clickTargets.unshift({ x: entities.dpsPost.x, y: entities.dpsPost.y, r: 68, id: 'dps_check', label: 'Экипаж ДПС', ico: '🚓', pinX: entities.dpsPost.x, pinY: entities.dpsPost.y });

      for (let i = 0; i < clickTargets.length; i++) {
        const t = clickTargets[i];
        const hitTarget = (t.rect && distToRect(wx, wy, t.rect) < 18) || Math.hypot(wx - t.x, wy - t.y) <= t.r;
        if (hitTarget) {
          if (t.id === 'tp_node' && (distToRect(player.x, player.y, TP63_RECT) < 118 || Math.hypot(player.x - 1341, player.y - 1455) < 145)) {
            if (state.blackout) {
              fixBlackout(true);
            } else {
              AudioFX.playSwitch(false);
              if (tpCooldown <= 0) {
                tpCooldown = 60;
                earnRubles(20);
                state.rep += 3;
                AudioFX.playCoin();
                floatText(player.x, player.y - 24, '⚡ +20 ₽ ТП-63: 228 В на всех фазах!', '#68d391');
              } else {
                floatText(player.x, player.y - 24, '⚡ ТП-63: 228 В · Автоматы в норме', '#90cdf4');
              }
              tpInspectSeq++;
              clearPingIfAt(1341, 1485, 110, '⚡');
            }
            syncChatTaskButtons();
            updateHud();
            saveGame();
            return;
          }
          if (t.id === 'dam' && (distToRect(player.x, player.y, DAM_RECT) < 98 || Math.hypot(player.x - 2290, player.y - 325) < 168)) {
            if (!state.lettersFound.o) {
              state.lettersFound.o = true;
              if (state.story.vinokurka < 3) state.story.vinokurka = 3;
              earnRubles(180);
              AudioFX.playCoin();
              floatText(player.x, player.y - 24, 'Найдена буква «О» и ключ Сани-Рыбака! +180 ₽', '#f6c445');
              addChatMessage({
                charId: 'dyadya_dima',
                sender: CAST.dyadya_dima.name,
                text: 'У плотины нашёл отвалившуюся букву «О» и ключ на 17 Сани-Рыбака!! Загляни к старому Роднику за 1-й линией!',
                landmarkId: 'spring0',
                taskDoneCheck: () => !!state.lettersFound.r,
                doneLabel: '✓ Родник пройден',
                specialFrame: 5
              });
              if (pingTarget && Math.hypot(pingTarget.x - 2290, pingTarget.y - 360) < 130) pingTarget = null;
              focusNextGoal(true);
              updateHud();
              saveGame();
              return;
            }
            if (state.lettersFound.r && state.story.vinokurka >= 3 && state.story.vinokurka < 4) {
              state.story.vinokurka = 4;
              earnRubles(380);
              state.rdc += 6;
              state.rep += 40;
              AudioFX.playCoin();
              floatText(player.x, player.y - 26, '🏆 Глава 4/4: Вывеска спасена! +380 ₽ +6 RDC', '#ffe89e');
              addChatMessage({ charId: 'vitalich', sender: CAST.vitalich.name, text: 'СНТ «РОДНИЧОК» сияет без сбоев, а за плотиной 1862 г. найден старый сундук мельника! Слава почётному дачнику с 13-го участка!!', specialFrame: 5 });
              pingTarget = null;
              focusNextGoal(true);
              updateHud();
              saveGame();
              return;
            }
            floatText(player.x, player.y - 24, '📜 Буква «О» уже найдена! Загляните к Роднику (Уч. 0)', '#90cdf4');
            return;
          }
          if (t.id === 'spring' && Math.hypot(player.x - 500, player.y - 255) < 125) {
            if (!state.lettersFound.r) {
              state.lettersFound.r = true;
              state.lettersFound.springKey = true;
              if (state.story.blackDachnik < 3) state.story.blackDachnik = 3;
              earnRubles(240);
              state.rep += 25;
              AudioFX.playCoin();
              floatText(player.x, player.y - 24, 'Буква «Р» и Реестр Уч. № 0! +240 ₽', '#68d391');
              addChatMessage({
                charId: 'vitalich',
                sender: CAST.vitalich.name,
                text: 'НЕВЕРОЯТНО!! На Роднике найден старый реестр Участка № 0 и буква «Р»! Осталось включить свет на 8-й линии у леса!',
                landmarkId: 'lane8',
                taskDoneCheck: () => state.story.blackDachnik >= 4,
                doneLabel: '✓ Свет 8-й линии включён',
                specialFrame: 5
              });
              if (pingTarget && Math.hypot(pingTarget.x - 500, pingTarget.y - 275) < 120) pingTarget = null;
              focusNextGoal(true);
              updateHud();
              saveGame();
              return;
            }
            if (springCooldown <= 0) {
              springCooldown = 20;
              state.zen = Math.min(100, state.zen + 15);
              AudioFX.playWater();
              floatText(player.x, player.y - 24, '💧 Ледяная вода Родника! +15% Дзен', '#90cdf4');
              updateHud();
              saveGame();
              return;
            }
            floatText(player.x, player.y - 24, `💧 Родник: освежиться можно через ${Math.ceil(springCooldown)} с`, '#90cdf4');
            return;
          }
          if (act) {
            const matchDam = t.id === 'dam' && (act.id === 'letter_o' || act.id === 'story_dam');
            const matchSpring = t.id === 'spring' && (act.id === 'letter_r' || act.id === 'spring_drink');
            const matchPlot = t.id === 'plot13' && (act.id === 'clear_plot' || act.id === 'harvest' || act.id === 'banya_rest' || act.id === 'well_drink');
            const matchTp = t.id === 'tp_node' && (act.id === 'fix_tp' || act.id === 'tp_inspect');
            if (act.id === t.id || matchDam || matchSpring || matchPlot || matchTp) {
              performAction();
              return;
            }
          }
          if (t.id === 'pond_fish' && fishCooldown > 0 && distToRect(player.x, player.y, WorldMod.POND_RECT) < 82) {
            floatText(wx, wy - 16, `🐟 Клёв через ${Math.ceil(fishCooldown)} с`, '#90cdf4');
            return;
          }
          if (t.id === 'puhto_sort' && puhtoCooldown > 0 && distToRect(player.x, player.y, { x: 1564, y: 1422, w: 112, h: 66 }) < 76) {
            floatText(wx, wy - 16, `♻ Следующая партия через ${Math.ceil(puhtoCooldown)} с`, '#a0aec0');
            return;
          }
          setPing(t.pinX, t.pinY, t.label, 180, t.ico, null, false, { manual: true, taskKind: t.taskKind || null });
          floatText(wx, wy - 18, `📍 ${t.label} — подойдите ближе [E]`, '#ffe28a');
          return;
        }
      }
    });

    // Выбор героя на старте
    function syncHeroPickerUI() {
      const isFem = state.heroGender === 'female';
      $('pick-male').classList.toggle('selected', !isFem);
      $('pick-female').classList.toggle('selected', isFem);
    }
    $('pick-male').addEventListener('click', e => {
      state.heroGender = 'male';
      syncHeroPickerUI();
      if (e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();
    });
    $('pick-female').addEventListener('click', e => {
      state.heroGender = 'female';
      syncHeroPickerUI();
      if (e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();
    });

    $('btn-start-new').addEventListener('click', () => {
      if (pendingStart) return;
      let hasSave = false;
      try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch {}
      const startNew = () => startSession(false, { showTutorial: true });
      if (hasSave) showConfirmation('Начать новую игру?', 'Текущий прогресс будет удалён без возможности восстановления.', 'Начать заново', startNew);
      else startNew();
    });
    el.btnContinue.addEventListener('click', () => {
      if (pendingStart) return;
      startSession(true);
    });

    // Кнопки туториала и паузы
    if ($('btn-tut-next')) {
      $('btn-tut-next').addEventListener('click', () => {
        if (tutStep < TUTORIAL_STEPS.length - 1) {
          tutStep++;
          renderTutorialStep();
        } else {
          closeTutorial();
        }
      });
    }
    if ($('btn-tut-prev')) {
      $('btn-tut-prev').addEventListener('click', () => {
        if (tutStep > 0) {
          tutStep--;
          renderTutorialStep();
        }
      });
    }
    if ($('btn-tut-skip')) {
      $('btn-tut-skip').addEventListener('click', closeTutorial);
    }
    if ($('btn-open-tutorial')) {
      $('btn-open-tutorial').addEventListener('click', startTutorial);
    }

    // Верхние кнопки HUD
    if (el.btnTimeSlower) {
      el.btnTimeSlower.addEventListener('click', () => setTimeSpeedIdx(timeSpeedIdx - 1));
    }
    if (el.btnTimeFaster) {
      el.btnTimeFaster.addEventListener('click', () => setTimeSpeedIdx(timeSpeedIdx + 1));
    }
    if (el.btnTimeSpeed) {
      el.btnTimeSpeed.addEventListener('click', () => setTimeSpeedIdx((timeSpeedIdx + 1) % TIME_SPEEDS.length));
    }
    updateTimeSpeedUI();

    function toggleManualNight() {
      AudioFX.unlock();
      haptic(45);
      if (isNightMode()) {
        const hadBlackout = state.blackout;
        const clockNight = state.timeMin >= 21 * 60 || state.timeMin < 5 * 60 + 20;
        state.manualNight = false;
        state.blackout = false;
        state.manualDay = clockNight;
        entities.monster = null;
        if (hadBlackout) {
          nextBlackoutMin = Math.max(nextBlackoutMin, worldMin + 280);
          tpInspectSeq++;
          clearPingIfAt(1341, 1485, 110, '⚡');
          syncChatTaskButtons();
          floatText(player.x, player.y - 26, '☀ Свет включён: режим «Родничок»!', '#68d391');
        } else {
          floatText(player.x, player.y - 26, '☀ Режим «Родничок» включён', '#ffe28a');
        }
        AudioFX.playSwitch(false);
      } else {
        state.manualDay = false;
        state.manualNight = true;
        AudioFX.playSwitch(true);
        floatText(player.x, player.y - 26, '🌙 Режим «...Дничок» включён', '#90cdf4');
        if (!entities.monster && worldMin >= nextMonsterMin) {
          // Не спавним монстра мгновенно — даём игроку спокойно осмотреться в темноте
          nextEventMin = Math.min(nextEventMin, worldMin + 18);
        }
      }
      applyThemeBody();
      updateHud();
      saveGame();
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
      saveAudioSettings();
    });

    $('shop-tabs').addEventListener('click', event => {
      const button = event.target.closest('[data-shop-tab]');
      if (!button) return;
      activeShopTab = button.dataset.shopTab; updateShopTab(); el.shopGrid.scrollTop = 0;
    });
    $('btn-map').addEventListener('click', openPlotsMap);
    $('map-toggle-plots').addEventListener('click', () => { showPlotMarkers = !showPlotMarkers; renderPlotsMap(); });
    $('map-route').addEventListener('click', routeToMapPlot);
    $('plots-map-canvas').addEventListener('click', event => {
      if (!showPlotMarkers) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * WorldMod.W, y = (event.clientY - rect.top) / rect.height * WorldMod.H;
      const nearest = ownedMapPlots().map(lot => ({ lot, d: Math.hypot((lot.x - x) / WorldMod.W * rect.width, (lot.y - y) / WorldMod.H * rect.height) })).sort((a, b) => a.d - b.d)[0];
      if (nearest && nearest.d <= 22) { $('map-plot-select').value = nearest.lot.id; routeToMapPlot(); }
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
      syncChatTaskButtons();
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
      if (closeTopModal()) return;
      if (state.started) {
        el.pauseOverlay.classList.remove('hidden');
        syncModalPause();
      }
    }

    $('btn-pause').addEventListener('click', togglePause);
    $('btn-resume').addEventListener('click', () => closeModal('pause-overlay'));
    el.btnToggleSfx.addEventListener('click', () => {
      AudioFX.setSfx(!AudioFX.isSfx());
      updateAudioSettingsUI();
      saveAudioSettings();
    });
    el.btnToggleMusic.addEventListener('click', () => {
      AudioFX.setMusic(!AudioFX.isMusic());
      updateAudioSettingsUI();
      saveAudioSettings();
    });

    $('btn-open-credits').addEventListener('click', () => { el.creditsOverlay.classList.remove('hidden'); syncModalPause(); });
    $('btn-pause-credits').addEventListener('click', () => { el.creditsOverlay.classList.remove('hidden'); syncModalPause(); });
    function resetSave() {
      try {
        localStorage.removeItem(SAVE_KEY);
        skipUnloadSave = true;
        window.location.reload();
      } catch {
        showConfirmation('Ошибка сброса', 'Не удалось удалить сохранение. Проверьте настройки хранилища устройства.', 'Повторить', resetSave);
      }
    }
    $('btn-reset-save').addEventListener('click', () => {
      showConfirmation('Сбросить прогресс?', 'Все игровые достижения и покупки будут удалены без возможности восстановления.', 'Сбросить', resetSave);
    });

    $('confirm-cancel').addEventListener('click', cancelConfirmation);
    $('confirm-accept').addEventListener('click', () => {
      const action = confirmAction;
      cancelConfirmation();
      if (action) action();
    });
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        saveGame();
        AudioFX.onPause();
      } else {
        AudioFX.onResume();
      }
    });
    window.addEventListener('pagehide', saveGame);
    window.addEventListener('beforeunload', saveGame);

    // Нативный Android-мост
    window.RODNICHOK_NATIVE = {
      onBackPressed() {
        if (closeTopModal()) return true;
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
  if (el.appVersionTag) el.appVersionTag.textContent = APP_VERSION;
  WorldMod.onReady(() => {
    if (state.started) renderWorld();
  });
  restoreAudioSettings();
  updateAudioSettingsUI();
  bindEvents();
  resize();
  renderStartPrevs(true);
  try {
    if (localStorage.getItem(SAVE_KEY)) el.btnContinue.classList.remove('hidden');
  } catch {}
  applyThemeBody();
  requestAnimationFrame(loop);
})();
