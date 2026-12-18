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
  return M.t[j * MW + i] === 0;
}
function collides(x, y, r) {
  r *= 0.8;
  return solidAt(x - r, y - r) || solidAt(x + r, y - r) || solidAt(x - r, y + r) || solidAt(x + r, y + r);
}
function moveEnt(e, dx, dy) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8));
  const sx = dx / steps, sy = dy / steps; let hit = false;
  for (let i = 0; i < steps; i++) {
    if (!collides(e.x + sx, e.y, e.r)) e.x += sx; else hit = true;
    if (!collides(e.x, e.y + sy, e.r)) e.y += sy; else hit = true;
  }
  return hit;
}
function los(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12);
  for (let i = 1; i < n; i++) if (solidAt(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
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
    gear: startGear(heroId), bag: [], newItems: 0,
  };
  p.hp = p.maxHp;
  applyGear(p);
  p.hp = p.maxHp;
  return p;
}

const xpNeed = lv => Math.floor(5 + lv * 5 + lv * lv * 0.6);

function startRun() {
  const heroId = Save.hero;
  P = newPlayer(heroId);
  R = { floor: 0, kills: 0, time: 0, coins: (Save.meta.gold || 0) * 15, souls: 0, dmg: 0, bosses: 0, hero: heroId, combo: 0, comboT: 0, items: 0 };
  Save.stats.runs++; persist();
  UI.clearToasts();
  G.pendingLv = 0; G.slow = 1; G.dying = 0;
  loadFloor(1);
  G.state = 'play';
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
  loadFloor(R.floor);
  G.state = 'play';
  UI.enterGame();
}

// Збереження забігу (чекпоінт)
function saveRun() {
  if (!P || !R || G.state === 'dead' || G.state === 'dying') return;
  try { Save.run = JSON.parse(JSON.stringify({ P, R, v: 1 })); persist(); } catch (e) { }
}
function clearRun() { Save.run = null; persist(); }

function loadFloor(n) {
  R.floor = n;
  const boss = n % 5 === 0;
  const scroll = !boss && Save.lore < LORE.scrolls.length && (n === 1 || Math.random() < 0.55);
  M = genMap(n, boss, { extraChest: !!Save.meta.treasure, scroll });
  E = []; PB = []; EB = []; PK = []; PT = []; NUM = []; FX = [];
  P.x = M.start.x; P.y = M.start.y; cam.x = P.x; cam.y = P.y;
  explored = new Uint8Array(MW * MH); ffTile = -1;
  if (boss) spawnBoss(n);
  else spawnEnemies(n);
  if (n > Save.stats.bestFloor) { Save.stats.bestFloor = n; }
  const bi = ((n / 5) - 1) % BOSSES.length;
  UI.floorBanner(n, boss ? L(BOSSES[bi].name) : L(M.theme.name), boss, boss ? L(LORE.bossIntro[bi]) : L(LORE.zones[Math.floor((n - 1) / 5) % 3]));
  Sound.music(boss ? 'boss' : 'calm');
  UI.setBoss(null);
  saveRun();
}

function spawnEnemies(n) {
  const pool = Object.entries(ENEMIES).filter(([, d]) => d.minF <= n && d.w > 0);
  const totalW = pool.reduce((s, [, d]) => s + d.w, 0);
  const pickType = () => { let r = Math.random() * totalW; for (const [k, d] of pool) { r -= d.w; if (r <= 0) return k; } return pool[0][0]; };
  M.rooms.forEach((room, i) => {
    if (i === 0) return;
    const cnt = Math.min(10, 2 + Math.floor(Math.random() * (2 + n * 0.35)) + (room.w * room.h > 80 ? 1 : 0));
    for (let k = 0; k < cnt; k++) {
      const x = (room.x + 1 + Math.random() * (room.w - 2)) * TILE, y = (room.y + 1 + Math.random() * (room.h - 2)) * TILE;
      if (collides(x, y, 14)) continue;
      const elite = n >= 2 && Math.random() < Math.min(0.18, 0.05 + n * 0.006);
      E.push(makeEnemy(pickType(), x, y, elite));
    }
  });
}

function makeEnemy(type, x, y, elite) {
  const d = ENEMIES[type];
  const fs = 1 + (R.floor - 1) * 0.17, ds = 1 + (R.floor - 1) * 0.085;
  const e = {
    type, d, x, y, elite, r: d.r * (elite ? 1.3 : 1) * (d.scale || 1),
    hp: d.hp * fs * (elite ? 3 : 1), dmg: d.dmg * ds * (elite ? 1.35 : 1), spd: d.spd * rand(0.88, 1.12),
    sc: 3 * (d.scale || 1) * (elite ? 1.3 : 1), spr: d.spr,
    aggro: false, cd: rand(0.5, 2), flash: 0, hitCd: 0, slow: 0, burnT: 0, burnD: 0, burnTick: 0, kx: 0, ky: 0,
    st: '', stT: 0, shots: 0, face: 1, bob: Math.random() * 6, wx: 0, wy: 0, wt: 0, dead: false,
  };
  e.maxHp = e.hp;
  return e;
}

function spawnBoss(n) {
  const bi = ((n / 5) - 1) % BOSSES.length, b = BOSSES[bi];
  const lvl = n / 5 - 1;
  const c = M.rooms[1];
  const e = {
    type: 'boss', boss: true, bi, d: { col: b.col, xp: 40 }, name: b.name, x: (c.x + c.w / 2) * TILE, y: (c.y + 6) * TILE,
    r: b.r, sc: b.scale, spr: b.spr, hp: 650 * (1 + lvl * 0.6), dmg: 14 * (1 + lvl * 0.3), spd: 58,
    aggro: false, cd: 2, cd2: 5, cd3: 3, flash: 0, hitCd: 0, slow: 0, burnT: 0, burnD: 0, burnTick: 0, kx: 0, ky: 0,
    st: '', stT: 0, face: 1, bob: 0, z: 0, ang: 0, dead: false, phase2: false,
  };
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

function damageEnemy(e, amount, crit, kx = 0, ky = 0) {
  if (e.dead) return;
  if (!e.boss && P.execute && (e.hp - amount) / e.maxHp < P.execute) amount = e.hp;
  e.hp -= amount; e.flash = 0.09; e.aggro = true;
  R.dmg += amount;
  if (!e.boss) { e.kx += kx; e.ky += ky; }
  if (P.leech) { const h = amount * P.leech; P.hp = Math.min(P.maxHp, P.hp + h); }
  addNum(e.x, e.y - e.r, Math.round(amount), crit ? '#ffd23f' : '#ffffff', crit);
  Sound.play('hit');
  if (e.hp <= 0) killEnemy(e);
}

function killEnemy(e) {
  if (e.dead) return;
  e.dead = true;
  R.kills++; Save.stats.kills++;
  R.combo++; R.comboT = 2.5;
  const col = e.d.col || '#ffffff';
  particles(e.x, e.y, col, e.boss ? 80 : 14, e.boss ? 260 : 140, 0.6, 3);
  particles(e.x, e.y, '#2a0a14', e.boss ? 30 : 6, 80, 0.9, 4);
  Sound.play('kill');
  dropPickup('xp', e.x, e.y, e.d.xp * (e.elite ? 3 : 1));
  if (Math.random() < 0.35 || e.elite) dropPickup('coin', e.x, e.y, Math.ceil(rand(1, 3) * (1 + R.floor * 0.15) * (e.elite ? 3 : 1)));
  if (Math.random() < 0.035) dropPickup('heart', e.x, e.y, 20);
  if (Math.random() < 0.025 || e.elite) dropPickup('buff', e.x, e.y, ['rage', 'haste', 'shield', 'bomb'][(Math.random() * 4) | 0]);
  if (e.elite) { dropPickup('soul', e.x, e.y, 1 + (Math.random() < 0.4 ? 1 : 0)); shake(6); if (Math.random() < 0.15) dropPickup('item', e.x, e.y, randomItem(R.floor, luck())); }
  else if (!e.boss && Math.random() < 0.006) dropPickup('item', e.x, e.y, randomItem(R.floor, luck()));
  if (e.d.split) for (let i = 0; i < 2; i++) { const s = makeEnemy('slimeling', e.x + rand(-10, 10), e.y + rand(-10, 10), false); s.aggro = true; E.push(s); }
  if (e.d.explode && !e.exploded) explode(e, false);
  if (e.boss) bossDefeated(e);
}
const luck = () => (Save.meta.luck || 0);

function explode(e, hurtPlayer = true) {
  e.exploded = true;
  const R0 = 78;
  FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: R0, t: 0, life: 0.35, col: '#ff9a3a' });
  particles(e.x, e.y, '#ffb347', 30, 240, 0.5, 4, true);
  particles(e.x, e.y, '#3a2a20', 16, 120, 0.9, 5);
  Sound.play('boom'); shake(10);
  if (hurtPlayer && d2(P.x, P.y, e.x, e.y) < (R0 + P.r) ** 2) hurtPlayerFn(e.dmg, null);
  if (!e.dead) { e.dead = true; R.kills++; Save.stats.kills++; dropPickup('xp', e.x, e.y, e.d.xp); }
}

function hurtPlayerFn(dmg, src) {
  if (P.inv > 0 || G.god || G.state !== 'play') return;
  if (P.shield > 0) {
    P.shield--; P.inv = 0.5; Sound.play('shield');
    FX.push({ k: 'ring', x: P.x, y: P.y, r: 10, max: 50, t: 0, life: 0.3, col: '#6ad8ff' });
    if (P.shield <= 0) delete P.buffs.shield;
    return;
  }
  dmg *= Math.max(0.3, 1 - P.armor * 0.06);
  P.hp -= dmg; P.inv = 0.6; R.combo = 0; G.lastHit = src ? (src.boss ? 'boss' : src.type) : 'bullet';
  addNum(P.x, P.y - 20, Math.round(dmg), '#ff4a5a', true);
  shake(9); vibrate(45); Sound.play('hurt'); UI.hurtFlash();
  particles(P.x, P.y, '#c01830', 10, 130, 0.5, 3);
  if (src && P.thorns && !src.dead) damageEnemy(src, playerDamage() * P.thorns, false);
  if (P.hp <= 0) {
    if (P.revives > 0) {
      P.revives--; P.hp = P.maxHp * 0.5; P.inv = 2.5;
      novaBlast(220, playerDamage() * 6, '#ffcf5a');
      UI.toast(T('second_life'), '#ffcf5a'); Sound.play('level');
    } else startDying();
  }
}

function novaBlast(radius, dmg, col) {
  FX.push({ k: 'ring', x: P.x, y: P.y, r: 10, max: radius, t: 0, life: 0.4, col });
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
  R.bosses++; Save.stats.bosses++;
  for (let i = 0; i < 8 + R.floor; i++) dropPickup('soul', e.x + rand(-20, 20), e.y + rand(-20, 20), 1);
  for (let i = 0; i < 8; i++) dropPickup('coin', e.x, e.y, Math.ceil(5 + R.floor));
  dropPickup('heart', e.x, e.y, 40);
  dropPickup('item', e.x, e.y, randomItem(R.floor + 2, luck() + 2, 2));
  M.stairsOpen = true;
  M.chests.push({ x: e.x, y: e.y + 50, open: false, boss: true });
  for (const o of E) if (!o.dead && !o.boss) { killEnemy(o); }
  EB = [];
  shake(18); vibrate(200); Sound.play('boom');
  FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: 400, t: 0, life: 0.8, col: e.d.col });
  UI.setBoss(null);
  UI.toast(L(e.name) + ' ' + L(BOSSES[e.bi].won) + '!', '#ffcf5a', 3000);
  setTimeout(() => UI.toast(L(LORE.bossDeath[e.bi]), '#e8dcff', 4200), 1200);
  Sound.music('calm');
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
    Sound.play('level'); vibrate(30);
    particles(P.x, P.y, '#7ae8ff', 30, 200, 0.6, 3, true);
    UI.openChoice(T('level_title', P.level), rollPerks(3, luck() * 0.4), 0);
  }
}

// ================== Оновлення ==================
function update(dt) {
  R.time += dt; Save.stats.playTime += dt;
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
  cam.x += (P.x - cam.x) * Math.min(1, dt * 8);
  cam.y += (P.y - cam.y) * Math.min(1, dt * 8);
  checkLevelUps();
}

function updatePlayer(dt) {
  let mx = input.jx, my = input.jy;
  const k = input.keys;
  if (k.ArrowLeft || k.KeyA) mx -= 1; if (k.ArrowRight || k.KeyD) mx += 1;
  if (k.ArrowUp || k.KeyW) my -= 1; if (k.ArrowDown || k.KeyS) my += 1;
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  P.inv -= dt; P.dashCd -= dt;
  for (const b in P.buffs) { if (b === 'shield') continue; P.buffs[b] -= dt; if (P.buffs[b] <= 0) delete P.buffs[b]; }
  const spd = 150 * P.speedMul * (P.buffs.haste > 0 ? 1.35 : 1);
  if (P.dashT > 0) {
    P.dashT -= dt;
    moveEnt(P, P.dashX * 620 * dt, P.dashY * 620 * dt);
    if (Math.random() < 0.8) PT.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: 0, life: 0.25, col: P.color, size: 6, glow: true });
  } else {
    moveEnt(P, mx * spd * dt, my * spd * dt);
  }
  if (Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1;
  P.moving = ml > 0.1;
  if (P.moving) P.walk += dt * 10;
  if (P.regen) P.hp = Math.min(P.maxHp, P.hp + P.regen * dt);
  if (input.dash) { input.dash = false; dash(mx, my); }
}

function dash(mx, my) {
  if (P.dashCd > 0 || G.state !== 'play') return;
  let dx = mx, dy = my;
  if (Math.hypot(dx, dy) < 0.1) { dx = P.face; dy = 0; }
  const l = Math.hypot(dx, dy); P.dashX = dx / l; P.dashY = dy / l;
  P.dashT = 0.17; P.inv = Math.max(P.inv, 0.3); P.dashCd = 2.4 * P.dashCdMul;
  Sound.play('dash'); vibrate(15);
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
  P.shots++;
  const base = Math.atan2(tgt.y - P.y, tgt.x - P.x);
  P.aimA = base;
  if (Math.cos(base) !== 0) P.face = Math.cos(base) > 0 ? 1 : -1;
  const per = P.projectiles + w.proj;
  const n = per + (P.twin && P.shots % 4 === 0 ? per : 0);
  const spread = w.blade ? 0.22 : 0.16;
  const spd = w.spd * P.bspMul, range = w.range * P.rangeMul;
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * spread;
    const crit = Math.random() < P.crit;
    const dmg = playerDamage() * (crit ? P.critMul : 1);
    PB.push({
      x: P.x + Math.cos(a) * 14, y: P.y + Math.sin(a) * 14, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, a,
      dmg, crit, r: 5 * P.bulletSize * w.size, life: range / spd * 1.15, pierce: P.pierce + w.pierce, bounce: P.bounce, hit: new Set(),
      splash: w.splash, kind: w.arrow ? 'arrow' : w.blade ? 'blade' : w.splash ? 'orb' : 'bolt',
    });
  }
  Sound.play(w.arrow ? 'bow' : 'shoot');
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
      if (d2(bx, by, e.x, e.y) < (e.r + 10) ** 2) { e.orbCd = G.t + 0.45; damageEnemy(e, dmg, false, Math.cos(a) * 120, Math.sin(a) * 120); }
    }
  }
}

function enemyShoot(e, ang, spd, col, dmg) {
  EB.push({ x: e.x, y: e.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 6, dmg: dmg || e.dmg, life: 4, col: col || '#ff5a3a', src: e });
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
    e.flash -= dt; e.hitCd -= dt; e.cd -= dt; e.bob += dt * 6;
    if (e.slow > 0) e.slow -= dt;
    if (e.burnT > 0) {
      e.burnT -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick = 0.5; damageEnemy(e, e.burnD * 0.5, false); particles(e.x, e.y - 6, '#ff8a2a', 3, 40, 0.4, 2, true); if (e.dead) continue; }
    }
    // відкидання
    if (e.kx || e.ky) {
      if (e.d.phase || e.boss) { e.x += e.kx * dt; e.y += e.ky * dt; } else moveEnt(e, e.kx * dt, e.ky * dt);
      e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
      if (Math.abs(e.kx) < 4) e.kx = 0; if (Math.abs(e.ky) < 4) e.ky = 0;
    }
    const dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1;
    if (!e.aggro) {
      if ((e.boss && dist < 600) || (dist < 330 && (e.d.phase || los(e.x, e.y, P.x, P.y)))) {
        e.aggro = true;
        if (e.boss) { UI.setBoss(e); Sound.play('roar'); shake(12); vibrate(150); }
      } else {
        // блукання
        e.wt -= dt;
        if (e.wt <= 0) { e.wt = rand(1, 3); const a = Math.random() * 6.28; e.wx = Math.cos(a) * 0.3; e.wy = Math.sin(a) * 0.3; if (Math.random() < 0.4) e.wx = e.wy = 0; }
        if (!e.boss) moveEnt(e, e.wx * e.spd * dt, e.wy * e.spd * dt);
        continue;
      }
    }
    if (e.boss) { updateBoss(e, dt, dx, dy, dist); continue; }
    const slowM = e.slow > 0 ? 0.5 : 1;
    let mvx = 0, mvy = 0, sp = e.spd * slowM;
    const d = e.d;
    if (d.phase) { mvx = dx / dist; mvy = dy / dist; }
    else {
      const fd = (dist < TILE * 1.5 || los(e.x, e.y, P.x, P.y)) ? null : flowDir(e);
      if (fd) { mvx = fd[0]; mvy = fd[1]; } else { mvx = dx / dist; mvy = dy / dist; }
    }
    if (d.ranged) {
      const seen = dist < 380 && los(e.x, e.y, P.x, P.y);
      if (seen && dist < d.ranged.keep) { mvx = -mvx * 0.7; mvy = -mvy * 0.7; }
      else if (seen && dist < d.ranged.keep + 90) { mvx = -dy / dist * 0.5; mvy = dx / dist * 0.5; }
      if (seen && e.cd <= 0) {
        e.cd = d.ranged.cd * rand(0.85, 1.15);
        const a = Math.atan2(dy, dx), sp2 = d.ranged.spread || 1;
        for (let i = 0; i < sp2; i++) enemyShoot(e, a + (i - (sp2 - 1) / 2) * 0.22, d.ranged.spd, d.ranged.color, e.dmg * 0.9);
        Sound.play('enemyShot');
        e.shots++;
        if (d.teleport && e.shots % 2 === 0) {
          const p = randomFloorNear(P.x, P.y, 140, 240);
          if (p) { particles(e.x, e.y, '#ff4ad2', 14, 120, 0.4, 3, true); e.x = p.x; e.y = p.y; particles(e.x, e.y, '#ff4ad2', 14, 120, 0.4, 3, true); }
        }
      }
    }
    if (d.explode) {
      if (e.st === 'fuse') {
        e.stT -= dt; sp = 0; e.flash = (e.stT * 10 | 0) % 2 ? 0.05 : 0;
        if (e.stT <= 0) { explode(e, true); continue; }
      } else if (dist < 46) { e.st = 'fuse'; e.stT = 0.55; }
    }
    if (d.charge) {
      if (e.st === 'wind') { e.stT -= dt; sp = 0; e.ox = rand(-2, 2); if (e.stT <= 0) { e.st = 'charge'; e.stT = 0.55; } }
      else if (e.st === 'charge') {
        e.stT -= dt; e.ox = 0;
        if (moveEnt(e, e.cx * 400 * dt, e.cy * 400 * dt)) { e.st = ''; e.cd = 3; shake(5); particles(e.x, e.y, '#8a7a6a', 10, 100, 0.5, 4); }
        if (e.stT <= 0) { e.st = ''; e.cd = 3.5; }
        sp = 0;
        if (Math.random() < 0.6) particles(e.x, e.y + 10, '#5a5048', 1, 30, 0.5, 4);
      } else if (e.cd <= 0 && dist < 240 && los(e.x, e.y, P.x, P.y)) {
        e.st = 'wind'; e.stT = 0.6; e.cx = dx / dist; e.cy = dy / dist;
        FX.push({ k: 'line', x: e.x, y: e.y, x2: e.x + e.cx * 220, y2: e.y + e.cy * 220, t: 0, life: 0.6, col: '#ff4a3a' });
      }
    }
    if (sp > 0) {
      if (d.phase) { e.x += mvx * sp * dt; e.y += mvy * sp * dt; }
      else moveEnt(e, mvx * sp * dt, mvy * sp * dt);
    }
    if (Math.abs(dx) > 2) e.face = dx > 0 ? 1 : -1;
    if (dist < e.r + P.r && e.hitCd <= 0 && !(d.explode)) { e.hitCd = 0.8; hurtPlayerFn(e.dmg, e); }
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
  const ang = Math.atan2(dy, dx);
  e.cd2 -= dt; e.cd3 -= dt;
  if (!e.phase2 && e.hp < e.maxHp * 0.5) { e.phase2 = true; UI.toast(T('boss_rage'), '#ff5a5a'); Sound.play('roar'); shake(10); }
  const rate = e.phase2 ? 0.7 : 1;
  const slowM = e.slow > 0 ? 0.7 : 1;
  if (e.bi === 0) { // Кістяний Король
    moveEnt(e, dx / dist * e.spd * slowM * dt, dy / dist * e.spd * slowM * dt);
    if (e.cd <= 0) {
      e.cd = 2.6 * rate;
      const n = e.phase2 ? 20 : 14, off = Math.random();
      for (let i = 0; i < n; i++) enemyShoot(e, (i + off) * Math.PI * 2 / n, 170, '#ffcc33', e.dmg * 0.8);
      if (e.phase2) setTimeout(() => { if (!e.dead && G.state === 'play') for (let i = 0; i < n; i++) enemyShoot(e, (i + off + 0.5) * Math.PI * 2 / n, 140, '#ffcc33', e.dmg * 0.8); }, 350);
      Sound.play('enemyShot');
    }
    if (e.cd2 <= 0) {
      e.cd2 = 7 * rate;
      for (let i = 0; i < 3; i++) { const p = randomFloorNear(e.x, e.y, 60, 120); if (p) { const s = makeEnemy('skel', p.x, p.y, false); s.aggro = true; E.push(s); particles(p.x, p.y, '#d8d2c0', 10, 80, 0.5, 3); } }
      UI.toast(T('boss_summons'), '#ffcc33', 1500);
    }
    if (e.cd3 <= 0) { e.cd3 = 1.6 * rate; for (let i = -1; i <= 1; i++) enemyShoot(e, ang + i * 0.18, 240, '#ffe680', e.dmg * 0.7); }
  } else if (e.bi === 1) { // Матір Слизу
    if (e.st === 'jump') {
      e.stT += dt; const k = Math.min(1, e.stT / 0.75);
      e.x = e.jx0 + (e.jx1 - e.jx0) * k; e.y = e.jy0 + (e.jy1 - e.jy0) * k; e.z = Math.sin(k * Math.PI) * 120;
      if (k >= 1) {
        e.st = ''; e.z = 0; shake(14); vibrate(80); Sound.play('boom');
        FX.push({ k: 'ring', x: e.x, y: e.y, r: 10, max: 110, t: 0, life: 0.4, col: '#b45cff' });
        particles(e.x, e.y, '#8e3fd0', 30, 220, 0.6, 4);
        if (d2(P.x, P.y, e.x, e.y) < (110 + P.r) ** 2) hurtPlayerFn(e.dmg * 1.6, e);
        const n = e.phase2 ? 14 : 10;
        for (let i = 0; i < n; i++) enemyShoot(e, i * Math.PI * 2 / n, 160, '#c47cff', e.dmg * 0.7);
        while (collides(e.x, e.y, e.r * 0.6)) { e.x += (P.x - e.x) * 0.1; e.y += (P.y - e.y) * 0.1; }
      }
    } else {
      moveEnt(e, dx / dist * 40 * slowM * dt, dy / dist * 40 * slowM * dt);
      if (e.cd <= 0) {
        e.cd = 3.4 * rate; e.st = 'jump'; e.stT = -0.0; e.jx0 = e.x; e.jy0 = e.y; e.jx1 = P.x; e.jy1 = P.y;
        FX.push({ k: 'tele', x: P.x, y: P.y, r: 110, t: 0, life: 0.75, col: '#b45cff' });
      }
      if (e.cd2 <= 0) { e.cd2 = 6 * rate; for (let i = 0; i < (e.phase2 ? 4 : 2); i++) { const s = makeEnemy('slimeling', e.x + rand(-30, 30), e.y + rand(-30, 30), false); s.aggro = true; if (!collides(s.x, s.y, s.r)) E.push(s); } }
      if (e.cd3 <= 0) { e.cd3 = 1.4 * rate; for (let i = -2; i <= 2; i++) enemyShoot(e, ang + i * 0.25, 190, '#c47cff', e.dmg * 0.6); }
    }
  } else { // Пожирач Тіні
    e.x += dx / dist * 70 * slowM * dt; e.y += dy / dist * 70 * slowM * dt;
    if (e.st === 'spiral') {
      e.stT -= dt; e.ang += dt * (e.phase2 ? 4.2 : 3.2);
      e.cd3 -= 0;
      if (((e.stT * 10) | 0) !== e.lastS) {
        e.lastS = (e.stT * 10) | 0;
        const arms = e.phase2 ? 4 : 3;
        for (let i = 0; i < arms; i++) enemyShoot(e, e.ang + i * Math.PI * 2 / arms, 150, '#ff2a4a', e.dmg * 0.6);
      }
      if (e.stT <= 0) { e.st = ''; e.cd = 3 * rate; }
    } else {
      if (e.cd <= 0) { e.st = 'spiral'; e.stT = 3; e.lastS = -1; }
      if (e.cd2 <= 0) {
        e.cd2 = 5.5 * rate;
        const p = randomFloorNear(P.x, P.y, 120, 200);
        if (p) { particles(e.x, e.y, '#ff2a4a', 30, 160, 0.5, 4, true); e.x = p.x; e.y = p.y; particles(e.x, e.y, '#ff2a4a', 30, 160, 0.5, 4, true); Sound.play('zap'); }
      }
      if (e.cd3 <= 0) { e.cd3 = 1.2 * rate; for (let i = -1; i <= 1; i++) enemyShoot(e, ang + i * 0.2, 230, '#ff6a7a', e.dmg * 0.7); }
    }
  }
  e.face = dx > 0 ? 1 : -1;
  if (dist < e.r + P.r && e.hitCd <= 0 && (e.z || 0) < 20) { e.hitCd = 0.9; hurtPlayerFn(e.dmg, e); }
}

function splashHit(b, skip) {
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
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0) { b.dead = true; if (b.splash) splashHit(b, null); continue; }
    if (solidAt(b.x, b.y)) { b.dead = true; if (b.splash) splashHit(b, null); else particles(b.x - b.vx * dt, b.y - b.vy * dt, P.color, 4, 80, 0.25, 2, true); continue; }
    for (const e of E) {
      if (e.dead || b.hit.has(e)) continue;
      if (e.boss && (e.z || 0) > 40) continue;
      if (d2(b.x, b.y, e.x, e.y) < (e.r + b.r) ** 2) {
        b.hit.add(e);
        const sp = Math.hypot(b.vx, b.vy) || 1;
        damageEnemy(e, b.dmg, b.crit, b.vx / sp * 90, b.vy / sp * 90);
        particles(b.x, b.y, P.color, 4, 90, 0.25, 2, true);
        if (P.burn && Math.random() < P.burn) { e.burnT = 3; e.burnD = playerDamage() * 0.5; }
        if (P.frost && Math.random() < P.frost) { e.slow = 2; particles(e.x, e.y, '#9fe6ff', 6, 60, 0.4, 2, true); }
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
    if (b.life <= 0 || solidAt(b.x, b.y)) { b.dead = true; continue; }
    if (d2(b.x, b.y, P.x, P.y) < (b.r + P.r * 0.7) ** 2) { b.dead = true; hurtPlayerFn(b.dmg, null); }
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
    case 'soul': R.souls += p.v; Sound.play('pick'); addNum(P.x, P.y - 24, T('souls_plus', p.v), '#7ae8ff'); break;
    case 'buff': applyBuff(p.v); break;
    case 'item': gainItem(p.v); break;
  }
}
function gainItem(it) {
  R.items++; Save.stats.items++;
  Sound.play('chest'); vibrate(25);
  if (P.bag.length >= 12) {
    const v = itemValue(it); R.coins += v;
    UI.toast(T('bag_full', v), '#ffd23f', 2200); return;
  }
  P.bag.push(it); P.newItems++;
  UI.toast(T('item_found', itemName(it)), RARITY[it.rar].c, 2400);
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
  else if (k === 'bomb') { novaBlast(300, 60 + R.floor * 12, '#ff9a3a'); Sound.play('boom'); shake(12); }
  else { P.buffs[k] = b.t; Sound.play('pick'); }
  UI.toast(L(b.n) + ' · ' + L(b.d), b.col, 1800);
  vibrate(20);
}

function updateObjects(dt) {
  for (const c of M.chests) {
    if (c.open) continue;
    if (d2(c.x, c.y, P.x, P.y) < 30 * 30) openChest(c);
  }
  if (M.scroll && !M.scroll.taken && d2(M.scroll.x, M.scroll.y, P.x, P.y) < 28 * 28) takeScroll();
  const sh = M.shrine;
  const nearShrine = sh && !sh.used && d2(sh.x, sh.y, P.x, P.y) < 46 * 46;
  UI.setAction(nearShrine ? T('shrine_btn', shrineCost()) : null);
  if (M.stairsOpen && G.fadeDir === 0 && d2(M.stairs.x, M.stairs.y, P.x, P.y) < 20 * 20) descend();
}
function takeScroll() {
  M.scroll.taken = true;
  if (Save.lore >= LORE.scrolls.length) return;
  const sc = LORE.scrolls[Save.lore];
  Save.lore++; persist();
  Sound.play('pick'); vibrate(20);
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
  Sound.play('level');
  UI.openChoice(T('shrine_title') + (sh.used ? '' : T('shrine_left', 3 - sh.uses)), rollPerks(3, 2.5 + luck() * 0.4), 1);
}

function openChest(c) {
  c.open = true;
  Sound.play('chest'); vibrate(25);
  particles(c.x, c.y, '#ffd23f', 24, 160, 0.6, 3, true);
  const coins = 3 + (c.boss ? 6 : 3);
  for (let i = 0; i < coins; i++) dropPickup('coin', c.x, c.y, Math.ceil(2 + R.floor * 0.8));
  if (Math.random() < 0.45 || c.boss) dropPickup('heart', c.x, c.y, 25);
  if (Math.random() < 0.65 || c.boss) dropPickup('item', c.x, c.y, randomItem(R.floor, luck() + (c.boss ? 2 : 0), c.boss ? 1 : 0));
  if (Math.random() < 0.25) dropPickup('buff', c.x, c.y, ['rage', 'haste', 'shield', 'bomb'][(Math.random() * 4) | 0]);
  if (c.boss || Math.random() < 0.2) {
    setTimeout(() => { if (G.state === 'play') UI.openChoice(T(c.boss ? 'boss_chest' : 'chest_title'), rollPerks(3, (c.boss ? 4 : 1) + luck() * 0.4), 2); }, 250);
  }
}

function descend() {
  Sound.play('stairs');
  P.inv = 99;
  G.fadeDir = 1; G.fadeCb = () => {
    const next = R.floor + 1;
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
  for (const f of FX) f.t += dt;
  FX = FX.filter(f => f.t < f.life);
  shakeA = Math.max(0, shakeA - dt * 40);
}

function startDying() {
  G.state = 'dying'; G.dying = 1.4;
  P.hp = 0;
  Sound.play('death'); vibrate(300); shake(16);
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
  Sound.music('calm');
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
  if (!M) return;
  const sx = shakeA ? rand(-shakeA, shakeA) : 0, sy = shakeA ? rand(-shakeA, shakeA) : 0;
  const cx = cam.x + sx, cy = cam.y + sy;
  ctx.setTransform(S, 0, 0, S, W / 2 - cx * S, H / 2 - cy * S);
  ctx.imageSmoothingEnabled = false;
  const hw = W / S / 2 + TILE, hh = H / S / 2 + TILE;
  const x0 = Math.max(0, Math.floor((cx - hw) / TILE)), x1 = Math.min(MW, Math.ceil((cx + hw) / TILE));
  const y0 = Math.max(0, Math.floor((cy - hh) / TILE)), y1 = Math.min(MH, Math.ceil((cy + hh) / TILE));
  if (x1 > x0 && y1 > y0) ctx.drawImage(M.canvas, x0 * TP, y0 * TP, (x1 - x0) * TP, (y1 - y0) * TP, x0 * TILE, y0 * TILE, (x1 - x0) * TILE, (y1 - y0) * TILE);
  const vis = (x, y, m = 60) => Math.abs(x - cx) < hw + m && Math.abs(y - cy) < hh + m;
  const T = performance.now() / 1000;

  // сходи
  if (vis(M.stairs.x, M.stairs.y)) drawStairs(M.stairs.x, M.stairs.y, T);
  // вівтар
  if (M.shrine && vis(M.shrine.x, M.shrine.y)) drawShrine(M.shrine, T);
  // факели
  for (const t of M.torches) if (vis(t.x, t.y)) drawTorch(t, T);
  if (M.scroll && !M.scroll.taken && vis(M.scroll.x, M.scroll.y)) drawScroll(M.scroll, T);
  // скрині
  for (const c of M.chests) if (vis(c.x, c.y)) { shadow(c.x, c.y + 4, 14); drawSprite(c.open ? 'chestOpen' : 'chest', c.x, c.y + 6, 3); if (!c.open) drawGlow('#ffd23f', c.x, c.y - 6, 26, 0.18 + Math.sin(T * 3) * 0.06); }
  // телеграфи
  for (const f of FX) {
    if (f.k === 'tele') {
      const k = f.t / f.life;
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
  if (P && G.state !== 'menu' && !(G.state === 'dead' || G.state === 'dying' && G.dying < 1.0)) ents.push(P);
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) {
    if (e === P) drawPlayer(T);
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
  for (const b of PB) {
    if (b.kind === 'arrow') {
      drawGlow(P.color, b.x, b.y, 14, 0.5);
      ctx.strokeStyle = '#f4ead0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x - Math.cos(b.a) * 14, b.y - Math.sin(b.a) * 14); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
    } else if (b.kind === 'blade') {
      drawGlow(P.color, b.x, b.y, 14, 0.6);
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(T * 25); ctx.fillStyle = '#e8eef8'; ctx.fillRect(-5, -1.5, 10, 3); ctx.restore();
    } else {
      drawGlow(P.color, b.x, b.y, b.r * 4.2, 0.85);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(b.x - b.r * 0.5, b.y - b.r * 0.5, b.r, b.r);
    }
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
    if (f.k === 'ring') {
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
  if (G.fade > 0) { ctx.fillStyle = `rgba(4,2,8,${G.fade})`; ctx.fillRect(0, 0, W, H); }
  if (Save.settings.fps) { ctx.font = `600 ${11 * DPR}px monospace`; ctx.fillStyle = '#9f9'; ctx.textAlign = 'left'; ctx.fillText(fpsShow + ' fps', 8 * DPR, H - 12 * DPR); }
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
  lctx.fillStyle = `rgba(4,2,10,${M.theme.amb})`; lctx.fillRect(0, 0, lw, lh);
  lctx.globalCompositeOperation = 'destination-out';
  const LT = (x, y, r, a = 1) => {
    const lx = (x - cx) * k + lw / 2, ly = (y - cy) * k + lh / 2, rr = r * k;
    if (lx < -rr || ly < -rr || lx > lw + rr || ly > lh + rr) return;
    lctx.globalAlpha = a; lctx.drawImage(LIGHT_SPR, lx - rr, ly - rr, rr * 2, rr * 2);
  };
  if (G.state === 'menu') LT(cx + Math.sin(T * 0.7) * 60, cy + Math.cos(T * 0.5) * 40, 260);
  else if (P) LT(P.x, P.y, 330 + Math.sin(T * 9) * 4);
  for (const t of M.torches) LT(t.x, t.y + 10, 170 + Math.sin(T * 7 + t.ph) * 8, 0.95);
  if (M.stairsOpen) LT(M.stairs.x, M.stairs.y, 130, 0.9);
  if (M.shrine && !M.shrine.used) LT(M.shrine.x, M.shrine.y, 120, 0.8);
  if (M.scroll && !M.scroll.taken) LT(M.scroll.x, M.scroll.y, 90, 0.7);
  let n = 0;
  for (const b of PB) { if (n++ > 30) break; LT(b.x, b.y, 60, 0.6); }
  for (const b of EB) { if (n++ > 60) break; LT(b.x, b.y, 50, 0.6); }
  for (const f of FX) if (f.k === 'ring') LT(f.x, f.y, f.max * 1.3, 1 - f.t / f.life);
  for (const e of E) if (!e.dead && e.boss) LT(e.x, e.y, 200, 0.7);
  lctx.globalAlpha = 1;
  ctx.drawImage(lightC, 0, 0, W, H);
  // теплий відблиск факелів
  ctx.setTransform(S, 0, 0, S, W / 2 - cx * S, H / 2 - cy * S);
  ctx.globalCompositeOperation = 'lighter';
  for (const t of M.torches) {
    if (Math.abs(t.x - cx) > W / S || Math.abs(t.y - cy) > H / S) continue;
    drawGlow('#ff7a1a', t.x, t.y + 14, 90 + Math.sin(T * 8 + t.ph) * 6, 0.16);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawPlayer(T) {
  const p = P;
  const blink = p.inv > 0 && p.dashT <= 0 && p.inv < 90 && Math.floor(T * 20) % 2 === 0;
  const bobY = p.moving ? Math.abs(Math.sin(p.walk)) * -3 : Math.sin(T * 2.5) * 1;
  shadow(p.x, p.y + 12, 11);
  if (p.buffs.rage > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ff3a3a', p.x, p.y, 34, 0.45); ctx.globalCompositeOperation = 'source-over'; }
  if (p.buffs.haste > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffd23f', p.x, p.y + 8, 26, 0.35); ctx.globalCompositeOperation = 'source-over'; }
  const ar = p.gear.armor;
  if (ar && ar.rar >= 3) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffc14a', p.x, p.y, 30, 0.25 + Math.sin(T * 3) * 0.08); ctx.globalCompositeOperation = 'source-over'; }
  const key = heroSprite(p);
  const behind = Math.sin(p.aimA) < -0.3;
  if (!blink && behind) drawWeapon(p, T, bobY);
  if (!blink) drawSprite(key, p.x, p.y + 14 + bobY, 3, false, p.face < 0, p.dashT > 0 ? 0.6 : 1);
  if (!blink && !behind) drawWeapon(p, T, bobY);
  if (p.shield > 0) {
    ctx.strokeStyle = '#6ad8ff'; ctx.lineWidth = 2; ctx.globalAlpha = 0.6 + Math.sin(T * 6) * 0.2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
}

function drawWeapon(p, T, bobY) {
  const w = p.gear.weapon, rc = RARITY[w.rar].c, a = p.aimA;
  const hx = p.x + p.face * 11, hy = p.y + 4 + bobY;
  const main = lighten(w.col, 0.2);
  ctx.save();
  if (w.type === 'staff') {
    ctx.translate(hx, hy); ctx.rotate(p.face * 0.15);
    ctx.fillStyle = '#07040c'; ctx.fillRect(-2.5, -19, 5, 30);
    ctx.fillStyle = main; ctx.fillRect(-1.5, -18, 3, 28);
    ctx.globalCompositeOperation = 'lighter'; drawGlow(rc, 0, -20, 12 + Math.sin(T * 5) * 2, 0.9); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fff'; ctx.fillRect(-2, -22, 4, 4);
  } else if (w.type === 'bow') {
    ctx.translate(p.x + Math.cos(a) * 12, p.y + 2 + bobY + Math.sin(a) * 8); ctx.rotate(a);
    ctx.strokeStyle = '#07040c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-4, 0, 11, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = main; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-4, 0, 11, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-4 + Math.cos(-1.25) * 11, Math.sin(-1.25) * 11); ctx.lineTo(-4 + Math.cos(1.25) * 11, Math.sin(1.25) * 11); ctx.stroke();
    if (w.rar > 0) { ctx.fillStyle = rc; ctx.fillRect(5, -2, 3, 4); }
  } else if (w.type === 'daggers') {
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(p.x + side * 12, p.y + 6 + bobY); ctx.rotate(a + side * 0.3);
      ctx.fillStyle = '#07040c'; ctx.fillRect(-1, -3, 14, 6);
      ctx.fillStyle = main; ctx.fillRect(2, -1.5, 10, 3); ctx.fillStyle = rc; ctx.fillRect(0, -2.5, 2, 5);
      ctx.restore();
    }
  } else if (w.type === 'orb') {
    const ox = p.x + p.face * 15, oy = p.y - 10 + bobY + Math.sin(T * 3) * 3;
    ctx.globalCompositeOperation = 'lighter'; drawGlow(p.color, ox, oy, 18, 0.8); drawGlow(rc, ox, oy, 10, 0.7); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#07040c'; ctx.beginPath(); ctx.arc(ox, oy, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = lighten(w.col, 0.5); ctx.beginPath(); ctx.arc(ox, oy, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(ox - 2, oy - 2, 2, 2);
  }
  ctx.restore();
}

function drawEnemy(e, T) {
  const s = SPR[e.spr]; if (!s) return;
  const bob = Math.sin(e.bob) * (e.d.phase ? 3 : 1.5);
  const z = e.z || 0;
  shadow(e.x, e.y + e.r * 0.8, e.r * (z ? Math.max(0.4, 1 - z / 200) : 1));
  if (e.elite) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ffb02a', e.x, e.y, e.r * 2.6, 0.35 + Math.sin(T * 4) * 0.1); ctx.globalCompositeOperation = 'source-over'; }
  if (e.boss) { ctx.globalCompositeOperation = 'lighter'; drawGlow(e.d.col, e.x, e.y, e.r * 3, 0.3); ctx.globalCompositeOperation = 'source-over'; }
  const alpha = e.d.phase ? 0.65 + Math.sin(T * 3 + e.bob) * 0.2 : 1;
  const yy = e.y + e.r * 0.9 + bob - z + (e.boss ? 0 : 0);
  drawSprite(e.spr, e.x + (e.ox || 0), yy, e.sc, e.flash > 0, e.face < 0, alpha);
  if (e.burnT > 0 && Math.random() < 0.3) PT.push({ x: e.x + rand(-6, 6), y: e.y - 6, vx: 0, vy: -40, t: 0, life: 0.4, col: '#ff8a2a', size: 3, glow: true });
  if (e.slow > 0) { ctx.globalCompositeOperation = 'lighter'; drawGlow('#6ad8ff', e.x, e.y, e.r * 1.8, 0.3); ctx.globalCompositeOperation = 'source-over'; }
  // смужка здоров'я
  if (!e.boss && e.hp < e.maxHp) {
    const w = e.r * 2.2, y = e.y - e.r - (s.h * e.sc) * 0.55 - 4;
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 5);
    ctx.fillStyle = e.elite ? '#ffb02a' : '#e8364a'; ctx.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.maxHp), 3);
  }
  if (e.st === 'fuse') { ctx.globalCompositeOperation = 'lighter'; drawGlow('#ff5a1a', e.x, e.y, 50, 0.6); ctx.globalCompositeOperation = 'source-over'; }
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
    shadow(p.x, p.y + 8, 7); drawGlow('#ff3a5a', p.x, p.y + bob - 2, 20, 0.3); drawSprite('heart', p.x, p.y + 6 + bob, 2.4);
  } else if (p.kind === 'soul') {
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#7ae8ff', p.x, p.y + bob, 22, 0.9); drawGlow('#ffffff', p.x, p.y + bob, 8, 0.8); ctx.globalCompositeOperation = 'source-over';
  } else if (p.kind === 'item') {
    const rc = RARITY[p.v.rar].c;
    ctx.globalCompositeOperation = 'lighter'; drawGlow(rc, p.x, p.y + bob, 30, 0.7);
    if (p.v.rar >= 2) { ctx.globalAlpha = 0.35; ctx.fillStyle = rc; ctx.fillRect(p.x - 1.5, p.y - 60 + bob, 3, 50); ctx.globalAlpha = 1; }
    ctx.globalCompositeOperation = 'source-over';
    shadow(p.x, p.y + 10, 9);
    ctx.drawImage(itemIcon(p.v, 3), p.x - 12, p.y - 12 + bob, 24, 24);
  } else if (p.kind === 'buff') {
    const b = BUFFS[p.v];
    ctx.globalCompositeOperation = 'lighter'; drawGlow(b.col, p.x, p.y + bob, 26, 0.7); ctx.globalCompositeOperation = 'source-over';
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
  ctx.fillStyle = '#07040c'; ctx.fillRect(sc.x - 9, y - 7, 18, 14);
  ctx.fillStyle = '#e8d8a8'; ctx.fillRect(sc.x - 8, y - 6, 16, 12);
  ctx.fillStyle = '#b89858'; ctx.fillRect(sc.x - 9, y - 7, 3, 14); ctx.fillRect(sc.x + 6, y - 7, 3, 14);
  ctx.fillStyle = '#8a6a3a'; for (let i = 0; i < 3; i++) ctx.fillRect(sc.x - 4, y - 3 + i * 3, 8, 1);
  ctx.fillStyle = '#a02030'; ctx.fillRect(sc.x - 1, y + 3, 3, 3);
}

function drawStairs(x, y, T) {
  const open = M.stairsOpen;
  ctx.fillStyle = '#050307'; ctx.fillRect(x - 18, y - 16, 36, 32);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#3a3150', '#2c2540', '#201a30', '#141020'][i]; ctx.fillRect(x - 16 + i * 2, y - 14 + i * 7, 32 - i * 4, 5); }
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
  shadow(sh.x, sh.y + 12, 16);
  ctx.fillStyle = '#2a2238'; ctx.fillRect(sh.x - 14, sh.y - 2, 28, 14);
  ctx.fillStyle = '#3e3355'; ctx.fillRect(sh.x - 12, sh.y - 4, 24, 4);
  ctx.fillStyle = '#4c4268'; ctx.fillRect(sh.x - 14, sh.y + 10, 28, 3);
  if (!sh.used) {
    const fy = sh.y - 22 + Math.sin(T * 2) * 4;
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#c98bff', sh.x, fy, 40, 0.7); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(sh.x, fy); ctx.rotate(T);
    ctx.fillStyle = '#e8c8ff'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(0, 9); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

function drawTorch(t, T) {
  ctx.fillStyle = '#3a2410'; ctx.fillRect(t.x - 2, t.y - 2, 4, 10);
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(t.x - 4, t.y - 3, 8, 3);
  const f = Math.sin(T * 12 + t.ph) * 1.5;
  ctx.globalCompositeOperation = 'lighter';
  drawGlow('#ff7a1a', t.x, t.y - 8, 18 + f, 0.9);
  drawGlow('#ffe08a', t.x, t.y - 7, 7 + f * 0.5, 1);
  ctx.globalCompositeOperation = 'source-over';
  if (Math.random() < 0.05 && PT.length < 400) PT.push({ x: t.x + rand(-2, 2), y: t.y - 10, vx: rand(-8, 8), vy: -40, t: 0, life: 0.6, col: '#ffb347', size: 2, glow: true });
}

// фонова сцена для меню
function setupMenuScene() {
  M = genMap(1 + Math.floor(Math.random() * 12), false);
  E = []; PB = []; EB = []; PK = []; PT = []; NUM = []; FX = [];
  G.menuT = Math.random() * 20;
}
