'use strict';
// ===== Дані гри: навички, вороги, герої, прокачка, збереження =====

const VS = '\uFE0E'; // примусово текстові (не емодзі) символи

const RARITY = [
  { n: 'Звичайне', c: '#b9b2c9', w: 60 },
  { n: 'Рідкісне', c: '#5aa8ff', w: 27 },
  { n: 'Епічне', c: '#c477ff', w: 10 },
  { n: 'Легендарне', c: '#ffc14a', w: 3 },
];

const PERKS = [
  { id: 'dmg', name: 'Гострота', desc: '+20% до урону', icon: '⚔', rar: 0, max: 8, apply: p => { p.dmgMul += 0.2; } },
  { id: 'rate', name: 'Швидкі руки', desc: '+15% швидкості стрільби', icon: '»', rar: 0, max: 8, apply: p => { p.rateMul += 0.15; } },
  { id: 'multi', name: 'Розщеплення', desc: '+1 снаряд за постріл', icon: '⋔', rar: 2, max: 4, apply: p => { p.projectiles += 1; } },
  { id: 'pierce', name: 'Пробиття', desc: 'Снаряди пробивають ще одного ворога', icon: '↣', rar: 1, max: 4, apply: p => { p.pierce += 1; } },
  { id: 'crit', name: 'Око мисливця', desc: '+8% шанс критичного удару', icon: '◎', rar: 0, max: 6, apply: p => { p.crit += 0.08; } },
  { id: 'critdmg', name: 'Жорстокість', desc: '+50% урону від критів', icon: '✸', rar: 1, max: 4, apply: p => { p.critMul += 0.5; } },
  { id: 'armor', name: 'Залізна шкіра', desc: '+1 броня (−6% отриманого урону)', icon: '◈', rar: 0, max: 6, apply: p => { p.armor += 1; } },
  { id: 'vit', name: 'Живучість', desc: '+25 до макс. здоров\'я і лікування', icon: '♥', rar: 0, max: 8, apply: p => { p.maxHp += 25; p.hp = Math.min(p.maxHp, p.hp + 25); } },
  { id: 'regen', name: 'Регенерація', desc: '+0.6 здоров\'я щосекунди', icon: '✚', rar: 1, max: 5, apply: p => { p.regen += 0.6; } },
  { id: 'leech', name: 'Вампіризм', desc: '3% завданого урону лікує тебе', icon: '❦', rar: 2, max: 4, apply: p => { p.leech += 0.03; } },
  { id: 'speed', name: 'Легкі ноги', desc: '+10% швидкості руху', icon: '≫', rar: 0, max: 5, apply: p => { p.speedMul += 0.1; } },
  { id: 'magnet', name: 'Магніт', desc: '+40% радіус збору', icon: '⊕', rar: 0, max: 4, apply: p => { p.magnet *= 1.4; } },
  { id: 'bounce', name: 'Рикошет', desc: 'Снаряд відскакує ще до одного ворога', icon: '↯', rar: 1, max: 3, apply: p => { p.bounce += 1; } },
  { id: 'burn', name: 'Пекельний вогонь', desc: '+20% шанс підпалити ворога', icon: '♨', rar: 1, max: 4, apply: p => { p.burn += 0.2; } },
  { id: 'frost', name: 'Крижаний дотик', desc: '+20% шанс сповільнити ворога', icon: '❄', rar: 1, max: 4, apply: p => { p.frost += 0.2; } },
  { id: 'chain', name: 'Ланцюгова блискавка', desc: '+15% шанс блискавки, що б\'є 3 цілі', icon: 'ϟ', rar: 2, max: 4, apply: p => { p.chain += 0.15; } },
  { id: 'orbit', name: 'Орбітальний клинок', desc: 'Клинок кружляє навколо тебе і ріже ворогів', icon: '✦', rar: 2, max: 4, apply: p => { p.orbit += 1; } },
  { id: 'nova', name: 'Ударна хвиля', desc: 'Ривок випускає хвилю, що б\'є всіх поруч', icon: '◌', rar: 2, max: 3, apply: p => { p.nova += 1; } },
  { id: 'dashcd', name: 'Тіньовий крок', desc: '−20% перезарядки ривка', icon: '≋', rar: 1, max: 3, apply: p => { p.dashCdMul *= 0.8; } },
  { id: 'big', name: 'Важкі снаряди', desc: '+35% урону і розміру, але −10% швидкості стрільби', icon: '●', rar: 1, max: 3, apply: p => { p.dmgMul += 0.35; p.bulletSize += 0.35; p.rateMul -= 0.1; } },
  { id: 'range', name: 'Далекобійність', desc: '+20% дальності й швидкості снарядів', icon: '⇢', rar: 0, max: 3, apply: p => { p.range *= 1.2; p.bulletSpeed *= 1.2; } },
  { id: 'greed', name: 'Жадібність', desc: '+30% монет', icon: '¤', rar: 0, max: 3, apply: p => { p.coinMul += 0.3; } },
  { id: 'thorns', name: 'Шипи', desc: 'Хто б\'є тебе, отримує 150% твого урону', icon: '✶', rar: 1, max: 3, apply: p => { p.thorns += 1.5; } },
  { id: 'berserk', name: 'Берсерк', desc: 'До +60% урону, коли здоров\'я мало', icon: '⚡', rar: 2, max: 1, apply: p => { p.berserk = 1; } },
  { id: 'execute', name: 'Кат', desc: 'Вороги з менш ніж 12% здоров\'я гинуть миттєво', icon: '☠', rar: 3, max: 1, apply: p => { p.execute = 0.12; } },
  { id: 'phoenix', name: 'Перо фенікса', desc: 'Додаткове життя в цьому забігу', icon: '♆', rar: 3, max: 1, apply: p => { p.revives += 1; } },
  { id: 'twin', name: 'Подвійний залп', desc: 'Кожен 4-й постріл подвоюється', icon: '⁑', rar: 3, max: 1, apply: p => { p.twin = 1; } },
];

const ENEMIES = {
  rat:      { name: 'Щур', spr: 'rat', hp: 14, dmg: 6, spd: 128, r: 11, xp: 1, minF: 1, w: 10, col: '#8a7a6a' },
  skel:     { name: 'Скелет', spr: 'skel', hp: 30, dmg: 10, spd: 78, r: 13, xp: 2, minF: 1, w: 8, col: '#d8d2c0' },
  archer:   { name: 'Кістяний лучник', spr: 'archer', hp: 22, dmg: 9, spd: 66, r: 13, xp: 3, minF: 2, w: 5, col: '#b8c98e',
              ranged: { cd: 2.3, spd: 230, keep: 170, color: '#9dff6a' } },
  slime:    { name: 'Слиз', spr: 'slime', hp: 34, dmg: 9, spd: 60, r: 14, xp: 3, minF: 2, w: 5, split: true, col: '#3fbf5a' },
  ghost:    { name: 'Привид', spr: 'ghost', hp: 24, dmg: 9, spd: 72, r: 13, xp: 3, minF: 3, w: 4, phase: true, col: '#c8dcff' },
  bomber:   { name: 'Підривник', spr: 'bomber', hp: 18, dmg: 26, spd: 150, r: 12, xp: 3, minF: 3, w: 4, explode: true, col: '#ff7a1a' },
  cultist:  { name: 'Культист', spr: 'cultist', hp: 44, dmg: 10, spd: 55, r: 13, xp: 5, minF: 4, w: 3, teleport: true, col: '#b0203f',
              ranged: { cd: 2.7, spd: 200, spread: 3, keep: 210, color: '#ff4ad2' } },
  golem:    { name: 'Голем', spr: 'golem', hp: 130, dmg: 18, spd: 46, r: 18, xp: 8, minF: 6, w: 2, charge: true, col: '#7a6e60' },
  slimeling:{ name: 'Слизеня', spr: 'slime', hp: 10, dmg: 5, spd: 98, r: 8, xp: 1, minF: 99, w: 0, scale: 0.6, col: '#3fbf5a' },
};

const BOSSES = [
  { name: 'Кістяний Король', won: 'переможений', spr: 'king', scale: 6, r: 32, col: '#ffcc33' },
  { name: 'Матір Слизу', won: 'переможена', spr: 'mother', scale: 7, r: 36, col: '#b45cff' },
  { name: 'Пожирач Тіні', won: 'переможений', spr: 'devourer', scale: 6.5, r: 32, col: '#ff2a4a' },
];

const HEROES = {
  wanderer: { name: 'Мандрівник', desc: 'Збалансований шукач пригод. Без сильних і слабких сторін.',
              hp: 100, cost: 0, bullet: '#8fd8ff', stats: ['Здоров\'я 100', 'Звичайна швидкість', 'Стабільний урон'] },
  witch:    { name: 'Відьма', desc: 'Крихка, але її чари летять віялом і підпалюють.',
              hp: 75, proj: 1, burn: 0.15, spd: 1.05, cost: 60, bullet: '#ff8cf0', stats: ['Здоров\'я 75', '+1 снаряд', '15% шанс підпалу'] },
  warden:   { name: 'Вартовий', desc: 'Закутий у сталь. Повільний, зате витримує все.',
              hp: 140, armor: 3, dmgB: 0.1, spd: 0.9, rate: 0.85, cost: 100, bullet: '#ffd27a', stats: ['Здоров\'я 140', 'Броня 3', '+10% урону, повільніша стрільба'] },
  shade:    { name: 'Тінь', desc: 'Вбивця з темряви. Часті ривки і смертельні криті.',
              hp: 85, crit: 0.2, dashCd: 0.6, spd: 1.15, cost: 160, bullet: '#ff5a6a', stats: ['Здоров\'я 85', '+20% шанс криту', 'Ривок на 40% частіше'] },
};

const META = [
  { id: 'hp', name: 'Міцність', desc: '+10 до макс. здоров\'я', max: 5, base: 10 },
  { id: 'dmg', name: 'Сила', desc: '+6% урону', max: 5, base: 12 },
  { id: 'spd', name: 'Спритність', desc: '+4% швидкості руху', max: 3, base: 15 },
  { id: 'xp', name: 'Мудрість', desc: '+10% досвіду', max: 5, base: 12 },
  { id: 'gold', name: 'Спадок', desc: '+15 монет на старті і +10% монет', max: 3, base: 10 },
  { id: 'magnet', name: 'Тяжіння', desc: '+20% радіус збору', max: 3, base: 8 },
  { id: 'reroll', name: 'Доля', desc: '+1 переролл навичок за забіг', max: 3, base: 25 },
  { id: 'revive', name: 'Друге життя', desc: 'Одне воскресіння за забіг', max: 1, base: 150 },
];
const metaCost = (m, lvl) => Math.round(m.base * Math.pow(lvl + 1, 1.6));

// ===== Збереження =====
const SAVE_KEY = 'bezodnia_save_v1';
const DEFAULT_SETTINGS = { music: 0.5, sfx: 0.8, vibration: true, shake: true, dmgNumbers: true, lighting: 'high', joystick: 'float', fps: false };
const DEFAULT_STATS = { runs: 0, kills: 0, bestFloor: 0, bosses: 0, totalSouls: 0, bestLevel: 0, playTime: 0 };
let Save = { souls: 0, meta: {}, heroes: { wanderer: true }, hero: 'wanderer', stats: { ...DEFAULT_STATS }, settings: { ...DEFAULT_SETTINGS }, tutorial: false };

function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') {
      Save = {
        ...Save, ...s,
        meta: s.meta || {},
        heroes: { wanderer: true, ...(s.heroes || {}) },
        stats: { ...DEFAULT_STATS, ...(s.stats || {}) },
        settings: { ...DEFAULT_SETTINGS, ...(s.settings || {}) },
      };
      if (!HEROES[Save.hero]) Save.hero = 'wanderer';
    }
  } catch (e) { /* немає сховища */ }
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save)); } catch (e) { } }
function resetSave() {
  Save = { souls: 0, meta: {}, heroes: { wanderer: true }, hero: 'wanderer', stats: { ...DEFAULT_STATS }, settings: Save.settings, tutorial: false };
  persist();
}
