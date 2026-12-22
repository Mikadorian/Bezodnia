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
  rat:      { name: ['Щур', 'Rat'], spr: 'rat', hp: 14, dmg: 6, spd: 128, r: 11, xp: 1, col: '#8a7a6a', pack: 2 },
  skel:     { name: ['Скелет', 'Skeleton'], spr: 'skel', hp: 30, dmg: 10, spd: 78, r: 13, xp: 2, col: '#d8d2c0' },
  archer:   { name: ['Кістяний лучник', 'Bone Archer'], spr: 'archer', hp: 22, dmg: 9, spd: 66, r: 13, xp: 3, col: '#b8c98e',
              ranged: { cd: 2.3, spd: 230, keep: 170, color: '#9dff6a' } },
  slime:    { name: ['Слиз', 'Slime'], spr: 'slime', hp: 34, dmg: 9, spd: 60, r: 14, xp: 3, split: 'slimeling', col: '#3fbf5a' },
  ghost:    { name: ['Привид', 'Ghost'], spr: 'ghost', hp: 24, dmg: 9, spd: 72, r: 13, xp: 3, phase: true, col: '#c8dcff' },
  bomber:   { name: ['Підривник', 'Bomber'], spr: 'bomber', hp: 18, dmg: 26, spd: 150, r: 12, xp: 3, explode: true, col: '#ff7a1a' },
  cultist:  { name: ['Культист', 'Cultist'], spr: 'cultist', hp: 44, dmg: 10, spd: 55, r: 13, xp: 5, teleport: true, col: '#b0203f',
              ranged: { cd: 2.7, spd: 200, spread: 3, keep: 210, color: '#ff4ad2' } },
  golem:    { name: ['Голем', 'Golem'], spr: 'golem', hp: 130, dmg: 18, spd: 46, r: 18, xp: 8, charge: true, col: '#7a6e60' },
  slimeling:{ name: ['Слизеня', 'Slimeling'], spr: 'slime', hp: 10, dmg: 5, spd: 98, r: 8, xp: 1, scale: 0.6, col: '#3fbf5a' },
  bat:      { name: ['Кажан', 'Bat'], spr: 'bat', hp: 12, dmg: 6, spd: 150, r: 10, xp: 1, erratic: true, fly: true, col: '#6a5a7a', pack: 3 },
  drowned:  { name: ['Утопленик', 'Drowned'], spr: 'drowned', hp: 44, dmg: 11, spd: 56, r: 13, xp: 3, col: '#6aa898' },
  shroom:   { name: ['Грибник', 'Shroomling'], spr: 'shroom', hp: 36, dmg: 10, spd: 55, r: 13, xp: 3, cloud: true, col: '#c03a4a' },
  puffer:   { name: ['Спорова куля', 'Spore Puff'], spr: 'puffer', hp: 16, dmg: 14, spd: 120, r: 11, xp: 2, explode: true, cloud: true, col: '#b08ae0' },
  spider:   { name: ['Павук', 'Spider'], spr: 'spider', hp: 22, dmg: 8, spd: 108, r: 12, xp: 2, col: '#4a3a5a',
              ranged: { cd: 2.6, spd: 210, keep: 140, color: '#f0ecff', slow: true } },
  wolf:     { name: ['Тіньовий вовк', 'Shadow Wolf'], spr: 'wolf', hp: 26, dmg: 9, spd: 155, r: 12, xp: 2, col: '#6a6a72', pack: 3 },
  treant:   { name: ['Деревник', 'Treant'], spr: 'treant', hp: 120, dmg: 16, spd: 42, r: 17, xp: 7, col: '#4a8a3a' },
  wisp:     { name: ['Блукаючий вогник', 'Wisp'], spr: 'wisp', hp: 18, dmg: 8, spd: 85, r: 10, xp: 2, phase: true, glow: '#7af0c0', col: '#7af0c0' },
  icebat:   { name: ['Крижаний кажан', 'Frost Bat'], spr: 'icebat', hp: 14, dmg: 7, spd: 150, r: 10, xp: 2, erratic: true, fly: true, chill: true, col: '#9ad8ff', pack: 3 },
  yeti:     { name: ['Єті', 'Yeti'], spr: 'yeti', hp: 140, dmg: 18, spd: 50, r: 18, xp: 8, charge: true, col: '#e0eef8' },
  wraith:   { name: ['Морозний примарник', 'Frost Wraith'], spr: 'wraith', hp: 30, dmg: 9, spd: 66, r: 13, xp: 4, phase: true, col: '#bff0ff',
              ranged: { cd: 3, spd: 190, keep: 200, color: '#bff0ff', slow: true } },
  iceslime: { name: ['Крижаний слиз', 'Ice Slime'], spr: 'iceslime', hp: 38, dmg: 9, spd: 58, r: 14, xp: 3, split: 'slimeling', chill: true, col: '#8ad0f0' },
  scarab:   { name: ['Скарабей', 'Scarab'], spr: 'scarab', hp: 12, dmg: 7, spd: 140, r: 9, xp: 1, col: '#3a8a9a', pack: 4 },
  mummy:    { name: ['Мумія', 'Mummy'], spr: 'mummy', hp: 64, dmg: 12, spd: 50, r: 14, xp: 4, chill: true, col: '#d8cca0' },
  cgolem:   { name: ['Кришталевий голем', 'Crystal Golem'], spr: 'cgolem', hp: 140, dmg: 18, spd: 46, r: 18, xp: 8, charge: true, col: '#ff8af0' },
  gemslime: { name: ['Самоцвітний слиз', 'Gem Slime'], spr: 'gemslime', hp: 40, dmg: 10, spd: 62, r: 14, xp: 4, split: 'slimeling', col: '#ff6ad8' },
  imp:      { name: ['Біс', 'Imp'], spr: 'imp', hp: 30, dmg: 10, spd: 85, r: 12, xp: 4, teleport: true, col: '#d03a1a',
              ranged: { cd: 2.2, spd: 240, keep: 190, color: '#ff7a2a' } },
  fgolem:   { name: ['Ковальський голем', 'Forge Golem'], spr: 'fgolem', hp: 150, dmg: 20, spd: 46, r: 18, xp: 9, charge: true, col: '#ff6a2a' },
  book:     { name: ['Живий фоліант', 'Living Tome'], spr: 'book', hp: 26, dmg: 9, spd: 80, r: 11, xp: 3, fly: true, col: '#e8dcc0',
              ranged: { cd: 2, spd: 220, keep: 200, spread: 2, color: '#ffe0a0' } },
  shadow:   { name: ['Тінь', 'Shade'], spr: 'shadow', hp: 28, dmg: 11, spd: 112, r: 12, xp: 3, phase: true, col: '#5a2a6a' },
  goldrat:  { name: ['Золотий щур', 'Golden Rat'], spr: 'goldrat', hp: 40, dmg: 0, spd: 175, r: 10, xp: 10, flee: true, glow: '#ffd23f', col: '#ffd23f' },
  mimic:    { name: ['Мімік', 'Mimic'], spr: 'mimic', hp: 90, dmg: 16, spd: 95, r: 14, xp: 10, col: '#8a5a2a' },
  eye:      { name: ['Око Безодні', 'Abyssal Eye'], spr: 'eye', hp: 54, dmg: 12, spd: 48, r: 14, xp: 5, fly: true, col: '#c06aff',
              ranged: { cd: 3.2, spd: 170, keep: 220, radial: 8, color: '#d890ff' } },
};

// Герої. Стартове спорядження — у items.js
const HEROES = {
  wanderer: { name: ['Мандрівник', 'Wanderer'], desc: ['Сільський хлопець, якого дзвін обрав першим. Посох, торба і впертість.', 'A village lad the bell chose first. A staff, a satchel and stubbornness.'],
              hp: 100, cost: 0, bullet: '#8fd8ff', cls: ['Маг-Початківець', 'Novice Mage'], dots: [3, 5, 3],
              abil: ['Посох Синього Кристала, Магічний бар\'єр', 'Blue Crystal Staff, Magic Barrier'],
              stats: [['Здоров\'я 100', 'Health 100'], ['Посох: збалансовані атаки', 'Staff: balanced attacks'], ['Без слабких місць', 'No weak spots']] },
  witch:    { name: ['Друїдка', 'Druid'], desc: ['Ельфійка з лісів над монастирем. Її сфери вибухають і палять.', 'An elf from the forests above the monastery. Her orbs explode and burn.'],
              hp: 80, burn: 0.15, cost: 60, bullet: '#ff8cf0', cls: ['Відьма Природи', 'Nature Witch'], dots: [3, 5, 4],
              abil: ['Магічна Сфера, Коріння, Зцілення', 'Magic Orb, Roots, Healing'],
              stats: [['Здоров\'я 80', 'Health 80'], ['Сфера: вибухи по площі', 'Orb: area explosions'], ['15% шанс підпалу', '15% ignite chance']] },
  warden:   { name: ['Слідопит', 'Ranger'], desc: ['Ельф-мисливець, що шукає зниклу сестру. Стріляє далеко і влучно.', 'An elven hunter searching for his lost sister. Shoots far and true.'],
              hp: 95, crit: 0.1, dmgB: 0.1, spd: 1.06, cost: 100, bullet: '#ffd27a', cls: ['Лучник', 'Archer'], dots: [4, 2, 5],
              abil: ['Дальній бій, Стріла-Пронизувач, Пастки', 'Long range, Piercing Arrow, Traps'],
              stats: [['Здоров\'я 95', 'Health 95'], ['Лук: дальні стріли', 'Bow: long-range arrows'], ['+10% урону, +10% криту', '+10% damage, +10% crit']] },
  shade:    { name: ['Травниця', 'Herbalist'], desc: ['Дівчина з села під горою. Метає серпи і швидко загоює рани.', 'A girl from the village below the hill. Throws sickles and heals fast.'],
              hp: 90, crit: 0.15, dashCd: 0.6, spd: 1.12, regen: 0.6, cost: 160, bullet: '#9aff8a', cls: ['Жниця Трав', 'Herb Reaper'], dots: [5, 2, 4],
              abil: ['Ближній бій, Швидкі серпи, Отруйні трави', 'Close combat, Swift sickles, Poison herbs'],
              stats: [['Здоров\'я 90, регенерація', 'Health 90, regeneration'], ['Серпи: дуже швидкі кидки', 'Sickles: very fast throws'], ['Ривок на 40% частіше', 'Dash 40% more often']] },
};

// ===== Досягнення =====
const ACH = [
  { id: 'first_blood', r: 10, n: ['Перша кров', 'First Blood'], d: ['Знищ першого ворога', 'Slay your first enemy'], goal: () => [Save.stats.kills, 1] },
  { id: 'hunter', r: 30, n: ['Мисливець', 'Hunter'], d: ['Знищ 500 ворогів', 'Slay 500 enemies'], goal: () => [Save.stats.kills, 500] },
  { id: 'reaper', r: 100, n: ['Жнець', 'Reaper'], d: ['Знищ 5000 ворогів', 'Slay 5000 enemies'], goal: () => [Save.stats.kills, 5000] },
  { id: 'floor10', r: 20, n: ['Біля воріт', 'At the Gates'], d: ['Досягни 10-го поверху', 'Reach floor 10'], goal: () => [Save.stats.bestFloor, 10] },
  { id: 'floor25', r: 40, n: ['Глибше за всіх', 'Deeper Than Most'], d: ['Досягни 25-го поверху', 'Reach floor 25'], goal: () => [Save.stats.bestFloor, 25] },
  { id: 'floor50', r: 80, n: ['Половина шляху', 'Halfway Down'], d: ['Досягни 50-го поверху', 'Reach floor 50'], goal: () => [Save.stats.bestFloor, 50] },
  { id: 'abyss', r: 300, n: ['Дно Безодні', 'The Bottom of the Abyss'], d: ['Переможи Серце Безодні на 100-му поверсі', 'Defeat the Heart of the Abyss on floor 100'], goal: () => [Save.stats.wins || 0, 1] },
  { id: 'kingslayer', r: 20, n: ['Вбивця королів', 'Kingslayer'], d: ['Переможи першого боса', 'Defeat your first boss'], goal: () => [Save.stats.bosses, 1] },
  { id: 'bosses10', r: 80, n: ['Ловець чудовиськ', 'Monster Hunter'], d: ['Переможи 10 босів', 'Defeat 10 bosses'], goal: () => [Save.stats.bosses, 10] },
  { id: 'worlds', r: 40, n: ['Мандрівник світів', 'World Walker'], d: ['Побувай у 5 різних локаціях', 'Visit 5 different locations'], goal: () => [Object.keys(Save.biomes || {}).length, 5] },
  { id: 'items50', r: 30, n: ['Збирач', 'Collector'], d: ['Знайди 50 предметів', 'Find 50 items'], goal: () => [Save.stats.items, 50] },
  { id: 'legend', r: 40, n: ['Легенда', 'Legendary'], d: ['Знайди легендарний предмет', 'Find a legendary item'], goal: () => [Save.stats.legends || 0, 1] },
  { id: 'armed', r: 60, n: ['У всеозброєнні', 'Fully Armed'], d: ['Одягни 6 епічних або кращих речей одночасно', 'Wear 6 epic or better items at once'], goal: null },
  { id: 'scribe', r: 60, n: ['Літописець', 'Chronicler'], d: ['Збери всі сувої', 'Collect every scroll'], goal: () => [Save.lore, LORE.scrolls.length] },
  { id: 'souls', r: 50, n: ['Ловець душ', 'Soul Catcher'], d: ['Збери 1000 душ загалом', 'Gather 1000 souls in total'], goal: () => [Save.stats.totalSouls, 1000] },
  { id: 'roots', r: 40, n: ['Коріння знань', 'Roots of Knowledge'], d: ['Вивчи вершину будь-якої гілки дерева', 'Learn the final skill of any tree branch'], goal: () => [TREE.filter(b => b.nodes.some(n => n.tier === 3 && Save.meta[n.id])).length, 1] },
  { id: 'fellowship', r: 60, n: ['Братство', 'Fellowship'], d: ['Відкрий усіх героїв', 'Unlock every hero'], goal: () => [Object.keys(HEROES).filter(h => Save.heroes[h]).length, Object.keys(HEROES).length] },
  { id: 'frenzy', r: 30, n: ['Шал', 'Frenzy'], d: ['Зроби серію з 50 вбивств', 'Reach a 50-kill streak'], goal: null },
  { id: 'untouched', r: 60, n: ['Недоторканий', 'Untouchable'], d: ['Переможи боса, не отримавши жодного удару', 'Defeat a boss without taking a hit'], goal: null },
  { id: 'swift', r: 50, n: ['Стрімкий спуск', 'Swift Descent'], d: ['Досягни 10-го поверху менш ніж за 8 хвилин', 'Reach floor 10 in under 8 minutes'], goal: null },
  // таємні: приховані, доки не відкриті
  { id: 'secret_room', secret: true, r: 25, n: ['За стіною', 'Behind the Wall'], d: ['Знайди таємну кімнату', 'Find a secret room'], goal: null },
  { id: 'creator', secret: true, r: 77, n: ['Слід творця', 'The Maker\'s Mark'], d: ['Знайди кімнату розробника на 13-му поверсі', 'Find the developer\'s room on floor 13'], goal: null },
  { id: 'gold_rat', secret: true, r: 40, n: ['Золота лихоманка', 'Gold Fever'], d: ['Злови золотого щура', 'Catch the golden rat'], goal: null },
  { id: 'mimic', secret: true, r: 20, n: ['Не все те скриня', 'Not Every Chest'], d: ['Натрапити на міміка', 'Run into a mimic'], goal: null },
  { id: 'patience', secret: true, r: 30, n: ['Терпіння', 'Patience'], d: ['Постій на місці, і хтось заговорить із тобою', 'Stand still, and someone will speak to you'], goal: null },
  { id: 'seven_bells', secret: true, r: 77, n: ['Сім дзвонів', 'Seven Bells'], d: ['Подзвони в назву гри сім разів', 'Ring the game\'s title seven times'], goal: null },
  { id: 'party', secret: true, r: 18, n: ['Свято в Безодні', 'A Party in the Abyss'], d: ['Зіграй у день народження творця гри', 'Play on the game creator\'s birthday'], goal: null },
  { id: 'true_end', secret: true, r: 200, n: ['Уся правда', 'The Whole Truth'], d: ['Знайди всі таємні сувої і пройди 100-й поверх', 'Find every hidden scroll and clear floor 100'], goal: null },
];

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
const SAVE_KEY = 'bezodnia2_save_v1';
const DEFAULT_SETTINGS = { music: 0.5, sfx: 0.8, vibration: true, shake: true, dmgNumbers: true, lighting: 'high', joystick: 'float', fps: false, lang: null };
const DEFAULT_STATS = { runs: 0, kills: 0, bestFloor: 0, bosses: 0, totalSouls: 0, bestLevel: 0, playTime: 0, items: 0, legends: 0, wins: 0 };
const freshSave = settings => ({ souls: 0, meta: {}, heroes: { wanderer: true }, hero: 'wanderer', stats: { ...DEFAULT_STATS }, settings, tutorial: false, prologue: false, lore: 0, run: null, ach: {}, biomes: {}, secretLore: 0 });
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
      Save.ach = s.ach || {}; Save.biomes = s.biomes || {};
      if (Save.run && (!Save.run.v || Save.run.v < 3)) Save.run = null; // забіги старої версії несумісні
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
