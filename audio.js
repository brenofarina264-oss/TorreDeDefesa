'use strict';

window.GameAudio = (() => {
  const { menu, matchTheme, renderScore } = window.GameMusic;
  const SAMPLE_RATE = 22050;
  const MAX_VOICES = 24;
  const SAME_SOUND_INTERVAL = 0.026;
  const MAX_MONSTER_VOICES = 4;
  const MONSTER_INTERVAL = 0.18;
  const VOLUME_KEY = 'td_audio_settings_v1';
  const MAX_GAIN = { monsters: 0.24, attacks: 0.40, music: 0.48 };
  const volumes = { monsters: 50, attacks: 70, music: 60 };
  const FADE_TIME = 0.32;
  const TAU = 2 * Math.PI;

  const clampVolume = value => Math.min(100, Math.max(0, Math.round(value)));
  const volumeGain = channel => MAX_GAIN[channel] * volumes[channel] / 100;
  try {
    const saved = JSON.parse(localStorage.getItem(VOLUME_KEY));
    for (const channel of Object.keys(volumes)) {
      if (Number.isFinite(saved?.[channel])) volumes[channel] = clampVolume(saved[channel]);
    }
  } catch (error) { /* Preferências padrão se o armazenamento estiver indisponível. */ }

  // Audio has its own random stream. Gameplay and rolls use Math.random().
  let audioSeed = 0x67ab81d3;
  function random() {
    audioSeed ^= audioSeed << 13;
    audioSeed ^= audioSeed >>> 17;
    audioSeed ^= audioSeed << 5;
    return (audioSeed >>> 0) / 4294967296;
  }

  const tone = (wave, from, to, ms, level, delay = 0, flutter = 0) =>
    ({ wave, from, to, ms, level, delay, flutter });
  const noise = (cutoff, ms, level, delay = 0, flutter = 0) =>
    ({ cutoff, ms, level, delay, flutter });

  // Layers are timed from the muzzle flash. Only towers with a real shot have a patch.
  const shots = {
    c01: [tone('sine', 810, 1680, 85, 0.72), noise(4300, 32, 0.32)], // Arqueiro
    c02: [tone('triangle', 440, 160, 126, 0.68), noise(1500, 90, 0.46)], // Lanceiro
    c03: [noise(6400, 17, 0.64), tone('triangle', 900, 450, 63, 0.66, 8)], // Besteiro
    c04: [tone('sine', 220, 760, 72, 0.78), tone('triangle', 300, 125, 47, 0.42, 10)], // Estilingue
    c05: [tone('triangle', 295, 172, 74, 0.72), tone('sine', 902, 897, 123, 0.30)], // Guarda
    c06: [tone('sine', 1900, 890, 49, 0.62), noise(8300, 42, 0.52)], // Dardo
    c07: [noise(780, 142, 0.84, 0, 28), tone('triangle', 150, 80, 108, 0.62)], // Pedreira
    c08: [tone('sine', 1120, 1450, 120, 0.63, 0, 15), tone('sine', 2120, 2050, 69, 0.22, 20)], // Vigia
    c09: [noise(3100, 65, 0.54), tone('triangle', 670, 340, 100, 0.71, 19)], // Caçador
    c10: [tone('sine', 163, 56, 182, 0.91), noise(1050, 44, 0.51), tone('triangle', 460, 360, 84, 0.29, 22)], // Martelo
    r01: [noise(1850, 188, 0.88), tone('sine', 117, 49, 210, 0.84)], // Canhão
    r02: [noise(8100, 20, 0.44), tone('sine', 2640, 2600, 112, 0.56), tone('sine', 3900, 3780, 83, 0.30, 13)], // Gelo
    r03: [tone('triangle', 880, 370, 63, 0.67), tone('triangle', 620, 280, 70, 0.54, 37), noise(4400, 32, 0.37)], // Balestra Dupla
    r04: [noise(7500, 30, 0.68), tone('saw', 380, 210, 43, 0.53)], // Fogo Rápido
    r05: [tone('triangle', 230, 66, 230, 0.78), noise(730, 212, 0.76, 23)], // Morteiro
    r06: [tone('sine', 360, 670, 150, 0.65, 0, 31), noise(1350, 104, 0.53, 16, 25)], // Veneno
    r07: [tone('saw', 1410, 530, 108, 0.59, 0, 74), noise(6100, 97, 0.69, 0, 61)], // Tesla
    r08: [noise(5900, 105, 0.66), tone('triangle', 1370, 640, 143, 0.50, 0, 22)], // Lâmina
    r09: [tone('sine', 1470, 1470, 163, 0.67), tone('sine', 2340, 2330, 131, 0.38), tone('sine', 3350, 3350, 128, 0.25, 30)], // Cristal
    r10: [tone('saw', 460, 290, 141, 0.68, 0, 36), noise(2200, 53, 0.48)], // Arpão
    e01: [noise(4000, 162, 0.76, 0, 38), tone('saw', 590, 1380, 96, 0.62, 14, 52)], // Tempestade
    e02: [noise(3150, 167, 0.92, 0, 18), tone('triangle', 290, 115, 139, 0.53)], // Inferno
    e03: [noise(4800, 228, 0.66), tone('sine', 1720, 1520, 140, 0.53, 20), tone('sine', 2180, 1920, 138, 0.44, 54)], // Nevasca
    e04: [tone('saw', 1100, 185, 191, 0.72), tone('sine', 185, 58, 142, 0.68, 36)], // Canhão Plasma
    e05: [tone('sine', 1600, 780, 54, 0.76), tone('triangle', 540, 430, 92, 0.59, 18)], // Sentinela
    l01: [tone('saw', 144, 85, 255, 0.52, 0, 27), noise(2200, 194, 0.92, 12, 13)], // Dragão
    l02: [tone('saw', 190, 84, 212, 0.84), noise(7000, 155, 0.62, 0, 46)], // Trovão Rei
    l03: [tone('sine', 405, 1480, 128, 0.77), tone('sine', 1500, 440, 124, 0.57, 60)], // Cronomante
    l04: [noise(3450, 62, 0.78), tone('saw', 118, 38, 285, 0.79, 12)], // Obliterator
    l05: [noise(6800, 24, 0.90), tone('triangle', 560, 90, 115, 0.78, 9)], // Caçador Sombrio
    m01: [noise(5300, 184, 0.78, 0, 41), tone('sine', 480, 1270, 162, 0.63, 17)], // Fênix
    m02: [tone('triangle', 205, 80, 267, 0.75, 0, 12), noise(1600, 225, 0.82, 0, 16)], // Leviatã
    m03: [tone('triangle', 850, 135, 244, 0.65, 0, 35), tone('sine', 1080, 290, 179, 0.53, 35, 29)], // Vórtice
    m04: [tone('saw', 260, 54, 185, 0.83), noise(1190, 268, 0.87, 23, 22)], // Aniquilador
    m05: [tone('sine', 740, 770, 170, 0.66), tone('sine', 1110, 1155, 192, 0.43, 18), tone('sine', 2220, 2310, 155, 0.25, 39)], // Arcanjo
    ms01: [tone('triangle', 98, 43, 310, 0.95), noise(750, 215, 0.62, 0, 22), tone('sine', 160, 111, 95, 0.29, 61)], // Titan
    ms02: [tone('saw', 410, 970, 114, 0.60, 0, 53), tone('sine', 1350, 860, 170, 0.66, 38, 23)], // Nexus Arcano
    ms03: [tone('sine', 3150, 2920, 105, 0.61), tone('sine', 2120, 1880, 157, 0.49, 37), noise(6200, 66, 0.51)], // Glacialis
    ms04: [tone('triangle', 405, 820, 175, 0.72), noise(4850, 145, 0.63, 24, 33), tone('sine', 1230, 1450, 110, 0.34, 61)], // Solaris
    ms05: [tone('saw', 750, 280, 67, 0.69), noise(9000, 26, 0.76), tone('sine', 240, 150, 109, 0.44, 27)], // Executor
    lg01: [noise(4400, 194, 0.86, 0, 29), tone('saw', 180, 66, 290, 0.76), noise(980, 126, 0.50, 92)], // Apocalipse
    lg02: [tone('sine', 2480, 940, 224, 0.67), tone('sine', 2495, 1090, 194, 0.57, 13), noise(5100, 52, 0.31)], // Zero Absoluto
    lg03: [noise(8500, 87, 0.85, 0, 89), tone('saw', 1750, 180, 178, 0.70), tone('sine', 128, 56, 177, 0.51, 56)], // Zeus
    lg04: [tone('saw', 224, 73, 266, 0.67, 0, 44), tone('sine', 410, 99, 205, 0.71, 10, 33)], // Devorador
    lg05: [tone('sine', 1320, 1345, 224, 0.49), tone('sine', 1660, 1692, 217, 0.46, 24), tone('sine', 1980, 2017, 193, 0.39, 48)], // Celestial
    s01: [tone('sine', 320, 48, 289, 0.91, 0, 20), noise(570, 224, 0.62, 16, 23)], // Vazio
    s02: [tone('triangle', 420, 1420, 128, 0.62), noise(5400, 228, 0.87, 46), tone('sine', 178, 47, 255, 0.74, 62)], // Supernova
    s03: [tone('saw', 1980, 470, 114, 0.60, 0, 66), tone('saw', 1410, 300, 147, 0.50, 57, 79), noise(7900, 186, 0.49, 0, 48)], // Eternidade
    s04: [noise(6700, 143, 0.73), tone('triangle', 525, 99, 157, 0.75, 7), tone('sine', 150, 60, 166, 0.46, 28)], // Ceifador
    s05: [tone('sine', 465, 840, 194, 0.65), tone('triangle', 330, 168, 166, 0.62, 54), noise(2800, 101, 0.42, 32)], // Genesis
    d01: [tone('triangle', 285, 118, 278, 0.68), tone('saw', 1430, 430, 175, 0.42, 35, 51), tone('sine', 880, 950, 188, 0.38, 66)], // Onipotente
    d02: [tone('sine', 523, 523, 257, 0.70), tone('triangle', 785, 785, 220, 0.38, 31), tone('sine', 1046, 1046, 209, 0.40, 55)], // Criador
    d03: [tone('triangle', 247, 143, 331, 0.63), tone('saw', 370, 215, 259, 0.47, 39), noise(2240, 264, 0.66, 52)], // Juízo Final
    d04: [tone('sine', 660, 1320, 186, 0.65, 0, 25), tone('sine', 1320, 660, 192, 0.57, 69, 18), noise(6400, 93, 0.38, 28)], // Infinito
    d05: [tone('saw', 690, 119, 246, 0.60), tone('sine', 152, 38, 311, 0.90, 29), noise(3650, 188, 0.78, 41, 34)], // Ômega
    rei01: [tone('triangle', 330, 294, 226, 0.63), tone('triangle', 495, 441, 191, 0.44, 16), noise(2900, 116, 0.48, 21)], // Rei Soberano
    cel01: [tone('sine', 880, 1175, 235, 0.54), tone('sine', 1320, 1760, 231, 0.50, 28), tone('sine', 2220, 2637, 174, 0.30, 68)] // Aurora Celestial
  };

  const monsterCues = {
    spawn: [tone('triangle', 192, 102, 138, 0.63, 0, 32), noise(650, 120, 0.56)],
    fast: [tone('sine', 430, 205, 83, 0.66), noise(1850, 62, 0.40)],
    heavy: [tone('saw', 121, 64, 205, 0.66, 0, 28), noise(500, 161, 0.48)],
    boss: [tone('saw', 93, 53, 345, 0.78, 0, 21), tone('triangle', 152, 64, 242, 0.35, 28), noise(700, 222, 0.60)],
    defeated: [tone('triangle', 261, 119, 135, 0.70), noise(1300, 74, 0.38, 10)],
    bossDefeated: [tone('saw', 147, 45, 310, 0.78), noise(620, 216, 0.63, 17)]
  };

  function renderSound(layers) {
    const ms = Math.max(...layers.map(layer => layer.ms + layer.delay));
    const buffer = context.createBuffer(1, Math.ceil(ms * SAMPLE_RATE / 1000), SAMPLE_RATE);
    const samples = buffer.getChannelData(0);
    for (const { wave, from, to, cutoff, ms, level, delay, flutter } of layers) {
      const offset = Math.floor(delay * SAMPLE_RATE / 1000);
      const length = Math.floor(ms * SAMPLE_RATE / 1000);
      const glide = wave ? Math.pow(to / from, 1 / length) : 1;
      const filter = wave ? 0 : 1 - Math.exp(-TAU * cutoff / SAMPLE_RATE);
      let frequency = from;
      let phase = 0;
      let filteredNoise = 0;
      for (let i = 0; i < length; i++) {
        let sample;
        if (wave) {
          phase = (phase + frequency / SAMPLE_RATE) % 1;
          frequency *= glide;
          if (wave === 'sine') sample = Math.sin(phase * TAU);
          else if (wave === 'triangle') sample = 1 - 4 * Math.abs(phase - 0.5);
          else sample = Math.sin(phase * TAU) - 0.44 * Math.sin(phase * TAU * 2) + 0.24 * Math.sin(phase * TAU * 3);
        } else {
          filteredNoise += filter * (2 * random() - 1 - filteredNoise);
          sample = filteredNoise;
        }
        const t = i / SAMPLE_RATE;
        const envelope = Math.min(1, t / 0.004) * (1 - i / length) ** 2;
        const modulation = flutter ? 0.65 + 0.35 * Math.cos(TAU * flutter * t) : 1;
        samples[offset + i] += sample * envelope * modulation * level;
      }
    }
    let peak = 0;
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    const gain = 0.72 / Math.max(peak, 0.4);
    for (let i = 0; i < samples.length; i++) samples[i] *= gain;
    return buffer;
  }

  const shotBuffers = new Map();
  const shotTimes = new Map();
  const voices = new Set();
  const monsterBuffers = new Map();
  const monsterTimes = new Map();
  let monsterVoices = 0;
  let context;
  let musicBus;
  let effectsBus;
  let monsterBus;
  let theme = menu;
  let playing;
  let menuLoop;
  let matchLoop;
  let rendering;

  function makeLoop(key, buffer) {
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    volume.gain.value = 0;
    source.connect(volume).connect(musicBus);
    source.start();
    return { key, source, volume };
  }

  async function playTheme() {
    if (context?.state !== 'running' || theme.key === playing?.key || theme === rendering) return;
    const next = theme;
    let loop = next === menu ? menuLoop : matchLoop;
    if (loop?.key !== next.key) {
      rendering = next;
      const buffer = await renderScore(next).catch(error => {
        console.warn('Não foi possível gerar a trilha ' + next.score.title, error);
      });
      if (rendering === next) rendering = null;
      if (!buffer || theme !== next || context.state !== 'running') return;

      loop = makeLoop(next.key, buffer);
      if (next === menu) {
        menuLoop = loop;
      } else {
        if (matchLoop && matchLoop !== playing) matchLoop.source.stop(context.currentTime + FADE_TIME * 6);
        matchLoop = loop;
      }
    }

    const now = context.currentTime;
    if (playing) {
      playing.volume.gain.setTargetAtTime(0, now, FADE_TIME);
      if (playing !== menuLoop && playing !== matchLoop) playing.source.stop(now + FADE_TIME * 6);
    }
    loop.volume.gain.setTargetAtTime(1, now, FADE_TIME);
    playing = loop;
  }

  function setTheme(next) {
    if (next.key === theme.key) return;
    theme = next;
    void playTheme();
  }

  function enterMenu() {
    setTheme(menu);
  }

  function enterMatch(match) {
    setTheme(matchTheme(match));
  }

  function updateShotGain() {
    const gain = volumeGain('attacks') / Math.sqrt(1 + 0.44 * Math.max(0, voices.size - 1));
    effectsBus.gain.setTargetAtTime(gain, context.currentTime, 0.018);
  }

  function playAttack(id) {
    if (context?.state !== 'running' || !volumes.attacks || !shots[id]) return;
    const now = context.currentTime;
    // A stack of identical shots in the same instant shares one audible voice.
    if (now - (shotTimes.get(id) ?? -Infinity) < SAME_SOUND_INTERVAL || voices.size >= MAX_VOICES) return;

    try {
      if (!shotBuffers.has(id)) shotBuffers.set(id, renderSound(shots[id]));
      const source = context.createBufferSource();
      source.buffer = shotBuffers.get(id);
      source.playbackRate.value = 0.93 + random() * 0.14;
      source.connect(effectsBus);
      source.onended = () => {
        voices.delete(source);
        updateShotGain();
        source.disconnect();
      };
      source.start();
      shotTimes.set(id, now);
      voices.add(source);
      updateShotGain();
    } catch (error) {
      console.warn('Não foi possível reproduzir o ataque.', error);
    }
  }

  function attack(id) {
    if (theme !== menu) playAttack(id);
  }

  function playMonster(id) {
    if (context?.state !== 'running' || !volumes.monsters || monsterVoices >= MAX_MONSTER_VOICES) return;
    const now = context.currentTime;
    if (now - (monsterTimes.get(id) ?? -Infinity) < MONSTER_INTERVAL) return;
    try {
      if (!monsterBuffers.has(id)) monsterBuffers.set(id, renderSound(monsterCues[id]));
      const source = context.createBufferSource();
      source.buffer = monsterBuffers.get(id);
      source.playbackRate.value = 0.92 + random() * 0.16;
      source.connect(monsterBus);
      source.onended = () => {
        monsterVoices--;
        source.disconnect();
      };
      source.start();
      monsterTimes.set(id, now);
      monsterVoices++;
    } catch (error) {
      console.warn('Não foi possível reproduzir o monstro.', error);
    }
  }

  function monster(event, type) {
    if (theme === menu || type === 'dummy') return;
    const boss = type === 'boss' || type === 'raidboss';
    if (event === 'defeated') playMonster(boss ? 'bossDefeated' : 'defeated');
    else if (boss) playMonster('boss');
    else if (type === 'runner') playMonster('fast');
    else if (['tank', 'armored', 'planet'].includes(type)) playMonster('heavy');
    else playMonster('spawn');
  }

  function setVolume(channel, percent) {
    if (!Object.hasOwn(volumes, channel) || !Number.isFinite(percent)) return;
    volumes[channel] = clampVolume(percent);
    if (context) {
      if (channel === 'attacks') updateShotGain();
      else (channel === 'music' ? musicBus : monsterBus).gain.setTargetAtTime(volumeGain(channel), context.currentTime, 0.025);
    }
    try {
      localStorage.setItem(VOLUME_KEY, JSON.stringify(volumes));
    } catch (error) { /* O volume ainda se aplica à sessão atual. */ }
  }

  function preview(channel) {
    if (channel === 'attacks') playAttack('c01');
    if (channel === 'monsters') playMonster('spawn');
  }

  async function unlock(event) {
    if (!event.isTrusted || context?.state === 'running') return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    try {
      if (!context) {
        context = new AudioContext();
        musicBus = context.createGain();
        musicBus.gain.value = volumeGain('music');
        musicBus.connect(context.destination);

        monsterBus = context.createGain();
        monsterBus.gain.value = volumeGain('monsters');
        monsterBus.connect(context.destination);

        effectsBus = context.createGain();
        effectsBus.gain.value = volumeGain('attacks');
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -17;
        compressor.knee.value = 16;
        compressor.ratio.value = 8;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.18;
        effectsBus.connect(compressor).connect(context.destination);
        context.addEventListener('statechange', playTheme);
      }
      await context.resume();
      void playTheme();
    } catch (error) {
      console.warn('Não foi possível iniciar o áudio do jogo.', error);
    }
  }

  for (const event of ['pointerup', 'keydown', 'click']) document.addEventListener(event, unlock, true);
  return { enterMenu, enterMatch, attack, monster, setVolume, getVolume: channel => volumes[channel], preview };
})();
