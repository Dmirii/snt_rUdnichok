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

  // ==================== 3 ТЁПЛЫХ ТЕМАТИЧЕСКИХ САУНДТРЕКА ====================
  // Никаких резких 8-битных квадратных пищалок и техно-бочек!
  const TRACKS = [
    {
      id: 'dacha-morning',
      code: 'FM-01',
      name: 'ДАЧНОЕ УТРО (Акустика)',
      bpm: 92,
      style: 'day',
      // Уютная солнечная G -> D/F# -> Em -> C -> G пастораль («Весёлая ферма» / дачное лето)
      chords: [
        [55, 59, 62, 43], [54, 57, 62, 42], [52, 55, 59, 40], [48, 52, 55, 36],
        [55, 59, 62, 43], [50, 54, 57, 38], [52, 55, 59, 40], [50, 54, 57, 38],
        [48, 52, 55, 36], [55, 59, 62, 43], [48, 52, 55, 36], [50, 54, 57, 38],
        [52, 55, 59, 40], [48, 52, 55, 36], [50, 54, 57, 38], [55, 59, 62, 43]
      ],
      // Спокойная флейтово-маримбовая мелодия с паузами (удобно слушать долго)
      lead: [
        74, -1, 79, 0, 78, -1, 74, 0, 71, -1, -1, 0, 0, 0, 0, 0,
        74, -1, 76, 0, 74, -1, 72, 0, 71, -1, 69, -1, 0, 0, 0, 0,
        72, -1, 74, 0, 76, -1, 79, 0, 78, -1, 76, 0, 74, -1, 0, 0,
        71, -1, 74, 0, 76, -1, 74, 0, 72, -1, 71, 0, 69, -1, 0, 0,

        72, -1, 76, 0, 79, -1, 76, 0, 74, -1, -1, 0, 71, 0, 74, 0,
        76, -1, 79, 0, 81, -1, 79, 0, 78, -1, -1, -1, 0, 0, 0, 0,
        79, -1, 76, 0, 74, -1, 71, 0, 72, -1, 74, 0, 76, -1, 0, 0,
        74, -1, 71, 0, 69, -1, 74, 0, 71, -1, -1, -1, 0, 0, 0, 0
      ],
      arp: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 2, 1, 2]
    },
    {
      id: 'bonfire-radio',
      code: 'FM-02',
      name: 'РАДИО У КОСТРА (Гитара)',
      bpm: 82,
      style: 'evening',
      // Тёплая бардовская гармония Am -> Dm -> G -> C -> F -> Dm -> E7 -> Am
      chords: [
        [57, 60, 64, 45], [50, 53, 57, 38], [55, 59, 62, 43], [48, 52, 55, 36],
        [53, 57, 60, 41], [50, 53, 57, 38], [52, 56, 59, 40], [57, 60, 64, 45],
        [50, 53, 57, 38], [55, 59, 62, 43], [48, 52, 55, 36], [57, 60, 64, 45],
        [53, 57, 60, 41], [52, 56, 59, 40], [57, 60, 64, 45], [57, 60, 64, 45]
      ],
      // Напевная гитарно-аккордеонная мелодия у костра
      lead: [
        76, -1, -1, 0, 77, 0, 76, 0, 74, -1, -1, -1, 0, 0, 0, 0,
        74, -1, -1, 0, 76, 0, 74, 0, 72, -1, -1, -1, 0, 0, 0, 0,
        72, -1, -1, 0, 74, 0, 72, 0, 71, -1, 69, -1, 68, -1, 0, 0,
        69, -1, 72, -1, 76, -1, -1, 0, 74, -1, 72, 0, 69, -1, 0, 0,

        77, -1, -1, 0, 79, 0, 77, 0, 76, -1, 72, -1, 0, 0, 0, 0,
        74, -1, 76, 0, 74, -1, 72, 0, 71, -1, 68, -1, 0, 0, 0, 0,
        72, -1, 76, 0, 81, -1, 79, 0, 77, -1, 76, 0, 74, -1, 0, 0,
        76, -1, 74, 0, 71, -1, 68, 0, 69, -1, -1, -1, 0, 0, 0, 0
      ],
      arp: [-1, 0, 1, 2, 1, 0, -1, 0, 1, 2, 1, 0, -1, 1, 2, 1]
    },
    {
      id: 'dnichok-blackout',
      code: 'FM-03',
      name: '...ДНИЧОК (Ночной туман)',
      bpm: 74,
      style: 'horror',
      // Тревожный, редкий и атмосферный дачный саспенс в тумане у реки Винокурки
      chords: [
        [50, 53, 57, 38], [50, 53, 57, 38], [51, 55, 58, 39], [50, 53, 57, 38],
        [48, 51, 55, 36], [50, 53, 57, 38], [49, 52, 57, 37], [50, 53, 57, 38],
        [50, 53, 57, 38], [53, 57, 60, 41], [51, 55, 58, 39], [49, 52, 57, 37],
        [50, 53, 57, 38], [48, 51, 55, 36], [49, 52, 57, 37], [50, 53, 57, 38]
      ],
      // Редкая шкатулка / челеста + далёкий тревожный посвист в тумане
      lead: [
        74, -1, 0, 0, 0, 0, 75, -1, 0, 0, 74, -1, 0, 0, 0, 0,
        0, 0, 69, -1, 0, 0, 0, 0, 70, -1, 0, 0, 69, -1, 0, 0,
        0, 0, 81, -1, 0, 0, 82, -1, 0, 0, 81, -1, 0, 0, 0, 0,
        73, -1, 0, 0, 0, 0, 69, -1, 0, 0, 64, -1, 0, 0, 0, 0,

        74, -1, 0, 0, 77, -1, 0, 0, 76, -1, 0, 0, 74, -1, 0, 0,
        0, 0, 75, -1, 0, 0, 79, -1, 0, 0, 75, -1, 0, 0, 0, 0,
        74, -1, 0, 0, 70, -1, 0, 0, 69, -1, 0, 0, 73, -1, 0, 0,
        74, -1, -1, 0, 0, 0, 0, 0, 62, -1, -1, -1, 0, 0, 0, 0
      ],
      arp: [-1, -99, -99, -99, 0, -99, -99, -99, 2, -99, -99, -99, 1, -99, -99, -99]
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
    masterComp.threshold.value = -16;
    masterComp.knee.value = 18;
    masterComp.ratio.value = 4;
    masterComp.attack.value = 0.01;
    masterComp.release.value = 0.16;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.85;
    masterComp.connect(masterGain);
    masterGain.connect(ctx.destination);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxEnabled ? 0.68 : 0;
    sfxBus.connect(masterComp);

    musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 3200;
    musicFilter.Q.value = 0.5;

    musicBus = ctx.createGain();
    musicBus.gain.value = musicEnabled ? 0.34 : 0;
    musicBus.connect(musicFilter);
    musicFilter.connect(masterComp);

    // Общие мягкие шины инструментов (0 per-note BiquadFilter!)
    bassBus = ctx.createBiquadFilter();
    bassBus.type = 'lowpass';
    bassBus.frequency.value = 340;
    bassBus.Q.value = 0.7;
    bassBus.connect(musicBus);

    leadBus = ctx.createBiquadFilter();
    leadBus.type = 'lowpass';
    leadBus.frequency.value = 2100;
    leadBus.Q.value = 0.6;
    leadBus.connect(musicBus);

    padBus = ctx.createBiquadFilter();
    padBus.type = 'lowpass';
    padBus.frequency.value = 1150;
    padBus.Q.value = 0.5;
    padBus.connect(musicBus);

    percBus = ctx.createBiquadFilter();
    percBus.type = 'bandpass';
    percBus.frequency.value = 3400;
    percBus.Q.value = 1.2;
    percBus.connect(musicBus);

    engineBus = ctx.createGain();
    engineBus.gain.value = sfxEnabled ? 0.12 : 0;
    engineBus.connect(masterComp);

    setupEngineLoop();
    return ctx;
  }

  function setupEngineLoop() {
    if (!ctx || eng) return;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 48;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;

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
    if (now - lastEngUpdate < 0.045) return;
    lastEngUpdate = now;

    if (!isVehicle || speedRatio < 0.06) {
      eng.gain.gain.setTargetAtTime(0.0, now, 0.07);
      return;
    }
    const freq = 46 + speedRatio * 68;
    eng.osc.frequency.setTargetAtTime(freq, now, 0.05);
    eng.filter.frequency.setTargetAtTime(160 + speedRatio * 280, now, 0.05);
    eng.gain.gain.setTargetAtTime(0.04 + speedRatio * 0.055, now, 0.06);
  }

  function playSoftNote(freq, start, atk, dur, type, vol, bus) {
    if (!ctx || !bus) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  function playWoodTap(start, pitch, vol) {
    if (!ctx || !musicBus) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, start);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, start + 0.07);
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0005, start + 0.08);
    osc.connect(g);
    g.connect(musicBus);
    osc.start(start);
    osc.stop(start + 0.09);
  }

  function playBirdChirp(start) {
    if (!ctx || !leadBus) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2150, start);
    osc.frequency.linearRampToValueAtTime(2720, start + 0.06);
    osc.frequency.linearRampToValueAtTime(2280, start + 0.12);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.032, start + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
    osc.connect(g);
    g.connect(leadBus);
    osc.start(start);
    osc.stop(start + 0.15);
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

    if (tr.style === 'day') {
      // Мягкая деревянная перкуссия и щетка (никакого техно-бита!)
      if (stepInBar === 0 || stepInBar === 8) playWoodTap(t, 128, 0.11);
      if (stepInBar === 4 || stepInBar === 12) playWoodTap(t, 260, 0.045);
      if (stepInBar % 2 === 1) playNoiseHit(t, 0.025, 0.02, percBus);

      // Тёплая акустическая гитара-перебор
      const aIdx = tr.arp[stepInBar];
      if (aIdx === 0 && stepInBar === 0) {
        playSoftNote(mtof(chord[3]), t, 0.015, stepDur * 7, 'sine', 0.22, bassBus);
      }
      if (aIdx >= 0) {
        playSoftNote(mtof(chord[aIdx]), t, 0.012, stepDur * 2.4, 'triangle', 0.07, padBus);
      }

      // Спокойная тёплая флейта-калимба
      const lMidi = tr.lead[step % tr.lead.length];
      if (lMidi > 0) {
        playSoftNote(mtof(lMidi), t, 0.025, stepDur * 3.8, 'sine', 0.14, leadBus);
        playSoftNote(mtof(lMidi + 12), t, 0.025, stepDur * 1.9, 'triangle', 0.025, leadBus);
      }

      // Лёгкое щебетание птичек в конце фразы
      if ((bar === 3 || bar === 7) && stepInBar === 13) {
        playBirdChirp(t);
        playBirdChirp(t + 0.19);
      }
    } else if (tr.style === 'evening') {
      // Гитарный бард-перебор у костра + потрескивание углей
      if (stepInBar === 0) {
        playSoftNote(mtof(chord[3]), t, 0.016, stepDur * 7.5, 'sine', 0.24, bassBus);
      } else if (stepInBar === 8) {
        playSoftNote(mtof(chord[3] + 7), t, 0.016, stepDur * 6.5, 'sine', 0.18, bassBus);
      }
      const aIdx = tr.arp[stepInBar];
      if (aIdx >= 0) {
        playSoftNote(mtof(chord[aIdx]), t, 0.014, stepDur * 2.8, 'triangle', 0.068, padBus);
      }
      if (stepInBar === 5 || stepInBar === 14) {
        playNoiseHit(t, 0.02, 0.016, percBus);
      }

      const lMidi = tr.lead[step % tr.lead.length];
      if (lMidi > 0) {
        playSoftNote(mtof(lMidi), t, 0.04, stepDur * 4.2, 'triangle', 0.12, leadBus);
        playSoftNote(mtof(lMidi), t, 0.04, stepDur * 4.2, 'sine', 0.09, leadBus);
      }
    } else {
      // ...ДНИЧОК: медленный туманный саспенс (пульс сердца + музыкальная шкатулка + треск рации)
      if (stepInBar === 0 || stepInBar === 3) {
        playWoodTap(t, 64, stepInBar === 0 ? 0.18 : 0.10);
      }
      if (stepInBar === 0) {
        playSoftNote(mtof(chord[3]), t, 0.08, stepDur * 14, 'sine', 0.22, bassBus);
        playSoftNote(mtof(chord[1]), t, 0.15, stepDur * 12, 'triangle', 0.038, padBus);
      }
      if (stepInBar % 4 === 2 && Math.random() < 0.45) {
        playNoiseHit(t, 0.03, 0.024, percBus); // далёкий треск рации
      }

      const lMidi = tr.lead[step % tr.lead.length];
      if (lMidi > 0) {
        // Мистическая музыкальная шкатулка (без резкого зуда!)
        playSoftNote(mtof(lMidi), t, 0.01, stepDur * 3.8, 'sine', 0.13, leadBus);
        playSoftNote(mtof(lMidi + 12) * 1.004, t, 0.008, stepDur * 1.6, 'sine', 0.035, leadBus);
      }
    }
  }

  function tickMusic() {
    if (!ctx || !musicPlaying || !musicEnabled || !gameActive) return;
    const now = ctx.currentTime;
    const tr = TRACKS[currentTrackIdx] || TRACKS[0];
    const stepDur = 60 / tr.bpm / 4;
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
      const cutoff = TRACKS[currentTrackIdx].style === 'horror' ? 2200 : 3200;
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
    if (sfxBus && ctx) sfxBus.gain.setTargetAtTime(sfxEnabled ? 0.68 : 0, ctx.currentTime, 0.04);
    if (engineBus && ctx) engineBus.gain.setTargetAtTime(sfxEnabled ? 0.12 : 0, ctx.currentTime, 0.04);
  }

  function setMusic(on) {
    musicEnabled = !!on;
    if (musicBus && ctx) musicBus.gain.setTargetAtTime(musicEnabled ? 0.34 : 0, ctx.currentTime, 0.06);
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
    playSoftNote(880, t, 0.008, 0.09, 'sine', 0.22, sfxBus);
    playSoftNote(1318, t + 0.055, 0.008, 0.15, 'sine', 0.2, sfxBus);
  }

  function playSwitch(toDark) {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.06, 0.18, sfxBus);
    if (toDark) {
      playSoftNote(220, t, 0.01, 0.14, 'triangle', 0.2, sfxBus);
      playSoftNote(110, t + 0.07, 0.015, 0.3, 'sine', 0.24, sfxBus);
    } else {
      playSoftNote(330, t, 0.01, 0.1, 'sine', 0.2, sfxBus);
      playSoftNote(523, t + 0.06, 0.01, 0.18, 'sine', 0.22, sfxBus);
    }
  }

  function playHorn() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playSoftNote(370, t, 0.015, 0.22, 'triangle', 0.2, sfxBus);
    playSoftNote(466, t, 0.015, 0.22, 'triangle', 0.18, sfxBus);
  }

  function playShutter() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.04, 0.22, sfxBus);
    playSoftNote(1420, t + 0.02, 0.005, 0.05, 'sine', 0.15, sfxBus);
    playSoftNote(1760, t + 0.08, 0.008, 0.11, 'sine', 0.16, sfxBus);
  }

  function playWater() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.16, 0.12, sfxBus);
    playSoftNote(520, t, 0.015, 0.12, 'sine', 0.14, sfxBus);
  }

  function playMeow() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(580, t);
    osc.frequency.linearRampToValueAtTime(840, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(430, t + 0.28);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(g);
    g.connect(sfxBus);
    osc.start(t);
    osc.stop(t + 0.31);
  }

  // Короткий дружелюбный лай сторожевого питомца.
  function playBark() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playSoftNote(240, t, 0.008, 0.09, 'sawtooth', 0.10, sfxBus);
    playNoiseHit(t, 0.07, 0.07, sfxBus);
    playSoftNote(210, t + 0.15, 0.008, 0.09, 'sawtooth', 0.09, sfxBus);
    playNoiseHit(t + 0.15, 0.07, 0.06, sfxBus);
  }

  function playAlert() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playSoftNote(660, t, 0.01, 0.09, 'triangle', 0.14, sfxBus);
    playSoftNote(520, t + 0.11, 0.01, 0.14, 'triangle', 0.14, sfxBus);
  }

  function playHeliBlip() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.06, 0.08, sfxBus);
    playSoftNote(95, t, 0.01, 0.08, 'sine', 0.15, sfxBus);
  }

  function playWeld() {
    if (!sfxEnabled) return;
    const c = initGraph();
    if (!c) return;
    const t = c.currentTime;
    playNoiseHit(t, 0.12, 0.16, sfxBus);
    playSoftNote(220, t, 0.01, 0.14, 'triangle', 0.14, sfxBus);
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
    playBark,
    playAlert,
    playHeliBlip,
    playWeld,
    isSfx: () => sfxEnabled,
    isMusic: () => musicEnabled,
    TRACKS
  };
})();
