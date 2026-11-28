'use strict';

window.RODNICHOK = window.RODNICHOK || {};

window.RODNICHOK.Audio = (function () {
  let ctx = null;
  let noiseBuf = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let gameActive = false;

  // Единые мастер- и жанровые шины (ноль per-note BiquadFilter!)
  let masterComp = null;
  let masterGain = null;
  let sfxBus = null;
  let musicBus = null;
  let musicFilter = null;
  let bassBus = null;
  let leadBus = null;
  let padBus = null;
  let percBus = null;
  let engineBus = null;
  let eng = null;
  let lastEngUpdate = 0;

  let musicTimer = null;
  let musicStep = 0;
  let nextStepTime = 0;
  let musicPlaying = false;
  let currentTrackIdx = 0;

  function mtof(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // ==================== 3 КОНТРАСТНЫХ ТРЕКА (ДЕНЬ / КОСТЁР / ...ДНИЧОК) ====================
  const TRACKS = [
    {
      id: 'dacha-morning',
      code: 'FM-01',
      name: 'ДАЧНОЕ УТРО',
      bpm: 118,
      style: 'day',
      // G major -> Em -> C -> D весёлый фермерский мотив
      chords: [
        [55, 59, 62, 43], [52, 55, 59, 40], [48, 52, 55, 36], [50, 54, 57, 38],
        [55, 59, 62, 43], [52, 55, 59, 40], [48, 52, 55, 36], [50, 54, 57, 38],
        [48, 52, 55, 36], [50, 54, 57, 38], [55, 59, 62, 43], [52, 55, 59, 40],
        [48, 52, 55, 36], [50, 54, 57, 38], [55, 59, 62, 43], [55, 59, 62, 43]
      ],
      lead: [
        74, 0, 79, 0, 83, 0, 79, 0, 76, 0, 79, 0, 74, -1, 0, 0,
        72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 71, -1, 0, 0,
        74, 0, 79, 0, 83, 0, 86, 0, 83, 0, 79, 0, 76, -1, 0, 0,
        78, 0, 81, 0, 86, 0, 81, 0, 79, -1, -1, 0, 74, 0, 78, 0,

        79, 0, 76, 0, 72, 0, 76, 0, 79, 0, 83, 0, 81, -1, 0, 0,
        78, 0, 74, 0, 69, 0, 74, 0, 78, 0, 81, 0, 79, -1, 0, 0,
        83, 0, 86, 0, 83, 0, 79, 0, 76, 0, 79, 0, 74, -1, 0, 0,
        72, 0, 74, 0, 78, 0, 81, 0, 79, -1, -1, -1, 0, 0, 0, 0
      ],
      bass: [0, 0, 12, 0, 7, 0, 12, 0, 0, 0, 12, 0, 7, 0, 10, 0]
    },
    {
      id: 'bonfire-radio',
      code: 'FM-02',
      name: 'РАДИО У КОСТРА',
      bpm: 94,
      style: 'evening',
      // A minor -> F -> C -> G тёплая вечерняя гитара/синтвейв
      chords: [
        [57, 60, 64, 45], [53, 57, 60, 41], [48, 52, 55, 36], [55, 59, 62, 43],
        [57, 60, 64, 45], [53, 57, 60, 41], [50, 53, 57, 38], [52, 56, 59, 40],
        [53, 57, 60, 41], [55, 59, 62, 43], [57, 60, 64, 45], [52, 55, 59, 40],
        [50, 53, 57, 38], [52, 56, 59, 40], [57, 60, 64, 45], [57, 60, 64, 45]
      ],
      lead: [
        76, -1, -1, 0, 79, -1, 76, 0, 72, -1, 74, 0, 76, -1, 0, 0,
        77, -1, -1, 0, 81, -1, 77, 0, 76, -1, 72, 0, 74, -1, 0, 0,
        81, -1, 79, 0, 76, -1, 72, 0, 74, -1, 76, 0, 79, -1, 0, 0,
        76, -1, 74, 0, 71, -1, 69, 0, 69, -1, -1, -1, 0, 0, 0, 0,

        72, -1, 76, 0, 79, -1, 76, 0, 74, -1, 79, 0, 74, -1, 0, 0,
        76, -1, 79, 0, 84, -1, 81, 0, 79, -1, 76, 0, 74, -1, 0, 0,
        77, -1, 74, 0, 72, -1, 71, 0, 76, -1, 74, 0, 71, -1, 0, 0,
        69, -1, -1, -1, 72, -1, 76, 0, 69, -1, -1, 0, 0, 0, 0, 0
      ],
      bass: [0, -99, 0, -99, 7, -99, 0, -99, 0, -99, 12, -99, 7, -99, 5, -99]
    },
    {
      id: 'dnichok-blackout',
      code: 'FM-03',
      name: '...ДНИЧОК (БЛЭКАУТ)',
      bpm: 124,
      style: 'horror',
      // D Phrygian (D -> Eb -> D -> C) зловещий сатирический хоррор-синт
      chords: [
        [50, 53, 57, 38], [51, 55, 58, 39], [50, 53, 57, 38], [48, 51, 55, 36],
        [50, 53, 57, 38], [51, 55, 58, 39], [55, 58, 62, 43], [49, 52, 57, 37],
        [50, 53, 57, 38], [51, 55, 58, 39], [57, 60, 64, 45], [51, 55, 58, 39],
        [48, 51, 55, 36], [51, 55, 58, 39], [49, 52, 57, 37], [50, 53, 57, 38]
      ],
      lead: [
        74, 0, 0, 75, 0, 0, 74, 0, 69, 0, 0, 75, 0, 0, 74, 0,
        75, 0, 0, 79, 0, 0, 75, 0, 74, 0, 0, 69, 0, 70, 0, 0,
        74, 0, 0, 81, 0, 0, 82, 0, 81, 0, 0, 75, 0, 0, 74, 0,
        73, 0, 0, 76, 0, 0, 73, 0, 69, 0, 64, 0, 69, 0, 0, 0,

        86, 0, 0, 87, 0, 0, 86, 0, 81, 0, 0, 82, 0, 0, 81, 0,
        82, 0, 0, 87, 0, 0, 82, 0, 81, 0, 75, 0, 74, 0, 0, 0,
        79, 0, 0, 75, 0, 74, 0, 0, 76, 0, 0, 73, 0, 69, 0, 0,
        74, 0, 75, 0, 74, 0, 70, 0, 69, 0, 0, 0, 62, 0, 0, 0
      ],
      bass: [0, -99, 0, 12, -99, 0, 1, -99, 0, 12, -99, 0, 7, -99, 1, 0]
    }
  ];

  function createNoiseBuffer(c) {
    const len = Math.floor(c.sampleRate * 1.2);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function initGraph() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC({ latencyHint: 'playback' });
    } catch {
      ctx = new AC();
    }
    noiseBuf = createNoiseBuffer(ctx);

    masterComp = ctx.createDynamicsCompressor();
    masterComp.threshold.value = -14;
    masterComp.knee.value = 18;
    masterComp.ratio.value = 6;
    masterComp.attack.value = 0.005;
    masterComp.release.value = 0.14;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.85;
    masterComp.connect(masterGain);
    masterGain.connect(ctx.destination);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxEnabled ? 0.72 : 0;
    sfxBus.connect(masterComp);

    musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 4600;
    musicFilter.Q.value = 0.8;

    musicBus = ctx.createGain();
    musicBus.gain.value = musicEnabled ? 0.36 : 0;
    musicBus.connect(musicFilter);
    musicFilter.connect(masterComp);

    // Общие фильтры-шины создаём один раз (0 per-note BiquadFilter!)
    bassBus = ctx.createBiquadFilter();
    bassBus.type = 'lowpass';
    bassBus.frequency.value = 520;
    bassBus.Q.value = 2.4;
    bassBus.connect(musicBus);

    leadBus = ctx.createBiquadFilter();
    leadBus.type = 'lowpass';
    leadBus.frequency.value = 3400;
    leadBus.Q.value = 1.1;
    leadBus.connect(musicBus);

    padBus = ctx.createBiquadFilter();
    padBus.type = 'lowpass';
    padBus.frequency.value = 1450;
    padBus.Q.value = 0.6;
    padBus.connect(musicBus);

    percBus = ctx.createBiquadFilter();
    percBus.type = 'highpass';
    percBus.frequency.value = 1800;
    percBus.connect(musicBus);

    engineBus = ctx.createGain();
    engineBus.gain.value = sfxEnabled ? 0.14 : 0;
    engineBus.connect(masterComp);

    setupEngineLoop();
    return ctx;
  }

  function setupEngineLoop() {
    if (!ctx || eng) return;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 48;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;

    const gain = ctx.createGain();
    gain.gain.value = 0.0;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(engineBus);
    osc.start();
    eng = { osc, filter, gain };
  }

  function unlock() {
    const c = initGraph();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    if (musicEnabled && gameActive && !musicPlaying) {
      startMusic();
    }
  }

  function updateEngine(speedRatio, isVehicle) {
    if (!ctx || !eng || !sfxEnabled || !gameActive) {
      if (eng && ctx) eng.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      return;
    }
    const now = ctx.currentTime;
    if (now - lastEngUpdate < 0.045) return; // <= 22 Hz
    lastEngUpdate = now;

    if (!isVehicle || speedRatio < 0.06) {
      eng.gain.gain.setTargetAtTime(0.0, now, 0.07);
      return;
    }
    const freq = 46 + speedRatio * 74;
    eng.osc.frequency.setTargetAtTime(freq, now, 0.05);
    eng.filter.frequency.setTargetAtTime(190 + speedRatio * 340, now, 0.05);
    eng.gain.gain.setTargetAtTime(0.055 + speedRatio * 0.07, now, 0.06);
  }

  function playNote(freq, start, dur, type, vol, bus) {
    if (!ctx || !bus) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function playKick(start, vol) {
    if (!ctx || !musicBus) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, start);
    osc.frequency.exponentialRampToValueAtTime(38, start + 0.11);
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
    osc.connect(g);
    g.connect(musicBus);
    osc.start(start);
    osc.stop(start + 0.14);
  }

  function playNoiseHit(start, dur, vol, bus) {
    if (!ctx || !noiseBuf || !bus) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(g);
    g.connect(bus);
    src.start(start);
    src.stop(start + dur + 0.01);
  }

  function scheduleStep(step, t) {
    const tr = TRACKS[currentTrackIdx] || TRACKS[0];
    const bar = Math.floor(step / 16) % tr.chords.length;
    const stepInBar = step % 16;
    const chord = tr.chords[bar];
    const stepDur = 60 / tr.bpm / 4;

    // Ударные
    if (tr.style === 'day') {
      if (stepInBar % 4 === 0) playKick(t, 0.28);
      if (stepInBar % 8 === 4) playNoiseHit(t, 0.07, 0.11, percBus);
      if (stepInBar % 2 === 1) playNoiseHit(t, 0.028, 0.04, percBus);
    } else if (tr.style === 'evening') {
      if (stepInBar === 0 || stepInBar === 10) playKick(t, 0.22);
      if (stepInBar === 4 || stepInBar === 12) playNoiseHit(t, 0.06, 0.07, percBus);
    } else {
      if (stepInBar % 4 === 0) playKick(t, 0.34);
      if (stepInBar % 4 === 2) playNoiseHit(t, 0.035, 0.08, percBus);
      if (stepInBar === 4 || stepInBar === 12) playNoiseHit(t, 0.09, 0.14, percBus);
    }

    // Бас
    const bOffset = tr.bass[stepInBar];
    if (bOffset !== -99) {
      const bMidi = chord[3] + bOffset;
      const bType = tr.style === 'horror' ? 'sawtooth' : 'triangle';
      playNote(mtof(bMidi), t, stepDur * 1.4, bType, tr.style === 'horror' ? 0.25 : 0.28, bassBus);
    }

    // Пэд / аккорд в начале такта
    if (stepInBar === 0) {
      const pType = tr.style === 'day' ? 'triangle' : 'sawtooth';
      for (let i = 0; i < 3; i++) {
        playNote(mtof(chord[i]), t, stepDur * 14, pType, 0.055, padBus);
      }
    } else if (tr.style === 'day' && stepInBar % 4 === 2) {
      // Дневной перебор
      const note = chord[stepInBar % 3];
      playNote(mtof(note + 12), t, stepDur * 1.3, 'triangle', 0.08, leadBus);
    }

    // Мелодия
    const lMidi = tr.lead[step % tr.lead.length];
    if (lMidi > 0) {
      const lType = tr.style === 'day' ? 'square' : (tr.style === 'evening' ? 'triangle' : 'sawtooth');
      const lVol = tr.style === 'day' ? 0.11 : (tr.style === 'evening' ? 0.16 : 0.14);
      const lDur = tr.style === 'evening' ? stepDur * 3.2 : stepDur * 1.8;
      playNote(mtof(lMidi), t, lDur, lType, lVol, leadBus);
    }
  }

  function tickMusic() {
    if (!ctx || !musicPlaying || !musicEnabled || !gameActive) return;
    const now = ctx.currentTime;
    const tr = TRACKS[currentTrackIdx] || TRACKS[0];
    const stepDur = 60 / tr.bpm / 4;
    // Lookahead ~0.35 s для стабильности WebView на Android
    while (nextStepTime < now + 0.35) {
      scheduleStep(musicStep, nextStepTime);
      nextStepTime += stepDur;
      musicStep++;
    }
  }

  function startMusic() {
    const c = initGraph();
    if (!c || !musicEnabled) return;
    if (musicPlaying) return;
    musicPlaying = true;
    musicStep = 0;
    nextStepTime = c.currentTime + 0.05;
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = setInterval(tickMusic, 90);
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setTrack(idx) {
    currentTrackIdx = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
    if (musicFilter && ctx) {
      const cutoff = TRACKS[currentTrackIdx].style === 'horror' ? 2800 : 4600;
      musicFilter.frequency.setTargetAtTime(cutoff, ctx.currentTime, 0.15);
    }
    return TRACKS[currentTrackIdx];
  }

  function nextTrack() {
    return setTrack(currentTrackIdx + 1);
  }

  function getTrack() {
    return TRACKS[currentTrackIdx];
  }

  function setSfx(on) {
    sfxEnabled = !!on;
    if (sfxBus && ctx) sfxBus.gain.setTargetAtTime(sfxEnabled ? 0.72 : 0, ctx.currentTime, 0.04);
    if (engineBus && ctx) engineBus.gain.setTargetAtTime(sfxEnabled ? 0.14 : 0, ctx.currentTime, 0.04);
  }

  function setMusic(on) {
    musicEnabled = !!on;
    if (musicBus && ctx) musicBus.gain.setTargetAtTime(musicEnabled ? 0.36 : 0, ctx.currentTime, 0.06);
    if (musicEnabled && gameActive) startMusic();
    else stopMusic();
  }

  function setGameActive(active) {
    gameActive = !!active;
    if (gameActive && musicEnabled) startMusic();
    else if (!gameActive) {
      stopMusic();
      if (eng && ctx) eng.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    }
  }

  function onPause() {
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  }

  function onResume() {
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  // ==================== ПРОЦЕДУРНЫЕ SFX ====================
  function playCoin() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNote(880, t, 0.09, 'triangle', 0.24, sfxBus);
    playNote(1318, t + 0.06, 0.14, 'triangle', 0.22, sfxBus);
  }

  function playSwitch(toDark) {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.08, 0.22, sfxBus);
    if (toDark) {
      playNote(240, t, 0.12, 'sawtooth', 0.22, sfxBus);
      playNote(110, t + 0.08, 0.28, 'sawtooth', 0.24, sfxBus);
    } else {
      playNote(330, t, 0.09, 'triangle', 0.22, sfxBus);
      playNote(523, t + 0.07, 0.16, 'triangle', 0.24, sfxBus);
    }
  }

  function playHorn() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNote(370, t, 0.22, 'sawtooth', 0.22, sfxBus);
    playNote(466, t, 0.22, 'sawtooth', 0.2, sfxBus);
  }

  function playShutter() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.04, 0.26, sfxBus);
    playNote(1420, t + 0.02, 0.05, 'sine', 0.16, sfxBus);
    playNote(1760, t + 0.08, 0.11, 'triangle', 0.18, sfxBus);
  }

  function playWater() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.18, 0.14, sfxBus);
    playNote(520, t, 0.12, 'sine', 0.15, sfxBus);
  }

  function playMeow() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(580, t);
    osc.frequency.linearRampToValueAtTime(840, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(430, t + 0.28);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g);
    g.connect(sfxBus);
    osc.start(t);
    osc.stop(t + 0.31);
  }

  function playAlert() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNote(660, t, 0.09, 'square', 0.15, sfxBus);
    playNote(520, t + 0.11, 0.14, 'square', 0.15, sfxBus);
  }

  function playHeliBlip() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.06, 0.09, sfxBus);
    playNote(95, t, 0.07, 'triangle', 0.16, sfxBus);
  }

  function playWeld() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.14, 0.18, sfxBus);
    playNote(220, t, 0.14, 'sawtooth', 0.15, sfxBus);
  }

  return {
    unlock,
    updateEngine,
    setTrack,
    nextTrack,
    getTrack,
    setSfx,
    setMusic,
    setGameActive,
    onPause,
    onResume,
    playCoin,
    playSwitch,
    playHorn,
    playShutter,
    playWater,
    playMeow,
    playAlert,
    playHeliBlip,
    playWeld,
    isSfx: () => sfxEnabled,
    isMusic: () => musicEnabled,
    TRACKS
  };
})();
