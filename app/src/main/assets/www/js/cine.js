'use strict';
// ===== Відеоролики: вступ і поява кожного головного боса =====
const INTRO_LINES = [
  { a: 3.0, b: 7.0, t: ['Кожен вогонь колись був чиїмось життям.', 'Every flame was once somebody\'s life.'] },
  { a: 9.9, b: 14.9, t: ['Під монастирем Тихого Полум\'я є рана у світі.', 'Beneath the Monastery of the Silent Flame lies a wound in the world.'] },
  { a: 15.3, b: 18.4, t: ['Ми звемо її Безоднею.', 'We call it the Abyss.'] },
  { a: 20.6, b: 23.2, t: ['Вона не має дна.', 'It has no bottom.'] },
  { a: 26.2, b: 28.7, t: ['Вона має голод.', 'It has a hunger.'] },
  { a: 30.2, b: 33.9, t: ['Сім печатей тримали її сім століть.', 'Seven seals have held it for seven centuries.'] },
  { a: 37.8, b: 42.4, t: ['І раз за разом ми посилали вниз одного з нас.', 'And time after time, we sent one of our own below.'] },
  { a: 45.3, b: 48.6, t: ['Сто двадцять три обраних.', 'One hundred and twenty-three chosen.'] },
  { a: 49.4, b: 51.9, t: ['Жоден не повернувся.', 'Not one returned.'] },
  { a: 52.95, b: 54.4, t: ['Ткаля.', 'The weaver.'] },
  { a: 54.95, b: 56.45, t: ['Сорок каменярів.', 'The forty masons.'] },
  { a: 56.85, b: 58.6, t: ['Донька човняра.', 'The boatman\'s daughter.'] },
  { a: 59.15, b: 60.9, t: ['Настоятель.', 'The abbot.'] },
  { a: 61.15, b: 63.5, t: ['Колись вони були людьми.', 'They were human once.'] },
  { a: 63.7, b: 66.0, t: ['Тепер вони — її голод.', 'Now they are its hunger.'] },
  { a: 67.3, b: 71.2, t: ['Цієї ночі дзвін ударив сім разів.', 'Tonight, the bell tolled seven times.'] },
  { a: 81.7, b: 83.7, t: ['Візьми вогонь.', 'Take up the flame.'] },
  { a: 84.0, b: 86.0, t: ['І спускайся.', 'And descend.'] },
  { a: 89.2, b: 90.9, t: ['«Нарешті».', '"At last."'] },
];

// Субтитри появи босів: оповідач (t, до b) і репліка самого боса (до q). Голос у відео англійський, текст мовою гри
const BOSS_LINES = [
  { b: 4.06, q: 9.46, t: ['Вона ткала їм савани ще до того, як вони спускалися.', 'She wove their shrouds before they had even descended.'] },
  { b: 5.30, q: 10.60, t: ['Дуб на порожній могилі. Його коріння знайшло Безодню.', 'The oak upon an empty grave. Its roots found the Abyss.'] },
  { b: 4.85, q: 9.41, t: ['Сорок людей зазирнули в один кристал. Він залишив собі всіх.', 'Forty men looked into one crystal. It kept them all.'] },
  { b: 5.24, q: 9.48, t: ['Вона співала, щоб вивести потопельників. На пісню прийшло дещо інше.', 'She sang to guide the drowning home. Something else followed the song.'] },
  { b: 5.30, q: 10.27, t: ['Перший настоятель. Він уклав угоду й назвав її порятунком.', 'The first abbot. He made the bargain, and called it salvation.'] },
  { b: 4.97, q: 10.87, t: ['Останньому ланцюгу бракувало однієї ланки. Нею став його син.', 'The last chain was one link short. They used his son.'] },
  { b: 5.06, q: 9.90, t: ['Бібліотекар хотів знати все. Тепер він не може відвести погляд.', 'The librarian wished to know everything. Now he cannot look away.'] },
  { b: 5.25, q: 9.75, t: ['Він кожному давав випити з чаші, щоб ніхто не йшов униз самотнім.', 'He gave each of them a drink, so that none would go down alone.'] },
  { b: 5.24, q: 10.18, t: ['Перший з обраних. Він ударив по останній печатці й розколовся разом із нею.', 'The first of the chosen. He struck the last seal, and broke with it.'] },
  { b: 5.30, q: 10.86, t: ['Владики ніколи не було. Були сто двадцять три голоси й голод.', 'There never was a Lord. Only one hundred and twenty-three voices, and a hunger.'] },
];

const Cine = (() => {
  let box, v, done = null, playing = false, opt = null, raf = 0, wd = 0, cur = null, base = 0;
  const $c = id => document.getElementById(id);
  function play(src, o, onDone) {
    if (playing) stop(true);
    box = $c('cine'); v = $c('cine-v'); opt = o || {}; done = onDone; playing = true;
    $c('cine-sub').textContent = ''; $c('cine-sub').className = '';
    $c('cine-name').textContent = opt.name || ''; $c('cine-epi').textContent = opt.epithet || '';
    box.style.setProperty('--c', opt.col || '#c48aff');
    box.className = 'on' + (opt.name ? ' boss' : '');
    Sound.init(); Sound.resume(); Sound.duck(true);
    const vol = Math.max(Save.settings.sfx, Save.settings.music);
    v.muted = vol <= 0; v.volume = Math.min(1, vol);
    v.onended = () => stop(false); v.onerror = () => stop(false);
    // кінцівка мовою гри: другий ролик, готовий наперед і запущений одразу після основного
    const en = $c('cine-end'); en.className = ''; base = 0; cur = v;
    if (opt.end) {
      en.volume = v.volume; en.muted = v.muted; en.src = opt.end; en.preload = 'auto'; en.load();
      en.onended = en.onerror = () => stop(false);
      v.onended = () => { base = opt.endAt; cur = en; en.className = 'on'; const p = en.play(); if (p && p.catch) p.catch(() => { if (playing && !document.hidden) stop(false); }); };
    }
    v.src = src; v.currentTime = 0;
    const p = v.play();
    if (p && p.catch) p.catch(() => { if (!playing) return; v.muted = true; const q = v.play(); if (q && q.catch) q.catch(() => stop(false)); });
    // якщо відео не рушило за 5 с, не тримаємо гравця
    clearTimeout(wd); wd = setTimeout(() => { if (playing && v.currentTime < 0.1 && !document.hidden) stop(false); }, 5000);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function loop() {
    if (!playing) return;
    const t = base + cur.currentTime;
    if (opt.name) box.classList.toggle('show', t >= (opt.title || 9.05));
    if (opt.lines) {
      const l = opt.lines.find(x => t >= x.a && t <= x.b), txt = l ? L(l.t) : '', sub = $c('cine-sub');
      if (sub.textContent !== txt) { sub.textContent = txt; sub.className = ''; void sub.offsetWidth; if (txt) sub.className = 'in'; }
    }
    raf = requestAnimationFrame(loop);
  }
  function stop(skipped) {
    if (!playing) return; playing = false; clearTimeout(wd); cancelAnimationFrame(raf);
    { const en = $c('cine-end'); en.onended = en.onerror = null; try { en.pause(); if (en.src) { en.removeAttribute('src'); en.load(); } } catch (e) { } en.className = ''; }
    v.onended = v.onerror = null; try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { }
    box.className = 'out'; setTimeout(() => { if (!playing) box.className = ''; }, 450);
    Sound.duck(false);
    const f = done; done = null; if (f) f(skipped);
  }
  function pause() { if (playing) try { cur.pause(); } catch (e) { } }
  function resume() { if (playing) { const p = cur.play(); if (p && p.catch) p.catch(() => { }); } }
  return { play, stop, pause, resume, get playing() { return playing; } };
})();
const Intro = {
  play: f => Cine.play('video/intro.mp4', { lines: INTRO_LINES, end: 'video/intro_end_' + LANG + '.mp4', endAt: 91.5 }, () => { Sound.music('calm'); f && f(); }),
  stop: s => Cine.stop(s), get playing() { return Cine.playing; },
};
// Поява головного боса: завжди перед боєм
function bossCinematic(n) {
  const i = bossIndex(n), def = bossFor(n), k = BOSS_ORDER[i], b = LORE.bestiary[k], l = BOSS_LINES[i];
  G.state = 'cine'; input.jx = input.jy = 0; input.dash = false;
  Cine.play('video/boss_' + k + '.mp4', { name: L(def.name), epithet: L(b.r), col: def.col, lines: [{ a: 0.4, b: l.b, t: l.t }, { a: 6.4, b: l.q, t: LORE.bossIntro[i] }] }, () => {
    if (G.state !== 'cine') return;
    G.state = 'play'; P.inv = Math.max(P.inv, 1.5); G.fade = 0; G.fadeDir = 0;
    const e = E.find(o => o.boss && !o.dead); if (e) { e.aggro = true; UI.setBoss(e); shake(10); }
  });
}
