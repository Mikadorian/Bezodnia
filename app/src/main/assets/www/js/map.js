'use strict';
// ===== Генерація підземелля =====
const MW = 64, MH = 64, TILE = 32, TP = 16; // TP: пікселів текстури на клітинку

const THEMES = [
  { name: ['Катакомби', 'Catacombs'], f1: '#2b2535', f2: '#272130', line: '#1c1724', brick: '#3b3251', brick2: '#342c48', mort: '#1f1a2b', top: '#15111d', hi: '#4c4268', moss: '#2f4a38', bone: '#cfc6b0', amb: 0.9 },
  { name: ['Крижані гроти', 'Frozen Grottoes'], f1: '#222c38', f2: '#1f2833', line: '#161d27', brick: '#2f4257', brick2: '#2a3a4e', mort: '#18212d', top: '#10161f', hi: '#4a6684', moss: '#3a6a7a', bone: '#c9dbe6', amb: 0.9 },
  { name: ['Пекельна кузня', 'Infernal Forge'], f1: '#2f2121', f2: '#2a1d1d', line: '#1e1414', brick: '#4a2a26', brick2: '#42241f', mort: '#211312', top: '#170d0c', hi: '#6a3a30', moss: '#5a2a10', bone: '#d8c0a8', amb: 0.88 },
];
const themeFor = floor => THEMES[Math.floor((floor - 1) / 5) % THEMES.length];

const rndi = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function bfs(t, sx, sy, maxD) {
  const d = new Int16Array(MW * MH).fill(-1);
  if (sx < 0 || sy < 0 || sx >= MW || sy >= MH || !t[sy * MW + sx]) return d;
  const q = new Int32Array(MW * MH); let h = 0, n = 0;
  d[sy * MW + sx] = 0; q[n++] = sy * MW + sx;
  while (h < n) {
    const c = q[h++], cd = d[c];
    if (cd >= maxD) continue;
    const x = c % MW, y = (c / MW) | 0;
    if (x > 0) { const k = c - 1; if (t[k] && d[k] < 0) { d[k] = cd + 1; q[n++] = k; } }
    if (x < MW - 1) { const k = c + 1; if (t[k] && d[k] < 0) { d[k] = cd + 1; q[n++] = k; } }
    if (y > 0) { const k = c - MW; if (t[k] && d[k] < 0) { d[k] = cd + 1; q[n++] = k; } }
    if (y < MH - 1) { const k = c + MW; if (t[k] && d[k] < 0) { d[k] = cd + 1; q[n++] = k; } }
  }
  return d;
}

function genMap(floor, boss, opts = {}) {
  const t = new Uint8Array(MW * MH);
  const rooms = [];
  const carve = (x, y, w, h) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
      if (i > 0 && j > 0 && i < MW - 1 && j < MH - 1) t[j * MW + i] = 1;
  };
  const cen = r => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) });
  const corridor = (a, b, wd = 2) => {
    const A = cen(a), B = cen(b);
    const h = (x0, x1, y) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) carve(x, y, 1, wd); };
    const v = (y0, y1, x) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) carve(x, y, wd, 1); };
    if (Math.random() < 0.5) { h(A.x, B.x, A.y); v(A.y, B.y, B.x); } else { v(A.y, B.y, A.x); h(A.x, B.x, B.y); }
  };

  if (boss) {
    rooms.push({ x: 28, y: 52, w: 8, h: 7 }, { x: 15, y: 10, w: 34, h: 30 });
    rooms.forEach(r => carve(r.x, r.y, r.w, r.h));
    corridor(rooms[0], rooms[1], 3);
    // колони в залі боса
    for (const [cx, cy] of [[21, 16], [42, 16], [21, 33], [42, 33]]) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) t[(cy + j) * MW + cx + i] = 0;
  } else {
    const target = Math.min(13, 7 + Math.floor(floor / 2));
    for (let k = 0; k < 500 && rooms.length < target; k++) {
      const w = rndi(6, 12), h = rndi(6, 10), x = rndi(2, MW - w - 3), y = rndi(2, MH - h - 3);
      if (rooms.some(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
      rooms.push({ x, y, w, h });
    }
    rooms.forEach(r => carve(r.x, r.y, r.w, r.h));
    for (let i = 1; i < rooms.length; i++) {
      let best = 0, bd = 1e9;
      for (let j = 0; j < i; j++) {
        const a = cen(rooms[i]), b = cen(rooms[j]); const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
        if (d < bd) { bd = d; best = j; }
      }
      corridor(rooms[i], rooms[best]);
    }
    for (let k = 0; k < 2; k++) { const a = rooms[rndi(0, rooms.length - 1)], b = rooms[rndi(0, rooms.length - 1)]; if (a !== b) corridor(a, b); }
    // колони у великих кімнатах
    rooms.forEach((r, i) => {
      if (i === 0 || r.w < 10 || r.h < 8 || Math.random() < 0.5) return;
      t[(r.y + 2) * MW + r.x + 2] = 0; t[(r.y + 2) * MW + r.x + r.w - 3] = 0;
      t[(r.y + r.h - 3) * MW + r.x + 2] = 0; t[(r.y + r.h - 3) * MW + r.x + r.w - 3] = 0;
    });
  }

  const sc = cen(rooms[0]);
  const dist = bfs(t, sc.x, sc.y, 999);
  let stairsRoom = 1;
  if (!boss) {
    let bd = -1;
    rooms.forEach((r, i) => { if (i === 0) return; const c = cen(r); const d = dist[c.y * MW + c.x]; if (d > bd) { bd = d; stairsRoom = i; } });
  }
  const tileC = (x, y) => ({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });
  const pick = (r) => {
    for (let k = 0; k < 30; k++) { const x = r.x + rndi(1, r.w - 2), y = r.y + rndi(1, r.h - 2); if (t[y * MW + x]) return tileC(x, y); }
    return tileC(cen(r).x, cen(r).y);
  };
  const stR = rooms[stairsRoom];
  const m = {
    t, rooms, floor, boss, theme: themeFor(floor),
    start: tileC(sc.x, sc.y),
    stairs: boss ? tileC(cen(stR).x, cen(stR).y + 6) : tileC(cen(stR).x, cen(stR).y),
    stairsOpen: !boss, stairsRoom,
    chests: [], shrine: null, torches: [],
  };
  if (!boss) {
    const free = rooms.map((r, i) => i).filter(i => i !== 0 && i !== stairsRoom);
    free.sort(() => Math.random() - 0.5);
    const nCh = 1 + (Math.random() < 0.45 ? 1 : 0) + (opts.extraChest ? 1 : 0);
    for (let k = 0; k < nCh && free.length; k++) { const p = pick(rooms[free.pop()]); m.chests.push({ x: p.x, y: p.y, open: false }); }
    if (free.length && (floor % 5 === 4 || Math.random() < 0.55)) { const r = rooms[free.pop()]; const c = cen(r); m.shrine = { ...tileC(c.x, c.y), used: false }; }
    if (opts.scroll) { const r = rooms[free.length ? free.pop() : stairsRoom]; m.scroll = { ...pick(r), taken: false }; }
  }
  // факели на стінах, що дивляться на підлогу
  for (let j = 1; j < MH - 1; j++) for (let i = 1; i < MW - 1; i++) {
    if (t[j * MW + i] === 0 && t[(j + 1) * MW + i] === 1 && Math.random() < 0.16) {
      const x = (i + 0.5) * TILE, y = (j + 0.7) * TILE;
      if (!m.torches.some(o => Math.abs(o.x - x) < TILE * 4 && Math.abs(o.y - y) < TILE * 3)) m.torches.push({ x, y, ph: Math.random() * 10 });
    }
  }
  renderMap(m);
  return m;
}

function hash(i, j, s = 0) { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

function renderMap(m) {
  const c = document.createElement('canvas'); c.width = MW * TP; c.height = MH * TP;
  const g = c.getContext('2d'); const th = m.theme, t = m.t;
  g.fillStyle = '#08060c'; g.fillRect(0, 0, c.width, c.height);
  const F = (i, j) => i >= 0 && j >= 0 && i < MW && j < MH && t[j * MW + i] === 1;
  const px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const X = i * TP, Y = j * TP, r = hash(i, j, m.floor);
    if (F(i, j)) {
      px(X, Y, ((i + j) & 1) ? th.f1 : th.f2, TP, TP);
      px(X, Y, th.line, TP, 1); px(X, Y, th.line, 1, TP);
      if (r < 0.5) px(X, Y + 8, th.line, TP, 1); else px(X + 8, Y, th.line, 1, TP);
      for (let k = 0; k < 7; k++) {
        const a = hash(i, j, k + 11), b = hash(j, i, k + 23);
        px(X + 1 + ((a * 14) | 0), Y + 1 + ((b * 14) | 0), k & 1 ? th.line : th.hi + '40');
      }
      const nearWall = !F(i - 1, j) || !F(i + 1, j) || !F(i, j - 1) || !F(i, j + 1);
      if (nearWall && r > 0.72) for (let k = 0; k < 6; k++) px(X + ((hash(i, j, k + 40) * 15) | 0), Y + ((hash(i, j, k + 50) * 15) | 0), th.moss, 2, 1);
      if (r > 0.965) { // кістки
        px(X + 4, Y + 7, th.bone, 6, 1); px(X + 3, Y + 6, th.bone, 1, 3); px(X + 10, Y + 6, th.bone, 1, 3);
        if (r > 0.985) { px(X + 9, Y + 10, th.bone, 3, 3); px(X + 10, Y + 11, '#000', 1, 1); }
      } else if (r < 0.06) { // тріщина
        let x = X + 3, y = Y + 3; for (let k = 0; k < 8; k++) { px(x, y, '#0a080d'); x += hash(i, k, 3) > 0.4 ? 1 : 0; y += 1; }
      }
      if (!F(i, j - 1)) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X, Y, TP, 3); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(X, Y + 3, TP, 3); }
      if (!F(i - 1, j)) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(X, Y, 2, TP); }
    } else if (F(i, j + 1)) {
      // лицьова стіна з цеглою
      px(X, Y, th.mort, TP, TP);
      for (let row = 0; row < 4; row++) {
        const off = (row + j) & 1 ? 4 : 0;
        for (let bx = -off; bx < TP; bx += 8) {
          const col = hash(i * 3 + bx, j * 5 + row, 7) > 0.5 ? th.brick : th.brick2;
          const x0 = Math.max(X, X + bx + 1), x1 = Math.min(X + TP, X + bx + 8);
          if (x1 > x0) px(x0, Y + row * 4 + 1, col, x1 - x0, 3);
        }
      }
      px(X, Y, th.hi, TP, 1);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X, Y + TP - 2, TP, 2);
    } else {
      let edge = false;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (F(i + di, j + dj)) edge = true;
      if (edge) {
        px(X, Y, th.top, TP, TP);
        if (F(i - 1, j)) px(X, Y, th.hi, 1, TP);
        if (F(i + 1, j)) px(X + TP - 1, Y, th.hi, 1, TP);
        if (F(i, j - 1)) px(X, Y, th.hi, TP, 1);
        for (let k = 0; k < 3; k++) px(X + ((hash(i, j, k + 70) * 14) | 0) + 1, Y + ((hash(i, j, k + 80) * 14) | 0) + 1, th.brick2);
      }
    }
  }
  m.canvas = c;
}
