'use strict';
// ===== Піксельні спрайти. half = ліва половина, дзеркалиться автоматично =====

const SPRITE_ART = {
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
  chestOpen: { full: [
    'bbbbbbbbbb', 'b........b', 'bbbbbbbbbb', 'bkkkkkkkkb', 'bwwwyywwwb', 'bwwwyywwwb', 'bwwwwwwwwb', 'bbbbbbbbbb',
  ] },
};

const PALETTES = {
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

// ===== Складений спрайт героя: голова від шолома, тіло від броні =====
const HEAD_ART = {
  hood:  ['....h', '...hh', '..hhh', '.hhss', '.hsEs', '.hhss'],
  hat:   ['....h', '...hh', '..hhh', 'hhhhh', '.hsEs', '..sss'],
  cap:   ['.....', '...hh', '..hhh', '.hhhh', '.hsEs', '..sss'],
  helm:  ['...hh', '..hhh', '.hhhh', '.hkkk', '.hkEk', '.hhhh'],
  crown: ['.....', '..h.h', '..hhh', '.ssss', '.sEss', '..sss'],
  none:  ['.....', '...ss', '..sss', '.ssss', '.sEss', '..sss'],
};
const BODY_ART = {
  robe:    ['..ccc', '.cccc', '.cccb', '.cccc', '.cccc', '..dd.'],
  leather: ['..ccc', '.cccc', '..cbb', '..ccc', '..cc.', '..dd.'],
  mail:    ['..ccc', '.cCcc', '.cccb', '.cCcc', '..cc.', '..dd.'],
  plate:   ['.cccc', 'ccCcc', '.cccb', '.cCcc', '..cc.', '..dd.'],
};
function heroSpriteKey(p) {
  const h = HEROES[p.hero], hd = p.gear.head, ar = p.gear.armor;
  return ['hero', p.hero, hd ? hd.type + hd.col + hd.rar : 'none', ar ? ar.type + ar.col + ar.rar : 'robe'].join(':');
}
function heroSprite(p) {
  const key = p.sprKey || heroSpriteKey(p);
  if (SPR[key]) return key;
  const h = HEROES[p.hero], hd = p.gear.head, ar = p.gear.armor;
  const head = HEAD_ART[hd ? HEADS[hd.type].art : 'none'];
  const body = BODY_ART[ar ? ARMORS[ar.type].body : 'robe'];
  const bc = ar ? ar.col : '#3a3a4a';
  const trim = ar && ar.rar > 0 ? RARITY[ar.rar].c : lighten(bc, 0.45);
  const pal = { h: hd ? hd.col : '#3a3a4a', s: h.skin, E: h.eye, k: '#0c0a12', c: bc, C: lighten(bc, 0.3), b: trim, d: '#241a16' };
  if (hd && hd.type === 'crown') pal.h = '#ffcc33';
  SPR[key] = buildSprite({ half: [...head, ...body] }, pal);
  return key;
}
