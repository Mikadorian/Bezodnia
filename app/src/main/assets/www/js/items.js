'use strict';
// ===== Спорядження: зброя, броня, шоломи, амулети =====

const SLOTS = ['weapon', 'armor', 'head', 'charm'];

// Зброя змінює саму механіку атаки
const WEAPONS = {
  staff:   { name: ['Посох', 'Staff'], info: ['Збалансовані магічні снаряди', 'Balanced magic bolts'],
             dmg: 1, rate: 1, spd: 480, range: 340, proj: 0, pierce: 0, size: 1, splash: 0, cols: ['#7a5a3a', '#5a3a2a', '#8a8a9a'] },
  bow:     { name: ['Лук', 'Bow'], info: ['Далекі швидкі стріли, що пробивають ворога', 'Fast long-range arrows that pierce'],
             dmg: 1.2, rate: 0.8, spd: 720, range: 450, proj: 0, pierce: 1, size: 0.75, splash: 0, arrow: true, cols: ['#8a5a2a', '#6a4a3a', '#3a3a4a'] },
  daggers: { name: ['Кинджали', 'Daggers'], info: ['Дуже швидкі кидки парою, але близько', 'Very fast paired throws at short range'],
             dmg: 0.55, rate: 1.9, spd: 560, range: 250, proj: 1, pierce: 0, size: 0.75, splash: 0, blade: true, cols: ['#b8c0cc', '#8a929e', '#c9a26a'] },
  orb:     { name: ['Сфера', 'Orb'], info: ['Повільні снаряди, що вибухають по площі', 'Slow shots that explode in an area'],
             dmg: 1.7, rate: 0.6, spd: 330, range: 330, proj: 0, pierce: 0, size: 1.5, splash: 62, cols: ['#3a2a4a', '#2a3a4a', '#4a2a2a'] },
};
// Броня змінює тіло героя
const ARMORS = {
  garb:    { name: ['Дорожній одяг', 'Travel Clothes'], body: 'none', native: true, base: {}, cols: ['#6a5a4a'] },
  robe:    { name: ['Мантія', 'Robe'], body: 'robe', base: { speed: 0.06 }, cols: ['#3d6185', '#6b2d84', '#2f6b4a', '#7a2a2a', '#3a3a4a'] },
  leather: { name: ['Шкірянка', 'Leathers'], body: 'leather', base: { armor: 1, crit: 0.03 }, cols: ['#6a4a2a', '#4a3a2a', '#2a2833', '#5a3a3a'] },
  mail:    { name: ['Кольчуга', 'Chainmail'], body: 'mail', base: { armor: 2, hp: 15 }, cols: ['#7a808a', '#6a7078', '#8a8070'] },
  plate:   { name: ['Лати', 'Plate'], body: 'plate', base: { armor: 3, hp: 25, speed: -0.07 }, cols: ['#5c6370', '#8a909a', '#6a5a3a'] },
};
// Шоломи змінюють голову
const HEADS = {
  hood:  { name: ['Каптур', 'Hood'], art: 'hood', base: { crit: 0.02 }, cols: ['#2f4a6b', '#1d1c26', '#4a2a2a', '#2a4a3a'] },
  hat:   { name: ['Капелюх', 'Hat'], art: 'hat', base: { xp: 0.08 }, cols: ['#4a1f5c', '#2a2a3a', '#5a3a1a'] },
  cap:   { name: ['Шкіряний шолом', 'Leather Cap'], art: 'cap', base: { armor: 1 }, cols: ['#6a4a2a', '#4a3a2a'] },
  helm:  { name: ['Шолом', 'Helm'], art: 'helm', base: { armor: 2, speed: -0.03 }, cols: ['#8a909a', '#6a7078', '#7a6a4a'] },
  crown: { name: ['Корона', 'Crown'], art: 'crown', base: { coins: 0.2, xp: 0.1 }, cols: ['#ffcc33'], minRar: 2 },
};
const CHARMS = {
  ring:   { name: ['Перстень', 'Ring'], base: {}, cols: ['#ffcc33', '#c8c8d8', '#c08a50'] },
  amulet: { name: ['Амулет', 'Amulet'], base: {}, cols: ['#ffcc33', '#c8c8d8'] },
  idol:   { name: ['Ідол', 'Idol'], base: {}, cols: ['#6a5a4a', '#3a4a3a', '#4a3a5a'] },
};
const ITEM_TYPES = { weapon: WEAPONS, armor: ARMORS, head: HEADS, charm: CHARMS };
const SLOT_NAMES = { weapon: ['Зброя', 'Weapon'], armor: ['Броня', 'Armor'], head: ['Голова', 'Head'], charm: ['Амулет', 'Charm'] };

const SUFFIX = [
  ['Попелу', 'of Ash'], ['Тіні', 'of Shadow'], ['Безодні', 'of the Abyss'], ['Мисливця', 'of the Hunter'],
  ['Вартового', 'of the Warden'], ['Скорботи', 'of Sorrow'], ['Зорі', 'of Dawn'], ['Крові', 'of Blood'],
  ['Тиші', 'of Silence'], ['Короля', 'of the King'], ['Інею', 'of Frost'], ['Грози', 'of Storms'], ['Полум\'я', 'of the Flame'],
];

// Характеристики, що можуть випасти на предметі
const STATS = {
  dmg:     { n: ['урон', 'damage'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.04, 0.09] },
  rate:    { n: ['швидкість атаки', 'attack speed'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.04, 0.09] },
  crit:    { n: ['шанс криту', 'crit chance'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.02, 0.05] },
  critdmg: { n: ['урон криту', 'crit damage'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.1, 0.25] },
  hp:      { n: ['здоров\'я', 'health'], fmt: v => '+' + Math.round(v), roll: [8, 20] },
  armor:   { n: ['броня', 'armor'], fmt: v => (v > 0 ? '+' : '') + Math.round(v), roll: [1, 1.6] },
  regen:   { n: ['регенерація', 'regeneration'], fmt: v => '+' + v.toFixed(1) + '/' + T('sec'), roll: [0.2, 0.5] },
  speed:   { n: ['швидкість руху', 'move speed'], fmt: v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%', roll: [0.03, 0.06] },
  magnet:  { n: ['радіус збору', 'pickup radius'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.1, 0.25] },
  xp:      { n: ['досвід', 'experience'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.05, 0.1] },
  coins:   { n: ['монети', 'coins'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.08, 0.15] },
  leech:   { n: ['вампіризм', 'lifesteal'], fmt: v => '+' + (v * 100).toFixed(1) + '%', roll: [0.01, 0.02] },
  burn:    { n: ['шанс підпалу', 'ignite chance'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.05, 0.1] },
};
const AFFIX_POOL = { weapon: ['dmg', 'rate', 'crit', 'critdmg', 'leech', 'burn'], armor: ['hp', 'armor', 'regen', 'speed'],
  head: ['crit', 'hp', 'xp', 'magnet', 'armor'], charm: ['dmg', 'rate', 'crit', 'hp', 'regen', 'magnet', 'xp', 'coins', 'leech', 'speed'] };

const pickOne = a => a[(Math.random() * a.length) | 0];
const lighten = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = c => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
};

let itemSeq = 1;
function rollRarity(floor, luck = 0) {
  const w = [60, 28 + floor * 1.5 + luck * 4, 9 + floor * 0.7 + luck * 3, 1.5 + floor * 0.2 + luck * 1.5];
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 4; i++) { r -= w[i]; if (r <= 0) return i; }
  return 0;
}

function makeItem(slot, type, rar, floor, col) {
  const def = ITEM_TYPES[slot][type];
  if (def.minRar && rar < def.minRar) rar = def.minRar;
  const it = { uid: Date.now().toString(36) + (itemSeq++), slot, type, rar, lvl: floor, col: col || pickOne(def.cols), stats: {} };
  const scale = 1 + (floor - 1) * 0.05;
  for (const [k, v] of Object.entries(def.base || {})) { let x = v * (v > 0 ? (1 + rar * 0.3) : 1); if (k === 'armor') x = Math.round(x); it.stats[k] = x; }
  if (slot === 'weapon') it.power = +(1 + (floor - 1) * 0.07 + rar * 0.12).toFixed(2);
  const pool = [...AFFIX_POOL[slot]];
  const n = rar + (slot === 'charm' ? 1 : 0);
  for (let i = 0; i < n && pool.length; i++) {
    const k = pool.splice((Math.random() * pool.length) | 0, 1)[0];
    const [a, b] = STATS[k].roll;
    let v = (a + Math.random() * (b - a)) * scale;
    if (k === 'armor') v = Math.max(1, Math.round(v));
    it.stats[k] = (it.stats[k] || 0) + v;
  }
  if (rar >= 1) it.suf = (Math.random() * SUFFIX.length) | 0;
  return it;
}
function randomItem(floor, luck = 0, minRar = 0) {
  const slot = pickOne(['weapon', 'weapon', 'armor', 'armor', 'head', 'charm']);
  const type = pickOne(Object.keys(ITEM_TYPES[slot]).filter(t => !ITEM_TYPES[slot][t].native && (slot !== 'head' || t !== 'crown' || Math.random() < 0.3)));
  return makeItem(slot, type, Math.max(minRar, rollRarity(floor, luck)), floor);
}

const START_GEAR = {
  wanderer: { weapon: ['staff', '#7a5a3a'], armor: ['garb', '#6a5a4a'] },
  witch:    { weapon: ['orb', '#2a4a2a'], armor: ['garb', '#3a5a2a'] },
  warden:   { weapon: ['bow', '#8a5a2a'], armor: ['garb', '#3a5a2a'] },
  shade:    { weapon: ['daggers', '#b8c0cc'], armor: ['garb', '#4a5a30'] },
};
function startGear(hero) {
  const g = { weapon: null, armor: null, head: null, charm: null };
  for (const [slot, [type, col]] of Object.entries(START_GEAR[hero])) g[slot] = makeItem(slot, type, 0, 1, col);
  return g;
}

function itemName(it) {
  const base = L(ITEM_TYPES[it.slot][it.type].name);
  return it.suf !== undefined ? base + ' ' + L(SUFFIX[it.suf]) : base;
}
function itemLines(it) {
  const out = [];
  if (it.slot === 'weapon') {
    const w = WEAPONS[it.type];
    out.push([T('it_power'), '×' + (it.power * w.dmg).toFixed(2)]);
    out.push([T('it_speed'), '×' + w.rate.toFixed(2)]);
  }
  for (const [k, v] of Object.entries(it.stats)) out.push([L(STATS[k].n), STATS[k].fmt(v)]);
  return out;
}
const itemValue = it => Math.round((6 + it.lvl * 2) * (1 + it.rar * 1.2));

// ---- Застосування спорядження до гравця (віднімаємо старі бонуси, додаємо нові) ----
const GEAR_FIELDS = { dmg: 'dmgMul', rate: 'rateMul', crit: 'crit', critdmg: 'critMul', hp: 'maxHp', armor: 'armor', regen: 'regen',
  speed: 'speedMul', magnet: 'magnetMul', xp: 'xpMul', coins: 'coinMul', leech: 'leech', burn: 'burn' };
function applyGear(p) {
  if (p._gd) for (const [f, v] of Object.entries(p._gd)) p[f] -= v;
  const d = {};
  for (const s of SLOTS) {
    const it = p.gear[s]; if (!it) continue;
    for (const [k, v] of Object.entries(it.stats)) { const f = GEAR_FIELDS[k]; if (f) d[f] = (d[f] || 0) + v; }
  }
  for (const [f, v] of Object.entries(d)) p[f] += v;
  p._gd = d;
  p.hp = Math.min(p.hp, p.maxHp);
  const w = WEAPONS[p.gear.weapon.type];
  p.wtype = p.gear.weapon.type;
  p.baseDmg = 10 * p.gear.weapon.power * w.dmg;
}

// ---- Піксельні іконки предметів 8×8 ----
const ITEM_ART = {
  staff: ['......g.', '.....gGg', '....w.g.', '...w....', '..w.....', '.w......', 'w.......', '........'],
  bow: ['..ww....', '.w..s...', 'w...s...', 'w...s...', 'w...s...', 'w...s...', '.w..s...', '..ww....'],
  daggers: ['m......m', '.m....m.', '..m..m..', '...mm...', '...tt...', '..t..t..', '.t....t.', '........'],
  orb: ['..gggg..', '.gGgggg.', 'gGgggggg', 'gggggggg', 'gggggggg', '.gggggg.', '..gggg..', '...ww...'],
  garb: ['........', '.mm..mm.', 'mmmmmmmm', 'm.mttm.m', '..mmmm..', '..mmmm..', '..m..m..', '........'],
  robe: ['..m..m..', '.mmmmmm.', 'mmmmmmmm', 'm.mttm.m', '..mmmm..', '..mmmm..', '.mmmmmm.', 'mmmmmmmm'],
  leather: ['........', '.mm..mm.', 'mmmmmmmm', 'm.mmmm.m', '..mttm..', '..mmmm..', '..mmmm..', '........'],
  mail: ['........', '.mmmmmm.', 'mMmMmMmm', 'm.MmMm.m', '..mMmM..', '..MmMm..', '..mMmM..', '........'],
  plate: ['.tt..tt.', 'tmmmmmmt', 'mmMmmMmm', 'm.mmmm.m', '..mttm..', '..mmmm..', '..m..m..', '........'],
  hood: ['...mm...', '..mmmm..', '.mmmmmm.', '.mm..mm.', 'mm....mm', 'mm....mm', '.m....m.', '........'],
  hat: ['......m.', '.....mm.', '....mm..', '...mmm..', '..mmmm..', '.tttttt.', 'mmmmmmmm', '........'],
  cap: ['........', '..mmmm..', '.mmmmmm.', 'mmmmmmmm', 'mt....tm', 'm......m', '........', '........'],
  helm: ['..mmmm..', '.mmmmmm.', 'mmmmmmmm', 'mkkkkkkm', 'mkgkkgkm', 'mmmmmmmm', '.mmmmmm.', '........'],
  crown: ['........', 'g.t..t.g', 't.tttt.t', 'tttttttt', 'tgttttgt', 'tttttttt', '........', '........'],
  ring: ['...gg...', '..gGgg..', '...gg...', '..mmmm..', '.m....m.', '.m....m.', '..mmmm..', '........'],
  amulet: ['m......m', '.m....m.', '..m..m..', '...mm...', '..gggg..', '..gGgg..', '..gggg..', '...gg...'],
  idol: ['..mmmm..', '.mmmmmm.', '.mgmmgm.', '.mmmmmm.', '..mttm..', '..mmmm..', '.mmmmmm.', 'mmmmmmmm'],
};
const ICON_CACHE = {};
function itemIcon(it, scale = 5) {
  const key = it.type + it.col + it.rar + scale;
  if (ICON_CACHE[key]) return ICON_CACHE[key];
  const art = ITEM_ART[it.type], rc = RARITY[it.rar].c;
  const pal = { m: it.col, M: lighten(it.col, 0.35), t: rc, g: rc, G: '#ffffff', w: '#7a5a3a', s: '#e8e0c8', k: '#101018' };
  if (it.slot === 'weapon' && it.type !== 'orb') pal.m = lighten(it.col, 0.2);
  const c = document.createElement('canvas'); c.width = c.height = 8 * scale; const g = c.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const ch = art[y][x]; if (ch === '.') continue;
    g.fillStyle = pal[ch]; g.fillRect(x * scale, y * scale, scale, scale);
  }
  return (ICON_CACHE[key] = c);
}
function iconURL(it, scale) { return itemIcon(it, scale).toDataURL(); }
