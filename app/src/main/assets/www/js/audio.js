'use strict';
// ===== Звук: бібліотека ефектів (js/sfxdata.js), фон локацій і генеративна музика =====

const Sound = (() => {
  let ac = null, master, sfxG, musG, delay, fb, noiseBuf;
  const last = {};
  let musicTimer = null, nextNote = 0, step = 0, mode = 'calm', droneNodes = [];

  function init() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = ducked ? 0 : 0.9;
    const cmp = ac.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 5; cmp.attack.value = 0.004; cmp.release.value = 0.18;
    master.connect(cmp); cmp.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.connect(master);
    musG = ac.createGain(); musG.connect(master);
    delay = ac.createDelay(1); delay.delayTime.value = 0.42;
    fb = ac.createGain(); fb.gain.value = 0.38;
    const dl = ac.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 1800;
    delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(musG);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setVolume(); loadSamples();
  }
  function setVolume() {
    if (!ac) return;
    sfxG.gain.value = Save.settings.sfx * 0.7;
    musG.gain.value = Save.settings.music * 0.55;
  }
  function resume() { if (ac && ac.state === 'suspended') ac.resume(); }
  function suspend() { if (ac && ac.state === 'running') ac.suspend(); }

  function tone(f, f2, t, type, v, when = 0, dest) {
    const now = ac.currentTime + when;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, now);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + t);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(v, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + t);
    o.connect(g); g.connect(dest || sfxG); o.start(now); o.stop(now + t + 0.02);
  }
  function noise(t, v, freq, type = 'lowpass', when = 0, f2) {
    const now = ac.currentTime + when;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(freq, now);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, now + t);
    const g = ac.createGain(); g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(0.0001, now + t);
    s.connect(fl); fl.connect(g); g.connect(sfxG); s.start(now); s.stop(now + t + 0.02);
  }

  const FX = {
    shoot: () => tone(880 + Math.random() * 120, 420, 0.07, 'square', 0.05),
    bow: () => { noise(0.08, 0.12, 3000, 'bandpass', 0, 900); tone(300, 180, 0.06, 'triangle', 0.05); },
    hit: () => noise(0.05, 0.12, 2400, 'bandpass'),
    kill: () => { tone(320, 80, 0.16, 'square', 0.08); noise(0.12, 0.1, 900); },
    hurt: () => { tone(160, 60, 0.25, 'sawtooth', 0.18); noise(0.18, 0.2, 700); },
    xp: (k = 0) => tone(900 + Math.min(k, 20) * 40, null, 0.06, 'sine', 0.07),
    coin: () => { tone(1320, null, 0.05, 'square', 0.05); tone(1760, null, 0.08, 'square', 0.05, 0.05); },
    heal: () => { tone(520, 1040, 0.25, 'sine', 0.12); },
    level: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, null, 0.22, 'triangle', 0.14, i * 0.08)),
    pick: () => [784, 1175].forEach((f, i) => tone(f, null, 0.12, 'triangle', 0.12, i * 0.06)),
    dash: () => noise(0.22, 0.25, 600, 'bandpass', 0, 3500),
    boom: () => { noise(0.6, 0.45, 1200, 'lowpass', 0, 80); tone(90, 30, 0.5, 'sine', 0.35); },
    enemyShot: () => tone(420, 260, 0.1, 'triangle', 0.05),
    roar: () => { tone(70, 40, 1.2, 'sawtooth', 0.3); noise(1.0, 0.25, 400, 'lowpass', 0, 90); },
    stairs: () => [784, 659, 523, 392, 330].forEach((f, i) => tone(f, null, 0.3, 'triangle', 0.12, i * 0.09)),
    chest: () => { noise(0.15, 0.2, 500); [659, 880, 1318].forEach((f, i) => tone(f, null, 0.2, 'square', 0.07, 0.1 + i * 0.07)); },
    click: () => tone(660, 880, 0.05, 'square', 0.06),
    deny: () => tone(200, 140, 0.15, 'square', 0.08),
    death: () => [392, 330, 262, 196, 131].forEach((f, i) => tone(f, f * 0.7, 0.4, 'sawtooth', 0.12, i * 0.16)),
    shield: () => tone(300, 900, 0.2, 'sine', 0.15),
    zap: () => noise(0.12, 0.2, 4000, 'highpass'),
    bell: () => { [[196, 0.32, 4], [392, 0.18, 3], [541, 0.12, 2.5], [735, 0.08, 2], [1058, 0.05, 1.5]].forEach(([f, v, t]) => tone(f, f * 0.995, t, 'sine', v)); noise(0.08, 0.15, 2500, 'bandpass'); },
  };

  // ---- Семпли (js/sfxdata.js): декодуються після першого дотику ----
  const BUF = {}; let loading = false, live = 0, ambSrc = null, ambName = '', ambG = null, ducked = false;
  const MINGAP = { xp: 0.045, coin: 0.05, burn: 0.25, step: 0.1 };
  function loadSamples() {
    if (loading || !ac || typeof SFX_DATA === 'undefined') return; loading = true;
    // ефекти спершу, довгі фонові петлі наприкінці
    const names = Object.keys(SFX_DATA).sort((a, b) => a.startsWith('amb_') - b.startsWith('amb_'));
    const next = () => {
      const k = names.shift(); if (!k) return;
      const bin = atob(SFX_DATA[k]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      SFX_DATA[k] = null;
      const done = () => next();
      try { const pr = ac.decodeAudioData(u.buffer, bf => { BUF[k] = bf; if (k === ambName) amb(k, true); done(); }, done); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { done(); }
    };
    for (let i = 0; i < 4; i++) next();
  }
  // Псевдоніми: назва → варіанти семплів (щоб повтори не звучали однаково)
  const ALT = { cast_staff: ['cast_staff1', 'cast_staff2'], cast_sickle: ['cast_sickle1', 'cast_sickle2'], step_stone: ['step_stone1', 'step_stone2'], step_grass: ['step_grass1', 'step_grass2'],
    step_water: ['step_water1', 'step_water2'], step_metal: ['step_metal1', 'step_metal2'], hit: ['hit_bolt'], kill: ['die_beast'], shoot: ['cast_staff1', 'cast_staff2'], bow: ['cast_bow'], enemyShot: ['bolt_dark'] };
  function has(name) { return !!(BUF[name] || (ALT[name] && BUF[ALT[name][0]])); }
  // o: { v — гучність, r — висота, pan }
  function play(name, o) {
    if (!ac || ac.state !== 'running' || Save.settings.sfx <= 0) return;
    const t = ac.currentTime, gap = MINGAP[name] || 0.055;
    if (last[name] && t - last[name] < gap) return;
    last[name] = t;
    const alt = ALT[name], bf = BUF[alt ? alt[(Math.random() * alt.length) | 0] : name] || BUF[name];
    if (!bf) { try { FX[name] && FX[name](typeof o === 'number' ? o : undefined); } catch (e) { } return; }
    if (live > 26) return;
    let v = 1, r = 0.94 + Math.random() * 0.12, pan = 0;
    if (typeof o === 'number') r = 1 + Math.min(o, 24) * 0.025;
    else if (o) { if (o.v != null) v = o.v; if (o.r) r *= o.r; pan = o.pan || 0; }
    if (v < 0.03) return;
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = bf; src.playbackRate.value = r; g.gain.value = v;
    src.connect(g);
    if (pan && ac.createStereoPanner) { const pn = ac.createStereoPanner(); pn.pan.value = Math.max(-0.8, Math.min(0.8, pan)); g.connect(pn); pn.connect(sfxG); } else g.connect(sfxG);
    live++; src.onended = () => { live--; }; src.start();
  }
  // Звук із точки світу: далі — тихіше, збоку — в один динамік
  function at(name, x, y, v = 1, r) {
    if (typeof P === 'undefined' || !P) return play(name, { v, r });
    const dx = x - P.x, d = Math.hypot(dx, y - P.y); if (d > 560) return;
    play(name, { v: v * Math.pow(1 - d / 600, 1.3), r, pan: dx / 420 });
  }
  // Фон локації
  function amb(name, force) {
    if (!ac) { ambName = name; return; }
    if (name === ambName && ambSrc && !force) return;
    if (ambSrc) { const s0 = ambSrc, g0 = ambG; try { g0.gain.linearRampToValueAtTime(0, ac.currentTime + 0.8); s0.stop(ac.currentTime + 0.9); } catch (e) { } ambSrc = null; }
    ambName = name; if (!name || !BUF[name]) return;
    ambSrc = ac.createBufferSource(); ambSrc.buffer = BUF[name]; ambSrc.loop = true; ambG = ac.createGain();
    ambG.gain.setValueAtTime(0, ac.currentTime); ambG.gain.linearRampToValueAtTime(0.34, ac.currentTime + 1.5);
    ambSrc.connect(ambG); ambG.connect(sfxG); ambSrc.start();
  }
  // На час відео власні музика й ефекти гри мовчать
  function duck(on) {
    ducked = on; if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(on ? 0 : 0.9, ac.currentTime, on ? 0.05 : 0.3);
  }

  // ---- Музика ----
  const SCALES = {
    calm: [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 293.66, 329.63],
    boss: [110, 116.54, 138.59, 146.83, 164.81, 174.61, 220, 233.08, 277.18],
    intro: [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 293.66, 329.63],
  };
  function startDrone() {
    stopDrone();
    const base = mode === 'boss' ? 55 : 55;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = mode === 'boss' ? 520 : 320;
    const g = ac.createGain(); g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(0.09, ac.currentTime + 2);
    f.connect(g); g.connect(musG);
    const os = [base, base * 1.005, base * 1.5].map(fr => {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); return o;
    });
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.07; const lg = ac.createGain(); lg.gain.value = 140;
    lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    droneNodes = [...os, lfo, g];
  }
  function stopDrone() {
    droneNodes.forEach(n => { try { if (n.stop) n.stop(); else n.disconnect(); } catch (e) { } });
    droneNodes = [];
  }
  function schedule() {
    if (!ac) return;
    const sc = SCALES[mode] || SCALES.calm, beat = mode === 'boss' ? 0.22 : mode === 'intro' ? 0.75 : 0.5;
    while (nextNote < ac.currentTime + 0.3) {
      const t = nextNote - ac.currentTime;
      if (mode === 'boss') {
        if (step % 2 === 0) tone(55, 40, 0.18, 'square', 0.12, Math.max(0, t), musG);
        if (step % 4 === 2) noiseHat(Math.max(0, t));
        if (Math.random() < 0.55) tone(sc[(Math.random() * sc.length) | 0] * 2, null, 0.3, 'triangle', 0.05, Math.max(0, t), delay);
      } else {
        if (Math.random() < 0.42) {
          const f = sc[(Math.random() * sc.length) | 0] * (Math.random() < 0.3 ? 2 : 1);
          tone(f, null, 1.6, 'sine', 0.06, Math.max(0, t), delay);
          tone(f, null, 1.4, 'sine', 0.04, Math.max(0, t), musG);
        }
      }
      step++; nextNote += beat;
    }
  }
  function noiseHat(when) {
    const now = ac.currentTime + when;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const fl = ac.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = 6000;
    const g = ac.createGain(); g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    s.connect(fl); fl.connect(g); g.connect(musG); s.start(now); s.stop(now + 0.08);
  }
  function music(m) {
    if (!ac) return;
    if (m === mode && musicTimer) return;
    mode = m || 'calm';
    nextNote = ac.currentTime + 0.1;
    startDrone();
    if (!musicTimer) musicTimer = setInterval(schedule, 100);
  }
  function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } if (ac) stopDrone(); }

  return { init, resume, suspend, play, at, amb, duck, has, setVolume, music, stopMusic, get samples() { return Object.keys(BUF).length; } };
})();

function vibrate(ms) {
  if (!Save.settings.vibration) return;
  try {
    if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) { }
}

// ===== Хто як звучить =====
// матеріал істоти → hurt_* / die_*
const MOB_SND = {
  rat: ['beast', 'bite'], skel: ['bone', 'swing'], archer: ['bone', 'swing', 'arrow'], slime: ['slime', 'spit'], ghost: ['spirit', 'claw'], bomber: ['slime', 'spit'],
  cultist: ['human', 'swing', 'bolt_dark'], golem: ['stone', 'swing'], slimeling: ['slime', 'spit'], bat: ['beast', 'bite'], drowned: ['metal', 'swing'], shroom: ['slime', 'spit'],
  puffer: ['slime', 'spit'], spider: ['bug', 'bite', 'web'], wolf: ['beast', 'bite'], treant: ['wood', 'swing'], wisp: ['spirit', 'burn'], icebat: ['beast', 'bite'],
  yeti: ['metal', 'swing'], wraith: ['spirit', 'claw', 'ice'], iceslime: ['slime', 'ice'], scarab: ['bug', 'bite'], mummy: ['human', 'swing'], cgolem: ['crystal', 'swing'],
  gemslime: ['crystal', 'spit'], imp: ['beast', 'claw', 'fire'], fgolem: ['metal', 'swing'], book: ['spirit', 'claw', 'spell'], shadow: ['spirit', 'claw'],
  goldrat: ['beast', 'bite'], mimic: ['wood', 'bite'], eye: ['slime', 'bite', 'bolt_void'],
};
// боси: [матеріал, фізичний удар, магічний постріл, стихія, голос(висота)]
const BOSS_SND = {
  weaver: ['bug', 'claw', 'web', 'web', 'roar_weaver'], rooteater: ['wood', 'roots', 'spores', 'roots', 'roar_rooteater'], prism: ['crystal', 'crystal', 'zap', 'crystal', 'roar_prism'],
  siren: ['human', 'swing', 'water', 'wave', 'roar_siren'], lich: ['bone', 'swing', 'souls', 'spell', 'roar_lich'], ashsmith: ['metal', 'metal_slam', 'fire', 'fire', 'roar_ashsmith'],
  eye: ['slime', 'claw', 'bolt_void', 'void', 'roar_eye'], crimson: ['human', 'swing', 'blood', 'blood', 'roar_crimson'], archon: ['stone', 'metal_slam', 'zap', 'thunder', 'roar_archon'],
  lord: ['spirit', 'swing', 'bolt_void', 'void', 'roar_lord'],
  m_brood: ['bug', 'bite', 'web', 'web', 'roar_weaver'], m_blight: ['wood', 'roots', 'spores', 'roots', 'roar_rooteater'], m_shard: ['crystal', 'metal_slam', 'crystal', 'crystal', 'roar_prism'],
  m_drowned: ['metal', 'metal_slam', 'water', 'wave', 'roar'], m_execut: ['bone', 'metal_slam', 'bolt_dark', 'souls', 'roar'], m_slag: ['metal', 'metal_slam', 'fire', 'fire', 'roar_ashsmith'],
  m_mirror: ['crystal', 'claw', 'ice', 'teleport', 'laugh'], m_inquis: ['human', 'swing', 'blood', 'blood', 'roar_crimson'], m_herald: ['spirit', 'swing', 'zap', 'wind', 'roar_archon'],
  m_vessel: ['metal', 'swing', 'bolt_void', 'void', 'roar_lord'],
};
const bossKey = e => e.mini ? e.def.k : BOSS_ORDER[e.bi];
const mobSnd = e => (e.boss ? BOSS_SND[bossKey(e)] : MOB_SND[e.type]) || MOB_SND.skel;
const BIOME_SND = { thresholds: ['amb_cave', 'stone'], roots: ['amb_forest', 'grass'], crystal: ['amb_crystal', 'stone'], crypts: ['amb_water', 'stone'], ossuary: ['amb_cave', 'stone'],
  forge: ['amb_fire', 'metal'], whisper: ['amb_void', 'stone'], blood: ['amb_cave', 'stone'], citadel: ['amb_crystal', 'metal'], abyss: ['amb_void', 'stone'] };
const HERO_VOICE = { wanderer: 'm', warden: 'm', witch: 'f', shade: 'f' };
