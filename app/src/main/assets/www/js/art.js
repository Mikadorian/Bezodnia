'use strict';
// ===== Нова графіка (v2): атласи з аркушів Mikadorian, анімації героїв і монстрів =====

const ART = { img: {}, ready: false, tint: {} };
const HERO_IDS = ['wanderer', 'witch', 'warden', 'shade'];

function loadArt(done) {
  const files = ['mobs', 'bosses', 'props', 'tiles', 'ui'];
  for (const h of HERO_IDS) files.push('hero_' + h, 'cloth_' + h, 'eq_' + h, 'set_' + h, 'por_' + h);
  let left = files.length;
  const fin = () => { if (--left === 0) { ART.ready = true; done && done(); } };
  for (const f of files) {
    const im = new Image();
    im.onload = () => { ART.img[f] = im; fin(); };
    im.onerror = fin;
    im.src = 'v2/' + f + '.webp';
  }
}

// Кадр атласу: [x, y, w, h, ox, oy]; ox — від центру, oy — від "підлоги" (ступень)
function drawFrame(img, f, x, y, sc, flip, alpha = 1) {
  if (!img || !f) return;
  const [fx, fy, w, h, ox, oy] = f;
  if (alpha < 1) ctx.globalAlpha = alpha;
  if (flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
    ctx.drawImage(img, fx, fy, w, h, ox * sc, oy * sc, w * sc, h * sc);
    ctx.restore();
  } else ctx.drawImage(img, fx, fy, w, h, x + ox * sc, y + oy * sc, w * sc, h * sc);
  if (alpha < 1) ctx.globalAlpha = 1;
}
// Білий силует кадру (спалах від удару)
const FLASH_C = document.createElement('canvas');
function drawFrameFlash(img, f, x, y, sc, flip, a) {
  const [fx, fy, w, h, ox, oy] = f;
  FLASH_C.width = w; FLASH_C.height = h;
  const g = FLASH_C.getContext('2d');
  g.drawImage(img, fx, fy, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.globalAlpha = a; g.fillRect(0, 0, w, h);
  drawFrame(FLASH_C, [0, 0, w, h, ox, oy], x, y, sc, flip);
}

// ---------- Герої: атлас із перефарбованим одягом під нагрудник ----------
const sat = (hex, k, v = 1) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (r + g + b) / 3; r = m + (r - m) * k; g = m + (g - m) * k; b = m + (b - m) * k;
  const c = x => Math.max(0, Math.min(255, Math.round(x * v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
};
function heroAtlas(hero, look) {
  const base = ART.img['hero_' + hero];
  if (!base) return null;
  const key = hero + ':' + (look ? look.tier : 0);
  if (!look || look.tier === 0) return base;
  if (ART.tint[key]) return ART.tint[key];
  const mask = ART.img['cloth_' + hero];
  if (!mask) return base;
  const col = look.col || ART_META.tiers[hero][look.tier];
  const W = base.width, H = base.height;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.drawImage(base, 0, 0);
  const l = document.createElement('canvas'); l.width = W; l.height = H;
  const lg = l.getContext('2d');
  lg.drawImage(base, 0, 0);
  lg.globalCompositeOperation = 'color'; lg.fillStyle = sat(col, 1.9, 1.15); lg.fillRect(0, 0, W, H);
  // маска одягу (альфа = тканина)
  lg.globalCompositeOperation = 'destination-in';
  lg.drawImage(mask, 0, 0, W, H);
  g.drawImage(l, 0, 0);
  // кешуємо тільки поточний вигляд героя, щоб не їсти пам'ять
  for (const k in ART.tint) if (k.startsWith(hero + ':')) delete ART.tint[k];
  ART.tint[key] = c;
  return c;
}
function heroAnim(hero, name) { return ART_META.heroes[hero] && ART_META.heroes[hero][name]; }

// ---------- Монстри ----------
// a: анімований базовий тип (idle/walk/attack/hurt/death), v: статичний варіант з аркуша
const MOB_ART = {
  rat: { a: 'spider', h: 30 }, skel: { a: 'skel', h: 50 }, archer: { v: 'knight4', h: 52 }, slime: { a: 'slime', h: 38 },
  ghost: { a: 'wraith', h: 52 }, bomber: { v: 'slime2', h: 40 }, cultist: { a: 'cultist', h: 52 }, golem: { v: 'knight0', h: 66 },
  slimeling: { a: 'slime', h: 24 }, bat: { v: 'slime6', h: 30 }, drowned: { v: 'knight8', h: 54 }, shroom: { v: 'slime3', h: 40 },
  puffer: { v: 'slime3', h: 28 }, spider: { a: 'spider', h: 36 }, wolf: { v: 'spider5', h: 36 }, treant: { v: 'spider6', h: 56 },
  wisp: { v: 'wraith1', h: 44 }, icebat: { v: 'slime4', h: 28 }, yeti: { v: 'knight5', h: 66 }, wraith: { v: 'cultist4', h: 54 },
  iceslime: { v: 'slime7', h: 40 }, scarab: { v: 'spider3', h: 26 }, mummy: { v: 'cultist5', h: 56 }, cgolem: { v: 'spider1', h: 60 },
  gemslime: { v: 'slime0', h: 42 }, imp: { v: 'cultist3', h: 52 }, fgolem: { v: 'knight6', h: 66 }, book: { v: 'wraith8', h: 48 },
  shadow: { v: 'cultist6', h: 52 }, eye: { v: 'slime9', h: 46 }, mimic: { v: 'slime5', h: 44 }, goldrat: { a: 'spider', h: 30, gold: true },
};
const BOSS_ART = {};
for (const k of ['weaver', 'rooteater', 'prism', 'siren', 'lich', 'ashsmith', 'eye', 'crimson', 'archon', 'lord']) BOSS_ART[k] = { b: k };
for (const k of ['m_brood', 'm_blight', 'm_shard', 'm_drowned', 'm_execut', 'm_slag', 'm_mirror', 'm_inquis', 'm_herald', 'm_vessel']) BOSS_ART[k] = { b: k };
for (const b in ART_META.banim) BOSS_ART[b].ba = b;
// Атлас боса важить ~25 МБ у пам'яті, тому тримаємо лише поточний поверх і наступний
function ensureBossArt(floor) {
  const need = {};
  for (const n of [floor, floor + 1]) { const k = n % 10 === 0 ? BOSS_ORDER[bossIndex(n)] : isMiniFloor(n) ? miniFor(n).k : ''; if (ART_META.banim[k]) need['ba_' + k] = 1; }
  for (const k in ART.img) if (k.startsWith('ba_') && !need[k]) { ART.img[k].src = ''; delete ART.img[k]; }
  for (const k in need) {
    if (ART.img[k] || (ART.wait || (ART.wait = {}))[k]) continue;
    ART.wait[k] = 1; const im = new Image();
    im.onload = () => { delete ART.wait[k]; if (isNeeded(k)) ART.img[k] = im; }; im.onerror = () => { delete ART.wait[k]; };
    im.src = 'v2/' + k + '.webp';
  }
  ART.need = need;
}
const isNeeded = k => !!(ART.need && ART.need[k]);
const isAnimBoss = art => !!(art.ba && ART.img['ba_' + art.ba]);
// Розмір на екрані: монстр ≤ 86 < міні-бос 135 < бос 195 < Владика 215 (корінь із площі кадру)
const BOSS_SIZE = { mini: 135, main: 195, lord: 215 };
function bossSc(art, mini) {
  const f = isAnimBoss(art) ? bossAnimFrames(art, 'front', 'idle')[0] : mobFrames(art)[0];
  return (mini ? BOSS_SIZE.mini : art.b === 'lord' ? BOSS_SIZE.lord : BOSS_SIZE.main) / Math.sqrt(f[2] * f[3]);
}
function mobFrames(art, anim) {
  const M2 = ART_META.mobs;
  if (art.b) return ART_META.bosses['boss.' + art.b];
  if (art.v) return M2['v.' + art.v];
  return M2[art.a + '.' + anim] || M2[art.a + '.idle'];
}
function mobImg(art) { return art.ba && ART.img['ba_' + art.ba] ? ART.img['ba_' + art.ba] : art.b ? ART.img.bosses : ART.img.mobs; }
function mobHeight(art) {
  const f = mobFrames(art, 'idle'); return f ? f[0][3] : 60;
}

// ---------- Ефекти (снаряди, удари, вибухи) ----------
const HERO_FX = {
  wanderer: { proj: 'fx0_0', hit: 'fx0_1', big: 'fx0_2', rot: true },
  witch: { proj: 'fx1_0', hit: 'fx1_1', big: 'fx1_2', spin: false },
  warden: { proj: 'fx2_0', hit: 'fx2_2', big: 'fx2_1', rot: true },
  shade: { proj: 'fx3_0', hit: 'fx3_1', big: 'fx3_2', spin: true },
};
function propFrame(name) { const f = ART_META.props[name]; return f && f[0]; }
// Спрайт з атласу пропсів із якорем по центру (ефекти) або по низу (предмети)
function drawProp(name, x, y, sc, rot = 0, alpha = 1, flip = false) {
  const f = propFrame(name), im = ART.img.props; if (!f || !im) return;
  if (!rot) return drawFrame(im, f, x, y, sc, flip, alpha);
  const [fx, fy, w, h, ox, oy] = f;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (flip) ctx.scale(1, -1);
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(im, fx, fy, w, h, ox * sc, oy * sc, w * sc, h * sc);
  ctx.restore();
}
function uiIcon(name) { return ART_META.ui[name]; }
function uiIconStyle(name, px) {
  const f = ART_META.ui[name]; if (!f) return '';
  const sc = px / Math.max(f[2], f[3]);
  return `background-image:url(v2/ui.webp);background-size:${1024 * sc}px auto;background-position:-${f[0] * sc}px -${f[1] * sc}px;width:${f[2] * sc}px;height:${f[3] * sc}px`;
}

function drawUiIcon(name, x, y, size) {
  const f = ART_META.ui[name], im = ART.img.ui; if (!f || !im) return false;
  const k = size / Math.max(f[2], f[3]);
  ctx.drawImage(im, f[0], f[1], f[2], f[3], x - f[2] * k / 2, y - f[3] * k / 2, f[2] * k, f[3] * k);
  return true;
}
const BUFF_ICON = { rage: 'pot_red', haste: 'pot_blue', shield: 'pot_purple', bomb: 'sk_w3' };

// ---------- Повні анімації босів (4 види: front/back/q/side) ----------
function bossAnimFrames(art, view, anim) {
  const B = ART_META.banim[art.ba];
  return B[view + '.' + anim] || (view === 'q' && B['side.' + anim]) || (anim === 'rage' && B[view === 'q' && !B['q.idle'] ? 'side.special' : view + '.special']) || B['front.' + anim] || B['front.idle'];
}
function bossPick(e, T) {
  const art = enemyArt(e), hasQ = !!ART_META.banim[art.ba]['q.idle'];
  const lookP = Math.abs(P.y - e.y) > Math.abs(P.x - e.x) * (hasQ ? 1.2 : 0.8) ? (P.y > e.y ? 'front' : 'back') : 'q';
  const flipP = P.x < e.x;
  const pick = (view, anim, k, flip) => { const fr = bossAnimFrames(art, view, anim); return [fr[Math.min(fr.length - 1, Math.max(0, (k * fr.length) | 0))], view === 'q' || view === 'side' ? flip : false]; };
  const a = e.anim;
  if (a && a.t < a.d) return pick(lookP, a.k, a.t / a.d, flipP);
  if (e.hurtT > 0) return pick(lookP, 'hurt', 1 - e.hurtT / 0.35, flipP);
  if (e.mvT > 0) {
    const mx = e.mvx || 0, my = e.mvy || 0;
    const view = Math.abs(my) > Math.abs(mx) * (hasQ ? 1.2 : 0.8) ? (my > 0 ? 'front' : 'back') : 'side';
    return pick(view, 'move', (T * 1.4 + e.bob * 0.1) % 1, mx < 0);
  }
  return pick(hasQ ? 'q' : lookP, 'idle', (T * 0.9) % 1, flipP);
}
// Кадри чистих ефектів (вибухи, сплески), намальовані на аркушах босів
function bossFxFrames(e) { const art = e && e.boss && enemyArt(e); return art && isAnimBoss(art) ? ART_META.banim[art.ba].fx : null; }
