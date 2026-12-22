'use strict';
// ===== Спорядження v2: 6 слотів, 10 рівнів якості, колекційні набори кожного героя =====

const SLOTS = ['head', 'body', 'hands', 'legs', 'weapon', 'jewel'];
const SLOT_NAMES = {
  head: ['Голова', 'Head'], body: ['Тулуб', 'Body'], hands: ['Руки', 'Hands'],
  legs: ['Ноги', 'Legs'], weapon: ['Зброя', 'Weapon'], jewel: ['Біжутерія', 'Trinket'],
};

// 10 рівнів якості (рядки на аркушах екіпіровки)
const TIERS = [
  { n: ['Простий', 'Plain'], c: '#a39d94' },
  { n: ['Звичайний', 'Common'], c: '#d4d0c8' },
  { n: ['Незвичний', 'Uncommon'], c: '#8fcf5a' },
  { n: ['Рідкісний', 'Rare'], c: '#5aa8ff' },
  { n: ['Епічний', 'Epic'], c: '#c477ff' },
  { n: ['Героїчний', 'Heroic'], c: '#e8a85a' },
  { n: ['Легендарний', 'Legendary'], c: '#ffc14a' },
  { n: ['Стародавній', 'Ancient'], c: '#ff6a4a' },
  { n: ['Безодневий', 'Abyssal'], c: '#ff4aa8' },
  { n: ['Міфічний', 'Mythic'], c: '#bfe8ff' },
];
const SET_COLOR = '#5affd0';

// Механіка зброї кожного героя
const WEAPONS = {
  staff: { dmg: 1, rate: 1, spd: 480, range: 340, proj: 0, pierce: 0, size: 1, splash: 0, kind: 'bolt' },
  orb:   { dmg: 1.7, rate: 0.6, spd: 330, range: 330, proj: 0, pierce: 0, size: 1.5, splash: 62, kind: 'orb' },
  bow:   { dmg: 1.2, rate: 0.8, spd: 720, range: 450, proj: 0, pierce: 1, size: 0.75, splash: 0, kind: 'arrow' },
  sickle:{ dmg: 0.55, rate: 1.9, spd: 560, range: 250, proj: 1, pierce: 0, size: 0.8, splash: 0, kind: 'blade' },
};
const HERO_WEAPON = { wanderer: 'staff', witch: 'orb', warden: 'bow', shade: 'sickle' };

// Назви речей кожного героя
const GEAR_NOUNS = {
  wanderer: { head: ['Каптур', 'Hood'], body: ['Плащ', 'Cloak'], hands: ['Рукавиці', 'Gloves'], legs: ['Чоботи', 'Boots'], weapon: ['Посох', 'Staff'], jewel: ['Амулет', 'Amulet'] },
  witch:    { head: ['Вінець', 'Circlet'], body: ['Шати', 'Robes'], hands: ['Рукавички', 'Gloves'], legs: ['Чоботи', 'Boots'], weapon: ['Сфера', 'Orb'], jewel: ['Кулон', 'Pendant'] },
  warden:   { head: ['Каптур', 'Hood'], body: ['Обладунок', 'Jerkin'], hands: ['Наручі', 'Bracers'], legs: ['Чоботи', 'Boots'], weapon: ['Лук', 'Bow'], jewel: ['Оберіг', 'Charm'] },
  shade:    { head: ['Хустка', 'Kerchief'], body: ['Сорочка', 'Blouse'], hands: ['Рукавиці', 'Gloves'], legs: ['Чобітки', 'Boots'], weapon: ['Серпи', 'Sickles'], jewel: ['Талісман', 'Talisman'] },
};

// Колекційні набори (3 на героя): назви з аркушів Mikadorian, бонуси за 2/4/6 частин
const SETS = {
  wanderer: [
    { n: ['Дух Блакитної Зірки', 'Spirit of the Blue Star'], col: '#6ab8ff',
      items: [['Астральний каптур зорі', 'Astral Dawn Hood'], ['Мантія космічних сузір\'їв', 'Mantle of Cosmic Stars'], ['Зоряні рукавиці астронома', 'Astronomer\'s Star Gloves'], ['Чоботи небесної ходи', 'Boots of the Sky Walk'], ['Посох Падаючої Зірки', 'Falling Star Staff'], ['Кулон Чумацького Шляху', 'Milky Way Pendant']],
      bonus: [{ rate: 0.15 }, { crit: 0.1, critdmg: 0.4 }, { proj: 1, dmg: 0.25 }] },
    { n: ['Тиран Темної Безодні', 'Tyrant of the Dark Abyss'], col: '#a05aff',
      items: [['Корона Темної Пустки', 'Crown of the Dark Void'], ['Обладунки Вічного Мороку', 'Armor of Eternal Gloom'], ['Кігті Тіньового Повелителя', 'Claws of the Shadow Lord'], ['Поножі Безодневого Тирана', 'Greaves of the Abyss Tyrant'], ['Скіпетр Розлому Безодні', 'Sceptre of the Abyss Rift'], ['Кільце Проклятого Ока', 'Ring of the Cursed Eye']],
      bonus: [{ leech: 0.03 }, { dmg: 0.3 }, { chain: 0.25, dmg: 0.2 }] },
    { n: ['Майстер Золотого Рунного Світла', 'Master of Golden Runelight'], col: '#ffd36a',
      items: [['Діадема Прадавніх Рун', 'Diadem of Ancient Runes'], ['Шати Рунного Магістра', 'Robes of the Rune Magister'], ['Поручі Рунного Просвітлення', 'Bracers of Rune Light'], ['Священні золоті чоботи', 'Sacred Golden Boots'], ['Посох Першотворця Рун', 'Staff of the First Runesmith'], ['Амулет Рунного Кола', 'Amulet of the Rune Circle']],
      bonus: [{ armor: 3 }, { hp: 60, regen: 1 }, { shieldEvery: 1, dmg: 0.2 }] },
  ],
  witch: [
    { n: ['Прадавній Дух Лісу', 'Ancient Forest Spirit'], col: '#8adf5a',
      items: [['Вінець Древнього Роду', 'Circlet of the Elder Kin'], ['Одіяння Прадавньої Повелительки', 'Vestments of the Ancient Queen'], ['Поручі Деревної Магії', 'Bracers of Wood Magic'], ['Лісові благословенні чоботи', 'Blessed Forest Boots'], ['Сфера Серця Пралісу', 'Orb of the Primeval Heart'], ['Талісман Ока Природи', 'Talisman of Nature\'s Eye']],
      bonus: [{ regen: 1 }, { hp: 50 }, { burn: 0.2, dmg: 0.25 }] },
    { n: ['Метелик Кривавої Омели', 'Butterfly of Blood Mistletoe'], col: '#ff4a6a',
      items: [['Тіара Кривавої Омели', 'Tiara of Blood Mistletoe'], ['Сукня Сутінкової Відьми', 'Gown of the Twilight Witch'], ['Рукавички Шипшинового Ткацтва', 'Briar-Woven Gloves'], ['Чоботи Тіньового Цвітіння', 'Boots of Shadow Bloom'], ['Сфера Сутінкового Метелика', 'Orb of the Twilight Moth'], ['Кулон Кривавого Цвіту', 'Pendant of the Blood Bloom']],
      bonus: [{ leech: 0.03 }, { crit: 0.12 }, { dmg: 0.35 }] },
    { n: ['Сяйво Місячної Сфери', 'Radiance of the Moon Orb'], col: '#c8e8ff',
      items: [['Діадема Срібного Місяця', 'Diadem of the Silver Moon'], ['Шати Місячного Сяйва', 'Robes of Moonlight'], ['Рукавиці Лунного Світла', 'Gloves of Moonglow'], ['Чоботи Небесної Стежки', 'Boots of the Sky Path'], ['Сфера Срібного Місяця', 'Silver Moon Orb'], ['Амулет Лунного Затьмарення', 'Amulet of the Lunar Eclipse']],
      bonus: [{ frost: 0.15 }, { rate: 0.2 }, { nova: 1, magnet: 0.5 }] },
  ],
  warden: [
    { n: ['Дух Золотого Грифона', 'Spirit of the Golden Griffin'], col: '#ffd36a',
      items: [['Шолом Золотого Грифона', 'Golden Griffin Helm'], ['Кіраса Пернатого Охоронця', 'Cuirass of the Feathered Guard'], ['Кігті Грифонової Варти', 'Griffin Watch Claws'], ['Чоботи Вітрокрилого Слідопита', 'Boots of the Windwing Ranger'], ['Лук Крилатого Владики', 'Bow of the Winged Lord'], ['Колчан Крилатої Слави', 'Quiver of Winged Glory']],
      bonus: [{ speed: 0.08 }, { crit: 0.1 }, { pierce: 2, dmg: 0.25 }] },
    { n: ['Тіньовий Демон Безодні', 'Shadow Demon of the Abyss'], col: '#a05aff',
      items: [['Каптур Тіньового Демона', 'Hood of the Shadow Demon'], ['Обладунки Чорної Повсті', 'Black Felt Armor'], ['Кігті Тіньового Мисливця', 'Claws of the Shadow Hunter'], ['Поножі Безодневого Сталкера', 'Greaves of the Abyss Stalker'], ['Лук Пожирача Тіней', 'Bow of the Shadow Eater'], ['Колчан Чорного Мороку', 'Quiver of Black Gloom']],
      bonus: [{ critdmg: 0.4 }, { leech: 0.03 }, { proj: 1, dmg: 0.25 }] },
    { n: ['Стародавній Вартовий Смарагду', 'Ancient Emerald Warden'], col: '#5aff9a',
      items: [['Маска Лісового Патріарха', 'Mask of the Forest Patriarch'], ['Обладунки Древнього Моху', 'Armor of Ancient Moss'], ['Поручі Заповідного Лісу', 'Bracers of the Sacred Wood'], ['Чоботи Древнього Мандрівника', 'Boots of the Ancient Wanderer'], ['Лук Смарагдового Серця', 'Emerald Heart Bow'], ['Колчан Зеленої Варти', 'Quiver of the Green Watch']],
      bonus: [{ regen: 1 }, { hp: 50, armor: 2 }, { bounce: 2, rate: 0.2 }] },
  ],
  shade: [
    { n: ['Серце Квітучого Лугу', 'Heart of the Blooming Meadow'], col: '#ffd36a',
      items: [['Вінок Весняного Цвіту', 'Wreath of Spring Bloom'], ['Шати Квітучої Травниці', 'Robes of the Blooming Herbalist'], ['Рукавички Трав\'яного Ткацтва', 'Herb-Woven Gloves'], ['Чоботи Весняної Ходи', 'Boots of the Spring Walk'], ['Серпи Квітучого Сонця', 'Sickles of the Blooming Sun'], ['Талісман Сонцецвіту', 'Sunflower Talisman']],
      bonus: [{ regen: 1.2 }, { hp: 50 }, { rate: 0.3, dmg: 0.2 }] },
    { n: ['Отруйна Королева Терну', 'Poison Queen of Thorns'], col: '#a05aff',
      items: [['Убір Отруйної Ночі', 'Headdress of the Poison Night'], ['Обладунки Шипшинової Отрути', 'Armor of Briar Venom'], ['Кігті Тернової Відьми', 'Claws of the Thorn Witch'], ['Чоботи Отруйних Стежок', 'Boots of Poison Paths'], ['Серпи Ночесвіту', 'Nightbloom Sickles'], ['Флакон Королівської Отрути', 'Vial of Royal Venom']],
      bonus: [{ burn: 0.15 }, { crit: 0.12 }, { execute: 0.12, dmg: 0.2 }] },
    { n: ['Стародавня Шаманка Предків', 'Ancient Shaman of the Ancestors'], col: '#e8a85a',
      items: [['Каптур Шаманки Предків', 'Hood of the Ancestral Shaman'], ['Одіяння Праматері Землі', 'Vestments of Mother Earth'], ['Обережні поручі Предків', 'Warding Bracers of the Ancestors'], ['Чоботи Земного Коріння', 'Boots of Earthen Roots'], ['Серпи Шаманського Ритуалу', 'Sickles of the Shaman Rite'], ['Амулет Духів Предків', 'Amulet of Ancestral Spirits']],
      bonus: [{ armor: 3 }, { leech: 0.03, hp: 30 }, { orbit: 2, dmg: 0.2 }] },
  ],
};

// Характеристики
const STATS = {
  dmg:     { n: ['урон', 'damage'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.04, 0.09] },
  rate:    { n: ['швидкість атаки', 'attack speed'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.04, 0.09] },
  crit:    { n: ['шанс криту', 'crit chance'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.02, 0.05] },
  critdmg: { n: ['урон криту', 'crit damage'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.1, 0.25] },
  hp:      { n: ['здоров\'я', 'health'], fmt: v => '+' + Math.round(v), roll: [8, 18] },
  armor:   { n: ['броня', 'armor'], fmt: v => (v > 0 ? '+' : '') + Math.round(v), roll: [1, 1.6] },
  regen:   { n: ['регенерація', 'regeneration'], fmt: v => '+' + v.toFixed(1) + '/' + T('sec'), roll: [0.2, 0.5] },
  speed:   { n: ['швидкість руху', 'move speed'], fmt: v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%', roll: [0.03, 0.06] },
  magnet:  { n: ['радіус збору', 'pickup radius'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.1, 0.25] },
  xp:      { n: ['досвід', 'experience'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.05, 0.1] },
  coins:   { n: ['монети', 'coins'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.08, 0.15] },
  leech:   { n: ['вампіризм', 'lifesteal'], fmt: v => '+' + (v * 100).toFixed(1) + '%', roll: [0.01, 0.02] },
  burn:    { n: ['шанс підпалу', 'ignite chance'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.05, 0.1] },
  frost:   { n: ['шанс заморозки', 'freeze chance'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.05, 0.1] },
  chain:   { n: ['ланцюгова блискавка', 'chain lightning'], fmt: v => '+' + Math.round(v * 100) + '%', roll: [0.05, 0.1] },
  execute: { n: ['добивання', 'execute'], fmt: v => '<' + Math.round(v * 100) + '%', roll: [0.05, 0.08] },
  proj:    { n: ['снаряди', 'projectiles'], fmt: v => '+' + v, roll: [1, 1] },
  pierce:  { n: ['пробивання', 'pierce'], fmt: v => '+' + v, roll: [1, 1] },
  bounce:  { n: ['рикошет', 'ricochet'], fmt: v => '+' + v, roll: [1, 1] },
  orbit:   { n: ['орбітальні клинки', 'orbiting blades'], fmt: v => '+' + v, roll: [1, 1] },
  nova:    { n: ['вибух при ривку', 'dash nova'], fmt: v => '+' + v, roll: [1, 1] },
  shieldEvery: { n: ['щит кожен поверх', 'shield every floor'], fmt: v => '✓', roll: [1, 1] },
};
// Основні характеристики слота (масштабуються якістю)
const SLOT_BASE = {
  head:   { hp: 6, armor: 0.6 },
  body:   { hp: 14, armor: 1.2 },
  hands:  { rate: 0.03 },
  legs:   { speed: 0.025, armor: 0.4 },
  weapon: {},
  jewel:  {},
};
const AFFIX_POOL = {
  head: ['crit', 'hp', 'xp', 'magnet', 'armor', 'regen'],
  body: ['hp', 'armor', 'regen', 'leech'],
  hands: ['dmg', 'rate', 'crit', 'critdmg', 'burn'],
  legs: ['speed', 'armor', 'hp', 'magnet'],
  weapon: ['dmg', 'rate', 'crit', 'critdmg', 'leech', 'burn', 'frost'],
  jewel: ['dmg', 'rate', 'crit', 'hp', 'regen', 'magnet', 'xp', 'coins', 'leech', 'speed'],
};

const pickOne = a => a[(Math.random() * a.length) | 0];
const lighten = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = c => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
};

// Якість залежить від поверху й удачі; глибше — кращі шанси
function rollTier(floor, luck = 0) {
  const f = floor + luck * 4;
  const w = TIERS.map((_, i) => Math.max(0, 100 * Math.exp(-Math.pow(i - f * 0.075 - 0.5, 2) / (1.6 + f * 0.01))) * (i > 6 ? 0.6 : 1));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; }
  return 0;
}

let itemSeq = 1;
function makeItem(slot, tier, floor, hero, setInfo) {
  hero = hero || (P && P.hero) || 'wanderer';
  const it = { uid: Date.now().toString(36) + (itemSeq++), slot, tier, lvl: floor, hero, stats: {} };
  if (setInfo) { it.set = setInfo; it.tier = Math.max(tier, 6); }
  const t = it.tier, tm = 1 + t * 0.35, scale = 1 + (floor - 1) * 0.04;
  for (const [k, v] of Object.entries(SLOT_BASE[slot])) it.stats[k] = v * tm * (k === 'speed' ? 1 : scale);
  if (it.stats.armor) it.stats.armor = Math.max(1, Math.round(it.stats.armor));
  if (slot === 'weapon') it.power = +(1 + (floor - 1) * 0.06 + t * 0.09 + (setInfo ? 0.15 : 0)).toFixed(2);
  const pool = [...AFFIX_POOL[slot]];
  const n = Math.floor(t / 2) + (slot === 'jewel' ? 1 : 0) + (setInfo ? 1 : 0);
  for (let i = 0; i < n && pool.length; i++) {
    const k = pool.splice((Math.random() * pool.length) | 0, 1)[0];
    const [a, b] = STATS[k].roll;
    let v = (a + Math.random() * (b - a)) * scale * (1 + t * 0.06);
    if (k === 'armor') v = Math.max(1, Math.round(v));
    it.stats[k] = (it.stats[k] || 0) + v;
  }
  return it;
}
function randomItem(floor, luck = 0, minTier = 0) {
  const slot = pickOne(['weapon', 'body', 'head', 'hands', 'legs', 'jewel']);
  // колекційна річ: рідко, частіше глибше й на босах
  const setChance = Math.min(0.12, 0.006 + floor * 0.0012 + luck * 0.006 + (minTier >= 2 ? 0.03 : 0));
  const hero = (P && P.hero) || 'wanderer';
  if (floor >= 5 && Math.random() < setChance) {
    const s = (Math.random() * 3) | 0;
    return makeItem(slot, rollTier(floor, luck), floor, hero, { s, i: SLOTS.indexOf(slot) });
  }
  return makeItem(slot, Math.max(minTier, rollTier(floor, luck)), floor, hero);
}

function startGear(hero) {
  const g = {}; for (const s of SLOTS) g[s] = null;
  g.weapon = makeItem('weapon', 0, 1, hero);
  g.body = makeItem('body', 0, 1, hero);
  return g;
}

function setDef(it) { return it.set ? SETS[it.hero][it.set.s] : null; }
function itemName(it) {
  const sd = setDef(it);
  if (sd) return L(sd.items[it.set.i]);
  return L(GEAR_NOUNS[it.hero][it.slot]);
}
function itemColor(it) { return it.set ? SET_COLOR : TIERS[it.tier].c; }
function itemSub(it) {
  const sd = setDef(it);
  return sd ? T('set_word') + ' «' + L(sd.n) + '»' : L(TIERS[it.tier].n) + ' · ' + L(SLOT_NAMES[it.slot]);
}
function itemLines(it) {
  const out = [];
  if (it.slot === 'weapon') out.push([T('it_power'), '×' + (it.power * WEAPONS[HERO_WEAPON[it.hero]].dmg).toFixed(2)]);
  for (const [k, v] of Object.entries(it.stats)) out.push([L(STATS[k].n), STATS[k].fmt(v)]);
  return out;
}
const itemValue = it => Math.round((6 + it.lvl * 2) * (1 + it.tier * 0.7) * (it.set ? 2 : 1));
const gearScoreRaw = it => it.tier * 10 + (it.set ? 25 : 0) + it.lvl * 0.5 + (it.power || 0) * 20;

// Скільки частин кожного набору вдягнено
function setCounts(p) {
  const c = {};
  for (const s of SLOTS) { const it = p.gear[s]; if (it && it.set && it.hero === p.hero) c[it.set.s] = (c[it.set.s] || 0) + 1; }
  return c;
}
function setBonusStats(p) {
  const out = {}, c = setCounts(p);
  for (const [s, n] of Object.entries(c)) {
    const b = SETS[p.hero][s].bonus;
    [2, 4, 6].forEach((need, k) => { if (n >= need) for (const [st, v] of Object.entries(b[k])) out[st] = (out[st] || 0) + v; });
  }
  return out;
}

// ---- Застосування спорядження (віднімаємо старі бонуси, додаємо нові) ----
const GEAR_FIELDS = { dmg: 'dmgMul', rate: 'rateMul', crit: 'crit', critdmg: 'critMul', hp: 'maxHp', armor: 'armor', regen: 'regen',
  speed: 'speedMul', magnet: 'magnetMul', xp: 'xpMul', coins: 'coinMul', leech: 'leech', burn: 'burn', frost: 'frost', chain: 'chain',
  execute: 'execute', proj: 'projectiles', pierce: 'pierce', bounce: 'bounce', orbit: 'orbit', nova: 'nova', shieldEvery: 'shieldEvery' };
function applyGear(p) {
  if (p._gd) for (const [f, v] of Object.entries(p._gd)) p[f] = (p[f] || 0) - v;
  const d = {};
  const add = st => { for (const [k, v] of Object.entries(st)) { const f = GEAR_FIELDS[k]; if (f) d[f] = (d[f] || 0) + v; } };
  for (const s of SLOTS) { const it = p.gear[s]; if (it) add(it.stats); }
  add(setBonusStats(p));
  for (const [f, v] of Object.entries(d)) p[f] = (p[f] || 0) + v;
  p._gd = d;
  p.hp = Math.min(p.hp, p.maxHp);
  p.wtype = HERO_WEAPON[p.hero];
  const w = p.gear.weapon;
  p.baseDmg = 10 * (w ? w.power : 0.8) * WEAPONS[p.wtype].dmg;
  p.look = lookFor(p);
}
// Вигляд героя: колір одягу з нагрудника (якість або набір)
function lookFor(p) {
  const b = p.gear.body;
  if (!b) return { tier: 0 };
  if (b.set) return { tier: 's' + b.set.s, col: SETS[b.hero][b.set.s].col };
  return { tier: b.tier };
}

// ---- Іконки з аркушів (CSS-спрайти) ----
function iconStyle(it, px) {
  if (it.set) {
    const sc = px / 96;
    return `background-image:url(v2/set_${it.hero}.webp);background-size:${576 * sc}px ${288 * sc}px;background-position:-${it.set.i * 96 * sc}px -${it.set.s * 96 * sc}px`;
  }
  const sc = px / 64, col = SLOTS.indexOf(it.slot);
  return `background-image:url(v2/eq_${it.hero}.webp);background-size:${384 * sc}px ${640 * sc}px;background-position:-${col * 64 * sc}px -${it.tier * 64 * sc}px`;
}
function iconEl(it, px) {
  const d = document.createElement('i'); d.className = 'ico'; d.style.cssText = iconStyle(it, px) + `;width:${px}px;height:${px}px`; return d;
}
// Для полотна: малюємо іконку з атласу
function drawItemIcon(g, it, x, y, size) {
  const im = it.set ? ART.img['set_' + it.hero] : ART.img['eq_' + it.hero];
  if (!im) return;
  if (it.set) g.drawImage(im, it.set.i * 96, it.set.s * 96, 96, 96, x, y, size, size);
  else g.drawImage(im, SLOTS.indexOf(it.slot) * 64, it.tier * 64, 64, 64, x, y, size, size);
}
