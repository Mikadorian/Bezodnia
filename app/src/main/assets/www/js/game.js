'use strict';
// ===== Ядро гри: сутності, бій, рендер =====

let cv, ctx, W = 0, H = 0, DPR = 1, S = 1;
const lightC = document.createElement('canvas');
const lctx = lightC.getContext('2d');

const G = { state: 'boot', t: 0, slow: 1, dying: 0, fade: 0, fadeDir: 0, fadeCb: null, pendingLv: 0, menuT: 0, god: false, hudT: 0, mmT: 0 };
let M = null, P = null, R = null;
let E = [], PB = [], EB = [], PK = [], PT = [], NUM = [], FX = [];
let FF = null, ffTile = -1, explored = null;
const cam = { x: 0, y: 0 };
let shakeA = 0;
const input = { jx: 0, jy: 0, keys: {} };

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const d2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;

function solidAt(x, y) {
  const i = Math.floor(x / TILE), j = Math.floor(y / TILE);
  if (i < 0 || j < 0 || i >= MW || j >= MH) return true;
  const v = M.t[j * MW + i]; return v === 0 || v === 4 || v === 5;
}
function wallAt(x, y) {
  const i = Math.floor(x / TILE), j = Math.floor(y / TILE);
  if (i < 0 || j < 0 || i >= MW || j >= MH) return true;
  const v = M.t[j * MW + i]; return v === 0 || v === 5;
}
function tileAt(x, y) {
  const i = Math.floor(x / TILE), j = Math.floor(y / TILE);
  if (i < 0 || j < 0 || i >= MW || j >= MH) return 0;
  return M.t[j * MW + i];
}

function collides(x, y, r, fly) {
  r *= 0.8; const f = fly ? wallAt : solidAt;
  return f(x - r, y - r) || f(x + r, y - r) || f(x - r, y + r) || f(x + r, y + r);
}

function moveEnt(e, dx, dy) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8));
  const sx = dx / steps, sy = dy / steps; let hit = false; const fly = e.d && e.d.fly;
  for (let i = 0; i < steps; i++) {
    if (!collides(e.x + sx, e.y, e.r, fly)) e.x += sx; else hit = true;
    if (!collides(e.x, e.y + sy, e.r, fly)) e.y += sy; else hit = true;
  }
  return hit;
}

function los(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12);
  for (let i = 1; i < n; i++) if (wallAt(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
// квадрат відстані від точки до відрізка
function segD2(ax, ay, bx, by, x, y) {
  const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy, k = l ? clamp(((x - ax) * vx + (y - ay) * vy) / l, 0, 1) : 0;
  return d2(ax + vx * k, ay + vy * k, x, y);
}
function randomFloorNear(x, y, minD, maxD) {
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * Math.PI * 2, d = rand(minD, maxD);
    const nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d;
    if (!collides(nx, ny, 16)) return { x: nx, y: ny };
  }
  return null;
}

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = cv.width = Math.floor(innerWidth * DPR);
  H = cv.height = Math.floor(innerHeight * DPR);
  S = Math.min(W, H) / (11.5 * TILE);
  lightC.width = Math.ceil(W / 2); lightC.height = Math.ceil(H / 2);
}

// ================== Забіг ==================
function newPlayer(heroId) {
  const h = HEROES[heroId], m = Save.meta, mv = k => m[k] || 0;
  const p = {
    x: 0, y: 0, r: 12, face: 1, hero: heroId, color: h.bullet, aimA: 0,
    maxHp: h.hp + mv('hp') * 10, dmgMul: 1 + mv('dmg') * 0.06 + (h.dmgB || 0), rateMul: 1 + mv('rate') * 0.05,
    speedMul: (h.spd || 1) + mv('spd') * 0.04, baseDmg: 10, baseRate: 0.42, bspMul: 1, rangeMul: 1, bulletSize: 1,
    projectiles: 1, pierce: mv('tpierce'), crit: 0.05 + (h.crit || 0) + mv('crit') * 0.03, critMul: 2 + mv('critdmg') * 0.2,
    armor: (h.armor || 0) + mv('tarmor'), regen: mv('tregen') * 0.3, leech: 0,
    magnetMul: 1 + mv('magnet') * 0.2, bounce: 0, burn: h.burn || 0, frost: 0, chain: 0, orbit: 0, nova: 0,
    dashCdMul: h.dashCd || 1, coinMul: 1 + mv('gold') * 0.1, xpMul: 1 + mv('xp') * 0.08, execute: 0, thorns: mv('tthorns') ? 1 : 0, berserk: 0, twin: 0,
    revives: mv('revive'), rerolls: mv('reroll') + 1, level: 1, xp: 0, perks: {},
    fireT: 0, shots: 0, dashT: 0, dashCd: 0, dashX: 0, dashY: 0, inv: 0, shield: 0, buffs: {}, walk: 0, orbitA: 0,
    gear: startGear(heroId), bag: [], newItems: 0, shieldEvery: 0,
  };
  p.hp = p.maxHp;
  applyGear(p);
  p.hp = p.maxHp;
  return p;
}

// Складність: у скільки разів більше ворогів і наскільки вони сильніші.
// Досвід і дрібна здобич з одного ворога зменшені, щоб подвоєна кількість не розкормила героя.
const DIFF = { count: 2, hp: 2.4, dmg: 2.3, bossHp: 2.6, bossDmg: 2.3, miniHp: 2, miniDmg: 1.9, drop: 0.6 };
// Безодня міцнішає разом із героєм: рахуємо його реальну силу й живучість і піднімаємо ворогів слідом.
// Степінь менший за 1, тож прокачка все одно вигідна, але бої лишаються боями.
function heroPower() {
  if (!P) return { hp: 1, dmg: 1, bhp: 1, bdmg: 1 };
  const w = WEAPONS[P.wtype], n = P.projectiles + w.proj;
  const dps = P.baseDmg * P.dmgMul * P.rateMul * w.rate / P.baseRate * (1 + (n - 1) * 0.6) * (P.twin ? 1.2 : 1) * (1 + P.crit * (P.critMul - 1)) * (1 + P.chain * 1.5 + P.burn * 0.5 + P.orbit * 0.12);
  const heal = P.leech * dps * 0.7 + P.regen, ehp = P.maxHp / Math.max(0.3, 1 - P.armor * 0.06) * (1 + heal * 8 / P.maxHp);
  const a = Math.max(1, dps / 25), b = Math.max(1, ehp / 110);
  return { hp: Math.pow(a, 0.52), bhp: Math.pow(a, 0.64), dmg: Math.pow(b, 0.55), bdmg: Math.pow(b, 0.5) };
}
const xpNeed = lv => Math.floor(5 + lv * 5 + lv * lv * 0.6);

function holidayFlags() {
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  G.party = m === 11 && day === 18;
  G.snow = (m === 11 && day >= 20) || (m === 0 && day <= 7);
}
function startRun() {
  const heroId = Save.hero;
  P = newPlayer(heroId);
  R = { floor: 0, kills: 0, time: 0, coins: (Save.meta.gold || 0) * 15, souls: 0, dmg: 0, bosses: 0, hero: heroId, combo: 0, comboT: 0, items: 0 };
  Save.stats.runs++; persist();
  UI.clearToasts();
  holidayFlags();
  if (G.party) { setTimeout(() => UI.toast(T('party'), '#ffd23f', 4000), 1500); unlockAch('party'); }
  G.pendingLv = 0; G.slow = 1; G.dying = 0;
  G.state = 'play';
  loadFloor(1);
  UI.enterGame();
  if (Save.meta.epic) {
    const ep = PERKS.filter(pk => pk.rar === 2);
    const pk = ep[(Math.random() * ep.length) | 0]; applyPerk(pk);
    setTimeout(() => UI.toast(T('legacy', L(pk.name)), RARITY[2].c, 2600), 1200);
  }
  if (!Save.tutorial) {
    setTimeout(() => UI.toast(T('tut1'), '#c9b8ff', 3200), 900);
    setTimeout(() => UI.toast(T('tut2'), '#c9b8ff', 3600), 4400);
    setTimeout(() => UI.toast(T('tut3'), '#c9b8ff', 3200), 8400);
    Save.tutorial = true; persist();
  }
}

function continueRun() {
  const r = Save.run; if (!r) return startRun();
  P = r.P; R = r.R;
  applyGear(P);
  G.pendingLv = 0; G.slow = 1; G.dying = 0;
  UI.clearToasts();
  G.state = 'play';
  loadFloor(R.floor);
  UI.enterGame();
}

// Збереження забігу (чекпоінт)
function saveRun() {
  if (!P || !R || G.state === 'dead' || G.state === 'dying') return;
  try { Save.run = JSON.parse(JSON.stringify({ P, R, v: 3 })); persist(); } catch (e) { }
}
function clearRun() { Save.run = null; persist(); }

function loadFloor(n) {
  R.floor = n; R.hitFloor = false; R.ft = 0;
  const boss = isBossFloor(n);
  ensureBossArt(n);
  const scroll = !boss && Save.lore < LORE.scrolls.length && (n === 1 || Math.random() < 0.55);
  M = genMap(n, boss, { extraChest: !!Save.meta.treasure, scroll, secretScroll: (Save.secretLore || 0) < LORE.secrets.length && Math.random() < 0.6 });
  E = []; PB = []; EB = []; PK = []; PT = []; NUM = []; FX = [];
  P.x = M.start.x; P.y = M.start.y; cam.x = P.x; cam.y = P.y; P.slowT = 0;
  if (P.shieldEvery >= 1) { P.shield = Math.max(P.shield || 0, 3); P.buffs.shield = 1; }
  explored = new Uint8Array(MW * MH); ffTile = -1;
  if (boss) spawnBoss(n);
  else { spawnEnemies(n); if (isMiniFloor(n)) spawnMini(n); }
  if (n > Save.stats.bestFloor) { Save.stats.bestFloor = n; }
  Save.biomes[M.biome.id] = 1;
  if (n >= 10 && R.time < 480) unlockAch('swift');
  const bi = biomeIndex(n);
  const mn = mapName(n);
  const mk = LORE.marks[M.biome.id];
  if (!boss) UI.floorBanner(n, mn ? L(mn) : L(M.biome.name), false, n % 10 === 1 ? L(M.biome.name) + ' · ' + L(LORE.zones[bi]) : isMiniFloor(n) ? L(miniFor(n).name) : mk ? L(mk[(n * 7 + R.kills) % mk.length]) : '');
  Sound.music(boss ? 'boss' : 'calm');
  Sound.amb((BIOME_SND[M.biome.id] || BIOME_SND.thresholds)[0]);
  UI.setBoss(null);
  checkAch();
  saveRun();
  const fight = () => { if (G.noCine) UI.floorBanner(n, L(bossFor(n).name), true, L(LORE.bossIntro[bossIndex(n)])); else bossCinematic(n); };
  // перед головним босом — лотерея навичок (раз на поверх, навіть якщо забіг перезапущено)
  if (boss) { if (G.noLotto || R.lotto === n) fight(); else UI.openLottery(n, fight); }
}

function spawnEnemies(n) {
  const fauna = M.biome.fauna;
  if (n >= 2 && Math.random() < 0.06) {
    const room = M.rooms[1 + ((Math.random() * (M.rooms.length - 1)) | 0)];
    if (room) { const x = (room.x + room.w / 2) * TILE, y = (room.y + room.h / 2) * TILE; if (!collides(x, y, 12)) { const g = makeEnemy('goldrat', x, y, false); g.ttl = 30; E.push(g); } }
  }
  const elitesBonus = n % 10 === 5 ? 0.12 : 0;
  M.rooms.forEach((room, i) => {
    if (i === 0) return;
    const cnt = DIFF.count * Math.min(14, 2 + Math.floor(n * 0.11) + Math.floor(Math.random() * 3) + (room.w * room.h > 60 ? 1 : 0));
    for (let k = 0; k < cnt; k++) {
      const x = (room.x + 1 + Math.random() * (room.w - 2)) * TILE, y = (room.y + 1 + Math.random() * (room.h - 2)) * TILE;
      const type = weighted(fauna), d = ENEMIES[type];
      if (collides(x, y, 14, d.fly)) continue;
      const elite = n >= 2 && Math.random() < DIFF.drop * Math.min(0.3, 0.04 + n * 0.0028 + elitesBonus);
      E.push(makeEnemy(type, x, y, elite));
      if (d.pack) for (let q = 1; q < d.pack; q++) { const px = x + rand(-26, 26), py = y + rand(-26, 26); if (!collides(px, py, 12, d.fly)) E.push(makeEnemy(type, px, py, false)); }
      if (d.pack) k += d.pack - 1;
    }
  });
}

function makeEnemy(type, x, y, elite) {
  const hw = heroPower();
  const d = ENEMIES[type];
  const f = R.floor - 1, fs = 1 + f * 0.15 + f * f * 0.0009, ds = 1 + f * 0.07 + f * f * 0.0003, ss = 1 + Math.min(0.3, f * 0.004);
  const e = {
    type, d, x, y, elite, r: d.r * (elite ? 1.3 : 1) * (d.scale || 1),
    hp: d.hp * fs * (elite ? 3 : 1) * (d.flee ? 1 : DIFF.hp * hw.hp), dmg: d.dmg * ds * (elite ? 1.35 : 1) * DIFF.dmg * hw.dmg, spd: d.spd * ss * rand(0.88, 1.12),
    sc: 3 * (d.scale || 1) * (elite ? 1.3 : 1), spr: d.spr,
    aggro: false, cd: rand(0.5, 2), flash: 0, hitCd: 0, slow: 0, burnT: 0, burnD: 0, burnTick: 0, kx: 0, ky: 0,
    st: '', stT: 0, shots: 0, face: 1, bob: Math.random() * 6, wx: 0, wy: 0, wt: 0, dead: false,
  };
  e.maxHp = e.hp;
  return e;
}

function spawnMini(n) {
  const def = miniFor(n), lvl = Math.floor(n / 10);
  // найбільша кімната, далеко від старту
  let best = null, bs = -1;
  for (const r of M.rooms.slice(1)) { const c = { x: (r.x + r.w / 2) * TILE, y: (r.y + r.h / 2) * TILE }; const sc = r.w * r.h + Math.hypot(c.x - M.start.x, c.y - M.start.y) / TILE; if (sc > bs && !collides(c.x, c.y, 29)) { bs = sc; best = c; } }
  if (!best) return;
  const e = {
    type: 'boss', boss: true, mini: true, def, bi: 0, d: { col: def.col, xp: 20, fly: !!def.fly }, name: def.name, x: best.x, y: best.y,
    r: 29, sc: 4, hp: DIFF.miniHp * heroPower().bhp * 260 * (1 + lvl * 0.8), dmg: DIFF.miniDmg * heroPower().bdmg * 11 * (1 + lvl * 0.4), spd: def.spd,
    aggro: false, cd: 0, cds: {}, busy: null, flash: 0, hitCd: 0, slow: 0, burnT: 0, burnD: 0, burnTick: 0, kx: 0, ky: 0,
    st: '', stT: 0, face: 1, bob: 0, z: 0, ang: 0, dead: false, phase2: false,
  };
  for (const k in def.pats) e.cds[k] = rand(1, def.pats[k]);
  e.maxHp = e.hp;
  E.push(e);
  M.stairsOpen = false;
  setTimeout(() => { if (G.state === 'play' && R.floor === n) UI.toast(T('mini_warn', L(def.name)), def.col, 3000); }, 1800);
}
function spawnBoss(n) {
  const def = bossFor(n), bi = bossIndex(n), lvl = Math.floor(n / 10) - 1;
  const c = M.rooms[1];
  const e = {
    type: 'boss', boss: true, def, bi, d: { col: def.col, xp: 40, fly: !!def.fly }, name: def.name, x: (c.x + c.w / 2) * TILE, y: (c.y + 6) * TILE,
    r: BOSS_ORDER[bi] === 'lord' ? 48 : 42, sc: def.scale, spr: def.spr, hp: DIFF.bossHp * heroPower().bhp * 700 * (1 + lvl * 0.75) * (def.hpMul || 1), dmg: DIFF.bossDmg * heroPower().bdmg * 14 * (1 + lvl * 0.42), spd: def.spd,
    aggro: false, cd: 0, cds: {}, busy: null, flash: 0, hitCd: 0, slow: 0, burnT: 0, burnD: 0, burnTick: 0, kx: 0, ky: 0,
    st: '', stT: 0, face: 1, bob: 0, z: 0, ang: 0, dead: false, phase2: false,
  };
  for (const k in def.pats) e.cds[k] = rand(1, def.pats[k]);
  e.maxHp = e.hp;
  E.push(e);
}

// ================== Утиліти бою ==================
function addNum(x, y, txt, col, big) {
  if (!Save.settings.dmgNumbers) return;
  if (NUM.length > 70) NUM.shift();
  NUM.push({ x: x + rand(-6, 6), y: y - 10, txt, col, t: 0, big });
}
function particles(x, y, col, n, spd = 120, life = 0.5, size = 3, glowP = false) {
  for (let i = 0; i < n; i++) {
    if (PT.length > 450) PT.shift();
    const a = Math.random() * Math.PI * 2, s = rand(0.3, 1) * spd;
    PT.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: life * rand(0.6, 1.2), col, size: size * rand(0.6, 1.3), glow: glowP });
  }
}
function shake(a) { if (Save.settings.shake) shakeA = Math.max(shakeA, a); }

function playerDamage() {
  let d = P.baseDmg * P.dmgMul;
  if (P.buffs.rage > 0) d *= 2;
  if (P.berserk) d *= 1 + 0.6 * (1 - P.hp / P.maxHp);
  return d;
}

const HIT_SND = { bolt: 'hit_bolt', orb: 'hit_orb', arrow: 'hit_arrow', blade: 'hit_blade' };
function damageEnemy(e, amount, crit, kx = 0, ky = 0, snd) {
  if (e.dead) return;
  if (!e.boss && P.execute && (e.hp - amount) / e.maxHp < P.execute) amount = e.hp;
  e.hp -= amount; e.flash = 0.09; e.aggro = true;
  if (e.boss && amount > e.maxHp * 0.025 && !(e.hurtCd > G.t)) { e.hurtT = 0.35; e.hurtCd = G.t + 1.6; Sound.at('hurt_' + mobSnd(e)[0], e.x, e.y, 1, 0.72); }
  R.dmg += amount;
  if (!e.boss) { e.kx += kx; e.ky += ky; }
  if (P.leech) { const h = amount * P.leech; P.hp = Math.min(P.maxHp, P.hp + h); }
  addNum(e.x, e.y - e.r, Math.round(amount), crit ? '#ffd23f' : '#ffffff', crit);
  if (P && FX.length < 160) { const hf = HERO_FX[P.hero]; FX.push({ k: 'spr', n: crit ? hf.big : hf.hit, x: e.x + rand(-5, 5), y: e.y - e.r * 0.6, t: 0, life: crit ? 0.32 : 0.22, sz: crit ? 46 : 30, rot: Math.random() * 6.28 }); }
  Sound.at(snd || HIT_SND[WEAPONS[P.wtype].kind] || 'hit', e.x, e.y, snd ? 0.5 : 0.75);
  if (crit) Sound.at('crit', e.x, e.y, 0.7);
  if (e.hp <= 0) killEnemy(e);
  else if (!e.boss && !(e.voT > G.t)) { e.voT = G.t + 0.45; Sound.at('hurt_' + mobSnd(e)[0], e.x, e.y, 0.6, e.elite ? 0.8 : 1); }
}

function killEnemy(e) {
  if (e.dead) return;
  e.dead = true;
  R.kills++; Save.stats.kills++;
  R.combo++; R.comboT = 2.5;
  if (R.combo >= 50) unlockAch('frenzy');
  if (Save.stats.kills === 1 || Save.stats.kills % 50 === 0) checkAch();
  const col = e.d.col || '#ffffff';
  addCorpse(e);
  particles(e.x, e.y, col, e.boss ? 80 : 14, e.boss ? 260 : 140, 0.6, 3);
  particles(e.x, e.y, '#2a0a14', e.boss ? 30 : 6, 80, 0.9, 4);
  Sound.at('die_' + mobSnd(e)[0], e.x, e.y, e.boss ? 1.2 : 0.9, e.boss ? (e.mini ? 0.8 : 0.65) : e.elite ? 0.82 : 1);
  if (e.boss) Sound.at(mobSnd(e)[4], e.x, e.y, 1, 0.8);
  dropPickup('xp', e.x, e.y, e.d.xp * (e.elite ? 3 : 1) * (e.boss ? 1 : DIFF.drop));
  if (Math.random() < 0.35 * DIFF.drop || e.elite) dropPickup('coin', e.x, e.y, Math.ceil(rand(1, 3) * (1 + R.floor * 0.15) * (e.elite ? 3 : 1)));
  if (Math.random() < 0.035 * DIFF.drop) dropPickup('heart', e.x, e.y, 20);
  if (Math.random() < 0.025 * DIFF.drop || e.elite) dropPickup('buff', e.x, e.y, ['rage', 'haste', 'shield', 'bomb'][(Math.random() * 4) | 0]);
  if (e.elite) { dropPickup('soul', e.x, e.y, 1 + (Math.random() < 0.4 ? 1 : 0)); shake(6); if (Math.random() < 0.15) dropPickup('item', e.x, e.y, randomItem(R.floor, luck())); }
  else if (!e.boss && Math.random() < 0.006 * DIFF.drop) dropPickup('item', e.x, e.y, randomItem(R.floor, luck()));
  if (e.d.split) for (let i = 0; i < 2; i++) { const s = makeEnemy(e.d.split, e.x + rand(-10, 10), e.y + rand(-10, 10), false); s.aggro = true; if (e.spr !== 'slime') s.spr = e.spr; E.push(s); }
  if (e.d.explode && !e.exploded) explode(e, false);
  if (e.d.cloud) sporeCloud(e.x, e.y, e.dmg);
  if (e.type === 'goldrat') {
    for (let i = 0; i < 14; i++) dropPickup('coin', e.x, e.y, Math.ceil(3 + R.floor * 0.5));
    for (let i = 0; i < 3; i++) dropPickup('soul', e.x, e.y, 1);
    dropPickup('item', e.x, e.y, randomItem(R.floor + 2, luck() + 2, 1));
    unlockAch('gold_rat'); UI.toast(T('gold_rat_caught'), '#ffd23f', 2200);
  }
  if (e.type === 'mimic') { dropPickup('item', e.x, e.y, randomItem(R.floor + 2, luck() + 2, 2)); for (let i = 0; i < 6; i++) dropPickup('coin', e.x, e.y, Math.ceil(3 + R.floor * 0.5)); }
  if (G.party) for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, sp = rand(80, 200); PT.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, t: 0, life: 0.9, col: ['#ff4a6a', '#ffd23f', '#5aff8a', '#5ab8ff', '#c477ff'][i % 5], size: 3 }); }
  if (e.boss) bossDefeated(e);
}
const luck = () => (Save.meta.luck || 0);

function addCorpse(e) {
  if (!ART.img.mobs) return;
  const art = enemyArt(e), fh = mobHeight(art), bsc = e.boss ? bossSc(art, e.mini) : 0;
  const h = e.boss ? BOSS_SIZE[e.mini ? 'mini' : 'main'] : art.h * (e.elite ? 1.3 : 1) * (e.d.scale && e.type !== 'slimeling' ? e.d.scale : 1);
  FX.push({ k: 'corpse', art, x: e.x, y: e.y + e.r * 0.9, sc: bsc || h / fh, h, flip: isAnimBoss(art) ? !!ART_META.banim[art.ba]['q.death'] && P.x < e.x : art.right ? e.face < 0 : e.face > 0, t: 0, life: isAnimBoss(art) ? 2.4 : e.boss ? 1.1 : art.a ? 0.9 : 0.5 });
}
function sporeCloud(x, y, dmg) {
  FX.push({ k: 'cloud', x, y, r: 62, t: 0, life: 3, dmg: dmg * 0.35, tick: 0 });
  particles(x, y, '#a07ad0', 16, 90, 0.8, 4); Sound.at('spores', x, y, 0.9);
}
function explode(e, hurtPlayer = true) {
  e.exploded = true;
  const R0 = 78;
  FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: R0, t: 0, life: 0.35, col: '#ff9a3a' });
  particles(e.x, e.y, '#ffb347', 30, 240, 0.5, 4, true);
  particles(e.x, e.y, '#3a2a20', 16, 120, 0.9, 5);
  Sound.at('boom', e.x, e.y); Sound.at('fire', e.x, e.y, 0.7); shake(10);
  if (hurtPlayer && d2(P.x, P.y, e.x, e.y) < (R0 + P.r) ** 2) hurtPlayerFn(e.dmg, null);
  if (!e.dead) { e.dead = true; R.kills++; Save.stats.kills++; dropPickup('xp', e.x, e.y, e.d.xp * DIFF.drop); }
}

function hurtPlayerFn(dmg, src) {
  if (P.inv > 0 || G.god || G.state !== 'play') return;
  if (P.shield > 0) {
    P.shield--; P.inv = 0.5; Sound.play(P.shield <= 0 ? 'shield_break' : 'shield');
    FX.push({ k: 'ring', x: P.x, y: P.y, r: 10, max: 50, t: 0, life: 0.3, col: '#6ad8ff' });
    if (P.shield <= 0) delete P.buffs.shield;
    return;
  }
  dmg = Math.min(dmg * Math.max(0.3, 1 - P.armor * 0.06), P.maxHp * 0.55); // з повного здоров'я один удар не вбиває
  P.hp -= dmg; P.inv = 0.6; P.hurtT = 0.3; R.combo = 0; R.hitFloor = true; G.lastHit = src ? (src.boss ? 'boss' : src.type) : 'bullet';
  if (src && src.d && src.d.chill) { P.slowT = 1.2; Sound.play('ice'); }
  if (src && !src.boss) Sound.play(mobSnd(src)[1]);
  addNum(P.x, P.y - 20, Math.round(dmg), '#ff4a5a', true);
  shake(9); vibrate(45); Sound.play('hurt', { v: 0.8 }); Sound.play('hurt_' + HERO_VOICE[P.hero]); UI.hurtFlash();
  particles(P.x, P.y, '#c01830', 10, 130, 0.5, 3);
  if (src && P.thorns && !src.dead) damageEnemy(src, playerDamage() * P.thorns, false);
  if (P.hp <= 0) {
    if (P.revives > 0) {
      P.revives--; P.hp = P.maxHp * 0.5; P.inv = 2.5;
      novaBlast(220, playerDamage() * 6, '#ffcf5a');
      UI.toast(T('second_life'), '#ffcf5a'); Sound.play('revive');
    } else startDying();
  }
}

function novaBlast(radius, dmg, col) {
  if (M.secret && d2((M.secret.ex + 0.5) * TILE, (M.secret.ey + 0.5) * TILE, P.x, P.y) < radius * radius) knockWall(3);
  FX.push({ k: 'ring', x: P.x, y: P.y, r: 10, max: radius, t: 0, life: 0.4, col }); Sound.play('nova');
  particles(P.x, P.y, col, 26, radius * 1.4, 0.4, 3, true);
  for (const e of E) {
    if (e.dead) continue;
    const dd = Math.hypot(e.x - P.x, e.y - P.y);
    if (dd < radius + e.r) damageEnemy(e, dmg, false, (e.x - P.x) / (dd || 1) * 260, (e.y - P.y) / (dd || 1) * 260);
  }
  for (const b of EB) if (d2(b.x, b.y, P.x, P.y) < radius * radius) b.dead = true;
}

function chainLightning(from, dmg) {
  let cur = from; const hit = new Set([from]); const pts = [{ x: from.x, y: from.y }];
  for (let k = 0; k < 3; k++) {
    let best = null, bd = 200 * 200;
    for (const e of E) { if (e.dead || hit.has(e)) continue; const dd = d2(e.x, e.y, cur.x, cur.y); if (dd < bd) { bd = dd; best = e; } }
    if (!best) break;
    hit.add(best); pts.push({ x: best.x, y: best.y }); damageEnemy(best, dmg, false); cur = best;
  }
  if (pts.length > 1) { FX.push({ k: 'bolt', pts, t: 0, life: 0.18 }); Sound.play('zap'); }
}

function dropPickup(kind, x, y, v) {
  if (PK.length > 250) {
    const i = PK.findIndex(p => p.kind === 'xp'); if (i >= 0) { const o = PK[i]; PK.splice(i, 1); const near = PK.find(p => p.kind === 'xp'); if (near) near.v += o.v; }
  }
  const a = Math.random() * Math.PI * 2, s = rand(40, 120);
  PK.push({ kind, x, y, v, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, mag: false });
}

function bossDefeated(e) {
  if (e.mini) {
    for (let i = 0; i < 3 + Math.floor(R.floor / 10); i++) dropPickup('soul', e.x + rand(-20, 20), e.y + rand(-20, 20), 1);
    for (let i = 0; i < 5; i++) dropPickup('coin', e.x, e.y, Math.ceil(4 + R.floor * 0.5));
    dropPickup('heart', e.x, e.y, 30);
    dropPickup('item', e.x, e.y, randomItem(R.floor + 1, luck() + 1, 1));
    M.stairsOpen = true; UI.setBoss(null);
    shake(12); vibrate(120); Sound.play('boom'); Save.beasts = Save.beasts || {}; if (!Save.beasts[e.def.k]) { Save.beasts[e.def.k] = 1; setTimeout(() => UI.toast(T('beast_new'), '#f2e2b0', 2600), 1500); }
    FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: 260, t: 0, life: 0.6, col: e.d.col });
    UI.toast(L(e.name) + ' ' + L(e.def.won) + '! ' + T('stairs_open'), '#ffcf5a', 3000);
    Save.stats.minis = (Save.stats.minis || 0) + 1; persist();
    return;
  }
  R.bosses++; Save.stats.bosses++;
  for (let i = 0; i < 8 + Math.floor(R.floor / 3); i++) dropPickup('soul', e.x + rand(-20, 20), e.y + rand(-20, 20), 1);
  for (let i = 0; i < 8; i++) dropPickup('coin', e.x, e.y, Math.ceil(5 + R.floor * 0.6));
  dropPickup('heart', e.x, e.y, 40);
  dropPickup('item', e.x, e.y, randomItem(R.floor + 2, luck() + 2, 2));
  M.stairsOpen = true;
  M.chests.push({ x: e.x, y: e.y + 50, open: false, boss: true });
  for (const o of E) if (!o.dead && !o.boss) { killEnemy(o); }
  EB = [];
  shake(18); vibrate(200); Sound.play('boom'); setTimeout(() => Sound.play('bell'), 900);
  { const bk = BOSS_ORDER[e.bi]; Save.beasts = Save.beasts || {}; if (!Save.beasts[bk]) { Save.beasts[bk] = 1; setTimeout(() => UI.toast(T('beast_new'), '#f2e2b0', 2600), 5600); } }
  FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: 400, t: 0, life: 0.8, col: e.d.col });
  UI.setBoss(null);
  UI.toast(L(e.name) + ' ' + L(e.def.won) + '!', '#ffcf5a', 3000);
  setTimeout(() => UI.toast(L(LORE.bossDeath[e.bi]), '#e8dcff', 4200), 1200);
  if (!R.hitFloor) unlockAch('untouched');
  checkAch();
  Sound.music('calm');
  if (R.floor === 100) {
    Save.stats.wins = (Save.stats.wins || 0) + 1; persist(); checkAch();
    if ((Save.secretLore || 0) >= LORE.secrets.length) unlockAch('true_end');
    R.victoryAt = R.time + 3.5; M.stairsOpen = false;
  }
}

// ================== Досягнення ==================
function unlockAch(id) {
  if (Save.ach[id]) return;
  const a = ACH.find(x => x.id === id); if (!a) return;
  Save.ach[id] = Date.now(); Save.souls += a.r; persist();
  UI.achToast(a); Sound.play('level');
}
function checkAch() {
  for (const a of ACH) if (!Save.ach[a.id] && a.goal) { const [v, g] = a.goal(); if (v >= g) unlockAch(a.id); }
}
function checkArmed() {
  if (P && SLOTS.every(sl => P.gear[sl] && P.gear[sl].tier >= 4)) unlockAch('armed');
}

// ================== Рівні й навички ==================
function gainXp(v) {
  P.xp += v * P.xpMul;
  while (P.xp >= xpNeed(P.level)) {
    P.xp -= xpNeed(P.level); P.level++; G.pendingLv++;
    if (P.level > Save.stats.bestLevel) Save.stats.bestLevel = P.level;
  }
}

function rollPerks(n, luck = 0) {
  const avail = PERKS.filter(pk => (P.perks[pk.id] || 0) < pk.max);
  const out = [];
  while (out.length < n && avail.length) {
    const weights = avail.map(pk => RARITY[pk.rar].w * (pk.rar >= 2 ? 1 + luck : 1));
    let r = Math.random() * weights.reduce((a, b) => a + b, 0), idx = 0;
    for (; idx < avail.length; idx++) { r -= weights[idx]; if (r <= 0) break; }
    idx = Math.min(idx, avail.length - 1);
    out.push(avail[idx]); avail.splice(idx, 1);
  }
  return out;
}
function applyPerk(pk) {
  pk.apply(P); P.perks[pk.id] = (P.perks[pk.id] || 0) + 1;
  Sound.play('pick');
}

function checkLevelUps() {
  if (G.state === 'play' && G.pendingLv > 0) {
    G.pendingLv--;
    Sound.play('level'); vibrate(30); P.lvlT = 0.9;
    particles(P.x, P.y, '#7ae8ff', 30, 200, 0.6, 3, true);
    UI.openChoice(T('level_title', P.level), rollPerks(3, luck() * 0.4), 0);
  }
}

// ================== Оновлення ==================
function update(dt) {
  R.time += dt; R.ft = (R.ft || 0) + dt; Save.stats.playTime += dt;
  G.t += dt;
  if (R.comboT > 0) { R.comboT -= dt; if (R.comboT <= 0) R.combo = 0; }
  updatePlayer(dt);
  updateFlowField();
  updateFire(dt);
  updateOrbit(dt);
  updateEnemies(dt);
  updateBullets(dt);
  updatePickups(dt);
  updateObjects(dt);
  updateFx(dt);
  // біля боса камера трохи зсувається до нього, щоб він був видний цілком
  const cb = (M.boss || isMiniFloor(R.floor)) && E.find(e => e.boss && !e.dead && e.aggro);
  let ox = 0, oy = 0;
  if (cb) { const bx = cb.x - P.x, by = cb.y - (cb.mini ? 60 : 110) - P.y, l = Math.hypot(bx, by); if (l < 420) { ox = clamp(bx * 0.4, -60, 60); oy = clamp(by * 0.5, -130, 90); } }
  G.camOx = (G.camOx || 0) + (ox - (G.camOx || 0)) * Math.min(1, dt * 2.5); G.camOy = (G.camOy || 0) + (oy - (G.camOy || 0)) * Math.min(1, dt * 2.5);
  cam.x += (P.x + G.camOx - cam.x) * Math.min(1, dt * 8);
  cam.y += (P.y + G.camOy - cam.y) * Math.min(1, dt * 8);
  checkLevelUps();
  if (R.victoryAt && R.time >= R.victoryAt && G.state === 'play') { R.victoryAt = 0; G.state = 'victory'; UI.showVictory(); }
}

function updatePlayer(dt) {
  let mx = input.jx, my = input.jy;
  const k = input.keys;
  if (k.ArrowLeft || k.KeyA) mx -= 1; if (k.ArrowRight || k.KeyD) mx += 1;
  if (k.ArrowUp || k.KeyW) my -= 1; if (k.ArrowDown || k.KeyS) my += 1;
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  P.inv -= dt; P.dashCd -= dt; if (P.slowT > 0) P.slowT -= dt;
  for (const k of ['atkT', 'hurtT', 'castT', 'lvlT', 'burnT2']) if (P[k] > 0) P[k] -= dt;
  for (const b in P.buffs) { if (b === 'shield') continue; P.buffs[b] -= dt; if (P.buffs[b] <= 0) delete P.buffs[b]; }
  const tile = tileAt(P.x, P.y + 6);
  const hz = M.biome.hazard;
  const tileSlow = tile === 2 ? (hz && hz.kind === 'quicksand' ? 0.5 : 0.65) : 1;
  const spd = 150 * P.speedMul * (P.buffs.haste > 0 ? 1.35 : 1) * tileSlow * (P.slowT > 0 ? 0.6 : 1);
  if (P.dashT > 0) {
    P.dashT -= dt;
    moveEnt(P, P.dashX * 620 * dt, P.dashY * 620 * dt);
    if (Math.random() < 0.8) PT.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: 0, life: 0.25, col: P.color, size: 6, glow: true });
  } else {
    moveEnt(P, mx * spd * dt, my * spd * dt);
  }
  if (Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1;
  P.moving = ml > 0.1;
  P.idleT = P.moving ? 0 : (P.idleT || 0) + dt;
  // серцебиття, коли здоров'я обмаль
  if (P.hp / P.maxHp < 0.3) { P.beatT = (P.beatT || 0) - dt; if (P.beatT <= 0) { P.beatT = 0.55 + P.hp / P.maxHp * 1.6; Sound.play('heart'); } }
  worldSounds(dt);
  if (P.moving) {
    P.stepT = (P.stepT || 0) - dt * (spd / 150);
    if (P.stepT <= 0 && P.dashT <= 0) { P.stepT = 0.33; Sound.play('step_' + (tile === 2 && !(hz && hz.kind === 'quicksand') ? 'water' : (BIOME_SND[M.biome.id] || BIOME_SND.thresholds)[1]), { v: tile === 2 ? 0.5 : 0.32 }); }
    P.walk += dt * 10;
    P.dir = Math.abs(my) > Math.abs(mx) * 1.1 ? (my < 0 ? 'back' : 'front') : 'side';
    if (tile === 2 && Math.random() < 0.15) particles(P.x, P.y + 10, hz && hz.kind === 'blood' ? '#c01830' : hz && hz.kind === 'quicksand' ? '#8a7040' : '#7ab8e0', 2, 40, 0.3, 2);
  }
  if (tile === 2 && hz && hz.kind === 'blood' && P.dashT <= 0) { P.bleedT = (P.bleedT || 0) + dt; if (P.bleedT > 0.8) { P.bleedT = 0; if (!G.god) { const d = P.maxHp * 0.015 + R.floor * 0.15; P.hp -= d; addNum(P.x, P.y - 20, Math.round(d), '#ff3a4a'); if (P.hp <= 0) hurtPlayerFn(0.01, null); } } }
  if (tile === 3 && P.dashT <= 0) {
    P.lavaT = (P.lavaT || 0) + dt;
    if (P.lavaT > 0.4) { P.lavaT = 0; lavaBurn(); }
  }
  if (P.regen) P.hp = Math.min(P.maxHp, P.hp + P.regen * dt);
  if (input.dash) { input.dash = false; dash(mx, my); }
}
// Далекі звуки локації: вода, вогонь, вітер, шепіт
const WORLD_SND = { thresholds: ['wind', 'step_stone', 'bell'], roots: ['wind', 'roots', 'wings'], crystal: ['crystal', 'wind'], crypts: ['water', 'wave', 'wind'], ossuary: ['hurt_bone', 'souls', 'wind'],
  forge: ['fire', 'metal_slam', 'lava'], whisper: ['souls', 'void', 'wind'], blood: ['blood', 'souls', 'heart'], citadel: ['wind', 'thunder', 'zap'], abyss: ['void', 'souls', 'quake'] };
function worldSounds(dt) {
  G.wsT = (G.wsT == null ? 5 : G.wsT) - dt; if (G.wsT > 0 || M.boss) return;
  G.wsT = rand(7, 16); const l = WORLD_SND[M.biome.id]; if (l) Sound.play(l[(Math.random() * l.length) | 0], { v: 0.22, r: rand(0.7, 0.95), pan: rand(-0.7, 0.7) });
}
function lavaBurn() {
  if (G.god || G.state !== 'play') return;
  const d = P.maxHp * 0.035 + R.floor * 0.3;
  P.hp -= d; R.hitFloor = true; P.burnT2 = 0.6;
  addNum(P.x, P.y - 20, Math.round(d), '#ff8a2a'); particles(P.x, P.y + 8, '#ff7a1a', 6, 80, 0.4, 3, true);
  Sound.play('lava'); Sound.play('hurt_' + HERO_VOICE[P.hero], { v: 0.7 }); vibrate(20);
  if (P.hp <= 0) { if (P.revives > 0) { P.revives--; P.hp = P.maxHp * 0.5; P.inv = 2.5; UI.toast(T('second_life'), '#ffcf5a'); Sound.play('revive'); } else startDying(); }
}

function dash(mx, my) {
  if (P.dashCd > 0 || G.state !== 'play') return;
  let dx = mx, dy = my;
  if (Math.hypot(dx, dy) < 0.1) { dx = P.face; dy = 0; }
  const l = Math.hypot(dx, dy); P.dashX = dx / l; P.dashY = dy / l;
  P.dashT = 0.17; P.inv = Math.max(P.inv, 0.3); P.dashCd = 2.4 * P.dashCdMul;
  Sound.play('dash'); vibrate(15);
  if (P.nova) P.castT = 0.5;
  if (P.nova) novaBlast(100 + P.nova * 30, playerDamage() * (1.2 + P.nova * 0.8), P.color);
}

function updateFlowField() {
  const ti = Math.floor(P.y / TILE) * MW + Math.floor(P.x / TILE);
  if (ti !== ffTile) { ffTile = ti; FF = bfs(M.t, Math.floor(P.x / TILE), Math.floor(P.y / TILE), 45); }
  // карта дослідженого
  const px = Math.floor(P.x / TILE), py = Math.floor(P.y / TILE);
  for (let j = py - 6; j <= py + 6; j++) for (let i = px - 7; i <= px + 7; i++) if (i >= 0 && j >= 0 && i < MW && j < MH) explored[j * MW + i] = 1;
}

function findTarget() {
  let best = null; const rr = WEAPONS[P.wtype].range * P.rangeMul, bd = rr * rr;
  const cands = [];
  for (const e of E) {
    if (e.dead) continue;
    const dd = d2(e.x, e.y, P.x, P.y);
    if (dd < bd) cands.push([dd, e]);
  }
  cands.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < Math.min(6, cands.length); i++) {
    const e = cands[i][1];
    if (los(P.x, P.y, e.x, e.y)) { best = e; break; }
  }
  return best;
}

function updateFire(dt) {
  P.fireT -= dt;
  if (P.fireT > 0 || P.dashT > 0) return;
  const tgt = findTarget();
  if (!tgt) { P.fireT = 0.05; return; }
  const w = WEAPONS[P.wtype];
  const interval = P.baseRate / Math.max(0.25, P.rateMul * w.rate * (P.buffs.haste > 0 ? 1.4 : 1));
  P.fireT = interval;
  P.atkD = P.atkT = Math.min(0.34, interval * 0.95);
  P.shots++;
  const base = Math.atan2(tgt.y - P.y, tgt.x - P.x);
  P.aimA = base;
  if (!P.moving) { const sa = Math.sin(base), ca = Math.cos(base); P.dir = Math.abs(sa) > Math.abs(ca) * 1.1 ? (sa < 0 ? 'back' : 'front') : 'side'; }
  if (Math.cos(base) !== 0) P.face = Math.cos(base) > 0 ? 1 : -1;
  const per = P.projectiles + w.proj;
  const n = per + (P.twin && P.shots % 4 === 0 ? per : 0);
  const spread = w.kind === 'blade' ? 0.22 : 0.16;
  const spd = w.spd * P.bspMul, range = w.range * P.rangeMul;
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * spread;
    const crit = Math.random() < P.crit;
    const dmg = playerDamage() * (crit ? P.critMul : 1);
    PB.push({
      x: P.x + Math.cos(a) * 14, y: P.y + Math.sin(a) * 14, px: P.x, py: P.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, a,
      dmg, crit, r: 5 * P.bulletSize * w.size, life: range / spd * 1.15, pierce: P.pierce + w.pierce, bounce: P.bounce, hit: new Set(),
      splash: w.splash, kind: w.kind,
    });
  }
  Sound.play({ bolt: 'cast_staff', orb: 'cast_orb', arrow: 'cast_bow', blade: 'cast_sickle' }[w.kind] || 'shoot', { v: 0.8 });
}

function updateOrbit(dt) {
  if (!P.orbit) return;
  P.orbitA += dt * 3.2;
  const R0 = 58, dmg = playerDamage() * 0.7;
  for (let i = 0; i < P.orbit; i++) {
    const a = P.orbitA + i * Math.PI * 2 / P.orbit;
    const bx = P.x + Math.cos(a) * R0, by = P.y + Math.sin(a) * R0;
    for (const e of E) {
      if (e.dead || (e.orbCd || 0) > G.t) continue;
      if (d2(bx, by, e.x, e.y) < (e.r + 10) ** 2) { e.orbCd = G.t + 0.45; damageEnemy(e, dmg, false, Math.cos(a) * 120, Math.sin(a) * 120, 'hit_blade'); }
    }
  }
}

function enemyShoot(e, ang, spd, col, dmg) {
  const b = { x: e.x, y: e.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 6, dmg: dmg || e.dmg, life: 4, col: col || '#ff5a3a', src: e };
  EB.push(b); return b;
}

function flowDir(e) {
  const tx = Math.floor(e.x / TILE), ty = Math.floor(e.y / TILE);
  const cur = FF[ty * MW + tx];
  if (cur < 0) return null;
  if (cur <= 1) return null;
  let best = cur, bx = 0, by = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = tx + dx, ny = ty + dy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
    if (dx && dy && (M.t[ty * MW + nx] === 0 || M.t[ny * MW + tx] === 0)) continue;
    const v = FF[ny * MW + nx];
    if (v >= 0 && v < best) { best = v; bx = nx; by = ny; }
  }
  if (best === cur) return null;
  const gx = (bx + 0.5) * TILE - e.x, gy = (by + 0.5) * TILE - e.y; const l = Math.hypot(gx, gy) || 1;
  return [gx / l, gy / l];
}

function updateEnemies(dt) {
  for (const e of E) {
    if (e.dead) continue;
    e.flash -= dt; e.hitCd -= dt; e.cd -= dt; e.bob += dt * 6; if (e.atkT > 0) e.atkT -= dt; if (e.mvT > 0) e.mvT -= dt;
    if (e.slow > 0) e.slow -= dt;
    if (e.burnT > 0) {
      e.burnT -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick = 0.5; damageEnemy(e, e.burnD * 0.5, false, 0, 0, 'burn'); particles(e.x, e.y - 6, '#ff8a2a', 3, 40, 0.4, 2, true); if (e.dead) continue; }
    }
    // відкидання
    if (e.kx || e.ky) {
      if (e.d.phase || e.boss) { e.x += e.kx * dt; e.y += e.ky * dt; } else moveEnt(e, e.kx * dt, e.ky * dt);
      e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
      if (Math.abs(e.kx) < 4) e.kx = 0; if (Math.abs(e.ky) < 4) e.ky = 0;
    }
    const dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1;
    if (!e.aggro) {
      if ((e.boss && !e.mini && dist < 600) || (e.mini && dist < 380 && los(e.x, e.y, P.x, P.y)) || (dist < 330 && (e.d.phase || los(e.x, e.y, P.x, P.y)))) {
        e.aggro = true;
        if (e.boss) { UI.setBoss(e); Sound.play(mobSnd(e)[4]); shake(12); vibrate(150); }
        else if (Math.random() < 0.35) Sound.at('hurt_' + mobSnd(e)[0], e.x, e.y, 0.5, 0.75);
      } else {
        // блукання
        e.wt -= dt;
        if (e.wt <= 0) { e.wt = rand(1, 3); const a = Math.random() * 6.28; e.wx = Math.cos(a) * 0.3; e.wy = Math.sin(a) * 0.3; if (Math.random() < 0.4) e.wx = e.wy = 0; }
        if (!e.boss) { moveEnt(e, e.wx * e.spd * dt, e.wy * e.spd * dt); if (e.wx || e.wy) { e.mvT = 0.15; e.face = e.wx > 0 ? 1 : -1; } }
        continue;
      }
    }
    if (e.boss) { updateBoss(e, dt, dx, dy, dist); continue; }
    if (e.d.flee) {
      if (!e.seen) { e.seen = true; UI.toast(T('gold_rat'), '#ffd23f', 1800); Sound.play('squeak'); }
      e.ttl -= dt;
      if (e.ttl <= 0) { e.dead = true; particles(e.x, e.y, '#ffd23f', 20, 140, 0.6, 3, true); UI.toast(T('gold_rat_gone'), '#c8b070', 1800); Sound.play('laugh', { v: 0.6, r: 1.4 }); continue; }
      const fx = -dx / dist + Math.sin(G.t * 3 + e.bob) * 0.6, fy = -dy / dist + Math.cos(G.t * 2.3 + e.bob) * 0.6;
      if (moveEnt(e, fx * e.spd * dt, fy * e.spd * dt)) { e.bob += 1.7; }
      if (Math.random() < 0.3) PT.push({ x: e.x, y: e.y + 4, vx: 0, vy: -20, t: 0, life: 0.4, col: '#ffd23f', size: 2, glow: true });
      e.face = dx > 0 ? -1 : 1;
      continue;
    }
    const slowM = e.slow > 0 ? 0.5 : 1;
    let mvx = 0, mvy = 0, sp = e.spd * slowM;
    const d = e.d;
    if (d.phase) { mvx = dx / dist; mvy = dy / dist; }
    else {
      const fd = (dist < TILE * 1.5 || los(e.x, e.y, P.x, P.y) || d.fly) ? null : flowDir(e);
      if (fd) { mvx = fd[0]; mvy = fd[1]; } else { mvx = dx / dist; mvy = dy / dist; }
    }
    if (d.erratic) { const w = Math.sin(G.t * 9 + e.bob) * 0.9; const px = -mvy, py = mvx; mvx += px * w; mvy += py * w; }
    // кажани: пікірування → укус → відліт
    if (d.erratic && e.away > 0) { e.away -= dt; mvx = -dx / dist + Math.cos(e.bob) * 0.35; mvy = -dy / dist + Math.sin(e.bob) * 0.35; }
    if (!d.fly && !d.phase && tileAt(e.x, e.y) === 2) sp *= 0.65;
    if (d.ranged) {
      const seen = dist < 380 && los(e.x, e.y, P.x, P.y);
      if (seen && dist < d.ranged.keep) { mvx = -mvx * 0.7; mvy = -mvy * 0.7; }
      else if (seen && dist < d.ranged.keep + 90) { mvx = -dy / dist * 0.5; mvy = dx / dist * 0.5; }
      if (seen && e.cd <= 0) {
        e.cd = d.ranged.cd * rand(0.85, 1.15) * Math.max(0.65, 1 - R.floor * 0.004);
        const a = Math.atan2(dy, dx), sp2 = d.ranged.spread || 1;
        if (d.ranged.radial) { for (let i = 0; i < d.ranged.radial; i++) enemyShoot(e, a + i * Math.PI * 2 / d.ranged.radial, d.ranged.spd, d.ranged.color, e.dmg * 0.8); }
        else for (let i = 0; i < sp2; i++) { const b = enemyShoot(e, a + (i - (sp2 - 1) / 2) * 0.22, d.ranged.spd, d.ranged.color, e.dmg * 0.9); if (d.ranged.slow) b.slow = true; }
        Sound.at(mobSnd(e)[2] || 'bolt_dark', e.x, e.y, 0.8); e.atkT = 0.4;
        e.shots++;
        if (d.teleport && e.shots % 2 === 0) {
          const p = randomFloorNear(P.x, P.y, 140, 240);
          if (p) { particles(e.x, e.y, '#ff4ad2', 14, 120, 0.4, 3, true); e.x = p.x; e.y = p.y; particles(e.x, e.y, '#ff4ad2', 14, 120, 0.4, 3, true); Sound.at('teleport', e.x, e.y, 0.7); }
        }
      }
    }
    if (d.explode) {
      if (e.st === 'fuse') {
        e.stT -= dt; sp = 0; e.flash = (e.stT * 10 | 0) % 2 ? 0.05 : 0;
        if (e.stT <= 0) { explode(e, true); continue; }
      } else if (dist < 46) { e.st = 'fuse'; e.stT = 0.55; Sound.at('fuse', e.x, e.y); }
    }
    if (d.charge) {
      if (e.st === 'wind') { e.stT -= dt; sp = 0; e.ox = rand(-2, 2); if (e.stT <= 0) { e.st = 'charge'; e.stT = 0.55; Sound.at('charge', e.x, e.y); } }
      else if (e.st === 'charge') {
        e.stT -= dt; e.ox = 0;
        if (moveEnt(e, e.cx * 400 * dt, e.cy * 400 * dt)) { e.st = ''; e.cd = 3; shake(5); Sound.at('quake', e.x, e.y, 0.6); particles(e.x, e.y, '#8a7a6a', 10, 100, 0.5, 4); }
        if (e.stT <= 0) { e.st = ''; e.cd = 3.5; }
        sp = 0;
        if (Math.random() < 0.6) particles(e.x, e.y + 10, '#5a5048', 1, 30, 0.5, 4);
      } else if (e.cd <= 0 && dist < 240 && los(e.x, e.y, P.x, P.y)) {
        Sound.at('windup', e.x, e.y); e.st = 'wind'; e.stT = 0.6; e.cx = dx / dist; e.cy = dy / dist;
        FX.push({ k: 'line', x: e.x, y: e.y, x2: e.x + e.cx * 220, y2: e.y + e.cy * 220, t: 0, life: 0.6, col: '#ff4a3a' });
      }
    }
    if (sp > 0) {
      if (d.phase) { e.x += mvx * sp * dt; e.y += mvy * sp * dt; }
      else moveEnt(e, mvx * sp * dt, mvy * sp * dt);
      e.mvT = 0.15;
      if (d.fly && solidAt(e.x, e.y) && !wallAt(e.x, e.y)) e.overVoid = true; else e.overVoid = false;
    }
    if (Math.abs(dx) > 2) e.face = dx > 0 ? 1 : -1;
    if (d.fly && dist < 260 && Math.random() < dt * 0.9 && mobSnd(e)[0] === 'beast') Sound.at('wings', e.x, e.y, 0.5);
    // замах перед ударом впритул
    if (!d.explode && dist < e.r + P.r + 26 && !(e.swT > G.t)) { e.swT = G.t + 1.3; e.atkT = 0.4; Sound.at(mobSnd(e)[1] === 'swing' ? 'swing' : 'windup', e.x, e.y, 0.5, 1.15); }
    if (dist < e.r + P.r && e.hitCd <= 0 && !(d.explode) && e.dmg > 0) { e.hitCd = 0.8; e.atkT = 0.4; hurtPlayerFn(e.dmg, e); if (d.erratic) e.away = rand(0.55, 0.9); }
    // ніхто не залазить на героя: тримаємо відстань, щоб удари й снаряди працювали в обидва боки
    if (e.dead || d.explode) continue;
    const gap = (e.r + P.r) * 0.82, qx = e.x - P.x, qy = e.y - P.y, qd = Math.hypot(qx, qy);
    if (qd < gap && P.dashT <= 0) {
      const a = qd > 0.5 ? Math.atan2(qy, qx) : e.bob, m = Math.min(gap - qd, 260 * dt);
      if (d.phase) { e.x += Math.cos(a) * m; e.y += Math.sin(a) * m; } else if (moveEnt(e, Math.cos(a) * m, Math.sin(a) * m)) moveEnt(e, -Math.sin(a) * m, Math.cos(a) * m);
    }
  }
  // розштовхування
  for (let i = 0; i < E.length; i++) {
    const a = E[i]; if (a.dead || a.boss || a.d.phase) continue;
    for (let j = i + 1; j < E.length; j++) {
      const b = E[j]; if (b.dead || b.boss || b.d.phase) continue;
      const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r;
      if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
      const dd = Math.hypot(dx, dy);
      if (dd < rr && dd > 0.01) {
        const push = (rr - dd) / 2, nx = dx / dd, ny = dy / dd;
        moveEnt(a, -nx * push, -ny * push); moveEnt(b, nx * push, ny * push);
      }
    }
  }
  if (E.length > 200 || (G.t % 2 < 0.02)) E = E.filter(e => !e.dead);
}

function updateBoss(e, dt, dx, dy, dist) {
  const def = e.def, ang = Math.atan2(dy, dx);
  if (e.hurtT > 0) e.hurtT -= dt; if (e.anim) e.anim.t += dt; if (e.mvT > 0) e.mvT -= dt;
  if (!e.phase2 && e.hp < e.maxHp * 0.5) { e.phase2 = true; e.anim = { k: 'rage', t: 0, d: 1.3 }; UI.toast(T('boss_rage'), '#ff5a5a'); Sound.play(mobSnd(e)[4]); Sound.at(mobSnd(e)[3], e.x, e.y); shake(10); }
  const rate = e.phase2 ? 0.7 : 1, slowM = e.slow > 0 ? 0.7 : 1, shot = def.shot;
  const mv = (sp) => { e.mvT = 0.15; e.mvx = dx / dist; e.mvy = dy / dist; if (def.fly) { e.x += dx / dist * sp * dt; e.y += dy / dist * sp * dt; } else moveEnt(e, dx / dist * sp * dt, dy / dist * sp * dt); };
  const b = e.busy;
  if (b) {
    b.t += dt;
    if (b.k === 'jump') {
      const k = Math.min(1, b.t / 0.75);
      e.x = b.x0 + (b.x1 - b.x0) * k; e.y = b.y0 + (b.y1 - b.y0) * k; e.z = Math.sin(k * Math.PI) * 120;
      if (k >= 1) {
        e.busy = null; e.z = 0; shake(14); vibrate(80); Sound.at('quake', e.x, e.y); Sound.at(mobSnd(e)[1], e.x, e.y); bossFx(e, e.x, e.y + 10, 200);
        FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: 110, t: 0, life: 0.4, col: def.col });
        particles(e.x, e.y, def.col, 30, 220, 0.6, 4);
        if (d2(P.x, P.y, e.x, e.y) < (110 + P.r) ** 2) hurtPlayerFn(e.dmg * 1.5, e);
        const n = e.phase2 ? 14 : 10; for (let i = 0; i < n; i++) enemyShoot(e, i * Math.PI * 2 / n, 160, shot, e.dmg * 0.7);
        for (let q = 0; q < 20 && collides(e.x, e.y, e.r * 0.6, def.fly); q++) { e.x += (P.x - e.x) * 0.1; e.y += (P.y - e.y) * 0.1; }
      }
    } else if (b.k === 'wind') { e.ox = rand(-2, 2); if (b.t >= 0.6) { e.busy = { k: 'charge', t: 0, cx: b.cx, cy: b.cy }; e.ox = 0; Sound.at('charge', e.x, e.y); Sound.at(mobSnd(e)[1], e.x, e.y); } }
    else if (b.k === 'charge') {
      const hit = def.fly ? false : moveEnt(e, b.cx * 430 * dt, b.cy * 430 * dt);
      if (def.fly) { e.x += b.cx * 430 * dt; e.y += b.cy * 430 * dt; }
      if (Math.random() < 0.6) particles(e.x, e.y + e.r * 0.6, def.col, 1, 30, 0.5, 4);
      if (hit || b.t > 0.7) { e.busy = null; if (hit) { shake(8); Sound.at('quake', e.x, e.y); for (let i = 0; i < 8; i++) enemyShoot(e, i * Math.PI / 4, 150, shot, e.dmg * 0.6); } }
    } else if (b.k === 'spiral') {
      e.ang += dt * (e.phase2 ? 4.2 : 3.2);
      const tick = (b.t * 10) | 0;
      if (tick !== b.last) { b.last = tick; if (tick % 3 === 0) Sound.at(mobSnd(e)[2], e.x, e.y, 0.6); const arms = e.phase2 ? 4 : 3; for (let i = 0; i < arms; i++) enemyShoot(e, e.ang + i * Math.PI * 2 / arms, 150, shot, e.dmg * 0.6); }
      mv(25 * slowM);
      if (b.t >= 3) e.busy = null;
    }
  } else {
    mv(e.spd * slowM);
    for (const k in def.pats) {
      e.cds[k] -= dt;
      if (e.cds[k] > 0) continue;
      e.cds[k] = def.pats[k] * rate * rand(0.85, 1.15);
      bossPattern(e, k, ang, shot);
      break;
    }
  }
  e.face = dx > 0 ? 1 : -1;
  if (dist < e.r + P.r && e.hitCd <= 0 && (e.z || 0) < 20) { e.hitCd = 0.9; Sound.at('swing', e.x, e.y, 0.9, 0.75); Sound.at(mobSnd(e)[1], e.x, e.y); if (!(e.anim && e.anim.t < e.anim.d)) e.anim = { k: 'attack1', t: 0, d: 0.6 }; hurtPlayerFn(e.dmg, e); }
}
const BOSS_ANIM_OF = { aim: 'attack1', charge: 'attack1', jump: 'attack1', radial: 'attack2', web: 'attack2', teleport: 'attack2', summon: 'special', rain: 'special', spiral: 'special' };
// Намальований ефект із аркуша боса
function bossFx(e, x, y, sz) {
  const fr = bossFxFrames(e); if (!fr || !fr.length) return;
  FX.push({ k: 'bfx', img: 'ba_' + enemyArt(e).ba, f: fr[(Math.random() * fr.length) | 0], x, y, sz, t: 0, life: 0.55 });
}
function bossPattern(e, k, ang, shot) {
  const def = e.def, snd = mobSnd(e);
  Sound.at({ aim: snd[2], web: snd[2], radial: snd[3], summon: 'spell', jump: 'windup', charge: 'windup', spiral: snd[3], teleport: 'teleport', rain: snd[3] }[k] || snd[2], e.x, e.y);
  if (k === 'summon' || k === 'jump') Sound.at(snd[4], e.x, e.y, 0.5, 1.15);
  e.anim = { k: BOSS_ANIM_OF[k] || 'attack1', t: 0, d: k === 'jump' ? 0.75 : k === 'spiral' ? 1.2 : BOSS_ANIM_OF[k] === 'special' ? 0.9 : 0.6 };
  if (k === 'radial') {
    const n = e.phase2 ? 20 : 14, off = Math.random();
    for (let i = 0; i < n; i++) enemyShoot(e, (i + off) * Math.PI * 2 / n, 165, shot, e.dmg * 0.8);
    bossFx(e, e.x, e.y + 14, 190);
  } else if (k === 'aim') {
    const n = e.phase2 ? 5 : 3; for (let i = 0; i < n; i++) enemyShoot(e, ang + (i - (n - 1) / 2) * 0.18, 240, shot, e.dmg * 0.7);
  } else if (k === 'web') {
    for (let i = 0; i < 5; i++) { const b = enemyShoot(e, ang + (i - 2) * 0.2, 210, '#f0ecff', e.dmg * 0.6); b.slow = true; }
  } else if (k === 'summon') {
    const n = e.phase2 ? 4 : 3;
    for (let i = 0; i < n; i++) { const p = randomFloorNear(e.x, e.y, 60, 130); if (p) { const s = makeEnemy(def.summon, p.x, p.y, false); s.aggro = true; E.push(s); particles(p.x, p.y, def.col, 10, 80, 0.5, 3); } }
    UI.toast(T('boss_summons'), def.col, 1400);
  } else if (k === 'jump') {
    e.busy = { k: 'jump', t: 0, x0: e.x, y0: e.y, x1: P.x, y1: P.y };
    FX.push({ k: 'tele', x: P.x, y: P.y, r: 110, t: 0, life: 0.75, col: def.col });
  } else if (k === 'charge') {
    const dx = P.x - e.x, dy = P.y - e.y, l = Math.hypot(dx, dy) || 1;
    e.busy = { k: 'wind', t: 0, cx: dx / l, cy: dy / l };
    FX.push({ k: 'line', x: e.x, y: e.y, x2: e.x + dx / l * 300, y2: e.y + dy / l * 300, t: 0, life: 0.6, col: '#ff4a3a' });
  } else if (k === 'spiral') {
    e.busy = { k: 'spiral', t: 0, last: -1 };
  } else if (k === 'teleport') {
    const p = randomFloorNear(P.x, P.y, 130, 210);
    if (p) { particles(e.x, e.y, def.col, 30, 160, 0.5, 4, true); e.x = p.x; e.y = p.y; particles(e.x, e.y, def.col, 30, 160, 0.5, 4, true); }
  } else if (k === 'rain') {
    const n = e.phase2 ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, d = i === 0 ? 0 : rand(40, 170);
      FX.push({ k: 'tele', x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: 52, t: -i * 0.08, life: 0.95, col: def.col, boom: e.dmg * 1.1, own: e, snd: snd[3] });
    }
  }
}

function splashHit(b, skip) {
  Sound.at('hit_orb', b.x, b.y, 0.9, 0.85);
  FX.push({ k: 'spr', n: HERO_FX[P.hero].big, x: b.x, y: b.y, t: 0, life: 0.35, sz: b.splash * 1.5, rot: 0 });
  FX.push({ k: 'ring', x: b.x, y: b.y, r: 6, max: b.splash, t: 0, life: 0.25, col: P.color });
  particles(b.x, b.y, P.color, 10, 160, 0.35, 3, true);
  for (const e of E) {
    if (e.dead || e === skip) continue;
    if (d2(b.x, b.y, e.x, e.y) < (b.splash + e.r) ** 2) damageEnemy(e, b.dmg * 0.6, false, 0, 0);
  }
}
function updateBullets(dt) {
  for (const b of PB) {
    if (b.dead) continue;
    // влучання рахуємо по всьому пройденому відрізку (перший — від самого героя), інакше ворог упритул був невразливий
    const ax = b.px == null ? b.x : b.px, ay = b.py == null ? b.y : b.py;
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.px = b.x; b.py = b.y;
    if (b.life <= 0) { b.dead = true; if (b.splash) splashHit(b, null); continue; }
    if (wallAt(b.x, b.y)) { b.dead = true; if (b.splash) splashHit(b, null); else particles(b.x - b.vx * dt, b.y - b.vy * dt, P.color, 4, 80, 0.25, 2, true); continue; }
    for (const e of E) {
      if (e.dead || b.hit.has(e)) continue;
      if (e.boss && (e.z || 0) > 40) continue;
      if (segD2(ax, ay, b.x, b.y, e.x, e.y) < (e.r + b.r) ** 2) {
        b.hit.add(e);
        const sp = Math.hypot(b.vx, b.vy) || 1;
        damageEnemy(e, b.dmg, b.crit, b.vx / sp * 90, b.vy / sp * 90);
        particles(b.x, b.y, P.color, 4, 90, 0.25, 2, true);
        if (P.burn && Math.random() < P.burn) { if (!(e.burnT > 0)) Sound.at('fire', e.x, e.y, 0.35); e.burnT = 3; e.burnD = playerDamage() * 0.5; }
        if (P.frost && Math.random() < P.frost) { if (!(e.slow > 0)) Sound.at('ice', e.x, e.y, 0.45); e.slow = 2; particles(e.x, e.y, '#9fe6ff', 6, 60, 0.4, 2, true); }
        if (P.chain && Math.random() < P.chain) chainLightning(e, playerDamage() * 0.6);
        if (b.splash) splashHit(b, e);
        if (b.bounce > 0) {
          let nb = null, bd = 260 * 260;
          for (const o of E) { if (o.dead || b.hit.has(o)) continue; const dd = d2(o.x, o.y, b.x, b.y); if (dd < bd) { bd = dd; nb = o; } }
          if (nb) { const a = Math.atan2(nb.y - b.y, nb.x - b.x); b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.a = a; b.bounce--; b.life = Math.max(b.life, 0.6); break; }
        }
        if (b.pierce > 0) { b.pierce--; continue; }
        b.dead = true; break;
      }
    }
  }
  PB = PB.filter(b => !b.dead);
  for (const b of EB) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0 || wallAt(b.x, b.y)) { b.dead = true; continue; }
    if (d2(b.x, b.y, P.x, P.y) < (b.r + P.r * 0.7) ** 2) { b.dead = true; if (b.slow && P.inv <= 0) { P.slowT = 1.5; Sound.play('freeze_step'); } hurtPlayerFn(b.dmg, null); }
  }
  EB = EB.filter(b => !b.dead);
}

function updatePickups(dt) {
  const mag = 70 * P.magnetMul;
  for (const p of PK) {
    p.t += dt;
    const dx = P.x - p.x, dy = P.y - p.y, dist = Math.hypot(dx, dy) || 1;
    if (p.mag || dist < mag || (p.kind === 'xp' && dist < mag * 1.2)) {
      p.mag = true;
      const s = 160 + p.t * 400;
      p.vx = dx / dist * s; p.vy = dy / dist * s;
    } else { p.vx *= Math.pow(0.02, dt); p.vy *= Math.pow(0.02, dt); }
    const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (p.mag || !solidAt(nx, ny)) { p.x = nx; p.y = ny; } else { p.vx = p.vy = 0; }
    if (dist < P.r + 10) { collect(p); p.dead = true; }
  }
  PK = PK.filter(p => !p.dead);
}

function collect(p) {
  switch (p.kind) {
    case 'xp': gainXp(p.v); Sound.play('xp', R.combo); break;
    case 'coin': { const v = Math.ceil(p.v * P.coinMul); R.coins += v; Sound.play('coin'); addNum(P.x, P.y - 24, '+' + v, '#ffd23f'); break; }
    case 'heart': P.hp = Math.min(P.maxHp, P.hp + p.v); Sound.play('heal'); addNum(P.x, P.y - 24, '+' + p.v, '#5aff8a'); particles(P.x, P.y, '#5aff8a', 10, 80, 0.5, 3, true); break;
    case 'soul': R.souls += p.v; Sound.play('soul'); addNum(P.x, P.y - 24, T('souls_plus', p.v), '#7ae8ff'); break;
    case 'buff': applyBuff(p.v); break;
    case 'item': gainItem(p.v); break;
  }
}
function gainItem(it) {
  R.items++; Save.stats.items++;
  Sound.play(it.set ? 'set_item' : 'item'); vibrate(25);
  if (P.bag.length >= 16) {
    const v = itemValue(it); R.coins += v;
    UI.toast(T('bag_full', v), '#ffd23f', 2200); return;
  }
  P.bag.push(it); P.newItems++;
  UI.toast(T('item_found', itemName(it)) + (it.set ? ' ✦' : ''), itemColor(it), 2400);
  if (it.set) { FX.push({ k: 'ring', x: P.x, y: P.y, r: 10, max: 90, t: 0, life: 0.5, col: SET_COLOR }); }
  if (!Save.gearTip) { Save.gearTip = true; persist(); setTimeout(() => UI.toast(T('tut_gear'), '#c9b8ff', 3600), 1600); }
}

const BUFFS = {
  rage: { n: ['Лють', 'Rage'], d: ['Подвійний урон', 'Double damage'], col: '#ff4a4a', t: 8 },
  haste: { n: ['Поспіх', 'Haste'], d: ['Швидкість і атака', 'Speed and attack'], col: '#ffd23f', t: 8 },
  shield: { n: ['Щит', 'Shield'], d: ['Блокує 3 удари', 'Blocks 3 hits'], col: '#6ad8ff' },
  bomb: { n: ['Бомба', 'Bomb'], d: ['Вибух навколо', 'Blast around you'], col: '#ff9a3a' },
};
function applyBuff(k) {
  const b = BUFFS[k];
  if (k === 'shield') { P.shield = 3; P.buffs.shield = 1; Sound.play('shield'); }
  else if (k === 'bomb') { novaBlast(300, Math.max(60 + R.floor * 12, playerDamage() * 14), '#ff9a3a'); Sound.play('boom'); shake(12); }
  else { P.buffs[k] = b.t; Sound.play('potion'); }
  UI.toast(L(b.n) + ' · ' + L(b.d), b.col, 1800);
  vibrate(20);
}

function updateObjects(dt) {
  for (const c of M.chests) {
    if (c.open || c.hidden) continue;
    if (d2(c.x, c.y, P.x, P.y) < 30 * 30) openChest(c);
  }
  if (M.scroll && !M.scroll.taken && d2(M.scroll.x, M.scroll.y, P.x, P.y) < 28 * 28) takeScroll();
  if (M.secretScroll && !M.secretScroll.taken && !M.secretScroll.hidden && d2(M.secretScroll.x, M.secretScroll.y, P.x, P.y) < 28 * 28) takeSecretScroll();
  // що можна зробити поруч
  let act = null;
  const sc = M.secret;
  if (sc && M.t[sc.ey * MW + sc.ex] === 5 && d2((sc.ex + 0.5) * TILE, (sc.ey + 0.5) * TILE, P.x, P.y) < 50 * 50) act = { k: 'wall', txt: T('knock') };
  else if (M.sign && !M.sign.hidden && d2(M.sign.x, M.sign.y, P.x, P.y) < 48 * 48) act = { k: 'sign', txt: T('read_sign') };
  else { const sh = M.shrine; if (sh && !sh.used && d2(sh.x, sh.y, P.x, P.y) < 46 * 46) act = { k: 'shrine', txt: T('shrine_btn', shrineCost()) }; }
  G.act = act;
  UI.setAction(act ? act.txt : null);
  // привид для терплячих
  if (P.idleT > 40 && !R.ghostSeen && !E.some(e => !e.dead && e.aggro && d2(e.x, e.y, P.x, P.y) < 400 * 400)) {
    R.ghostSeen = true;
    FX.push({ k: 'ghost', x: P.x + 46, y: P.y - 6, t: 0, life: 7 });
    UI.toast(L(LORE.whispers[(Math.random() * LORE.whispers.length) | 0]), '#c8dcff', 6500);
    Sound.play('souls'); unlockAch('patience');
  }
  if (M.stairsOpen && G.fadeDir === 0 && d2(M.stairs.x, M.stairs.y, P.x, P.y) < 20 * 20) descend();
}
function doAction() {
  if (G.state !== 'play' || !G.act) return;
  if (G.act.k === 'shrine') useShrine();
  else if (G.act.k === 'wall') knockWall(1);
  else if (G.act.k === 'sign') { M.sign.read = true; Sound.play('scroll'); unlockAch('creator'); UI.note('Mikadorian', L(LORE.devNote)); }
}
function knockWall(power) {
  const sc = M.secret; if (!sc || M.t[sc.ey * MW + sc.ex] !== 5) return;
  const x = (sc.ex + 0.5) * TILE, y = (sc.ey + 0.5) * TILE;
  sc.hits = (sc.hits || 0) + power;
  particles(x, y, M.biome.wall.face, 10, 120, 0.5, 3); Sound.play('knock'); shake(4); vibrate(25);
  if (sc.hits >= 3) {
    M.t[sc.ey * MW + sc.ex] = 1;
    for (let y = sc.cy - 2; y <= sc.cy + 2; y++) for (let x2 = sc.cx - 2; x2 <= sc.cx + 2; x2++) M.t[y * MW + x2] = 1;
    sc.hidden = false;
    for (const c of M.chests) c.hidden = false;
    if (M.sign) M.sign.hidden = false;
    if (M.secretScroll) M.secretScroll.hidden = false;
    M.lights.push({ x: (sc.cx + 0.5) * TILE, y: (sc.cy - 1.5) * TILE, k: 'candle', ph: 1 });
    renderMap(M); ffTile = -1;
    particles(x, y, '#c8b8a0', 30, 200, 0.8, 4); Sound.play('die_stone'); Sound.play('quake'); shake(10);
    UI.toast(T('secret_found'), '#ffd27a', 2600); unlockAch('secret_room');
  }
}
function takeSecretScroll() {
  M.secretScroll.taken = true;
  const n = Save.secretLore || 0; if (n >= LORE.secrets.length) return;
  Save.secretLore = n + 1; persist();
  Sound.play('scroll'); Sound.play('shrine', { v: 0.6 }); particles(M.secretScroll.x, M.secretScroll.y, '#ffd27a', 26, 140, 0.7, 3, true);
  UI.toast(T('secret_scroll', L(LORE.secrets[n].t)), '#ffd27a', 3400);
}

function takeScroll() {
  M.scroll.taken = true;
  if (Save.lore >= LORE.scrolls.length) return;
  const sc = LORE.scrolls[Save.lore];
  Save.lore++; persist();
  Sound.play('scroll'); vibrate(20);
  particles(M.scroll.x, M.scroll.y, '#f2e2b0', 20, 120, 0.6, 3, true);
  UI.toast(T('scroll_found', L(sc.t)), '#f2e2b0', 3000);
}

const shrineCost = () => Math.round((20 + R.floor * 6) * (1 + (M.shrine ? M.shrine.uses || 0 : 0) * 0.8));

function useShrine() {
  const sh = M.shrine;
  if (!sh || sh.used || G.state !== 'play') return;
  const cost = shrineCost();
  if (R.coins < cost) { UI.toast(T('need_coins', cost), '#ff7a7a', 1500); Sound.play('deny'); return; }
  R.coins -= cost; sh.uses = (sh.uses || 0) + 1; if (sh.uses >= 3) sh.used = true;
  particles(sh.x, sh.y, '#c98bff', 40, 180, 0.8, 3, true);
  Sound.play('shrine');
  UI.openChoice(T('shrine_title') + (sh.used ? '' : T('shrine_left', 3 - sh.uses)), rollPerks(3, 2.5 + luck() * 0.4), 1);
}

function openChest(c) {
  c.open = true;
  if (!c.boss && !c.secret && R.floor >= 3 && Math.random() < 0.07) {
    const m = makeEnemy('mimic', c.x, c.y, false); m.aggro = true; E.push(m);
    c.gone = true; Sound.play('laugh'); Sound.play('bite'); shake(8); vibrate(80);
    UI.toast(T('mimic'), '#ff6a5a', 1800); unlockAch('mimic');
    return;
  }
  Sound.play('chest'); vibrate(25);
  particles(c.x, c.y, '#ffd23f', 24, 160, 0.6, 3, true);
  const coins = 3 + (c.boss ? 6 : 3);
  for (let i = 0; i < coins; i++) dropPickup('coin', c.x, c.y, Math.ceil(2 + R.floor * 0.8));
  if (Math.random() < 0.45 || c.boss) dropPickup('heart', c.x, c.y, 25);
  if (Math.random() < 0.65 || c.boss || c.secret) dropPickup('item', c.x, c.y, randomItem(R.floor + (c.secret ? 3 : 0), luck() + (c.boss || c.secret ? 2 : 0), c.secret ? 2 : c.boss ? 1 : 0));
  if (Math.random() < 0.25) dropPickup('buff', c.x, c.y, ['rage', 'haste', 'shield', 'bomb'][(Math.random() * 4) | 0]);
  if (c.boss || Math.random() < 0.2) {
    setTimeout(() => { if (G.state === 'play') UI.openChoice(T(c.boss ? 'boss_chest' : 'chest_title'), rollPerks(3, (c.boss ? 4 : 1) + luck() * 0.4), 2); }, 250);
  }
}

function descend() {
  Sound.play('stairs');
  P.inv = 99;
  G.fadeDir = 1; G.fadeCb = () => {
    const next = R.floor + 1, done = R.floor, t = R.ft || 0;
    Save.bestT = Save.bestT || {}; const old = Save.bestT[done], rec = !old || t < old; if (rec) Save.bestT[done] = Math.round(t * 10) / 10;
    setTimeout(() => UI.toast(T(old && rec ? 'floor_time_rec' : 'floor_time', done, fmtTime(t)), rec && old ? '#ffd23f' : '#c9b8ff', 3200), 1300);
    P.hp = Math.min(P.maxHp, P.hp + P.maxHp * (0.2 + (Save.meta.rest || 0) * 0.1));
    loadFloor(next);
    P.inv = 1.5;
  };
}

function updateFx(dt) {
  for (const p of PT) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.05, dt); p.vy *= Math.pow(0.05, dt); }
  PT = PT.filter(p => p.t < p.life);
  for (const n of NUM) n.t += dt;
  NUM = NUM.filter(n => n.t < 0.8);
  for (const f of FX) {
    f.t += dt;
    if (f.boom && !f.done && f.t >= f.life) {
      f.done = true; particles(f.x, f.y, f.col, 14, 160, 0.4, 3, true); shake(4); Sound.at(f.snd || 'boom', f.x, f.y, 0.8); Sound.at('boom', f.x, f.y, 0.35, 1.3); if (f.own) bossFx(f.own, f.x, f.y + 8, 120);
      FX.push({ k: 'ring', x: f.x, y: f.y, r: 6, max: f.r, t: 0, life: 0.25, col: f.col });
      if (G.state === 'play' && d2(P.x, P.y, f.x, f.y) < (f.r + P.r * 0.6) ** 2) hurtPlayerFn(f.boom, null);
    }
    if (f.k === 'cloud' && G.state === 'play') {
      f.tick -= dt;
      if (f.tick <= 0 && d2(P.x, P.y, f.x, f.y) < f.r * f.r) { f.tick = 0.5; if (P.inv <= 0) { P.hp -= f.dmg; R.hitFloor = true; addNum(P.x, P.y - 20, Math.round(f.dmg), '#b08ae0'); Sound.play('spores', { v: 0.5 }); if (P.hp <= 0) hurtPlayerFn(0.01, null); } }
    }
  }
  FX = FX.filter(f => f.t < f.life);
  shakeA = Math.max(0, shakeA - dt * 40);
}

function startDying() {
  G.state = 'dying'; G.dying = 1.4;
  P.hp = 0;
  Sound.play('death'); Sound.play('hurt_' + HERO_VOICE[P.hero], { r: 0.75 }); vibrate(300); shake(16);
  particles(P.x, P.y, '#c01830', 50, 200, 1, 4);
  particles(P.x, P.y, P.color, 30, 160, 1, 3, true);
}

function finishRun(gaveUp) {
  const floorBonus = Math.floor((R.floor - 1) * 1.5) + R.bosses * 5;
  const earned = R.souls + floorBonus;
  Save.souls += earned; Save.stats.totalSouls += earned;
  Save.run = null;
  persist();
  G.state = 'dead';
  Sound.music('calm'); Sound.amb('');
  UI.showDeath({ floor: R.floor, level: P.level, kills: R.kills, time: R.time, coins: R.coins, souls: R.souls, bonus: floorBonus, earned, gaveUp, items: R.items });
}

// ================== Головний цикл ==================
let lastTs = 0, fpsAcc = 0, fpsN = 0, fpsShow = 0;
function frame(ts) {
  const dtRaw = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts;
  fpsAcc += dtRaw; fpsN++; if (fpsAcc > 0.5) { fpsShow = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
  step(dtRaw);
  render();
  requestAnimationFrame(frame);
}

function step(dt) {
  if (G.state === 'play') update(dt);
  else if (G.state === 'dying') {
    G.dying -= dt;
    updateFx(dt * 0.4);
    updateEnemies(dt * 0.15);
    if (G.dying <= 0) finishRun(false);
  } else if (G.state === 'menu') {
    G.menuT += dt;
    if (M) {
      const rs = M.rooms; const k = G.menuT * 0.05; const i = Math.floor(k) % rs.length, j = (i + 1) % rs.length, f = k - Math.floor(k);
      const a = rs[i], b = rs[j]; const e = f * f * (3 - 2 * f);
      cam.x = ((a.x + a.w / 2) * (1 - e) + (b.x + b.w / 2) * e) * TILE;
      cam.y = ((a.y + a.h / 2) * (1 - e) + (b.y + b.h / 2) * e) * TILE;
    }
    updateFx(dt);
  }
  // перехід між поверхами
  if (G.fadeDir === 1) { G.fade += dt * 2.6; if (G.fade >= 1) { G.fade = 1; G.fadeDir = -1; if (G.fadeCb) { const cb = G.fadeCb; G.fadeCb = null; cb(); } } }
  else if (G.fadeDir === -1) { G.fade -= dt * 1.6; if (G.fade <= 0) { G.fade = 0; G.fadeDir = 0; } }
  if (G.state === 'play' || G.state === 'dying') {
    G.hudT -= dt; if (G.hudT <= 0) { G.hudT = 0.08; UI.updateHud(); }
    G.mmT -= dt; if (G.mmT <= 0) { G.mmT = 0.25; UI.drawMinimap(); }
  }
}

// ================== Рендер ==================
function drawSprite(key, x, y, sc, flash, flip, alpha = 1) {
  const s = SPR[key]; if (!s) return;
  const w = s.w * sc, h = s.h * sc;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(flash ? s.flash : (flip ? s.flip : s.img), Math.round(x - w / 2), Math.round(y - h + sc * 2), w, h);
  if (alpha < 1) ctx.globalAlpha = 1;
}
function shadow(x, y, rx) {
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.4, 0, 0, Math.PI * 2); ctx.fill();
}
function drawGlow(col, x, y, r, a = 1) {
  ctx.globalAlpha = a; ctx.drawImage(glow(col), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#060409'; ctx.fillRect(0, 0, W, H);
  if (!M || (G.state === 'menu' && UI.current)) return; // меню має власне тло
  const sx = shakeA ? rand(-shakeA, shakeA) : 0, sy = shakeA ? rand(-shakeA, shakeA) : 0;
  const cx = cam.x + sx, cy = cam.y + sy;
  ctx.setTransform(S, 0, 0, S, W / 2 - cx * S, H / 2 - cy * S);
  const hw = W / S / 2 + TILE, hh = H / S / 2 + TILE;
  const x0 = Math.max(0, Math.floor((cx - hw) / TILE)), x1 = Math.min(MW, Math.ceil((cx + hw) / TILE));
  const y0 = Math.max(0, Math.floor((cy - hh) / TILE)), y1 = Math.min(MH, Math.ceil((cy + hh) / TILE));
  ctx.imageSmoothingEnabled = true;
  const TQ = TP * TPS;
  if (x1 > x0 && y1 > y0) ctx.drawImage(M.canvas, x0 * TQ, y0 * TQ, (x1 - x0) * TQ, (y1 - y0) * TQ, x0 * TILE, y0 * TILE, (x1 - x0) * TILE, (y1 - y0) * TILE);
  const vis = (x, y, m = 60) => Math.abs(x - cx) < hw + m && Math.abs(y - cy) < hh + m;
  const T = performance.now() / 1000;

  // декор на підлозі й стінах
  if (M.decor && ART.img.props) for (const d of M.decor) if (!d.tall && vis(d.x, d.y)) { if (!d.wall) shadow(d.x, d.y - 2, 10); drawProp(d.n, d.x, d.y, d.sc, 0, 1, d.flip); }
  // сходи
  if (vis(M.stairs.x, M.stairs.y)) drawStairs(M.stairs.x, M.stairs.y, T);
  // вівтар
  if (M.shrine && vis(M.shrine.x, M.shrine.y)) drawShrine(M.shrine, T);
  // анімація води й лави
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
    const v = M.t[j * MW + i]; if (v !== 2 && v !== 3) continue;
    const h = hash(i, j, 3), X = i * TILE, Y = j * TILE;
    if (v === 2) { const a = (Math.sin(T * 2 + h * 9) + 1) * 0.12; ctx.fillStyle = `rgba(200,235,255,${a})`; ctx.fillRect(X + 4 + ((h * 16) | 0) % 16, Y + 8 + Math.sin(T * 1.5 + h * 5) * 4, 8, 2); }
    else { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ff6a1a', X + 16, Y + 16, 22, 0.25 + Math.sin(T * 3 + h * 7) * 0.12); ctx.globalCompositeOperation = 'source-over';
      if (Math.random() < 0.004) particles(X + rand(4, 28), Y + rand(4, 28), '#ffb347', 2, 30, 0.6, 2, true); }
  }
  if (M.clues && M.secret) drawClues(M.clues, vis, T);
  // джерела світла
  for (const l of M.lights) if (vis(l.x, l.y)) drawLight(l, T);
  if (M.scroll && !M.scroll.taken && vis(M.scroll.x, M.scroll.y)) drawScroll(M.scroll, T);
  if (M.secretScroll && !M.secretScroll.taken && !M.secretScroll.hidden && vis(M.secretScroll.x, M.secretScroll.y)) { drawScroll(M.secretScroll, T); ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffd27a', M.secretScroll.x, M.secretScroll.y, 34, 0.5 + Math.sin(T * 4) * 0.2); ctx.globalCompositeOperation = 'source-over'; }
  if (M.sign && !M.sign.hidden && vis(M.sign.x, M.sign.y)) { ctx.fillStyle = '#3a2a1a'; ctx.fillRect(M.sign.x - 2, M.sign.y, 4, 14); ctx.fillStyle = '#8a6a40'; ctx.fillRect(M.sign.x - 13, M.sign.y - 10, 26, 13); ctx.fillStyle = '#f2c14e'; ctx.fillRect(M.sign.x - 9, M.sign.y - 6, 18, 1); ctx.fillRect(M.sign.x - 9, M.sign.y - 3, 12, 1); if (!M.sign.read) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffd27a', M.sign.x, M.sign.y - 4, 26, 0.4 + Math.sin(T * 3) * 0.15); ctx.globalCompositeOperation = 'source-over'; } }
  // пил із тріснутої стіни
  if (M.secret && M.t[M.secret.ey * MW + M.secret.ex] === 5 && Math.random() < 0.006) PT.push({ x: (M.secret.ex + Math.random()) * TILE, y: (M.secret.ey + 0.9) * TILE, vx: 0, vy: 18, t: 0, life: 0.9, col: '#a89878', size: 2 });
  // скрині
  for (const c of M.chests) if (!c.gone && !c.hidden && vis(c.x, c.y)) {
    shadow(c.x, c.y + 6, 15);
    if (ART.img.props) { if (c.open) drawProp('p8', c.x, c.y + 10, 0.85); else drawProp(c.boss || c.secret ? 'p15' : 'p5', c.x, c.y + 10, 0.75); }
    else drawSprite(c.open ? 'chestOpen' : 'chest', c.x, c.y + 6, 3);
    if (!c.open) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffd23f', c.x, c.y - 6, 26, 0.18 + Math.sin(T * 3) * 0.06); ctx.globalCompositeOperation = 'source-over'; }
  }
  // телеграфи
  for (const f of FX) {
    if (f.k === 'corpse') { drawCorpse(f, T); continue; }
    if (f.k === 'ghost') {
      const a = Math.min(1, f.t, f.life - f.t) * 0.7;
      drawSprite('ghost', f.x + Math.sin(f.t * 1.5) * 6, f.y + Math.sin(f.t * 2) * 4, 3, false, true, Math.max(0, a));
      continue;
    }
    if (f.k === 'cloud') {
      const a = Math.min(1, (f.life - f.t) * 1.5) * 0.35;
      for (let q = 0; q < 4; q++) { ctx.globalAlpha = a; ctx.fillStyle = q & 1 ? '#7a4aa0' : '#5a8a4a'; ctx.beginPath(); ctx.arc(f.x + Math.sin(T * 1.3 + q * 2) * 18, f.y + Math.cos(T * 1.1 + q * 1.7) * 14, f.r * (0.55 + q * 0.08), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    } else if (f.k === 'tele') {
      if (f.t < 0 || f.done) continue;
      const k = Math.min(1, f.t / f.life);
      ctx.strokeStyle = f.col; ctx.globalAlpha = 0.6; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.25; ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    } else if (f.k === 'line') {
      ctx.strokeStyle = f.col; ctx.globalAlpha = 0.35 + 0.3 * Math.sin(f.t * 30); ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  // предмети
  for (const p of PK) if (vis(p.x, p.y)) drawPickup(p, T);

  // сутності, сортовані за y
  const ents = [];
  for (const e of E) if (!e.dead && vis(e.x, e.y, 120)) ents.push(e);
  if (M.decor) for (const d of M.decor) if (d.tall && vis(d.x, d.y, 100)) ents.push({ decor: d, y: d.y - 6 });
  if (P && G.state !== 'menu' && !(G.state === 'dead' || G.state === 'dying' && G.dying < 1.0)) ents.push(P);
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) {
    if (e === P) drawPlayer(T);
    else if (e.decor) { const d = e.decor; shadow(d.x, d.y - 2, 12); drawProp(d.n, d.x, d.y, d.sc, 0, 1, d.flip); }
    else drawEnemy(e, T);
  }
  // орбітальні клинки
  if (P && P.orbit && G.state !== 'menu') {
    for (let i = 0; i < P.orbit; i++) {
      const a = P.orbitA + i * Math.PI * 2 / P.orbit, bx = P.x + Math.cos(a) * 58, by = P.y + Math.sin(a) * 58;
      ctx.globalCompositeOperation = 'lighter'; drawGlow(P.color, bx, by, 22, 0.7); ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2 + T * 8);
      ctx.fillStyle = '#e8f4ff'; ctx.fillRect(-2, -10, 4, 20); ctx.fillStyle = P.color; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
    }
  }
  // снаряди (адитивно)
  ctx.globalCompositeOperation = 'lighter';
  const hf = HERO_FX[P ? P.hero : 'wanderer'];
  for (const b of PB) {
    drawGlow(P.color, b.x, b.y, b.kind === 'arrow' ? 14 : b.r * 3.5, 0.55);
    ctx.globalCompositeOperation = 'source-over';
    const len = b.kind === 'bolt' ? 34 : b.kind === 'arrow' ? 34 : b.kind === 'orb' ? 22 * b.r / 7.5 : 24;
    const f = propFrame(hf.proj);
    if (f) { const sc = len / Math.max(f[2], f[3]); drawProp(hf.proj, b.x, b.y, sc, hf.rot ? b.a : hf.spin ? T * 18 : 0.0001); }
    ctx.globalCompositeOperation = 'lighter';
  }
  for (const b of EB) drawGlow(b.col, b.x, b.y, 24, 0.9);
  ctx.globalCompositeOperation = 'source-over';
  for (const b of EB) { ctx.fillStyle = '#fff4f0'; ctx.beginPath(); ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2); ctx.fill(); }
  // частинки
  for (const p of PT) {
    const a = 1 - p.t / p.life;
    if (p.glow) { ctx.globalCompositeOperation = 'lighter'; drawGlow(p.col, p.x, p.y, p.size * 3, a * 0.8); ctx.globalCompositeOperation = 'source-over'; }
    else { ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); ctx.globalAlpha = 1; }
  }
  // кільця й блискавки
  for (const f of FX) {
    if (f.k === 'bfx') {
      const im = ART.img[f.img], k = f.t / f.life; if (im) { const s = f.sz / Math.max(f.f[2], f.f[3]) * (0.75 + 0.35 * k); ctx.drawImage(im, f.f[0], f.f[1], f.f[2], f.f[3], f.x - f.f[2] * s / 2, f.y - f.f[3] * s * 0.8, f.f[2] * s, f.f[3] * s * 1); }
    } else if (f.k === 'spr') {
      const k = f.t / f.life, fr = propFrame(f.n); if (!fr) continue;
      ctx.globalCompositeOperation = 'lighter';
      drawProp(f.n, f.x, f.y, f.sz / Math.max(fr[2], fr[3]) * (0.7 + k * 0.5), f.rot || 0.0001, 1 - k * k);
      ctx.globalCompositeOperation = 'source-over';
    } else if (f.k === 'ring') {
      const k = f.t / f.life; ctx.strokeStyle = f.col; ctx.globalAlpha = 1 - k; ctx.lineWidth = 6 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r + (f.max - f.r) * k, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (f.k === 'bolt') {
      ctx.strokeStyle = '#d8f0ff'; ctx.lineWidth = 2.5; ctx.globalAlpha = 1 - f.t / f.life;
      ctx.beginPath(); ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (let i = 1; i < f.pts.length; i++) {
        const a = f.pts[i - 1], b = f.pts[i];
        for (let s = 1; s <= 4; s++) ctx.lineTo(a.x + (b.x - a.x) * s / 4 + (s < 4 ? rand(-8, 8) : 0), a.y + (b.y - a.y) * s / 4 + (s < 4 ? rand(-8, 8) : 0));
      }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
  }

  renderLighting(cx, cy, T);

  // екранний простір
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const toS = (x, y) => [(x - cx) * S + W / 2, (y - cy) * S + H / 2];
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const n of NUM) {
    const [x, y] = toS(n.x, n.y - n.t * 40);
    const sz = (n.big ? 17 : 13) * DPR * (n.t < 0.1 ? 1 + (0.1 - n.t) * 4 : 1);
    ctx.font = `800 ${sz}px system-ui, sans-serif`;
    ctx.globalAlpha = n.t > 0.5 ? 1 - (n.t - 0.5) / 0.3 : 1;
    ctx.lineWidth = 3 * DPR; ctx.strokeStyle = '#120812'; ctx.strokeText(n.txt, x, y);
    ctx.fillStyle = n.col; ctx.fillText(n.txt, x, y);
  }
  ctx.globalAlpha = 1;
  // низьке здоров'я
  if (P && G.state === 'play' && P.hp / P.maxHp < 0.3) {
    const a = 0.25 + Math.sin(T * 5) * 0.1;
    const gr = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
    gr.addColorStop(0, 'rgba(160,0,20,0)'); gr.addColorStop(1, `rgba(160,0,20,${a})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
  if (G.snow && Save.settings.lighting === 'high') {
    ctx.fillStyle = 'rgba(235,240,255,0.7)';
    for (let i = 0; i < 70; i++) {
      const sp = 30 + (i % 4) * 14, x = ((i * 97.3 + Math.sin(T * 0.8 + i) * 18 * DPR + T * 8 * DPR) % W + W) % W, y = ((i * 53.7 * DPR + T * sp * DPR) % H);
      const r = (1 + (i % 3)) * DPR; ctx.fillRect(x, y, r, r);
    }
  }
  if (G.fade > 0) { ctx.fillStyle = `rgba(4,2,8,${G.fade})`; ctx.fillRect(0, 0, W, H); }
  if (Save.settings.fps) { ctx.font = `600 ${11 * DPR}px monospace`; ctx.fillStyle = '#9f9'; ctx.textAlign = 'left'; ctx.fillText(fpsShow + ' fps', 8 * DPR, H - 12 * DPR); }
}

// Дрібні невідповідності біля схованки: нічого не світиться навмисно, просто щось не на своєму місці
function drawClues(cl, vis, T) {
  for (const c of cl) {
    if (!vis(c.x, c.y)) continue;
    if (c.k === 'dead') { const n = c.fl ? 'p25' : 'p21', sc = c.fl ? 0.42 : 0.55, s = oddSprite(n, '', c.fl ? 27 : 24); if (s) ctx.drawImage(s, c.x - s.width * sc / 2, c.y + 12 - s.height * sc, s.width * sc, s.height * sc);
      if (Math.random() < 0.05 && PT.length < 400) PT.push({ x: c.x, y: c.y - (c.fl ? 10 : 4), vx: rand(-3, 3), vy: -26, t: 0, life: 1.3, col: '#6a6470', size: 2.5 }); }
    else if (c.k === 'tilt') drawProp(c.n, c.x, c.y, 0.42, 0.26 * c.s + Math.sin(T * 1.3) * 0.03);
    else if (c.k === 'prop') { shadow(c.x, c.y - 2, 10); drawProp(c.n, c.x, c.y, c.sc, 0, 1, c.s < 0); }
    else if (c.k === 'steps') { ctx.fillStyle = 'rgba(8,5,10,0.42)'; for (let i = 0; i < 7; i++) { const d = 10 + i * 11, s = i % 2 ? 4 : -4, x = c.x - c.dx * d - c.dy * s, y = c.y - c.dy * d + c.dx * s; if (solidAt(x, y)) break; ctx.globalAlpha = 1 - i * 0.11; ctx.beginPath(); ctx.ellipse(x, y, c.dx ? 4 : 2.2, c.dx ? 2.2 : 4, 0, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; }
    else if (c.k === 'scrape') { ctx.strokeStyle = 'rgba(205,190,165,0.22)'; ctx.lineWidth = 1.2; const a = Math.atan2(-c.dy, -c.dx); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(c.x + c.dy * 15, c.y + c.dx * 15, 13 + i * 5, a - 0.15 - i * 0.05, a + 0.95, false); ctx.stroke(); } }
    else if (c.k === 'rubble') { for (let i = 0; i < 7; i++) { const h = hash(c.i, i, 5), q = hash(i, c.i, 9), x = c.x - c.dx * (5 + q * 13) + c.dy * (h - 0.5) * 28, y = c.y - c.dy * (5 + q * 13) + c.dx * (h - 0.5) * 28, r = 1.5 + h * 2; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x - r, y, r * 2.2, r); ctx.fillStyle = M.biome.wall.hi; ctx.fillRect(x - r, y - r, r * 2, r * 1.5); } }
  }
}
const LIGHT_KINDS = {
  torch: { r: 170, col: '#ff7a1a' }, brazier: { r: 200, col: '#ff8a2a' }, candle: { r: 125, col: '#ffd27a' },
  mushroom: { r: 115, col: '#4af0d0', col2: '#c06aff' }, crystal: { r: 145, col: '#ff8af0' }, crystal_ice: { r: 145, col: '#9ae0ff' },
  lava: { r: 120, col: '#ff6a1a' }, firefly: { r: 55, col: '#d8ff70' }, void: { r: 70, col: '#b07aff' }, odd: { r: 135, col: '#5ad8ff' },
};
function lightPos(l, T) {
  if (l.k === 'firefly' || l.k === 'void') return [l.x + Math.sin(T * 0.6 + l.ph) * 26, l.y + Math.cos(T * 0.45 + l.ph * 1.3) * 20 - (l.k === 'void' ? 6 : 0)];
  return [l.x, l.y];
}
function renderLighting(cx, cy, T) {
  const high = Save.settings.lighting === 'high';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  if (!high) {
    const gr = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
    gr.addColorStop(0, 'rgba(4,2,10,0)'); gr.addColorStop(1, 'rgba(4,2,10,0.85)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    return;
  }
  const lw = lightC.width, lh = lightC.height, k = S * 0.5;
  lctx.globalCompositeOperation = 'source-over';
  lctx.fillStyle = `rgba(4,2,10,${M.biome.amb})`; lctx.fillRect(0, 0, lw, lh);
  lctx.globalCompositeOperation = 'destination-out';
  const LT = (x, y, r, a = 1) => {
    const lx = (x - cx) * k + lw / 2, ly = (y - cy) * k + lh / 2, rr = r * k;
    if (lx < -rr || ly < -rr || lx > lw + rr || ly > lh + rr) return;
    lctx.globalAlpha = a; lctx.drawImage(LIGHT_SPR, lx - rr, ly - rr, rr * 2, rr * 2);
  };
  if (G.state === 'menu') LT(cx + Math.sin(T * 0.7) * 60, cy + Math.cos(T * 0.5) * 40, 280);
  else if (P) LT(P.x, P.y, 330 + Math.sin(T * 9) * 4);
  for (const l of M.lights) { const K = LIGHT_KINDS[l.k], [x, y] = lightPos(l, T); LT(x, y + (l.k === 'torch' ? 10 : 0), K.r + Math.sin(T * 7 + l.ph) * 6, 0.95); }
  if (M.stairsOpen) LT(M.stairs.x, M.stairs.y, 130, 0.9);
  if (M.shrine && !M.shrine.used) LT(M.shrine.x, M.shrine.y, 120, 0.8);
  if (M.scroll && !M.scroll.taken) LT(M.scroll.x, M.scroll.y, 90, 0.7);
  let n = 0;
  for (const b of PB) { if (n++ > 30) break; LT(b.x, b.y, 60, 0.6); }
  for (const b of EB) { if (n++ > 60) break; LT(b.x, b.y, 50, 0.6); }
  for (const f of FX) if (f.k === 'ring') LT(f.x, f.y, f.max * 1.3, 1 - f.t / f.life);
  for (const e of E) if (!e.dead && (e.boss || e.d.glow)) LT(e.x, e.y, e.boss ? 200 : 70, 0.7);
  lctx.globalAlpha = 1;
  ctx.drawImage(lightC, 0, 0, W, H);
  // кольоровий відблиск джерел світла
  ctx.setTransform(S, 0, 0, S, W / 2 - cx * S, H / 2 - cy * S);
  ctx.globalCompositeOperation = 'lighter';
  for (const l of M.lights) {
    if (Math.abs(l.x - cx) > W / S || Math.abs(l.y - cy) > H / S) continue;
    const K = LIGHT_KINDS[l.k], [x, y] = lightPos(l, T), col = l.cl || (l.c && K.col2 ? K.col2 : K.col);
    drawGlow(col, x, y + (l.k === 'torch' ? 14 : 0), K.r * 0.5 + Math.sin(T * 8 + l.ph) * 4, l.k === 'firefly' || l.k === 'void' ? 0.35 : 0.15);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

const HERO_SC = 0.42;
function playerAnim(p, T) {
  const A = n => heroAnim(p.hero, n);
  if (G.state === 'dying' || G.state === 'dead') { const fr = A('death'), k = clamp(1 - G.dying / 1.4, 0, 0.999); return [fr[(k * fr.length) | 0], p.face < 0]; }
  if (p.dashT > 0) { const fr = A('dash'); return [fr[Math.min(fr.length - 1, ((0.17 - p.dashT) / 0.17 * fr.length) | 0)], p.dashX < 0]; }
  if (p.castT > 0) { const fr = A('skill'); return [fr[Math.min(fr.length - 1, ((1 - p.castT / 0.5) * fr.length) | 0)], p.face < 0]; }
  if (p.atkT > 0 && !p.moving) { const fr = A('attack'), k = 1 - p.atkT / p.atkD; return [fr[Math.min(fr.length - 1, (k * fr.length) | 0)], Math.cos(p.aimA) < 0]; }
  if (p.hurtT > 0) { const fr = A('hurt'); return [fr[Math.min(2, ((0.3 - p.hurtT) / 0.3 * 3) | 0)], p.face < 0]; }
  if (p.lvlT > 0) return [A('state')[0], false];
  if (p.moving) {
    const run = p.buffs.haste > 0 || p.speedMul > 1.25;
    const nm = p.dir === 'back' ? 'walk_back' : p.dir === 'front' ? 'walk_front' : (run ? 'run_side' : 'walk_side');
    const fr = A(nm); return [fr[((p.walk * 0.55) | 0) % fr.length], p.dir === 'side' && p.face < 0];
  }
  if (p.slowT > 0) return [A('state')[2], false];
  if (p.burnT2 > 0) return [A('state')[4], false];
  const nm = p.dir === 'back' ? 'walk_back' : p.dir === 'side' ? 'walk_side' : 'walk_front';
  return [A(nm)[0], p.dir === 'side' && p.face < 0];
}
function drawPlayer(T) {
  const p = P;
  const blink = p.inv > 0 && p.dashT <= 0 && p.inv < 90 && G.state === 'play' && Math.floor(T * 20) % 2 === 0;
  shadow(p.x, p.y + 14, 13);
  if (p.buffs.rage > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ff3a3a', p.x, p.y, 40, 0.45); ctx.globalCompositeOperation = 'source-over'; }
  if (p.buffs.haste > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffd23f', p.x, p.y + 8, 30, 0.35); ctx.globalCompositeOperation = 'source-over'; }
  const b = p.gear.body;
  if (b && (b.tier >= 6 || b.set)) { ctx.globalCompositeOperation = 'lighter'; drawGlow(itemColor(b), p.x, p.y, 36, 0.22 + Math.sin(T * 3) * 0.07); ctx.globalCompositeOperation = 'source-over'; }
  const img = heroAtlas(p.hero, p.look);
  const [f, flip] = playerAnim(p, T);
  const breathe = !p.moving && p.atkT <= 0 ? 1 + Math.sin(T * 2.6) * 0.012 : 1;
  if (!blink && img && f) {
    if (breathe !== 1) { ctx.save(); ctx.translate(p.x, p.y + 16); ctx.scale(1, breathe); drawFrame(img, f, 0, 0, HERO_SC, flip, p.dashT > 0 ? 0.75 : 1); ctx.restore(); }
    else drawFrame(img, f, p.x, p.y + 16, HERO_SC, flip, p.dashT > 0 ? 0.75 : 1);
  }
  if (p.shield > 0) {
    ctx.strokeStyle = '#6ad8ff'; ctx.lineWidth = 2; ctx.globalAlpha = 0.6 + Math.sin(T * 6) * 0.2;
    ctx.beginPath(); ctx.arc(p.x, p.y - 8, 32, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
}

function enemyArt(e) {
  if (e.mini) return BOSS_ART[e.def.k];
  if (e.boss) return BOSS_ART[BOSS_ORDER[e.bi]] || BOSS_ART.lord;
  return (M && M.biome.art && M.biome.art[e.type]) || MOB_ART[e.type] || MOB_ART.skel;
}
function drawEnemy(e, T) {
  const art = enemyArt(e), img = mobImg(art); if (!img) return;
  const sc = e.boss ? bossSc(art, e.mini) : art.h * (e.elite ? 1.3 : 1) * (e.d.scale && e.type !== 'slimeling' ? e.d.scale : 1) / mobHeight(art);
  const z = e.z || 0;
  shadow(e.x, e.y + e.r * 0.8, e.r * (e.boss ? 1.5 : 1) * (z ? Math.max(0.4, 1 - z / 200) : 1));
  if (e.d.glow) { ctx.globalCompositeOperation = 'lighter'; drawGlow(e.d.glow, e.x, e.y, e.r * 2.4, 0.6); ctx.globalCompositeOperation = 'source-over'; }
  if (e.elite) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffb02a', e.x, e.y, e.r * 2.6, 0.35 + Math.sin(T * 4) * 0.1); ctx.globalCompositeOperation = 'source-over'; }
  if (e.boss) { ctx.globalCompositeOperation = 'lighter'; drawGlow(e.d.col, e.x, e.y, e.r * 3, 0.3); ctx.globalCompositeOperation = 'source-over'; }
  const alpha = e.d.phase ? 0.7 + Math.sin(T * 3 + e.bob) * 0.18 : 1;
  const yy = e.y + e.r * 0.9 - z;
  let flip = art.right ? e.face < 0 : e.face > 0;
  let f, sy = 1, sx = 1;
  if (P && isAnimBoss(art)) { [f, flip] = bossPick(e, T); }
  else if (art.a) {
    const moving = (e.mvT || 0) > 0;
    let fr, k;
    if (e.atkT > 0) { fr = mobFrames(art, 'attack'); k = 1 - e.atkT / 0.4; if (art.a !== 'slime') flip = e.face < 0; }
    else if (e.flash > 0) { fr = mobFrames(art, 'hurt'); k = 0; }
    else if (moving || e.st === 'charge') { fr = mobFrames(art, 'walk'); k = (e.bob * 0.18) % 1; }
    else { fr = mobFrames(art, 'idle'); k = (e.bob * 0.08) % 1; }
    f = fr[Math.min(fr.length - 1, (k * fr.length) | 0)];
  } else {
    f = mobFrames(art)[0];
    const sp = e.d.fly || e.d.phase ? 0 : 0.035;
    sy = 1 + Math.sin(e.bob * 1.4) * sp; sx = 1 - Math.sin(e.bob * 1.4) * sp * 0.6;
  }
  const bob = e.d.fly || e.d.phase || (art.v && /wraith|slime4|slime6|wraith/.test(art.v)) ? Math.sin(e.bob) * 3 : 0;
  ctx.save(); ctx.translate(e.x + (e.ox || 0), yy + bob); ctx.scale(sx, sy);
  if (art.gold) { ctx.filter = 'sepia(1) saturate(4) brightness(1.3)'; }
  drawFrame(img, f, 0, 0, sc, flip, alpha);
  ctx.filter = 'none';
  if (e.flash > 0) drawFrameFlash(img, f, 0, 0, sc, flip, e.boss ? 0.15 : 0.6);
  ctx.restore();
  const topY = yy - f[3] * sc * 0.95;
  if (G.party && !e.d.phase) {
    const cx = e.x + (e.ox || 0), hc = ['#ff4a6a', '#ffd23f', '#5aff8a', '#5ab8ff'][(e.bob * 10 | 0) % 4];
    ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(cx - 5, topY + 2); ctx.lineTo(cx, topY - 10); ctx.lineTo(cx + 5, topY + 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - 1.5, topY - 12, 3, 3);
  }
  if (e.burnT > 0 && Math.random() < 0.3) PT.push({ x: e.x + rand(-6, 6), y: e.y - 6, vx: 0, vy: -40, t: 0, life: 0.4, col: '#ff8a2a', size: 3, glow: true });
  if (e.slow > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#6ad8ff', e.x, e.y, e.r * 1.8, 0.3); ctx.globalCompositeOperation = 'source-over'; }
  if (!e.boss && e.hp < e.maxHp) {
    const w = e.r * 2.2, y = topY - 4;
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 5);
    ctx.fillStyle = e.elite ? '#ffb02a' : '#e8364a'; ctx.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.maxHp), 3);
  }
  if (e.st === 'fuse') { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ff5a1a', e.x, e.y, 50, 0.6); ctx.globalCompositeOperation = 'source-over'; }
}
// Загибель: анімація смерті або розпад у фіолетовий дим
function drawCorpse(f, T) {
  const k = f.t / f.life, img = mobImg(f.art);
  if (isAnimBoss(f.art)) {
    const fr = bossAnimFrames(f.art, 'q', 'death'), fi = fr[Math.min(fr.length - 1, (k * 1.25 * fr.length) | 0)];
    drawFrame(ART.img['ba_' + f.art.ba], fi, f.x, f.y, f.sc, f.flip, k > 0.85 ? (1 - k) / 0.15 : 1);
  } else if (f.art.a) {
    const fr = mobFrames(f.art, 'death'), fi = fr[Math.min(fr.length - 1, (k * 1.6 * fr.length) | 0)];
    drawFrame(img, fi, f.x, f.y, f.sc, f.flip, k > 0.7 ? (1 - k) / 0.3 : 1);
  } else {
    const fi = mobFrames(f.art)[0];
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1 + k * 0.3, 1 - k * 0.8);
    drawFrame(img, fi, 0, 0, f.sc, f.flip, Math.max(0, 1 - k * 1.6)); ctx.restore();
    const n = ['fx4_0', 'fx4_1', 'fx4_2'][Math.min(2, (k * 3) | 0)];
    drawProp(n, f.x, f.y - f.h * 0.4, (f.h * 0.9 / 100) * (0.6 + k), 0, 1 - k);
  }
}

function drawPickup(p, T) {
  const bob = Math.sin(T * 4 + p.x) * 2;
  if (p.kind === 'xp') {
    const r = 4 + Math.min(6, p.v);
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#4ad9e8', p.x, p.y + bob, r * 2.6, 0.8); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#c8fbff'; ctx.save(); ctx.translate(p.x, p.y + bob); ctx.rotate(Math.PI / 4); ctx.fillRect(-r / 2, -r / 2, r, r); ctx.restore();
  } else if (p.kind === 'coin') {
    shadow(p.x, p.y + 6, 5); drawSprite('coin', p.x, p.y + 4 + bob, 2);
  } else if (p.kind === 'heart') {
    shadow(p.x, p.y + 8, 7); drawGlow('#ff3a5a', p.x, p.y + bob - 2, 20, 0.3); if (!drawUiIcon('heart', p.x, p.y + bob, 18)) drawSprite('heart', p.x, p.y + 6 + bob, 2.4);
  } else if (p.kind === 'soul') {
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#7ae8ff', p.x, p.y + bob, 22, 0.9); drawGlow('#ffffff', p.x, p.y + bob, 8, 0.8); ctx.globalCompositeOperation = 'source-over';
  } else if (p.kind === 'item') {
    const rc = itemColor(p.v);
    ctx.globalCompositeOperation = 'lighter'; drawGlow(rc, p.x, p.y + bob, 30, 0.7);
    if (p.v.tier >= 4 || p.v.set) { ctx.globalAlpha = 0.35; ctx.fillStyle = rc; ctx.fillRect(p.x - 1.5, p.y - 60 + bob, 3, 50); ctx.globalAlpha = 1; }
    ctx.globalCompositeOperation = 'source-over';
    shadow(p.x, p.y + 10, 9);
    drawItemIcon(ctx, p.v, p.x - 13, p.y - 13 + bob, 26);
  } else if (p.kind === 'buff') {
    const b = BUFFS[p.v];
    ctx.globalCompositeOperation = 'lighter'; drawGlow(b.col, p.x, p.y + bob, 26, 0.7); ctx.globalCompositeOperation = 'source-over';
    if (drawUiIcon(BUFF_ICON[p.v], p.x, p.y + bob, p.v === 'bomb' ? 20 : 24)) return;
    ctx.save(); ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = '#120a18'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(9, 0); ctx.lineTo(0, 10); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = b.col; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = b.col; ctx.fillRect(-3, -3, 6, 6); ctx.restore();
  }
}
function drawScroll(sc, T) {
  const y = sc.y + Math.sin(T * 2.5) * 3;
  shadow(sc.x, sc.y + 10, 9);
  ctx.globalCompositeOperation = 'lighter'; drawGlow('#f2d27a', sc.x, y, 30, 0.55); ctx.globalCompositeOperation = 'source-over';
  if (drawUiIcon('scroll', sc.x, y, 26)) return;
  ctx.fillStyle = '#07040c'; ctx.fillRect(sc.x - 9, y - 7, 18, 14);
  ctx.fillStyle = '#e8d8a8'; ctx.fillRect(sc.x - 8, y - 6, 16, 12);
  ctx.fillStyle = '#b89858'; ctx.fillRect(sc.x - 9, y - 7, 3, 14); ctx.fillRect(sc.x + 6, y - 7, 3, 14);
  ctx.fillStyle = '#8a6a3a'; for (let i = 0; i < 3; i++) ctx.fillRect(sc.x - 4, y - 3 + i * 3, 8, 1);
  ctx.fillStyle = '#a02030'; ctx.fillRect(sc.x - 1, y + 3, 3, 3);
}

function drawStairs(x, y, T) {
  const open = M.stairsOpen;
  if (ART.img.tiles) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 21, 17, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#050307'; ctx.fillRect(x - 24, y - 20, 48, 40);
    ctx.drawImage(ART.img.tiles, 6 * 64 + 4, 3 * 64 + 14, 56, 46, x - 26, y - 21, 52, 43);
    const gr = ctx.createRadialGradient(x, y + 4, 4, x, y, 22); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - 24, y - 20, 48, 40); ctx.restore();
    ctx.strokeStyle = '#3a3448'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 21, 17, 0, 0, Math.PI * 2); ctx.stroke();
  }
  else { ctx.fillStyle = '#050307'; ctx.fillRect(x - 18, y - 16, 36, 32);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#3a3150', '#2c2540', '#201a30', '#141020'][i]; ctx.fillRect(x - 16 + i * 2, y - 14 + i * 7, 32 - i * 4, 5); } }
  if (open) {
    ctx.globalCompositeOperation = 'lighter';
    drawGlow('#9a5cff', x, y + 4, 44 + Math.sin(T * 3) * 4, 0.7);
    for (let i = 0; i < 3; i++) { const k = (T * 0.6 + i / 3) % 1; drawGlow('#c9a0ff', x + Math.sin(i * 2 + T) * 10, y + 10 - k * 40, 6, 1 - k); }
    ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.strokeStyle = '#5a2030'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 16, y - 14); ctx.lineTo(x + 16, y + 16); ctx.moveTo(x + 16, y - 14); ctx.lineTo(x - 16, y + 16); ctx.stroke();
  }
}

function drawShrine(sh, T) {
  shadow(sh.x, sh.y + 12, 20);
  if (ART.img.props) drawProp('q1', sh.x, sh.y + 16, 0.36);
  else { ctx.fillStyle = '#2a2238'; ctx.fillRect(sh.x - 14, sh.y - 2, 28, 14); ctx.fillStyle = '#3e3355'; ctx.fillRect(sh.x - 12, sh.y - 4, 24, 4); }
  if (!sh.used) {
    const fy = sh.y - 34 + Math.sin(T * 2) * 4;
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#c98bff', sh.x, fy, 40, 0.7); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(sh.x, fy); ctx.rotate(T);
    ctx.fillStyle = '#e8c8ff'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(0, 9); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

// Факел чи жаровня з полум'ям чужого кольору: верх спрайта перефарбовано один раз і збережено
const ODD_SPR = {};
function oddSprite(n, col, cut) {
  const key = n + col; if (ODD_SPR[key]) return ODD_SPR[key];
  const f = propFrame(n), im = ART.img.props; if (!f || !im) return null;
  const c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; const g = c.getContext('2d');
  g.drawImage(im, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
  if (col) { g.globalCompositeOperation = 'hue'; g.fillStyle = col; g.fillRect(0, 0, f[2], cut); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); }
  else g.clearRect(0, 0, f[2], cut);
  return ODD_SPR[key] = c;
}
function drawLight(l, T) {
  if (l.k === 'odd') {
    const n = l.fl ? 'p25' : 'p21', sc = l.fl ? 0.42 : 0.55, s = oddSprite(n, l.cl, l.fl ? 28 : 28); if (l.fl) shadow(l.x, l.y + 10, 10);
    if (s) ctx.drawImage(s, l.x - s.width * sc / 2, l.y + 12 - s.height * sc, s.width * sc, s.height * sc);
    const q = Math.sin(T * 12 + l.ph) * 1.5; ctx.globalCompositeOperation = 'lighter'; drawGlow(l.cl, l.x, l.y - (l.fl ? 12 : 8), 18 + q, 0.8); ctx.globalCompositeOperation = 'source-over'; return;
  }
  const add = () => { ctx.globalCompositeOperation = 'lighter'; }, norm = () => { ctx.globalCompositeOperation = 'source-over'; };
  const f = Math.sin(T * 12 + l.ph) * 1.5;
  if (l.k === 'torch') {
    if (ART.img.props) drawProp('p21', l.x, l.y + 12, 0.55);
    else { ctx.fillStyle = '#3a2410'; ctx.fillRect(l.x - 2, l.y - 2, 4, 10); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(l.x - 4, l.y - 3, 8, 3); }
    add(); drawGlow('#ff7a1a', l.x, l.y - 8, 18 + f, 0.9); drawGlow('#ffe08a', l.x, l.y - 7, 7 + f * 0.5, 1); norm();
    if (Math.random() < 0.05 && PT.length < 400) PT.push({ x: l.x + rand(-2, 2), y: l.y - 10, vx: rand(-8, 8), vy: -40, t: 0, life: 0.6, col: '#ffb347', size: 2, glow: true });
  } else if (l.k === 'brazier') {
    shadow(l.x, l.y + 10, 10);
    if (ART.img.props) drawProp('p25', l.x, l.y + 12, 0.42);
    else { ctx.fillStyle = '#2a2018'; ctx.fillRect(l.x - 2, l.y - 2, 4, 12); ctx.fillRect(l.x - 7, l.y + 8, 14, 3); ctx.fillStyle = '#6a5040'; ctx.fillRect(l.x - 9, l.y - 6, 18, 5); }
    add(); drawGlow('#ff7a1a', l.x, l.y - 12, 22 + f, 0.9); drawGlow('#ffe08a', l.x, l.y - 10, 9 + f, 1); norm();
    if (Math.random() < 0.08 && PT.length < 400) PT.push({ x: l.x + rand(-5, 5), y: l.y - 12, vx: rand(-10, 10), vy: -50, t: 0, life: 0.7, col: '#ffb347', size: 2, glow: true });
  } else if (l.k === 'candle') {
    for (const [dx, h] of [[-5, 8], [0, 12], [5, 6]]) {
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(l.x + dx - 1.5, l.y + 6 - h, 3, h); ctx.fillStyle = '#b8a888'; ctx.fillRect(l.x + dx - 1.5, l.y + 5, 3, 1);
      add(); drawGlow('#ffcf6a', l.x + dx, l.y + 3 - h, 6 + f * 0.3, 0.9); norm();
    }
  } else if (l.k === 'mushroom') {
    const col = l.c ? '#c06aff' : '#4af0d0';
    for (const [dx, h, r] of [[-5, 6, 4], [3, 10, 6], [8, 4, 3]]) {
      ctx.fillStyle = '#d8d0c0'; ctx.fillRect(l.x + dx - 1, l.y + 6 - h, 2, h);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(l.x + dx, l.y + 6 - h, r, r * 0.6, 0, Math.PI, 0); ctx.fill();
    }
    add(); drawGlow(col, l.x, l.y - 2, 20 + f, 0.6); norm();
  } else if (l.k === 'crystal' || l.k === 'crystal_ice') {
    const col = l.k === 'crystal' ? '#ff8af0' : '#9ae0ff', hi = l.k === 'crystal' ? '#ffe0fa' : '#e8faff';
    if (ART.img.props && l.k === 'crystal') { drawProp('p28', l.x, l.y + 12, 0.55); add(); drawGlow(col, l.x, l.y, 18 + f, 0.6); norm(); return; }
    for (const [dx, h, w] of [[-5, 10, 4], [1, 16, 5], [6, 8, 3]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(l.x + dx - w / 2, l.y + 8); ctx.lineTo(l.x + dx, l.y + 8 - h); ctx.lineTo(l.x + dx + w / 2, l.y + 8); ctx.fill();
      ctx.fillStyle = hi; ctx.fillRect(l.x + dx - 0.5, l.y + 9 - h * 0.7, 1, h * 0.4);
    }
    add(); drawGlow(col, l.x, l.y, 18 + f, 0.6); norm();
  } else if (l.k === 'firefly' || l.k === 'void') {
    const [x, y] = lightPos(l, T), col = l.k === 'void' ? '#c08aff' : '#e8ff80';
    add(); drawGlow(col, x, y, 7 + Math.sin(T * 5 + l.ph) * 2, 0.9); norm();
  }
}

// фонова сцена для меню
function setupMenuScene() {
  M = genMap(rndi(0, 9) * 10 + rndi(1, 9), false);
  E = []; PB = []; EB = []; PK = []; PT = []; NUM = []; FX = [];
  G.menuT = Math.random() * 20;
}
