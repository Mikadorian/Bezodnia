'use strict';
// ===== 10 локацій по 10 поверхів. Кожна має свої матеріали, форму поверхів, фауну і боса =====
// Тайли: 0 стіна, 1 підлога, 2 вода/пісок (сповільнює), 3 лава (пече), 4 прірва (не пройти, але стріляти можна)

const BIOMES = [
  { id: 'thresholds', name: ['Пороги Забуття', 'Thresholds of Oblivion'],
    floor: { k: 'slab', a: '#2b2535', b: '#272130', line: '#1c1724', acc: '#cfc6b0', moss: '#2f4a38' },
    wall: { k: 'brick', face: '#3b3251', face2: '#342c48', mort: '#1f1a2b', top: '#15111d', hi: '#4c4268' },
    gens: { rooms: 3, hybrid: 1 }, hazard: null, amb: 0.9, light: 'torch',
    fauna: { rat: 8, spider: 7, skel: 5, bat: 4, archer: 2 }, art: {}, music: 0 },
  { id: 'roots', name: ['Коріння Тіней', 'Roots of Shadow'],
    floor: { k: 'grass', a: '#1f3320', b: '#1c2e1d', line: '#152416', acc: '#d8e070', moss: '#3a5a2a' },
    wall: { k: 'tree', face: '#3a2a1a', face2: '#2e2214', mort: '#1a120a', top: '#173a1c', hi: '#2f6a32' },
    gens: { forest: 3, caves: 1 }, hazard: { t: 2, kind: 'water', pools: [1, 3], river: 0.5 }, amb: 0.8, light: 'firefly',
    fauna: { shroom: 7, puffer: 5, scarab: 6, treant: 3, spider: 3, wisp: 3 }, art: { scarab: { v: 'spider2', h: 26 } }, music: 1 },
  { id: 'crystal', name: ['Кришталеві Галереї', 'Crystal Galleries'],
    floor: { k: 'crystal', a: '#1f1a2c', b: '#1c1728', line: '#13101c', acc: '#ff8af0', moss: '#5a3a8a' },
    wall: { k: 'rock', face: '#2e2a40', face2: '#282438', mort: '#141220', top: '#0e0c16', hi: '#4a4466' },
    gens: { caves: 2, hybrid: 2 }, hazard: { t: 4, kind: 'chasm', pools: [2, 4] }, amb: 0.9, light: 'crystal',
    fauna: { cgolem: 4, gemslime: 6, bat: 4, ghost: 3, archer: 3 }, art: { bat: { v: 'slime4', h: 28 }, ghost: { v: 'wraith2', h: 54 } }, music: 0 },
  { id: 'crypts', name: ['Затоплені Склепи', 'Flooded Crypts'],
    floor: { k: 'slab', a: '#232d33', b: '#1f282e', line: '#151c21', acc: '#b8c8c0', moss: '#2a5a4a' },
    wall: { k: 'brick', face: '#2c3e44', face2: '#26363c', mort: '#141e22', top: '#0e1518', hi: '#456068' },
    gens: { rooms: 2, hybrid: 1 }, hazard: { t: 2, kind: 'water', pools: [6, 10], river: 0.5 }, amb: 0.9, light: 'torch',
    fauna: { drowned: 8, slime: 6, archer: 3, ghost: 3, iceslime: 4 }, art: {}, music: 0 },
  { id: 'ossuary', name: ['Кістяні Осуарії', 'Bone Ossuaries'],
    floor: { k: 'slab', a: '#302a26', b: '#2b2622', line: '#1e1a18', acc: '#e8dcc0', moss: '#4a3a2a' },
    wall: { k: 'brick', face: '#4a4038', face2: '#40372f', mort: '#221c18', top: '#16120f', hi: '#6a5c4c' },
    gens: { rooms: 2, hybrid: 1 }, hazard: null, amb: 0.88, light: 'brazier',
    fauna: { skel: 9, archer: 5, mummy: 3, ghost: 4, golem: 2 }, art: { golem: { v: 'knight5', h: 64 }, ghost: { v: 'wraith0', h: 56 } }, music: 1 },
  { id: 'forge', name: ['Іржаві Кузні', 'Rusted Forges'],
    floor: { k: 'iron', a: '#2a2222', b: '#262020', line: '#161212', acc: '#ff8a3a', moss: '#5a2a10' },
    wall: { k: 'iron', face: '#4a2a26', face2: '#42241f', mort: '#211312', top: '#170d0c', hi: '#6a3a30' },
    gens: { rooms: 2, hybrid: 1 }, hazard: { t: 3, kind: 'lava', pools: [4, 8], river: 0.7 }, amb: 0.86, light: 'brazier',
    fauna: { imp: 6, fgolem: 4, bomber: 6, skel: 3, cultist: 2 }, art: { imp: { v: 'spider4', h: 40 }, skel: { v: 'knight2', h: 56 } }, music: 2 },
  { id: 'whisper', name: ['Шепіт Порожнечі', 'Whisper of the Void'],
    floor: { k: 'void', a: '#161a2a', b: '#131726', line: '#0c0f1a', acc: '#8ab0ff', moss: '#2a3a6a' },
    wall: { k: 'void', face: '#1e2438', face2: '#1a2032', mort: '#0e1220', top: '#080a14', hi: '#3a4a7a' },
    gens: { islands: 2, caves: 1, hybrid: 1 }, hazard: { t: 4, kind: 'void', pools: [3, 6] }, amb: 0.92, light: 'void',
    fauna: { shadow: 6, eye: 4, wisp: 4, book: 3, ghost: 4 }, art: { ghost: { v: 'wraith3', h: 54 }, book: { v: 'wraith8', h: 50 } }, music: 2 },
  { id: 'blood', name: ['Криваві Вівтарі', 'Blood Altars'],
    floor: { k: 'slab', a: '#2e1c20', b: '#2a191c', line: '#1c1013', acc: '#ff6a6a', moss: '#5a1a20' },
    wall: { k: 'brick', face: '#4a2228', face2: '#401d22', mort: '#200e12', top: '#16090c', hi: '#6a3038' },
    gens: { rooms: 3, hybrid: 1 }, hazard: { t: 2, kind: 'blood', pools: [3, 6] }, amb: 0.86, light: 'brazier',
    fauna: { cultist: 8, shadow: 3, mummy: 3, imp: 3, archer: 2 }, art: { mummy: { v: 'cultist1', h: 54 }, imp: { v: 'cultist9', h: 54 } }, music: 1 },
  { id: 'citadel', name: ['Цитадель Розлому', 'Citadel of the Rift'],
    floor: { k: 'slab', a: '#24222e', b: '#201e2a', line: '#15131c', acc: '#c0a0ff', moss: '#3a2a5a' },
    wall: { k: 'brick', face: '#363248', face2: '#302c40', mort: '#18161f', top: '#0e0c14', hi: '#504870' },
    gens: { hybrid: 2, islands: 1, rooms: 1 }, hazard: { t: 4, kind: 'chasm', pools: [3, 5] }, amb: 0.9, light: 'torch',
    fauna: { skel: 4, archer: 4, golem: 4, yeti: 3, wraith: 3 }, art: { skel: { v: 'knight6', h: 58 }, golem: { v: 'knight3', h: 66 }, yeti: { v: 'knight9', h: 66 }, wraith: { v: 'wraith2', h: 56 } }, music: 0 },
  { id: 'abyss', name: ['Серце Безодні', 'Heart of the Abyss'],
    floor: { k: 'void', a: '#1a1226', b: '#170f22', line: '#0e0818', acc: '#c08aff', moss: '#3a1a5a' },
    wall: { k: 'void', face: '#2a1a3a', face2: '#241632', mort: '#120a1c', top: '#0a0612', hi: '#5a3a8a' },
    gens: { islands: 2, caves: 1, hybrid: 1 }, hazard: { t: 4, kind: 'void', pools: [3, 6] }, amb: 0.92, light: 'void',
    fauna: { eye: 5, shadow: 5, imp: 3, wisp: 3, cultist: 3, cgolem: 2, skel: 2 }, art: { skel: { v: 'knight3', h: 60 } }, music: 2 },
];
// Назви всіх 100 карт (за дизайн-документом)
const MAP_NAMES = [
  ['Вхідний двір із розбитими колонами', 'Entrance Court of Broken Pillars'], ['Старий сторожовий коридор', 'Old Watch Corridor'], ['Зал із першими шипами', 'Hall of the First Spikes'], ['Сховище з порожніми діжками', 'Store of Empty Casks'], ['Перехрестя з трьома факелами', 'Crossroads of Three Torches'],
  ['Обвалений міст над тріщиною', 'Collapsed Bridge over the Crack'], ['Кімнатка літописця', 'The Chronicler\'s Nook'], ['Зал павучих коконів', 'Hall of Spider Cocoons'], ['Передбанник перед печаткою', 'Antechamber of the Seal'], ['Арена: Ткач Павутини', 'Arena: The Web Weaver'],
  ['Зелений пролом у склепінні', 'Green Breach in the Vault'], ['Стежка між товстими коріннями', 'Path Between Thick Roots'], ['Галявина отруйних грибів', 'Glade of Poison Mushrooms'], ['Завулок із хижими ліанами', 'Alley of Hungry Vines'], ['Затоплений колодязь моху', 'Flooded Moss Well'],
  ['Лабіринт живоплоту Безодні', 'Hedge Maze of the Abyss'], ['Гніздо лісових паразитів', 'Nest of Forest Parasites'], ['Вівтар старого лісника', 'Old Forester\'s Altar'], ['Туманна тераса', 'Misty Terrace'], ['Арена: Древній Коренеїд', 'Arena: The Ancient Root-Eater'],
  ['Сяючий вхідний вестибюль', 'Radiant Entrance Hall'], ['Коридор дзеркальних арок', 'Corridor of Mirror Arches'], ['Плити з магічним зарядом', 'Charged Flagstones'], ['Зал уламків', 'Hall of Shards'], ['Перехрестя призматичних веж', 'Crossroads of Prism Towers'],
  ['Галерея ехо-кристалів', 'Gallery of Echo Crystals'], ['Камера збирачів світла', 'Chamber of Light Gatherers'], ['Сходи над фіолетовим проваллям', 'Stairs over the Violet Chasm'], ['Резонансний зал', 'Resonance Hall'], ['Арена: Призма Розлому', 'Arena: The Rift Prism'],
  ['Мокрий спуск із водоспадом', 'Wet Descent by the Waterfall'], ['Зал напівзатоплених саркофагів', 'Hall of Half-Sunken Sarcophagi'], ['Острівці між глибокими ямами', 'Islets Between Deep Pits'], ['Шлюз із рухомими ґратами', 'Sluice of Moving Grates'], ['Темна пристань човняра', 'The Boatman\'s Dark Pier'],
  ['Коридор бульбашкових гейзерів', 'Corridor of Bubbling Geysers'], ['Зала старого акведука', 'Old Aqueduct Hall'], ['Сховище утоплених реліквій', 'Vault of Drowned Relics'], ['Вир перед безоднею', 'Whirlpool Before the Abyss'], ['Арена: Сирена Глибин', 'Arena: The Siren of the Deep'],
  ['Арка з черепів', 'Arch of Skulls'], ['Галерея ніш із прахом', 'Gallery of Ash Niches'], ['Площа ритуальних жаровень', 'Square of Ritual Braziers'], ['Коридор маятників', 'Corridor of Pendulums'], ['Скрипторій некроманта', 'The Necromancer\'s Scriptorium'],
  ['Провалля душ із підвісними містками', 'Chasm of Souls and Hanging Bridges'], ['Зал призову варти', 'Hall of the Summoned Guard'], ['Кімната зламаних щитів', 'Room of Broken Shields'], ['Сходи до трону кісток', 'Stairs to the Bone Throne'], ['Арена: Верховний Ліч', 'Arena: The High Lich'],
  ['Вхід із пічним жаром', 'Furnace-Hot Entrance'], ['Конвеєр розпечених плит', 'Conveyor of Glowing Plates'], ['Зал молотів-пресів', 'Hall of Press Hammers'], ['Містки над лавовими каналами', 'Bridges over Lava Channels'], ['Склад форм і злитків', 'Store of Moulds and Ingots'],
  ['Коридор іскристого шлаку', 'Corridor of Sparking Slag'], ['Ливарна чаша з гейзерами', 'Casting Bowl of Geysers'], ['Майстерня зламаних големів', 'Workshop of Broken Golems'], ['Оглядовий балкон кузні', 'Forge Overlook'], ['Арена: Коваль Попелу', 'Arena: The Ash Smith'],
  ['Портал викривлення', 'Portal of Distortion'], ['Острови, що дрейфують у темряві', 'Islands Drifting in the Dark'], ['Коридор двійників-тіней', 'Corridor of Shadow Twins'], ['Кімната зворотної гравітації', 'Room of Reversed Gravity'], ['Перехрестя телепортів', 'Crossroads of Teleports'],
  ['Галерея застиглого часу', 'Gallery of Frozen Time'], ['Безодня поглядів', 'Abyss of Gazes'], ['Сховище забутих імен', 'Vault of Forgotten Names'], ['Пороговий розлом', 'Threshold Rift'], ['Арена: Око Сумніву', 'Arena: The Eye of Doubt'],
  ['Червоний хідник із рунами', 'Red Runed Passage'], ['Зал жертовних жолобів', 'Hall of Sacrificial Troughs'], ['Клітки культистів', 'Cultist Cages'], ['Коридор кривавих пасток', 'Corridor of Blood Traps'], ['Камера переливання сутності', 'Chamber of Essence Transfusion'],
  ['Коло п\'яти печаток', 'Circle of Five Seals'], ['Скарбниця багряних самоцвітів', 'Treasury of Crimson Gems'], ['Сходи до каплиці', 'Stairs to the Chapel'], ['Зал останньої сповіді', 'Hall of the Last Confession'], ['Арена: Жрець Багрянцю', 'Arena: The Crimson Priest'],
  ['Зруйнований міст титанів', 'Ruined Bridge of Titans'], ['Бастіон уламків реальності', 'Bastion of Reality Shards'], ['Коридор гравітаційних вихорів', 'Corridor of Gravity Vortices'], ['Двір елітних вартових', 'Court of the Elite Guard'], ['Галерея розірваних порталів', 'Gallery of Torn Portals'],
  ['Вежа спостереження за Безоднею', 'Abyss Watchtower'], ['Зал перехресних променів', 'Hall of Crossing Beams'], ['Арсенал занепалих чемпіонів', 'Armoury of Fallen Champions'], ['Останній рубіж цитаделі', 'The Citadel\'s Last Line'], ['Арена: Архонт Тріщин', 'Arena: The Archon of Rifts'],
  ['Ворота вічної ночі', 'Gates of Eternal Night'], ['Шлях крізь луну минулих босів', 'Path Through the Echo of Past Bosses'], ['Перехрестя чотирьох стихій', 'Crossroads of Four Elements'], ['Провалля пульсуючої темряви', 'Chasm of Pulsing Darkness'], ['Кімната випробування волі', 'Chamber of the Trial of Will'],
  ['Коридор розбитих дзеркал долі', 'Corridor of Fate\'s Broken Mirrors'], ['Вівтар останнього світла', 'Altar of the Last Light'], ['Міст над сингулярністю', 'Bridge over the Singularity'], ['Передтронний зал Безодні', 'Antechamber of the Abyss Throne'], ['Фінальна арена: Владика Безодні', 'Final Arena: The Lord of the Abyss'],
];
const mapName = floor => floor <= 100 ? MAP_NAMES[floor - 1] : null;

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
