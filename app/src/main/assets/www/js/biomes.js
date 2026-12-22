'use strict';
// ===== 10 локацій по 10 поверхів. Кожна має свої матеріали, форму поверхів, фауну і боса =====
// Тайли: 0 стіна, 1 підлога, 2 вода/пісок (сповільнює), 3 лава (пече), 4 прірва (не пройти, але стріляти можна)

const BIOMES = [
  { id: 'fungal', name: ['Грибні печери', 'Fungal Caverns'],
    floor: { k: 'moss', a: '#1d2626', b: '#1a2222', line: '#121a1a', acc: '#6af0d0', moss: '#2a6a5a' },
    wall: { k: 'rock', face: '#3a2a4a', face2: '#32243f', mort: '#1a1222', top: '#120c18', hi: '#5a4070' },
    gens: { caves: 3, hybrid: 1 }, hazard: { t: 2, kind: 'water', pools: [2, 5] }, amb: 0.9, light: 'mushroom',
    fauna: { shroom: 8, puffer: 6, spider: 6, bat: 4, slime: 3 }, boss: 'spiderqueen', music: 1 },
  { id: 'forest', name: ['Корені Світу', 'World Roots'],
    floor: { k: 'grass', a: '#1f3320', b: '#1c2e1d', line: '#152416', acc: '#d8e070', moss: '#3a5a2a' },
    wall: { k: 'tree', face: '#3a2a1a', face2: '#2e2214', mort: '#1a120a', top: '#173a1c', hi: '#2f6a32' },
    gens: { forest: 3, caves: 1 }, hazard: { t: 2, kind: 'water', pools: [1, 3], river: 0.6 }, amb: 0.78, light: 'firefly',
    fauna: { wolf: 9, treant: 4, wisp: 5, spider: 4, rat: 4 }, boss: 'treant', music: 1 },
  { id: 'mines', name: ['Кришталеві копальні', 'Crystal Mines'],
    floor: { k: 'crystal', a: '#1f1a2c', b: '#1c1728', line: '#13101c', acc: '#ff8af0', moss: '#5a3a8a' },
    wall: { k: 'rock', face: '#2e2a40', face2: '#282438', mort: '#141220', top: '#0e0c16', hi: '#4a4466' },
    gens: { caves: 2, hybrid: 2 }, hazard: { t: 4, kind: 'chasm', pools: [2, 4] }, amb: 0.9, light: 'crystal',
    fauna: { cgolem: 5, gemslime: 6, bat: 5, ghost: 4, bomber: 4 }, boss: 'colossus', music: 0 },
  { id: 'crypts', name: ['Затоплені склепи', 'Flooded Crypts'],
    floor: { k: 'slab', a: '#232d33', b: '#1f282e', line: '#151c21', acc: '#b8c8c0', moss: '#2a5a4a' },
    wall: { k: 'brick', face: '#2c3e44', face2: '#26363c', mort: '#141e22', top: '#0e1518', hi: '#456068' },
    gens: { rooms: 2, hybrid: 1 }, hazard: { t: 2, kind: 'water', pools: [6, 10], river: 0.4 }, amb: 0.9, light: 'torch',
    fauna: { drowned: 8, slime: 6, archer: 4, bat: 4, ghost: 3 }, boss: 'mother', music: 0 },
  { id: 'catacombs', name: ['Катакомби', 'Catacombs'],
    floor: { k: 'slab', a: '#2b2535', b: '#272130', line: '#1c1724', acc: '#cfc6b0', moss: '#2f4a38' },
    wall: { k: 'brick', face: '#3b3251', face2: '#342c48', mort: '#1f1a2b', top: '#15111d', hi: '#4c4268' },
    gens: { rooms: 3, hybrid: 1 }, hazard: null, amb: 0.9, light: 'torch',
    fauna: { rat: 10, skel: 8, archer: 5, bat: 5, bomber: 2 }, boss: 'king', music: 0 },
  { id: 'forge', name: ['Пекельна кузня', 'Infernal Forge'],
    floor: { k: 'iron', a: '#2a2222', b: '#262020', line: '#161212', acc: '#ff8a3a', moss: '#5a2a10' },
    wall: { k: 'iron', face: '#4a2a26', face2: '#42241f', mort: '#211312', top: '#170d0c', hi: '#6a3a30' },
    gens: { rooms: 2, hybrid: 1 }, hazard: { t: 3, kind: 'lava', pools: [4, 8], river: 0.7 }, amb: 0.86, light: 'brazier',
    fauna: { imp: 8, fgolem: 4, bomber: 6, skel: 4, cultist: 3 }, boss: 'smith', music: 2 },
  { id: 'library', name: ['Безмовна бібліотека', 'Silent Library'],
    floor: { k: 'wood', a: '#2e2218', b: '#2a1f16', line: '#1a130c', acc: '#e8d8a8', moss: '#4a3a22' },
    wall: { k: 'shelf', face: '#4a3020', face2: '#3e281a', mort: '#20140c', top: '#140c08', hi: '#6a4a30' },
    gens: { library: 3, rooms: 1 }, hazard: null, amb: 0.9, light: 'candle',
    fauna: { book: 8, ghost: 5, cultist: 5, shadow: 4, archer: 2 }, boss: 'devourer', music: 0 },
  { id: 'temple', name: ['Піщаний храм', 'Sand Temple'],
    floor: { k: 'sand', a: '#4a3c26', b: '#453822', line: '#32281a', acc: '#e0c890', moss: '#6a5a30' },
    wall: { k: 'sandstone', face: '#8a6a3a', face2: '#7a5e34', mort: '#4a3a20', top: '#2a2012', hi: '#b8925a' },
    gens: { rooms: 3, hybrid: 1 }, hazard: { t: 2, kind: 'quicksand', pools: [3, 6] }, amb: 0.86, light: 'brazier',
    fauna: { scarab: 9, mummy: 6, cultist: 4, archer: 3, bomber: 3 }, boss: 'pharaoh', music: 1 },
  { id: 'ice', name: ['Крижані гроти', 'Frozen Grottoes'],
    floor: { k: 'ice', a: '#25313f', b: '#222d3a', line: '#18212c', acc: '#d0f0ff', moss: '#4a7a9a' },
    wall: { k: 'iceblock', face: '#3a5470', face2: '#324a64', mort: '#1a2638', top: '#111a26', hi: '#7aa8d0' },
    gens: { caves: 2, rooms: 1, hybrid: 1 }, hazard: { t: 4, kind: 'chasm', pools: [2, 5] }, amb: 0.88, light: 'crystal_ice',
    fauna: { icebat: 7, yeti: 4, wraith: 5, archer: 4, iceslime: 5 }, boss: 'yeti', music: 0 },
  { id: 'abyss', name: ['Серце Безодні', 'Heart of the Abyss'],
    floor: { k: 'void', a: '#1a1226', b: '#170f22', line: '#0e0818', acc: '#c08aff', moss: '#3a1a5a' },
    wall: { k: 'void', face: '#2a1a3a', face2: '#241632', mort: '#120a1c', top: '#0a0612', hi: '#5a3a8a' },
    gens: { islands: 3, caves: 1 }, hazard: { t: 4, kind: 'void', pools: [3, 6] }, amb: 0.92, light: 'void',
    fauna: { eye: 6, shadow: 6, imp: 4, wisp: 4, cultist: 3, cgolem: 2 }, boss: 'heart', music: 2 },
];
const biomeIndex = floor => Math.floor((floor - 1) / 10) % BIOMES.length;
const biomeFor = floor => BIOMES[biomeIndex(floor)];
const isBossFloor = floor => floor % 10 === 0;

// Боси: набір прийомів, що комбінуються
const BOSS_DEFS = {
  weaver:    { name: ['Ткач Павутини', 'The Web Weaver'], won: ['переможений', 'has fallen'], scale: 5, r: 34, col: '#c04aff', spd: 70,
               pats: { web: 1.8, summon: 6, charge: 4.5 }, summon: 'spider', shot: '#e8e0ff' },
  rooteater: { name: ['Древній Коренеїд', 'The Ancient Root-Eater'], won: ['повалений', 'has fallen'], scale: 5, r: 36, col: '#7ad04a', spd: 38,
               pats: { rain: 3.2, radial: 3.8, summon: 7, jump: 5 }, summon: 'wisp', shot: '#9aff6a' },
  prism:     { name: ['Призма Розлому', 'The Rift Prism'], won: ['розбита', 'is shattered'], scale: 4.5, r: 36, col: '#c08aff', spd: 34, fly: true,
               pats: { radial: 2.2, rain: 3.5, spiral: 6 }, summon: 'gemslime', shot: '#e0b0ff' },
  siren:     { name: ['Сирена Глибин', 'The Siren of the Deep'], won: ['переможена', 'has fallen'], scale: 5, r: 34, col: '#5ad8c8', spd: 55,
               pats: { aim: 1.3, teleport: 5, summon: 6, charge: 5 }, summon: 'drowned', shot: '#8affe8' },
  lich:      { name: ['Верховний Ліч', 'The High Lich'], won: ['розвіяний', 'is dispelled'], scale: 5, r: 32, col: '#c08aff', spd: 45,
               pats: { radial: 2.6, summon: 6, aim: 1.5, teleport: 6 }, summon: 'skel', shot: '#d8a0ff' },
  ashsmith:  { name: ['Коваль Попелу', 'The Ash Smith'], won: ['переможений', 'has fallen'], scale: 4.8, r: 34, col: '#ff7a2a', spd: 50,
               pats: { rain: 2.6, jump: 3.6, radial: 3, summon: 8 }, summon: 'bomber', shot: '#ffa040' },
  eye:       { name: ['Око Сумніву', 'The Eye of Doubt'], won: ['згасло', 'closes forever'], scale: 5, r: 34, col: '#c06aff', spd: 40, fly: true,
               pats: { spiral: 5.5, radial: 2.8, summon: 7, aim: 1.4 }, summon: 'eye', shot: '#d890ff' },
  crimson:   { name: ['Жрець Багрянцю', 'The Crimson Priest'], won: ['переможений', 'has fallen'], scale: 5, r: 32, col: '#ff3a4a', spd: 48,
               pats: { spiral: 6, summon: 6, teleport: 5, aim: 1.4 }, summon: 'cultist', shot: '#ff6a7a' },
  archon:    { name: ['Архонт Тріщин', 'The Archon of Rifts'], won: ['переможений', 'has fallen'], scale: 5, r: 34, col: '#a86bff', spd: 60, fly: true,
               pats: { teleport: 4.5, aim: 1.2, rain: 3.4, charge: 5 }, summon: 'wraith', shot: '#c8a0ff' },
  lord:      { name: ['Владика Безодні', 'The Lord of the Abyss'], won: ['повалений', 'falls'], scale: 6, r: 38, col: '#a050ff', spd: 32, hpMul: 1.6,
               pats: { spiral: 6.5, radial: 3, rain: 4, summon: 9, aim: 1.6, jump: 6 }, summon: 'shadow', shot: '#d890ff' },
};
const BOSS_ORDER = ['weaver', 'rooteater', 'prism', 'siren', 'lich', 'ashsmith', 'eye', 'crimson', 'archon', 'lord'];
// Міні-боси на кожному поверсі, що закінчується на 5
const MINI_DEFS = [
  { k: 'm_brood', name: ['Вартовий Виводку', 'The Brood Warden'], won: ['переможений', 'has fallen'], r: 26, col: '#c04aff', spd: 75, pats: { web: 2.2, summon: 6 }, summon: 'spider', shot: '#e8e0ff' },
  { k: 'm_blight', name: ['Заражений Древень', 'The Blighted Elder'], won: ['повалений', 'has fallen'], r: 28, col: '#9a5aff', spd: 42, pats: { radial: 3.4, summon: 7 }, summon: 'wisp', shot: '#c8a0ff' },
  { k: 'm_shard', name: ['Вартовий Уламків', 'The Shard Sentinel'], won: ['розбитий', 'is shattered'], r: 28, col: '#c08aff', spd: 40, pats: { radial: 2.6, charge: 4.5 }, summon: 'gemslime', shot: '#e0b0ff' },
  { k: 'm_drowned', name: ['Утоплений Наглядач', 'The Drowned Overseer'], won: ['переможений', 'has fallen'], r: 28, col: '#5ad8c8', spd: 50, pats: { jump: 3.6, aim: 1.6, summon: 7 }, summon: 'drowned', shot: '#8affe8' },
  { k: 'm_execut', name: ['Кістяний Кат', 'The Bone Executioner'], won: ['переможений', 'has fallen'], r: 26, col: '#e8d8b0', spd: 58, pats: { charge: 3.6, radial: 3.2, summon: 7 }, summon: 'skel', shot: '#f2e6c8' },
  { k: 'm_slag', name: ['Шлаковий Голем', 'The Slag Golem'], won: ['розвалений', 'crumbles'], r: 30, col: '#ff7a2a', spd: 40, pats: { jump: 3.2, rain: 3.4 }, summon: 'bomber', shot: '#ffa040' },
  { k: 'm_mirror', name: ['Дзеркальний Переслідувач', 'The Mirror Stalker'], won: ['розбитий', 'is shattered'], r: 24, col: '#c8e8ff', spd: 80, fly: true, pats: { teleport: 3.6, aim: 1.2 }, summon: 'shadow', shot: '#dff4ff' },
  { k: 'm_inquis', name: ['Інквізитор Крові', 'The Blood Inquisitor'], won: ['переможений', 'has fallen'], r: 26, col: '#ff3a4a', spd: 52, pats: { spiral: 6, charge: 4.5, summon: 8 }, summon: 'cultist', shot: '#ff6a7a' },
  { k: 'm_herald', name: ['Вісник Розлому', 'The Rift Herald'], won: ['переможений', 'has fallen'], r: 28, col: '#a86bff', spd: 60, fly: true, pats: { teleport: 4, rain: 3.4, aim: 1.4 }, summon: 'wraith', shot: '#c8a0ff' },
  { k: 'm_vessel', name: ['Посудина Порожнечі', 'The Vessel of the Void'], won: ['спорожніла', 'is emptied'], r: 28, col: '#a050ff', spd: 50, pats: { spiral: 5.5, radial: 3, summon: 8 }, summon: 'eye', shot: '#d890ff' },
];
const isMiniFloor = floor => floor % 10 === 5;
const miniFor = floor => MINI_DEFS[Math.floor(floor / 10) % MINI_DEFS.length];
const bossFor = floor => BOSS_DEFS[BOSS_ORDER[(floor / 10 - 1) % BOSS_ORDER.length]];
const bossIndex = floor => (floor / 10 - 1) % BOSS_ORDER.length;
