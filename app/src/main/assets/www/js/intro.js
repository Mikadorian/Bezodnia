'use strict';
// ===== Вступний ролик: 6 сцен піксельної анімації, субтитри, дзвін, музика =====
// Озвучка необов'язкова: поклади audio/intro_uk.mp3 і audio/intro_en.mp3 (≈58 с) — гра програє їх автоматично.

const INTRO_LINES = [
  { a: 1.0, b: 8.0, t: ['Під монастирем Тихого Полум\'я є рана у світі.', 'Beneath the Monastery of the Silent Flame lies a wound in the world.'] },
  { a: 9.5, b: 17.5, t: ['Ченці звуть її Безоднею. Сім століть тому Орден запечатав її сімома печатями.', 'The monks call it the Abyss. Seven centuries ago, the Order bound it with seven seals.'] },
  { a: 19.0, b: 27.5, t: ['А в глибині запалили Серце Полум\'я, що тримає печаті. Але полум\'я згасає.', 'And in the depths they lit the Heart of the Flame to hold them. But the flame is fading.'] },
  { a: 29.0, b: 37.5, t: ['Щопокоління хтось спускається вниз, щоб роздмухати його знову. Жоден не повернувся.', 'Every generation, someone descends to rekindle it. None have ever returned.'] },
  { a: 38.5, b: 46.5, t: ['Цієї ночі дзвін ударив сім разів.', 'Tonight, the bell tolled seven times.'] },
  { a: 48.0, b: 52.5, t: ['Твоя черга.', 'It is your turn.'] },
];
const INTRO_SCENES = [[0, 9], [9, 18.5], [18.5, 28.5], [28.5, 38], [38, 47.5], [47.5, 59]];
const INTRO_LEN = 59;
const BELL_TIMES = [39.5, 40.55, 41.6, 42.65, 43.7, 44.75, 45.8];

const Intro = (() => {
  let cv, ctx, buf, g, bw, bh, t0 = 0, raf = 0, done = null, playing = false, voice = null, lastT = 0, rung = 0, stars = [], cards = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = k => k * k * (3 - 2 * k);

  function setup() {
    cv = document.getElementById('intro-cv'); ctx = cv.getContext('2d');
    const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    bw = 160; bh = Math.max(200, Math.round(160 * H / W));
    buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; g = buf.getContext('2d');
    stars = Array.from({ length: 70 }, () => ({ x: Math.random() * bw, y: Math.random() * bh * 0.6, p: Math.random() * 6, s: Math.random() < 0.15 ? 2 : 1 }));
    cards = ['wanderer', 'witch', 'warden', 'shade'].map(id => { const im = new Image(); im.src = 'img/' + id + '_card.png'; return im; });
  }

  function play(onDone) {
    if (playing) return;
    setup(); done = onDone; playing = true; rung = 0;
    document.getElementById('intro').classList.add('on');
    document.getElementById('intro-sub').textContent = '';
    Sound.init(); Sound.resume(); Sound.music('intro');
    // озвучка, якщо файл є
    voice = new Audio('audio/intro_' + LANG + '.mp3'); voice.volume = Math.min(1, Save.settings.sfx + 0.2);
    voice.onerror = () => { voice = null; };
    voice.play().catch(() => { voice = null; });
    t0 = performance.now(); lastT = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop(skipped) {
    if (!playing) return;
    playing = false; cancelAnimationFrame(raf);
    if (voice) { try { voice.pause(); } catch (e) { } voice = null; }
    document.getElementById('intro').classList.remove('on');
    Sound.music('calm');
    const f = done; done = null; if (f) f(skipped);
  }

  function loop(now) {
    const t = (now - t0) / 1000;
    if (t >= INTRO_LEN) { stop(false); return; }
    for (const bt of BELL_TIMES) if (lastT < bt && t >= bt) { Sound.play('bell'); vibrate(60); rung++; }
    lastT = t;
    render(t);
    const line = INTRO_LINES.find(l => t >= l.a && t <= l.b);
    const sub = document.getElementById('intro-sub'), txt = line ? L(line.t) : '';
    if (sub.textContent !== txt) { sub.textContent = txt; sub.classList.remove('in'); void sub.offsetWidth; if (txt) sub.classList.add('in'); }
    raf = requestAnimationFrame(loop);
  }

  function render(t) {
    const si = INTRO_SCENES.findIndex(([a, b]) => t >= a && t < b);
    const [a, b] = INTRO_SCENES[Math.max(0, si)], k = (t - a) / (b - a);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#05030a'; g.fillRect(0, 0, bw, bh);
    [scene1, scene2, scene3, scene4, scene5, scene6][Math.max(0, si)](k, t);
    // затемнення між сценами
    const fade = Math.min(1, Math.min(t - a, b - t) / 0.6);
    if (fade < 1) { g.globalAlpha = 1 - Math.max(0, fade); g.fillStyle = '#000'; g.fillRect(0, 0, bw, bh); g.globalAlpha = 1; }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, cv.width, cv.height);
    // кіно-рамки
    const lb = cv.height * 0.07; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, lb); ctx.fillRect(0, cv.height - lb, cv.width, lb);
  }

  // ---------- допоміжне ----------
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function glowDot(x, y, r, col, a = 1) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  function sky(t, top = '#0a0820', bot = '#2a1840') {
    const gr = g.createLinearGradient(0, 0, 0, bh); gr.addColorStop(0, top); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, bw, bh);
    for (const s of stars) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + s.p)); R(s.x, s.y, s.s, s.s, '#e8e0ff'); }
    g.globalAlpha = 1;
  }
  function monastery(cx, base, sc, t, lit = 1) {
    const s = v => v * sc;
    R(cx - s(34), base - s(22), s(68), s(22), '#1a1424'); // корпус
    g.fillStyle = '#120e1a'; g.beginPath(); g.moveTo(cx - s(38), base - s(22)); g.lineTo(cx, base - s(36)); g.lineTo(cx + s(38), base - s(22)); g.fill();
    R(cx + s(14), base - s(58), s(12), s(58), '#1e1828'); // дзвіниця
    g.fillStyle = '#140f1c'; g.beginPath(); g.moveTo(cx + s(11), base - s(58)); g.lineTo(cx + s(20), base - s(74)); g.lineTo(cx + s(29), base - s(58)); g.fill();
    R(cx + s(17), base - s(52), s(6), s(7), '#0a0810'); R(cx + s(18), base - s(49), s(4), s(4), '#b08a3a'); // дзвін
    for (let i = 0; i < 5; i++) { // вікна
      const f = lit * (0.7 + 0.3 * Math.sin(t * 3 + i * 1.7));
      g.globalAlpha = f; R(cx - s(28) + i * s(9), base - s(14), s(3), s(5), '#ffc060'); g.globalAlpha = 1;
      glowDot(cx - s(26.5) + i * s(9), base - s(11.5), s(7), 'rgba(255,170,60,0.5)', f * 0.6);
    }
    g.globalAlpha = lit; R(cx + s(19), base - s(30), s(2), s(4), '#ffc060'); g.globalAlpha = 1;
  }
  function figure(x, y, a = 1, col = '#0c0a12') {
    g.globalAlpha = a; R(x - 1, y - 7, 3, 3, col); R(x - 2, y - 4, 5, 5, col); R(x - 2, y + 1, 2, 3, col); R(x + 1, y + 1, 2, 3, col); g.globalAlpha = 1;
  }

  // ---------- сцени ----------
  function scene1(k, t) { // нічний монастир на пагорбі
    const pan = (1 - ease(k)) * -40;
    g.save(); g.translate(0, pan);
    sky(t);
    glowDot(bw * 0.22, bh * 0.16, 26, 'rgba(220,210,255,0.35)'); R(bw * 0.22 - 5, bh * 0.16 - 5, 10, 10, '#e8e4f8'); R(bw * 0.22 - 2, bh * 0.16 - 4, 3, 3, '#c8c0e0');
    g.fillStyle = '#140f22'; g.beginPath(); g.moveTo(0, bh * 0.62);
    for (let x = 0; x <= bw; x += 10) g.lineTo(x, bh * 0.55 - Math.abs(Math.sin(x * 0.05)) * 26 - (x % 30) * 0.3); g.lineTo(bw, bh); g.lineTo(0, bh); g.fill();
    g.fillStyle = '#0c0914'; g.beginPath(); g.moveTo(0, bh); g.quadraticCurveTo(bw * 0.5, bh * 0.5, bw, bh); g.fill();
    monastery(bw * 0.5, bh * 0.66, 0.9, t);
    g.restore();
    for (let i = 0; i < 6; i++) { g.globalAlpha = 0.12; R(((t * 6 + i * 37) % (bw + 60)) - 60, bh * 0.75 + i * 6, 60, 4, '#a090c0'); }
    g.globalAlpha = 1;
  }
  function scene2(k, t) { // розріз землі під монастирем і тріщина
    const scroll = ease(k) * bh * 0.9;
    g.save(); g.translate(0, -scroll);
    sky(t, '#0a0820', '#1a1030');
    g.fillStyle = '#0c0914'; g.beginPath(); g.moveTo(0, bh * 0.45); g.quadraticCurveTo(bw * 0.5, bh * 0.25, bw, bh * 0.45); g.lineTo(bw, bh * 2); g.lineTo(0, bh * 2); g.fill();
    monastery(bw * 0.5, bh * 0.36, 0.6, t);
    const layers = ['#2a1e18', '#241a16', '#1e1612', '#1a1210', '#160f0e', '#120c0e'];
    layers.forEach((c, i) => R(0, bh * 0.45 + i * bh * 0.28, bw, bh * 0.28, c));
    for (let i = 0; i < 60; i++) R((i * 47) % bw, bh * 0.5 + ((i * 89) % (bh * 1.6)), 3, 2, '#3a2c22');
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.5);
    g.strokeStyle = '#b05aff'; g.lineWidth = 2; g.beginPath(); let x = bw * 0.5;
    for (let y = bh * 0.42; y < bh * 2; y += 8) { x += Math.sin(y * 0.11) * 5; g.lineTo(x + (y / bh) * 3, y); } g.stroke();
    for (let y = bh * 0.5; y < bh * 2; y += 22) glowDot(bw * 0.5 + Math.sin(y * 0.11) * 8, y, 18 + y / bh * 10, 'rgba(160,80,255,0.55)', pulse);
    g.restore();
  }
  function scene3(k, t) { // сім печаток і Серце Полум'я
    R(0, 0, bw, bh, '#07040c');
    const cx = bw / 2, top = bh * 0.12, bot = bh * 0.78;
    g.strokeStyle = '#7a3ad0'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, top); for (let y = top; y < bot; y += 6) g.lineTo(cx + Math.sin(y * 0.2 + t) * 2, y); g.stroke();
    glowDot(cx, (top + bot) / 2, bh * 0.35, 'rgba(120,50,220,0.25)');
    for (let i = 0; i < 7; i++) {
      const appear = Math.max(0, Math.min(1, (k * 1.4 - i * 0.12) * 4)); if (!appear) continue;
      const y = top + (bot - top) * (i + 0.5) / 7, r = 9 + Math.sin(t * 2 + i) * 0.5;
      g.globalAlpha = appear;
      R(cx - 40, y - 0.5, 80, 1, '#5a4a6a'); for (let q = -40; q < 40; q += 6) R(cx + q, y - 1.5, 3, 3, '#6a5a7a');
      g.strokeStyle = '#ffd27a'; g.lineWidth = 1; g.beginPath(); g.arc(cx, y, r, 0, 7); g.stroke();
      g.beginPath(); g.arc(cx, y, r - 3, 0, 7); g.stroke();
      for (let q = 0; q < 6; q++) { const aa = q * 1.047 + t * 0.5 + i; R(cx + Math.cos(aa) * (r - 1.5) - 0.5, y + Math.sin(aa) * (r - 1.5) - 0.5, 1, 1, '#fff0c0'); }
      g.globalAlpha = 1; glowDot(cx, y, 16, 'rgba(255,200,100,0.5)', appear * 0.6);
    }
    const dim = k > 0.65 ? 1 - (k - 0.65) * 1.6 : 1, fl = dim * (0.75 + 0.25 * Math.sin(t * 14) * Math.sin(t * 5.3));
    glowDot(cx, bot + 12, 40, 'rgba(255,120,30,0.8)', Math.max(0.15, fl));
    g.globalAlpha = Math.max(0.3, fl); g.fillStyle = '#ffb040'; g.beginPath(); g.moveTo(cx - 6, bot + 18); g.quadraticCurveTo(cx, bot - 6 - fl * 6, cx + 6, bot + 18); g.fill();
    g.fillStyle = '#fff0a0'; g.beginPath(); g.moveTo(cx - 2.5, bot + 18); g.quadraticCurveTo(cx, bot + 6, cx + 2.5, bot + 18); g.fill(); g.globalAlpha = 1;
  }
  function scene4(k, t) { // обрані спускаються сходами, душі піднімаються
    R(0, 0, bw, bh, '#06040a');
    const steps = 22;
    for (let i = 0; i < steps; i++) {
      const x = bw * 0.1 + i * (bw * 0.85 / steps), y = bh * 0.2 + i * (bh * 0.6 / steps);
      const shade = Math.max(0, 1 - i / steps * 1.1);
      g.globalAlpha = shade; R(x, y, bw * 0.85 / steps + 2, 4, '#3a3048'); R(x, y + 4, bw * 0.85 / steps + 2, 3, '#1e1828'); g.globalAlpha = 1;
    }
    for (let f = 0; f < 4; f++) {
      const p = (k * 1.25 - f * 0.22); if (p < 0 || p > 1) continue;
      const i = p * steps, x = bw * 0.1 + i * (bw * 0.85 / steps) + 3, y = bh * 0.2 + i * (bh * 0.6 / steps) - 1;
      const a = Math.max(0, 1 - p * 1.15);
      glowDot(x + 3, y - 6, 14, 'rgba(255,160,60,0.7)', a);
      figure(x, y, a, '#120e18'); R(x + 3, y - 7, 1, 5, '#6a4a2a');
    }
    for (let s = 0; s < 14; s++) {
      const life = ((t * 0.18 + s * 0.071) % 1), x = bw * (0.15 + (s * 0.37) % 0.8) + Math.sin(t * 1.5 + s) * 6, y = bh * (0.95 - life * 0.9);
      glowDot(x, y, 6, 'rgba(120,230,255,0.9)', Math.sin(life * Math.PI) * (0.4 + k * 0.6));
    }
  }
  function scene5(k, t) { // дзвін б'є сім разів
    sky(t, '#0c0820', '#1c1230');
    const cx = bw / 2, top = bh * 0.22;
    R(cx - 34, top - 10, 68, 6, '#2a2034'); R(cx - 30, top - 4, 4, bh * 0.5, '#1e1828'); R(cx + 26, top - 4, 4, bh * 0.5, '#1e1828');
    let last = -9; for (const bt of BELL_TIMES) if (t >= bt) last = bt;
    const since = t - last, swing = since < 1 ? Math.sin(since * 8) * Math.exp(-since * 2.5) * 0.5 : Math.sin(t * 1.2) * 0.04;
    g.save(); g.translate(cx, top); g.rotate(swing);
    g.fillStyle = '#7a5a20'; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-9, 18, -20, 34); g.lineTo(20, 34); g.quadraticCurveTo(9, 18, 6, 0); g.closePath(); g.fill();
    g.fillStyle = '#b08a3a'; g.beginPath(); g.moveTo(-3, 2); g.quadraticCurveTo(-6, 18, -15, 32); g.lineTo(-10, 32); g.quadraticCurveTo(-2, 18, 0, 2); g.fill();
    R(-21, 32, 42, 4, '#5a4018'); R(-2, 30, 4, 10, '#3a2a10'); R(-3, -4, 6, 5, '#3a2a10');
    g.restore();
    if (since < 1.2) {
      const r = since * 90; g.strokeStyle = `rgba(255,220,150,${1 - since / 1.2})`; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, top + 24, r, 0, 7); g.stroke(); glowDot(cx, top + 24, 40, 'rgba(255,200,120,0.6)', 1 - since);
    }
    for (let i = 0; i < 7; i++) { const on = BELL_TIMES[i] <= t; R(cx - 27 + i * 8, bh * 0.82, 5, 5, on ? '#ffd27a' : '#2a2034'); if (on) glowDot(cx - 24.5 + i * 8, bh * 0.82 + 2.5, 8, 'rgba(255,200,100,0.6)'); }
  }
  function scene6(k, t) { // герої і назва гри
    R(0, 0, bw, bh, '#07040c');
    glowDot(bw / 2, bh * 0.5, bw * 0.9, 'rgba(90,40,150,0.35)');
    const lit = Math.min(1, k * 3), cw = bw / 4.4, gy = bh * 0.62;
    cards.forEach((im, i) => {
      if (!im.complete || !im.naturalWidth) return;
      const h = cw * im.naturalHeight / im.naturalWidth * 0.9, x = bw * 0.06 + i * cw * 1.05, y = gy - h;
      g.imageSmoothingEnabled = true; g.globalAlpha = Math.min(1, k * 4 - i * 0.3);
      g.drawImage(im, x, y, cw * 0.9, h);
      g.globalAlpha = 1;
    });
    g.globalAlpha = 1 - lit; R(0, 0, bw, gy + 2, '#07040c'); g.globalAlpha = 1;
    for (let i = 0; i < 2; i++) glowDot(bw * (0.08 + i * 0.84), gy - 30, 30, 'rgba(255,140,50,0.55)', lit * (0.8 + 0.2 * Math.sin(t * 9 + i)));
    R(0, gy, bw, bh - gy, '#0c0814');
    if (k > 0.42) {
      const a = Math.min(1, (k - 0.42) * 4);
      g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 24px Georgia, serif'; g.fillStyle = '#5a2eb0'; g.fillText(T('title'), bw / 2 + 1, gy + 26);
      g.fillStyle = '#f0e6ff'; g.fillText(T('title'), bw / 2, gy + 25);
      g.font = 'italic 8px Georgia, serif'; g.fillStyle = '#c9b8ff'; g.fillText(T('tagline'), bw / 2, gy + 44);
      g.globalAlpha = 1; glowDot(bw / 2, gy + 25, 60, 'rgba(160,100,255,0.4)', a);
    }
  }

  return { play, stop, seek: s => { t0 = performance.now() - s * 1000; lastT = s; }, get playing() { return playing; } };
})();
