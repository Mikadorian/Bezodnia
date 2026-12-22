'use strict';
// ===== Піксельні спрайти. half = ліва половина, дзеркалиться автоматично =====

const SPRITE_ART = {
  bat: { half: ['w....', 'ww..b', 'wwwbb', '.wwbR', '..wbb', '....b'] },
  spider: { half: ['.l....', 'l.l.bb', '..lbbb', 'llbbRb', '..lbbb', 'l.l.bb', '.l....'] },
  shroom: { half: ['..ccc', '.cCcc', 'ccccc', 'cCccc', '...ss', '..sEs', '..sss', '..ss.', '..s..'] },
  puffer: { half: ['...p', '.ppp', 'pPpp', 'ppEp', 'pppp', '.ppp', '..pp'] },
  wolf: { half: ['.e...', '.eggg', 'ggRgg', 'ggggg', '.gggn', '.gggg', '..ggg', '..g.g'] },
  treant: { half: ['..l.ll', '.lllll', 'llLlll', 'lllllL', '..bbbb', '..bEbb', '.bbbbb', 'bb.bbb', 'b..bbb', '...bbb', '..bb.b', '.bb..b'] },
  wisp: { half: ['...w', '..ww', '.wWw', 'wWWw', '.www', '..w.'] },
  scarab: { half: ['.a.a', '..ss', '.sSs', 'ssss', '.sss', 'a..s'] },
  mummy: { half: ['..www', '.wwww', '.wKwk', '.wwww', '..wkw', '...ww', 'w.wkw', 'wwwww', '..wkw', '..www', '..w.w', '.ww.w'] },
  imp: { half: ['.h...', '.hrrr', '.rrrr', '.rErr', '..rrr', 'w.rrr', 'wwrrr', '.wrrr', '..r.r', '..r..'] },
  book: { half: ['ccccc', 'cpppp', 'cpkpp', 'cppEp', 'cpppp', 'cpkpp', 'ccccc'] },
  eye: { half: ['..ttt', '.tvvv', 'tvwww', 'tvwii', 'tvwip', 'tvwii', 'tvwww', '.tvvv', '..ttt'] },
  hero: { half: [
    '....h', '...hh', '..hhh', '.hhss', '.hsEs', '.hhss',
    '..ccc', '.cccc', '.cccb', '.cccc', '..cc.', '..dd.',
  ] },
  rat: { half: [
    '.pp..', '.pfff', 'fRfff', 'fffff', '.ffff', '.ffff', '..fff', '....t', '....t',
  ] },
  skel: { half: [
    '..www', '.wwww', '.wKww', '.wwww', '..wkw', '...ww',
    'w.www', 'w.kwk', '..www', '..w.w', '..w..', '.ww..',
  ] },
  king: { half: [
    '..y.y', '..yyy', '..www', '.wwww', '.wKww', '.wwww', '..wkw', '...ww',
    'r.www', 'r.kwk', 'rrwww', 'rrw.w', '.rw..', '.ww..',
  ] },
  slime: { half: [
    '.....', '...gg', '..ggg', '.gggg', '.gGgg', 'ggKgg', 'ggggg', 'ggggg', '.gggg',
  ] },
  ghost: { half: [
    '...nn', '..nnn', '.nnnn', '.nKnn', '.nKnn', '.nnnn', 'nnnnn', 'nnnnn', 'nnnnn', 'n.nnn', '...n.',
  ] },
  bomber: { half: [
    '....y', '....f', '..bbb', '.bbbb', 'bbRbb', 'bbbbb', 'bbbbb', '.bbbb', '..bbb',
  ] },
  cultist: { half: [
    '...rr', '..rrr', '.rrrr', '.rrdd', '.rdEd', '.rrdd', '..rrr', '.rrgr', '.rrrg', 'rrrrr', 'rrrrr', 'rr.rr',
  ] },
  golem: { half: [
    '...sss', '..ssss', '..sEss', '..ssss', 'ssssss', 'sSssss', 'ss.sss', 'ss.sss', '...sss', '..sss.', '..ss..', '.sss..',
  ] },
  heart: { full: [
    '.rr.rr.', 'rWrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...',
  ] },
  coin: { full: [
    '.yyyy.', 'yWyyyy', 'yyyyyo', 'yyyyyo', 'yyyyoo', '.oooo.',
  ] },
  chest: { full: [
    '.bbbbbbbb.', 'bwwwwwwwwb', 'bwWwwwwwwb', 'bbbbbbbbbb', 'bwwwyywwwb', 'bwwwyywwwb', 'bwwwwwwwwb', 'bbbbbbbbbb',
  ] },
  mimic: { full: [
    '.bbbbbbbb.', 'bwwwwwwwwb', 'btktktktkb', 'bkkRRRRkkb', 'bkRRRRRRkb', 'btktktktkb', 'bwwwyywwwb', 'bbbbbbbbbb',
  ] },
  chestOpen: { full: [
    'bbbbbbbbbb', 'b........b', 'bbbbbbbbbb', 'bkkkkkkkkb', 'bwwwyywwwb', 'bwwwyywwwb', 'bwwwwwwwwb', 'bbbbbbbbbb',
  ] },
};

const PALETTES = {
  goldrat:  ['rat', { f: '#e8b830', p: '#fff0a0', R: '#ffffff', t: '#c08a10' }],
  mimic:    ['mimic', { b: '#2e1c0c', w: '#8a5a2a', y: '#ffd23f', t: '#f0ece0', k: '#1a0606', R: '#c0303a' }],
  bat:      ['bat', { w: '#3a2a4a', b: '#5a4a6a', R: '#ff3040' }],
  icebat:   ['bat', { w: '#3a5a7a', b: '#7ab0d8', R: '#e8fbff' }],
  spider:   ['spider', { l: '#2a2030', b: '#3a2a3a', R: '#ff3a3a' }],
  queen:    ['spider', { l: '#3a1a4a', b: '#6a2a8a', R: '#ffe040' }],
  shroom:   ['shroom', { c: '#9a2a3a', C: '#f0e0d0', s: '#e0d0b0', E: '#201010' }],
  puffer:   ['puffer', { p: '#8a6aa0', P: '#d0b0ff', E: '#1a0a20' }],
  wolf:     ['wolf', { g: '#5a5a66', e: '#3a3a44', R: '#ffcc33', n: '#141418' }],
  treant:   ['treant', { l: '#2f6a3a', L: '#4a9a4a', b: '#5a3a22', E: '#ffd040' }],
  elder:    ['treant', { l: '#3a5a2a', L: '#8ac04a', b: '#3a2a1a', E: '#ff5a2a' }],
  wisp:     ['wisp', { w: '#7af0c0', W: '#ffffff' }],
  drowned:  ['skel', { w: '#7aa898', K: '#c0ff40', k: '#20342e' }],
  wraith:   ['ghost', { n: 'rgba(190,240,255,0.8)', K: '#1a3a5a' }],
  shadow:   ['ghost', { n: 'rgba(60,20,80,0.88)', K: '#ff4aff' }],
  yeti:     ['golem', { s: '#d8e4ee', S: '#9ab8d0', E: '#3a6aff' }],
  giant:    ['golem', { s: '#b8d8f0', S: '#e8f8ff', E: '#2a4aff' }],
  cgolem:   ['golem', { s: '#4a3a6a', S: '#ff8af0', E: '#ffd0ff' }],
  colossus: ['golem', { s: '#5a3a7a', S: '#ffa0f8', E: '#ffffff' }],
  fgolem:   ['golem', { s: '#3a2a26', S: '#ff6a1a', E: '#ffd040' }],
  smith:    ['golem', { s: '#2a1a18', S: '#ff8a2a', E: '#ffff80' }],
  iceslime: ['slime', { g: '#6ab8e0', G: '#e0f8ff', K: '#0a2030' }],
  gemslime: ['slime', { g: '#e04ab8', G: '#ffd0f0', K: '#300a20' }],
  scarab:   ['scarab', { s: '#2a5a6a', S: '#6ad0e0', a: '#1a2a30' }],
  mummy:    ['mummy', { w: '#d8cca0', k: '#8a7a5a', K: '#40ff90' }],
  pharaoh:  ['mummy', { w: '#e8c860', k: '#3a5a9a', K: '#40ffff' }],
  imp:      ['imp', { r: '#b02a1a', h: '#2a1010', E: '#ffe040', w: '#5a1a10' }],
  book:     ['book', { c: '#6a2a2a', p: '#e8dcc0', k: '#8a7a6a', E: '#ff4040' }],
  eye:      ['eye', { t: '#3a1a4a', v: '#6a2a7a', w: '#e8e0f0', i: '#b02ae0', p: '#0a0010' }],
  heart:    ['eye', { t: '#1a0a2a', v: '#4a1a6a', w: '#ff9ae8', i: '#ff2a8a', p: '#000000' }],
  rat:      ['rat', { f: '#7a6a5a', p: '#c98a8a', R: '#ff3030', t: '#c98a8a' }],
  skel:     ['skel', { w: '#d8d2c0', K: '#ff4a1a', k: '#3a3230' }],
  archer:   ['skel', { w: '#bfc99a', K: '#6aff9a', k: '#2c3324' }],
  slime:    ['slime', { g: '#3fbf5a', G: '#b0ffc0', K: '#0e2412' }],
  ghost:    ['ghost', { n: 'rgba(200,220,255,0.78)', K: '#1e2050' }],
  bomber:   ['bomber', { b: '#3a3a46', R: '#ff7a1a', f: '#a08060', y: '#ffe066' }],
  cultist:  ['cultist', { r: '#6a1028', d: '#120808', E: '#ffcc33', g: '#d4a62a' }],
  golem:    ['golem', { s: '#6b6157', S: '#4f7a3a', E: '#5ad4ff' }],
  king:     ['king', { w: '#efe4c8', K: '#ffcc00', k: '#3a2a10', y: '#ffcc33', r: '#7a1020' }],
  mother:   ['slime', { g: '#8e3fd0', G: '#e8b8ff', K: '#1c0630' }],
  devourer: ['ghost', { n: 'rgba(70,12,32,0.92)', K: '#ff2a3a' }],
  heart:    ['heart', { r: '#e8364a', W: '#ffb0b8' }],
  coin:     ['coin', { y: '#ffd23f', W: '#fff6c0', o: '#c08a10' }],
  chest:    ['chest', { b: '#2e1c0c', w: '#8a5a2a', W: '#b07a40', y: '#ffd23f' }],
  chestOpen:['chestOpen', { b: '#2e1c0c', w: '#8a5a2a', k: '#ffe9a0', y: '#ffd23f' }],
};

const SPR = {};

function artRows(art) {
  if (art.full) return art.full;
  return art.half.map(r => r + [...r].reverse().join(''));
}

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function buildSprite(art, pal) {
  const rows = artRows(art);
  const h = rows.length, w = rows[0].length;
  const base = makeCanvas(w, h); const b = base.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = rows[y][x];
    if (ch !== '.' && pal[ch]) { b.fillStyle = pal[ch]; b.fillRect(x, y, 1, 1); }
  }
  const sil = (color) => {
    const c = makeCanvas(w, h); const g = c.getContext('2d');
    g.drawImage(base, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, w, h);
    return c;
  };
  const dark = sil('#07040c');
  const out = makeCanvas(w + 2, h + 2); const o = out.getContext('2d');
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) o.drawImage(dark, dx, dy);
  o.drawImage(base, 1, 1);
  const white = sil('#ffffff');
  const fl = makeCanvas(w + 2, h + 2); const f = fl.getContext('2d');
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2], [1, 1]]) f.drawImage(white, dx, dy);
  // дзеркальна копія
  const flip = makeCanvas(w + 2, h + 2); const fg = flip.getContext('2d');
  fg.translate(w + 2, 0); fg.scale(-1, 1); fg.drawImage(out, 0, 0);
  return { img: out, flip, flash: fl, w: w + 2, h: h + 2 };
}

const GLOW = {};
function glow(color) {
  if (GLOW[color]) return GLOW[color];
  const c = makeCanvas(64, 64); const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, color); gr.addColorStop(0.35, color + '88'); gr.addColorStop(1, color + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (GLOW[color] = c);
}

let LIGHT_SPR = null;
function buildSprites() {
  for (const k in PALETTES) { const [art, pal] = PALETTES[k]; SPR[k] = buildSprite(SPRITE_ART[art], pal); }
  LIGHT_SPR = makeCanvas(128, 128); const g = LIGHT_SPR.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}

// Повертає canvas зі спрайтом, збільшеним для прев'ю в меню
function spritePreview(key, scale) {
  const s = SPR[key]; const c = makeCanvas(s.w * scale, s.h * scale); const g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(s.img, 0, 0, c.width, c.height); return c;
}


// Спрайт із готового canvas (вже з контуром): варіанти для віддзеркалення і спалаху
function spriteFromCanvas(c) {
  const w = c.width, h = c.height;
  const flip = makeCanvas(w, h); const fg = flip.getContext('2d'); fg.translate(w, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
  const fl = makeCanvas(w, h); const f = fl.getContext('2d'); f.drawImage(c, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = '#fff'; f.fillRect(0, 0, w, h);
  return { img: c, flip, flash: fl, w, h };
}

// Герої тепер малюються з атласів (js/art.js)
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
