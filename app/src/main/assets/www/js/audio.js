'use strict';
// ===== Звук: синтезовані ефекти й генеративна музика (без файлів) =====

const Sound = (() => {
  let ac = null, master, sfxG, musG, delay, fb, noiseBuf;
  const last = {};
  let musicTimer = null, nextNote = 0, step = 0, mode = 'calm', droneNodes = [];

  function init() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.connect(master);
    musG = ac.createGain(); musG.connect(master);
    delay = ac.createDelay(1); delay.delayTime.value = 0.42;
    fb = ac.createGain(); fb.gain.value = 0.38;
    const dl = ac.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 1800;
    delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(musG);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setVolume();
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

  function play(name, arg) {
    if (!ac || Save.settings.sfx <= 0) return;
    const t = ac.currentTime;
    if (last[name] && t - last[name] < 0.035) return;
    last[name] = t;
    try { FX[name] && FX[name](arg); } catch (e) { }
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

  return { init, resume, suspend, play, setVolume, music, stopMusic };
})();

function vibrate(ms) {
  if (!Save.settings.vibration) return;
  try {
    if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) { }
}
