'use strict';
// ===== Дані гри: навички, вороги, герої, дерево, збереження =====
// Тексти: [українська, english]

const VS = '\uFE0E'; // примусово текстові (не емодзі) символи

const RARITY = [
  { n: ['Звичайне', 'Common'], c: '#b9b2c9', w: 60 },
  { n: ['Рідкісне', 'Rare'], c: '#5aa8ff', w: 27 },
  { n: ['Епічне', 'Epic'], c: '#c477ff', w: 10 },
  { n: ['Легендарне', 'Legendary'], c: '#ffc14a', w: 3 },
];

const PERKS = [
  { id: 'dmg', name: ['Гострота', 'Sharpness'], desc: ['+20% до урону', '+20% damage'], icon: '⚔', rar: 0, max: 8, apply: p => { p.dmgMul += 0.2; } },
  { id: 'rate', name: ['Швидкі руки', 'Quick Hands'], desc: ['+15% швидкості атаки', '+15% attack speed'], icon: '»', rar: 0, max: 8, apply: p => { p.rateMul += 0.15; } },
  { id: 'multi', name: ['Розщеплення', 'Split Shot'], desc: ['+1 снаряд за постріл', '+1 projectile per shot'], icon: '⋔', rar: 2, max: 4, apply: p => { p.projectiles += 1; } },
  { id: 'pierce', name: ['Пробиття', 'Piercing'], desc: ['Снаряди пробивають ще одного ворога', 'Projectiles pierce one more enemy'], icon: '↣', rar: 1, max: 4, apply: p => { p.pierce += 1; } },
  { id: 'crit', name: ['Око мисливця', 'Hunter\'s Eye'], desc: ['+8% шанс критичного удару', '+8% critical chance'], icon: '◎', rar: 0, max: 6, apply: p => { p.crit += 0.08; } },
  { id: 'critdmg', name: ['Жорстокість', 'Cruelty'], desc: ['+50% урону від критів', '+50% critical damage'], icon: '✸', rar: 1, max: 4, apply: p => { p.critMul += 0.5; } },
  { id: 'armor', name: ['Залізна шкіра', 'Iron Skin'], desc: ['+1 броня (−6% отриманого урону)', '+1 armor (−6% damage taken)'], icon: '◈', rar: 0, max: 6, apply: p => { p.armor += 1; } },
  { id: 'vit', name: ['Живучість', 'Vitality'], desc: ['+25 до макс. здоров\'я і лікування', '+25 max health and heal'], icon: '♥', rar: 0, max: 8, apply: p => { p.maxHp += 25; p.hp = Math.min(p.maxHp, p.hp + 25); } },
  { id: 'regen', name: ['Регенерація', 'Regeneration'], desc: ['+0.6 здоров\'я щосекунди', '+0.6 health per second'], icon: '✚', rar: 1, max: 5, apply: p => { p.regen += 0.6; } },
  { id: 'leech', name: ['Вампіризм', 'Vampirism'], desc: ['3% завданого урону лікує тебе', '3% of damage dealt heals you'], icon: '❦', rar: 2, max: 4, apply: p => { p.leech += 0.03; } },
  { id: 'speed', name: ['Легкі ноги', 'Light Feet'], desc: ['+10% швидкості руху', '+10% move speed'], icon: '≫', rar: 0, max: 5, apply: p => { p.speedMul += 0.1; } },
  { id: 'magnet', name: ['Магніт', 'Magnet'], desc: ['+40% радіус збору', '+40% pickup radius'], icon: '⊕', rar: 0, max: 4, apply: p => { p.magnetMul += 0.4; } },
  { id: 'bounce', name: ['Рикошет', 'Ricochet'], desc: ['Снаряд відскакує ще до одного ворога', 'Projectiles bounce to one more enemy'], icon: '↯', rar: 1, max: 3, apply: p => { p.bounce += 1; } },
  { id: 'burn', name: ['Пекельний вогонь', 'Hellfire'], desc: ['+20% шанс підпалити ворога', '+20% chance to ignite'], icon: '♨', rar: 1, max: 4, apply: p => { p.burn += 0.2; } },
  { id: 'frost', name: ['Крижаний дотик', 'Frost Touch'], desc: ['+20% шанс сповільнити ворога', '+20% chance to slow'], icon: '❄', rar: 1, max: 4, apply: p => { p.frost += 0.2; } },
  { id: 'chain', name: ['Ланцюгова блискавка', 'Chain Lightning'], desc: ['+15% шанс блискавки, що б\'є 3 цілі', '+15% chance of lightning hitting 3 targets'], icon: 'ϟ', rar: 2, max: 4, apply: p => { p.chain += 0.15; } },
  { id: 'orbit', name: ['Орбітальний клинок', 'Orbiting Blade'], desc: ['Клинок кружляє навколо тебе і ріже ворогів', 'A blade circles you and cuts enemies'], icon: '✦', rar: 2, max: 4, apply: p => { p.orbit += 1; } },
  { id: 'nova', name: ['Ударна хвиля', 'Shockwave'], desc: ['Ривок випускає хвилю, що б\'є всіх поруч', 'Dashing releases a damaging wave'], icon: '◌', rar: 2, max: 3, apply: p => { p.nova += 1; } },
  { id: 'dashcd', name: ['Тіньовий крок', 'Shadow Step'], desc: ['−20% перезарядки ривка', '−20% dash cooldown'], icon: '≋', rar: 1, max: 3, apply: p => { p.dashCdMul *= 0.8; } },
  { id: 'big', name: ['Важкі снаряди', 'Heavy Shots'], desc: ['+35% урону і розміру, але −10% швидкості атаки', '+35% damage and size, −10% attack speed'], icon: '●', rar: 1, max: 3, apply: p => { p.dmgMul += 0.35; p.bulletSize += 0.35; p.rateMul -= 0.1; } },
  { id: 'range', name: ['Далекобійність', 'Long Reach'], desc: ['+20% дальності й швидкості снарядів', '+20% range and projectile speed'], icon: '⇢', rar: 0, max: 3, apply: p => { p.rangeMul += 0.2; p.bspMul += 0.2; } },
  { id: 'greed', name: ['Жадібність', 'Greed'], desc: ['+30% монет', '+30% coins'], icon: '¤', rar: 0, max: 3, apply: p => { p.coinMul += 0.3; } },
  { id: 'thorns', name: ['Шипи', 'Thorns'], desc: ['Хто б\'є тебе, отримує 150% твого урону', 'Attackers take 150% of your damage'], icon: '✶', rar: 1, max: 3, apply: p => { p.thorns += 1.5; } },
  { id: 'berserk', name: ['Берсерк', 'Berserker'], desc: ['До +60% урону, коли здоров\'я мало', 'Up to +60% damage at low health'], icon: '⚡', rar: 2, max: 1, apply: p => { p.berserk = 1; } },
  { id: 'execute', name: ['Кат', 'Executioner'], desc: ['Вороги з менш ніж 12% здоров\'я гинуть миттєво', 'Enemies below 12% health die instantly'], icon: '☠', rar: 3, max: 1, apply: p => { p.execute = 0.12; } },
  { id: 'phoenix', name: ['Перо фенікса', 'Phoenix Feather'], desc: ['Додаткове життя в цьому забігу', 'An extra life this run'], icon: '♆', rar: 3, max: 1, apply: p => { p.revives += 1; } },
  { id: 'twin', name: ['Подвійний залп', 'Twin Volley'], desc: ['Кожна 4-та атака подвоюється', 'Every 4th attack is doubled'], icon: '⁑', rar: 3, max: 1, apply: p => { p.twin = 1; } },
];

const ENEMIES = {
  rat:      { name: ['Щур', 'Rat'], spr: 'rat', hp: 14, dmg: 6, spd: 128, r: 11, xp: 1, minF: 1, w: 10, col: '#8a7a6a' },
  skel:     { name: ['Скелет', 'Skeleton'], spr: 'skel', hp: 30, dmg: 10, spd: 78, r: 13, xp: 2, minF: 1, w: 8, col: '#d8d2c0' },
  archer:   { name: ['Кістяний лучник', 'Bone Archer'], spr: 'archer', hp: 22, dmg: 9, spd: 66, r: 13, xp: 3, minF: 2, w: 5, col: '#b8c98e',
              ranged: { cd: 2.3, spd: 230, keep: 170, color: '#9dff6a' } },
  slime:    { name: ['Слиз', 'Slime'], spr: 'slime', hp: 34, dmg: 9, spd: 60, r: 14, xp: 3, minF: 2, w: 5, split: true, col: '#3fbf5a' },
  ghost:    { name: ['Привид', 'Ghost'], spr: 'ghost', hp: 24, dmg: 9, spd: 72, r: 13, xp: 3, minF: 3, w: 4, phase: true, col: '#c8dcff' },
  bomber:   { name: ['Підривник', 'Bomber'], spr: 'bomber', hp: 18, dmg: 26, spd: 150, r: 12, xp: 3, minF: 3, w: 4, explode: true, col: '#ff7a1a' },
  cultist:  { name: ['Культист', 'Cultist'], spr: 'cultist', hp: 44, dmg: 10, spd: 55, r: 13, xp: 5, minF: 4, w: 3, teleport: true, col: '#b0203f',
              ranged: { cd: 2.7, spd: 200, spread: 3, keep: 210, color: '#ff4ad2' } },
  golem:    { name: ['Голем', 'Golem'], spr: 'golem', hp: 130, dmg: 18, spd: 46, r: 18, xp: 8, minF: 6, w: 2, charge: true, col: '#7a6e60' },
  slimeling:{ name: ['Слизеня', 'Slimeling'], spr: 'slime', hp: 10, dmg: 5, spd: 98, r: 8, xp: 1, minF: 99, w: 0, scale: 0.6, col: '#3fbf5a' },
};

const BOSSES = [
  { name: ['Кістяний Король', 'The Bone King'], won: ['переможений', 'has fallen'], spr: 'king', scale: 6, r: 32, col: '#ffcc33' },
  { name: ['Матір Слизу', 'Mother of Slime'], won: ['переможена', 'has fallen'], spr: 'mother', scale: 7, r: 36, col: '#b45cff' },
  { name: ['Пожирач Тіні', 'The Shadow Devourer'], won: ['переможений', 'has fallen'], spr: 'devourer', scale: 6.5, r: 32, col: '#ff2a4a' },
];

// Герої. Стартове спорядження — у items.js
const HEROES = {
  wanderer: { name: ['Мандрівник', 'Wanderer'], desc: ['Останній послушник монастиря. Посох, мантія і впертість.', 'The monastery\'s last novice. A staff, a robe and stubbornness.'],
              hp: 100, cost: 0, bullet: '#8fd8ff', skin: '#e0b48a', eye: '#fff2b0',
              stats: [['Здоров\'я 100', 'Health 100'], ['Посох: збалансовані атаки', 'Staff: balanced attacks'], ['Без слабких місць', 'No weak spots']] },
  witch:    { name: ['Відьма', 'Witch'], desc: ['Вигнанка з болотяних сіл. Її сфери вибухають і палять.', 'An exile from the marsh villages. Her orbs explode and burn.'],
              hp: 75, burn: 0.15, spd: 1.05, cost: 60, bullet: '#ff8cf0', skin: '#e8c0a0', eye: '#ff9cf0',
              stats: [['Здоров\'я 75', 'Health 75'], ['Сфера: вибухи по площі', 'Orb: area explosions'], ['15% шанс підпалу', '15% ignite chance']] },
  warden:   { name: ['Вартовий', 'Warden'], desc: ['Колишній страж печатей. Закутий у лати, стріляє з лука.', 'A former seal guardian. Clad in plate, armed with a bow.'],
              hp: 140, armor: 1, dmgB: 0.1, spd: 0.92, cost: 100, bullet: '#ffd27a', skin: '#c9a080', eye: '#9fd8ff',
              stats: [['Здоров\'я 140', 'Health 140'], ['Лук і лати', 'Bow and plate armor'], ['+10% урону', '+10% damage']] },
  shade:    { name: ['Тінь', 'Shade'], desc: ['Найманка Ордену, що втекла від нього. Кинджали і ривки.', 'An Order assassin who fled it. Daggers and dashes.'],
              hp: 85, crit: 0.2, dashCd: 0.6, spd: 1.15, cost: 160, bullet: '#ff5a6a', skin: '#6a6470', eye: '#ff4050',
              stats: [['Здоров\'я 85', 'Health 85'], ['Кинджали, +20% криту', 'Daggers, +20% crit'], ['Ривок на 40% частіше', 'Dash 40% more often']] },
};

// ===== Дерево навичок (постійна прокачка за душі) =====
const TREE = [
  { id: 'wrath', name: ['Гнів', 'Wrath'], col: '#ff5a6a', nodes: [
    { id: 'dmg', tier: 0, max: 5, base: 10, icon: '⚔', name: ['Сила', 'Might'], desc: ['+6% урону за рівень', '+6% damage per rank'] },
    { id: 'crit', tier: 1, req: ['dmg'], max: 3, base: 18, icon: '◎', name: ['Холодний розрахунок', 'Cold Precision'], desc: ['+3% шансу криту за рівень', '+3% crit chance per rank'] },
    { id: 'rate', tier: 1, req: ['dmg'], max: 3, base: 18, icon: '»', name: ['Швидка рука', 'Quick Hand'], desc: ['+5% швидкості атаки за рівень', '+5% attack speed per rank'] },
    { id: 'critdmg', tier: 2, req: ['crit'], max: 3, base: 30, icon: '✸', name: ['Жорстокість', 'Cruelty'], desc: ['+20% урону критів за рівень', '+20% crit damage per rank'] },
    { id: 'tpierce', tier: 2, req: ['rate'], max: 1, base: 60, icon: '↣', name: ['Наскрізний удар', 'Through Strike'], desc: ['Снаряди пробивають +1 ворога', 'Projectiles pierce +1 enemy'] },
    { id: 'epic', tier: 3, req: ['critdmg', 'tpierce'], max: 1, base: 150, icon: '★', name: ['Спадок героя', 'Hero\'s Legacy'], desc: ['Кожен забіг починається з випадкової епічної навички', 'Every run starts with a random epic skill'] },
  ] },
  { id: 'bulwark', name: ['Стійкість', 'Bulwark'], col: '#5aa8ff', nodes: [
    { id: 'hp', tier: 0, max: 5, base: 10, icon: '♥', name: ['Міцність', 'Toughness'], desc: ['+10 до макс. здоров\'я за рівень', '+10 max health per rank'] },
    { id: 'tarmor', tier: 1, req: ['hp'], max: 3, base: 20, icon: '◈', name: ['Загартування', 'Hardening'], desc: ['+1 броня за рівень', '+1 armor per rank'] },
    { id: 'tregen', tier: 1, req: ['hp'], max: 3, base: 20, icon: '✚', name: ['Жива кров', 'Living Blood'], desc: ['+0.3 здоров\'я/с за рівень', '+0.3 health/s per rank'] },
    { id: 'revive', tier: 2, req: ['tarmor'], max: 1, base: 150, icon: '♆', name: ['Друге життя', 'Second Life'], desc: ['Одне воскресіння за забіг', 'One revive per run'] },
    { id: 'rest', tier: 2, req: ['tregen'], max: 3, base: 25, icon: '☾', name: ['Привал', 'Respite'], desc: ['+10% лікування на сходах за рівень', '+10% healing on stairs per rank'] },
    { id: 'tthorns', tier: 3, req: ['revive', 'rest'], max: 1, base: 120, icon: '✶', name: ['Терновий обладунок', 'Thorn Mail'], desc: ['Хто б\'є тебе, отримує 100% твого урону', 'Attackers take 100% of your damage'] },
  ] },
  { id: 'fate', name: ['Доля', 'Fate'], col: '#ffc14a', nodes: [
    { id: 'xp', tier: 0, max: 5, base: 12, icon: '✦', name: ['Мудрість', 'Wisdom'], desc: ['+8% досвіду за рівень', '+8% experience per rank'] },
    { id: 'gold', tier: 1, req: ['xp'], max: 3, base: 10, icon: '¤', name: ['Спадок', 'Inheritance'], desc: ['+15 монет на старті і +10% монет', '+15 starting coins and +10% coins'] },
    { id: 'magnet', tier: 1, req: ['xp'], max: 3, base: 8, icon: '⊕', name: ['Тяжіння', 'Attraction'], desc: ['+20% радіус збору', '+20% pickup radius'] },
    { id: 'spd', tier: 1, req: ['xp'], max: 3, base: 15, icon: '≫', name: ['Спритність', 'Agility'], desc: ['+4% швидкості руху', '+4% move speed'] },
    { id: 'reroll', tier: 2, req: ['gold'], max: 3, base: 25, icon: '↻', name: ['Інша доля', 'Another Fate'], desc: ['+1 переролл навичок за забіг', '+1 skill reroll per run'] },
    { id: 'luck', tier: 2, req: ['magnet', 'spd'], max: 3, base: 30, icon: '♣', name: ['Удача', 'Fortune'], desc: ['Кращі предмети й навички', 'Better items and skills'] },
    { id: 'treasure', tier: 3, req: ['reroll', 'luck'], max: 1, base: 140, icon: '◆', name: ['Шукач скарбів', 'Treasure Hunter'], desc: ['+1 скриня на кожному поверсі', '+1 chest on every floor'] },
  ] },
];
const TREE_NODES = {};
TREE.forEach(b => b.nodes.forEach(n => { n.branch = b; TREE_NODES[n.id] = n; }));
const nodeCost = (n, lvl) => Math.round(n.base * Math.pow(lvl + 1, 1.6));
const nodeUnlocked = n => !n.req || n.req.some(r => (Save.meta[r] || 0) > 0);

// ===== Збереження =====
const SAVE_KEY = 'bezodnia_save_v1';
const DEFAULT_SETTINGS = { music: 0.5, sfx: 0.8, vibration: true, shake: true, dmgNumbers: true, lighting: 'high', joystick: 'float', fps: false, lang: null };
const DEFAULT_STATS = { runs: 0, kills: 0, bestFloor: 0, bosses: 0, totalSouls: 0, bestLevel: 0, playTime: 0, items: 0 };
const freshSave = settings => ({ souls: 0, meta: {}, heroes: { wanderer: true }, hero: 'wanderer', stats: { ...DEFAULT_STATS }, settings, tutorial: false, prologue: false, lore: 0, run: null });
let Save = freshSave({ ...DEFAULT_SETTINGS });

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
      // перенос зі старого «Вівтаря душ» (v1.0)
      const m = Save.meta;
      if (m.revive && !m.tarmor) m.tarmor = 1;
      if ((m.reroll || m.gold) && !m.xp) m.xp = 1;
      if (m.spd && !m.xp) m.xp = 1;
    }
  } catch (e) { /* немає сховища */ }
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save)); } catch (e) { } }
function resetSave() { Save = freshSave(Save.settings); persist(); }
