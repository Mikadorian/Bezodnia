'use strict';
// ===== Відеоролики: вступ і поява кожного головного боса =====
const INTRO_LINES = [
  { a: 0.8, b: 8.4, t: ['Під монастирем Тихого Полум\'я є рана у світі. Ченці звуть її Безоднею.', 'Beneath the Monastery of the Silent Flame lies a wound in the world. The monks call it the Abyss.'] },
  { a: 9.6, b: 17.2, t: ['Вона не має дна. Вона має голод.', 'It has no bottom. It has a hunger.'] },
  { a: 18.6, b: 24, t: ['Сім століть тому Орден запечатав її сімома печатями і запалив у глибині Серце Полум\'я.', 'Seven centuries ago the Order bound it with seven seals and lit the Heart of the Flame in the depths.'] },
  { a: 24.3, b: 28, t: ['Але полум\'я згасає.', 'But the flame is fading.'] },
  { a: 29, b: 33.6, t: ['Щопокоління хтось спускається, щоб роздмухати його знову.', 'Every generation, someone descends to rekindle it.'] },
  { a: 33.9, b: 38, t: ['Сто двадцять три обраних. Жоден не повернувся.', 'One hundred and twenty-three chosen. None have returned.'] },
  { a: 38.9, b: 44, t: ['Унизу лишилися вартові. Ткаля. Каменярі. Донька човняра. Настоятель.', 'The wardens remain below. A weaver. The masons. A boatman\'s daughter. The abbot.'] },
  { a: 44.3, b: 50, t: ['Колись вони теж були людьми.', 'They, too, were human once.'] },
  { a: 51, b: 59.4, t: ['Цієї ночі дзвін ударив сім разів.', 'Tonight, the bell tolled seven times.'] },
  { a: 60.2, b: 65.3, t: ['Твоя черга.', 'It is your turn.'] },
];

const Cine = (() => {
  let box, v, done = null, playing = false, opt = null, raf = 0, wd = 0, blob = null;
  const $c = id => document.getElementById(id);
  function play(src, o, onDone) {
    if (playing) stop(true);
    box = $c('cine'); v = $c('cine-v'); opt = o || {}; done = onDone; playing = true;
    $c('cine-sub').textContent = ''; $c('cine-sub').className = '';
    $c('cine-name').textContent = opt.name || ''; $c('cine-epi').textContent = opt.epithet || ''; $c('cine-quote').textContent = opt.quote || '';
    box.style.setProperty('--c', opt.col || '#c48aff');
    box.className = 'on' + (opt.name ? ' boss' : '');
    Sound.init(); Sound.resume(); Sound.duck(true);
    const vol = Math.max(Save.settings.sfx, Save.settings.music);
    v.muted = vol <= 0; v.volume = Math.min(1, vol);
    v.onended = () => stop(false); v.onerror = () => stop(false);
    v.src = src; v.currentTime = 0;
    const p = v.play();
    if (p && p.catch) p.catch(() => { if (!playing) return; v.muted = true; const q = v.play(); if (q && q.catch) q.catch(() => stop(false)); });
    // якщо відео не рушило за 5 с, не тримаємо гравця
    clearTimeout(wd); wd = setTimeout(() => { if (playing && v.currentTime < 0.1 && !document.hidden) stop(false); }, 5000);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function loop() {
    if (!playing) return;
    const t = v.currentTime;
    if (opt.name) box.classList.toggle('show', t >= 6.45);
    if (opt.lines) {
      const l = opt.lines.find(x => t >= x.a && t <= x.b), txt = l ? L(l.t) : '', sub = $c('cine-sub');
      if (sub.textContent !== txt) { sub.textContent = txt; sub.className = ''; void sub.offsetWidth; if (txt) sub.className = 'in'; }
    }
    raf = requestAnimationFrame(loop);
  }
  function stop(skipped) {
    if (!playing) return; playing = false; clearTimeout(wd); cancelAnimationFrame(raf);
    v.onended = v.onerror = null; try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { }
    box.className = 'out'; setTimeout(() => { if (!playing) box.className = ''; }, 450);
    Sound.duck(false);
    const f = done; done = null; if (f) f(skipped);
  }
  function pause() { if (playing) try { v.pause(); } catch (e) { } }
  function resume() { if (playing) { const p = v.play(); if (p && p.catch) p.catch(() => { }); } }
  return { play, stop, pause, resume, get playing() { return playing; } };
})();
const Intro = {
  play: f => Cine.play('video/intro.mp4', { lines: INTRO_LINES }, () => { Sound.music('calm'); f && f(); }),
  stop: s => Cine.stop(s), get playing() { return Cine.playing; },
};
// Поява головного боса: завжди перед боєм
function bossCinematic(n) {
  const def = bossFor(n), k = BOSS_ORDER[bossIndex(n)], b = LORE.bestiary[k];
  G.state = 'cine'; input.jx = input.jy = 0; input.dash = false;
  Cine.play('video/boss_' + k + '.mp4', { name: L(def.name), epithet: L(b.r), quote: L(LORE.bossIntro[bossIndex(n)]), col: def.col }, () => {
    if (G.state !== 'cine') return;
    G.state = 'play'; P.inv = Math.max(P.inv, 1.5); G.fade = 0; G.fadeDir = 0;
    const e = E.find(o => o.boss && !o.dead); if (e) { e.aggro = true; UI.setBoss(e); shake(10); }
  });
}
