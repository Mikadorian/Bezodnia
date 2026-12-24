'use strict';
// ===== Генерація поверхів: 10 локацій, кілька генераторів форми, небезпечні тайли =====
const MW = 64, MH = 64, TILE = 32, TP = 16; // TP: пікселів текстури на клітинку
// 0 стіна, 1 підлога, 2 вода/пісок, 3 лава, 4 прірва, 5 тріснута стіна (таємний прохід)
const passable = v => v === 1 || v === 2 || v === 3;

const rndi = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const chance = p => Math.random() < p;
function weighted(obj) {
  const e = Object.entries(obj); let r = Math.random() * e.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of e) { r -= w; if (r <= 0) return k; }
  return e[0][0];
}

function bfs(t, sx, sy, maxD) {
  const d = new Int16Array(MW * MH).fill(-1);
  if (sx < 0 || sy < 0 || sx >= MW || sy >= MH || !passable(t[sy * MW + sx])) return d;
  const q = new Int32Array(MW * MH); let h = 0, n = 0;
  d[sy * MW + sx] = 0; q[n++] = sy * MW + sx;
  while (h < n) {
    const c = q[h++], cd = d[c];
    if (cd >= maxD) continue;
    const x = c % MW;
    const nb = [x > 0 ? c - 1 : -1, x < MW - 1 ? c + 1 : -1, c - MW, c + MW];
    for (const k of nb) if (k >= 0 && k < MW * MH && passable(t[k]) && d[k] < 0) { d[k] = cd + 1; q[n++] = k; }
  }
  return d;
}

// ---------- генератори ----------
function carveShape(t, r, v = 1) {
  const cx = r.x + (r.w - 1) / 2, cy = r.y + (r.h - 1) / 2;
  for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) {
    if (i < 1 || j < 1 || i >= MW - 1 || j >= MH - 1) continue;
    let ok = true;
    if (r.shape === 'oval') ok = ((i - cx) / (r.w / 2)) ** 2 + ((j - cy) / (r.h / 2)) ** 2 <= 1.05;
    else if (r.shape === 'cross') ok = Math.abs(i - cx) <= r.w / 5 + 0.5 || Math.abs(j - cy) <= r.h / 5 + 0.5;
    else if (r.shape === 'L') ok = !(i > cx + 0.5 && j < cy - 0.5);
    if (ok) t[j * MW + i] = v;
  }
}
const cen = r => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) });
function corridor(t, a, b, wd, v = 1) {
  const A = cen(a), B = cen(b);
  const set = (x, y) => { for (let dy = 0; dy < wd; dy++) for (let dx = 0; dx < wd; dx++) { const i = x + dx, j = y + dy; if (i > 0 && j > 0 && i < MW - 1 && j < MH - 1 && t[j * MW + i] !== 1) t[j * MW + i] = v; } };
  if (chance(0.5)) { for (let x = Math.min(A.x, B.x); x <= Math.max(A.x, B.x); x++) set(x, A.y); for (let y = Math.min(A.y, B.y); y <= Math.max(A.y, B.y); y++) set(B.x, y); }
  else { for (let y = Math.min(A.y, B.y); y <= Math.max(A.y, B.y); y++) set(A.x, y); for (let x = Math.min(A.x, B.x); x <= Math.max(A.x, B.x); x++) set(x, B.y); }
}

function genRooms(o = {}) {
  const t = new Uint8Array(MW * MH).fill(o.fill || 0), rooms = [];
  const count = o.count || rndi(7, 12), mn = o.min || 6, mx = o.max || 12, gap = o.gap ?? 2;
  const shapes = o.shapes || ['rect', 'rect', 'rect', 'oval', 'cross', 'L'];
  for (let k = 0; k < 600 && rooms.length < count; k++) {
    const w = rndi(mn, mx), h = rndi(mn, Math.max(mn, mx - 2)), x = rndi(2, MW - w - 3), y = rndi(2, MH - h - 3);
    if (rooms.some(r => x < r.x + r.w + gap && x + w + gap > r.x && y < r.y + r.h + gap && y + h + gap > r.y)) continue;
    rooms.push({ x, y, w, h, shape: rooms.length === 0 ? 'rect' : shapes[(Math.random() * shapes.length) | 0] });
  }
  rooms.forEach(r => carveShape(t, r));
  const wd = o.corr || rndi(1, 2) + 1;
  for (let i = 1; i < rooms.length; i++) {
    let best = 0, bd = 1e9;
    for (let j = 0; j < i; j++) { const a = cen(rooms[i]), b = cen(rooms[j]); const dd = (a.x - b.x) ** 2 + (a.y - b.y) ** 2; if (dd < bd) { bd = dd; best = j; } }
    corridor(t, rooms[i], rooms[best], wd);
  }
  const loops = o.loops ?? rndi(1, 3);
  for (let k = 0; k < loops; k++) { const a = rooms[rndi(0, rooms.length - 1)], b = rooms[rndi(0, rooms.length - 1)]; if (a !== b) corridor(t, a, b, wd); }
  // колони і візерунки в кімнатах
  const pil = o.pillars ?? 0.4;
  rooms.forEach((r, i) => {
    if (i === 0 || r.shape !== 'rect' || r.w < 9 || r.h < 8 || !chance(pil)) return;
    const pat = rndi(0, 2);
    if (pat === 0) for (const [px, py] of [[2, 2], [r.w - 3, 2], [2, r.h - 3], [r.w - 3, r.h - 3]]) t[(r.y + py) * MW + r.x + px] = 0;
    else if (pat === 1) for (let x = r.x + 2; x < r.x + r.w - 2; x += 2) { t[(r.y + 2) * MW + x] = 0; t[(r.y + r.h - 3) * MW + x] = 0; }
    else { const c = cen(r); t[c.y * MW + c.x] = 0; t[c.y * MW + c.x + 1] = 0; t[(c.y + 1) * MW + c.x] = 0; t[(c.y + 1) * MW + c.x + 1] = 0; }
  });
  return { t, rooms, start: cen(rooms[0]) };
}

function keepLargest(t, fillV = 0) {
  const seen = new Int32Array(MW * MH).fill(-1); let best = -1, bestN = 0, id = 0;
  for (let k = 0; k < MW * MH; k++) {
    if (!passable(t[k]) || seen[k] >= 0) continue;
    const st = [k]; seen[k] = id; let n = 0;
    while (st.length) { const c = st.pop(); n++; const x = c % MW; for (const nb of [x > 0 ? c - 1 : -1, x < MW - 1 ? c + 1 : -1, c - MW, c + MW]) if (nb >= 0 && nb < MW * MH && passable(t[nb]) && seen[nb] < 0) { seen[nb] = id; st.push(nb); } }
    if (n > bestN) { bestN = n; best = id; } id++;
  }
  for (let k = 0; k < MW * MH; k++) if (passable(t[k]) && seen[k] !== best) t[k] = fillV;
  return bestN;
}
function roomsFromFloor(t, n) {
  const pts = []; for (let k = 0; k < MW * MH; k++) if (t[k] === 1) { const x = k % MW, y = (k / MW) | 0; if (x > 3 && y > 3 && x < MW - 4 && y < MH - 4) pts.push([x, y]); }
  const pick = [pts[(Math.random() * pts.length) | 0]];
  while (pick.length < n) {
    let best = null, bd = -1;
    for (let s = 0; s < 120; s++) { const p = pts[(Math.random() * pts.length) | 0]; const dd = Math.min(...pick.map(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)); if (dd > bd) { bd = dd; best = p; } }
    if (bd < 36) break; pick.push(best);
  }
  return pick.map(([x, y]) => ({ x: x - 3, y: y - 3, w: 7, h: 7 }));
}
function genCaves(o = {}) {
  let t, n = 0;
  for (let tries = 0; tries < 6 && n < 1100; tries++) {
    t = new Uint8Array(MW * MH);
    const fill = o.fill || (0.42 + Math.random() * 0.06);
    for (let j = 1; j < MH - 1; j++) for (let i = 1; i < MW - 1; i++) t[j * MW + i] = Math.random() < fill ? 0 : 1;
    for (let it = 0; it < 5; it++) {
      const nt = new Uint8Array(MW * MH);
      for (let j = 1; j < MH - 1; j++) for (let i = 1; i < MW - 1; i++) {
        let w = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (t[(j + dy) * MW + i + dx] === 0) w++;
        nt[j * MW + i] = w >= 5 ? 0 : 1;
      }
      t = nt;
    }
    n = keepLargest(t);
  }
  const rooms = roomsFromFloor(t, 11);
  return { t, rooms, start: cen(rooms[0]) };
}
function genHybrid() {
  const r = genRooms({ count: rndi(6, 9), pillars: 0.3 });
  // «з'їдені» печерами краї: випадкові блукання від кімнат
  for (let k = 0; k < rndi(4, 8); k++) {
    let { x, y } = cen(r.rooms[rndi(0, r.rooms.length - 1)]);
    for (let s = 0; s < rndi(60, 160); s++) {
      x = Math.max(2, Math.min(MW - 3, x + rndi(-1, 1))); y = Math.max(2, Math.min(MH - 3, y + rndi(-1, 1)));
      r.t[y * MW + x] = 1; if (chance(0.5)) r.t[y * MW + x + 1] = 1;
    }
  }
  return r;
}
function genForest() {
  const t = new Uint8Array(MW * MH);
  for (let j = 2; j < MH - 2; j++) for (let i = 2; i < MW - 2; i++) {
    const edge = Math.min(i, j, MW - 1 - i, MH - 1 - j);
    t[j * MW + i] = edge < 5 && Math.random() < (5 - edge) * 0.22 ? 0 : 1;
  }
  const groves = rndi(40, 70);
  for (let k = 0; k < groves; k++) {
    const cx = rndi(4, MW - 5), cy = rndi(4, MH - 5), rr = rndi(0, 2) + (chance(0.15) ? 2 : 0);
    for (let j = cy - rr; j <= cy + rr; j++) for (let i = cx - rr; i <= cx + rr; i++) if ((i - cx) ** 2 + (j - cy) ** 2 <= rr * rr + 0.5 && i > 0 && j > 0 && i < MW - 1 && j < MH - 1) t[j * MW + i] = 0;
  }
  keepLargest(t);
  const rooms = roomsFromFloor(t, 12);
  return { t, rooms, start: cen(rooms[0]) };
}
function genLibrary() {
  const r = genRooms({ count: rndi(6, 8), min: 9, max: 14, shapes: ['rect'], pillars: 0, corr: 2 });
  r.rooms.forEach((room, i) => {
    if (i === 0 || room.w < 9) return;
    const vertical = chance(0.4);
    if (!vertical) for (let y = room.y + 2; y < room.y + room.h - 2; y += 3) {
      const gap = rndi(room.x + 2, room.x + room.w - 4);
      for (let x = room.x + 2; x < room.x + room.w - 2; x++) if (x !== gap && x !== gap + 1 && x !== (room.x + (room.w >> 1))) r.t[y * MW + x] = 0;
    } else for (let x = room.x + 2; x < room.x + room.w - 2; x += 3) {
      const gap = rndi(room.y + 2, room.y + room.h - 4);
      for (let y = room.y + 2; y < room.y + room.h - 2; y++) if (y !== gap && y !== gap + 1 && y !== (room.y + (room.h >> 1))) r.t[y * MW + x] = 0;
    }
  });
  keepLargest(r.t);
  return r;
}
function genIslands() {
  const r = genRooms({ fill: 4, count: rndi(8, 12), min: 5, max: 10, gap: 3, corr: 1, loops: rndi(2, 4), shapes: ['oval', 'oval', 'rect', 'cross'] });
  for (let i = 0; i < MW; i++) { r.t[i] = 0; r.t[(MH - 1) * MW + i] = 0; }
  for (let j = 0; j < MH; j++) { r.t[j * MW] = 0; r.t[j * MW + MW - 1] = 0; }
  // уламки скель серед прірви
  for (let k = 0; k < 40; k++) { const i = rndi(2, MW - 3), j = rndi(2, MH - 3); if (r.t[j * MW + i] === 4 && chance(0.5)) r.t[j * MW + i] = 0; }
  return r;
}
function genBossArena(B) {
  const t = new Uint8Array(MW * MH).fill(B.gens.islands ? 4 : 0);
  const a = { x: 28, y: 52, w: 8, h: 7, shape: 'rect' }, b = { x: 15, y: 10, w: 34, h: 30, shape: B.gens.caves || B.gens.forest ? 'oval' : 'rect' };
  carveShape(t, a); carveShape(t, b); corridor(t, a, b, 3);
  if (B.gens.islands) for (let i = 0; i < MW; i++) { t[i] = 0; t[(MH - 1) * MW + i] = 0; }
  const cols = b.shape === 'rect' ? [[21, 16], [42, 16], [21, 33], [42, 33]] : [[24, 18], [39, 18], [24, 31], [39, 31]];
  for (const [cx, cy] of cols) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) t[(cy + j) * MW + cx + i] = 0;
  if (B.hazard && B.hazard.t !== 4) for (const [cx, cy] of [[19, 13], [44, 13], [19, 36], [44, 36]]) pool(t, B.hazard.t, cx, cy, 2, 0);
  return { t, rooms: [a, b], start: cen(a), boss: true };
}
const GENS = { rooms: genRooms, caves: genCaves, hybrid: genHybrid, forest: genForest, library: genLibrary, islands: genIslands };

function pool(t, v, cx, cy, r, avoid) {
  for (let j = cy - r - 1; j <= cy + r + 1; j++) for (let i = cx - r - 1; i <= cx + r + 1; i++) {
    if (i < 1 || j < 1 || i >= MW - 1 || j >= MH - 1 || t[j * MW + i] !== 1) continue;
    if ((i - cx) ** 2 + (j - cy) ** 2 <= r * r + Math.random() * 2) t[j * MW + i] = v;
  }
}
function addHazards(m, B) {
  const hz = B.hazard; if (!hz) return;
  const t = m.t, s = m.start, far = (x, y) => (x - s.x) ** 2 + (y - s.y) ** 2 > 36;
  const reach = () => { const d = bfs(t, s.x, s.y, 9999); let n = 0; for (let k = 0; k < d.length; k++) if (d[k] >= 0) n++; return n; };
  const n = rndi(hz.pools[0], hz.pools[1]);
  let base = reach();
  for (let k = 0; k < n * 4 && k < 60; k++) {
    const room = m.rooms[rndi(1, m.rooms.length - 1)] || m.rooms[0], c = cen(room);
    const x = c.x + rndi(-2, 2), y = c.y + rndi(-2, 2); if (!far(x, y)) continue;
    const snap = t.slice(); pool(t, hz.t, x, y, rndi(1, 3), 0);
    if (hz.t === 4) { const now = reach(); const lost = snap.reduce((a, v, i) => a + (v === 1 && t[i] === 4 ? 1 : 0), 0); if (base - now > lost + 2) t.set(snap); else base = now; }
    if (k >= n) break;
  }
  if (hz.river && hz.t !== 4 && chance(hz.river)) {
    const horiz = chance(0.5); let p = rndi(12, 50); const wd = rndi(1, 2);
    for (let q = 2; q < 62; q++) {
      p = Math.max(4, Math.min(59, p + rndi(-1, 1)));
      for (let w = 0; w < wd + 1; w++) { const i = horiz ? q : p + w, j = horiz ? p + w : q; if (t[j * MW + i] === 1 && far(i, j)) t[j * MW + i] = hz.t; }
    }
  }
}

function genMap(floor, boss, opts = {}) {
  const B = biomeFor(floor);
  let g = boss ? genBossArena(B) : GENS[weighted(B.gens)]();
  const m = { t: g.t, rooms: g.rooms, floor, boss, biome: B, theme: B, start: { x: g.start.x, y: g.start.y } };
  if (!passable(m.t[m.start.y * MW + m.start.x])) { for (let k = 0; k < MW * MH; k++) if (m.t[k] === 1) { m.start = { x: k % MW, y: (k / MW) | 0 }; break; } }
  if (!boss) addHazards(m, B);
  if (!boss && (floor === 13 || chance(0.33))) addSecretRoom(m, floor === 13);
  const t = m.t;
  const dist = bfs(t, m.start.x, m.start.y, 9999);
  m.rooms = m.rooms.filter((r, i) => { const c = cen(r); return i === 0 || dist[c.y * MW + c.x] >= 0; });
  const tileC = (x, y) => ({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });
  const floorIn = r => { for (let k = 0; k < 40; k++) { const x = r.x + rndi(1, r.w - 2), y = r.y + rndi(1, r.h - 2); if (x > 0 && y > 0 && x < MW && y < MH && t[y * MW + x] === 1 && dist[y * MW + x] >= 0) return tileC(x, y); } return null; };
  // сходи: найдальша точка
  let sx = m.start.x, sy = m.start.y;
  if (boss) { const c = cen(m.rooms[1]); sx = c.x; sy = c.y + 6; }
  else { let bd = -1; for (let k = 0; k < MW * MH; k++) if (t[k] === 1 && dist[k] > bd) { const x = k % MW, y = (k / MW) | 0; if (t[k - 1] === 1 && t[k + 1] === 1) { bd = dist[k]; sx = x; sy = y; } } }
  m.stairs = tileC(sx, sy); m.stairsOpen = !boss;
  m.start = tileC(m.start.x, m.start.y);
  m.chests = []; m.shrine = null; m.lights = [];
  if (!boss) {
    const free = m.rooms.map((r, i) => i).filter(i => i !== 0).sort(() => Math.random() - 0.5);
    const nCh = 1 + (chance(0.45) ? 1 : 0) + (opts.extraChest ? 1 : 0);
    for (let k = 0; k < nCh && free.length; k++) { const p = floorIn(m.rooms[free.pop()]); if (p) m.chests.push({ ...p, open: false }); }
    if (free.length && (floor % 10 === 9 || chance(0.5))) { const p = floorIn(m.rooms[free.pop()]); if (p) m.shrine = { ...p, used: false }; }
    if (opts.scroll) { const p = floorIn(m.rooms[free.length ? free.pop() : 0]); if (p) m.scroll = { ...p, taken: false }; }
  }
  if (m.secret) {
    const sc = m.secret, c = tileC(sc.cx, sc.cy);
    m.chests.push({ x: c.x, y: c.y + (sc.dev ? 10 : 0), open: false, secret: true, hidden: true });
    if (sc.dev) m.sign = { x: c.x, y: c.y - TILE * 1.6, read: false, hidden: true };
    else if (opts.secretScroll) m.secretScroll = { ...tileC(sc.cx + 1, sc.cy - 1), taken: false, hidden: true };
  }
  placeLights(m, B);
  placeDecor(m);
  if (m.secret) placeClues(m);
  renderMap(m);
  return m;
}

// Таємна кімната: 5×5 у товщі стіни, вхід — тріснута стіна
function addSecretRoom(m, dev) {
  const t = m.t;
  // спершу шукаємо стіну, повернуту до гравця: на ній видно й тріщину, і факели
  for (let k = 0; k < 900; k++) {
    const i = rndi(2, MW - 3), j = rndi(2, MH - 3);
    if (t[j * MW + i] !== 1) continue;
    const [dx, dy] = k < 600 ? [0, -1] : [[0, -1], [0, 1], [-1, 0], [1, 0]][rndi(0, 3)];
    const cx = i + dx * 4, cy = j + dy * 4;
    if (cx < 4 || cy < 4 || cx > MW - 5 || cy > MH - 5) continue;
    let ok = true;
    for (let y = cy - 3; y <= cy + 3 && ok; y++) for (let x = cx - 3; x <= cx + 3; x++) if (t[y * MW + x] !== 0) { ok = false; break; }
    if (!ok) continue;
    t[(j + dy) * MW + i + dx] = 5; // кімнату вирубаємо лише тоді, коли гравець проламає стіну
    m.secret = { cx, cy, ex: i + dx, ey: j + dy, dx, dy, dev, hidden: true };
    return true;
  }
  return false;
}

// Підказки до схованки: одна річ поруч «не звідси» і один слід на підлозі. Щоразу інша пара
function placeClues(m) {
  const { ex, ey, dx, dy } = m.secret, t = m.t, X = (ex + 0.5) * TILE, Y = (ey + 0.5) * TILE, cl = m.clues = [];
  const fx = X - dx * TILE * 0.5, fy = Y - dy * TILE * 0.5, s = chance(0.5) ? 1 : -1;
  // колір, якого немає серед світла цієї локації
  const cold = { thresholds: 1, ossuary: 1, forge: 1, blood: 1, roots: 0, crypts: 0 }[m.biome.id], cl1 = cold ? '#4ad0ff' : cold === 0 ? '#c86aff' : '#6aff9a';
  const spot = wall => { for (const q of [s, -s, 2 * s, -2 * s]) { const i = dx ? ex - dx : ex + q, j = dx ? ey + q : ey - dy; if (t[j * MW + i] !== 1) continue; if (wall && (dy !== -1 || t[(j - 1) * MW + i] !== 0)) continue; return { x: (i + 0.5) * TILE, y: wall ? (j - 0.3) * TILE : (j + 0.5) * TILE }; } return null; };
  const clear = p => { m.lights = m.lights.filter(l => Math.abs(l.x - p.x) > TILE * 1.2 || Math.abs(l.y - p.y) > TILE * 1.2); m.decor = m.decor.filter(d => Math.abs(d.x - p.x) > TILE || Math.abs(d.y - p.y) > TILE * 1.4); };
  const w = m.biome.wall.k !== 'tree' && spot(true), f = spot(false);
  const pick = w ? ['odd', 'odd', 'dead', 'tilt', 'candle'][rndi(0, 4)] : ['odd', 'dead', 'candle', 'pillar'][rndi(0, 3)], p = w && pick !== 'candle' ? w : f;
  if (p) {
    clear(p);
    if (pick === 'odd') m.lights.push({ x: p.x, y: p.y, k: 'odd', ph: 2, cl: cl1, fl: p !== w });
    else if (pick === 'dead') cl.push({ k: 'dead', x: p.x, y: p.y, fl: p !== w });
    else if (pick === 'tilt') cl.push({ k: 'tilt', n: chance(0.5) ? 'p19' : 'p20', x: p.x, y: p.y + TILE * 0.25, s });
    else if (pick === 'candle') m.lights.push({ x: p.x, y: p.y - (dy === -1 ? TILE * 0.25 : 0), k: 'candle', ph: 1 });
    else cl.push({ k: 'prop', n: 'p18', sc: 0.6, x: p.x, y: p.y + TILE * 0.35, s });
  }
  m.decor = m.decor.filter(d => Math.abs(d.x - fx) > TILE * 0.8 || Math.abs(d.y - fy) > TILE);
  cl.unshift({ k: ['steps', 'scrape', 'rubble'][rndi(0, 2)], x: fx, y: fy, dx, dy, i: ex });
}

function placeLights(m, B) {
  const t = m.t, L = m.lights, kind = B.light;
  const near = (x, y, r) => L.some(o => Math.abs(o.x - x) < TILE * r && Math.abs(o.y - y) < TILE * r);
  for (let j = 1; j < MH - 1; j++) for (let i = 1; i < MW - 1; i++) {
    const v = t[j * MW + i];
    if ((kind === 'torch' || kind === 'crystal' || kind === 'crystal_ice') && v === 0 && t[(j + 1) * MW + i] === 1 && chance(0.18)) {
      const x = (i + 0.5) * TILE, y = (j + 0.7) * TILE; if (!near(x, y, 4)) L.push({ x, y, k: kind, ph: Math.random() * 10 });
    } else if ((kind === 'brazier' || kind === 'candle' || kind === 'mushroom') && v === 1 && chance(kind === 'mushroom' ? 0.05 : 0.03)) {
      const wallN = t[(j - 1) * MW + i] === 0 || t[j * MW + i - 1] === 0 || t[j * MW + i + 1] === 0;
      const x = (i + 0.5) * TILE, y = (j + 0.5) * TILE;
      if (wallN && !near(x, y, kind === 'mushroom' ? 3 : 5)) L.push({ x, y, k: kind, ph: Math.random() * 10, c: chance(0.5) ? 0 : 1 });
    } else if (v === 3 && chance(0.12)) {
      const x = (i + 0.5) * TILE, y = (j + 0.5) * TILE; if (!near(x, y, 3)) L.push({ x, y, k: 'lava', ph: Math.random() * 10 });
    }
  }
  if (kind === 'firefly' || kind === 'void') for (let k = 0; k < 40; k++) { const i = rndi(2, MW - 3), j = rndi(2, MH - 3); if (passable(t[j * MW + i]) || t[j * MW + i] === 4) L.push({ x: (i + 0.5) * TILE, y: (j + 0.5) * TILE, k: kind, ph: Math.random() * 10 }); }
}

function hash(i, j, s = 0) { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---------- малювання текстур ----------
function renderMap(m) {
  const c = document.createElement('canvas'); c.width = MW * TP * TPS; c.height = MH * TP * TPS;
  const g = c.getContext('2d'), B = m.biome, t = m.t, F = B.floor, Wl = B.wall;
  g.scale(TPS, TPS); g.imageSmoothingEnabled = true;
  const TI = ART.img.tiles, TS = TILESETS[B.id];
  g.fillStyle = '#060409'; g.fillRect(0, 0, c.width, c.height);
  const T = (i, j) => (i >= 0 && j >= 0 && i < MW && j < MH ? t[j * MW + i] : 0);
  const open = (i, j) => T(i, j) !== 0 && T(i, j) !== 5;
  const px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const H = (i, j, k) => hash(i, j, k + m.floor * 7);
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const X = i * TP, Y = j * TP, v = T(i, j), r = H(i, j, 0);
    if (v === 1 || v === 2 || v === 3) { if (TI && TS) drawTileFloor(g, TI, TS, X, Y, i, j, H); else drawFloor(px, g, X, Y, i, j, F, r, H, open); }
    if (v === 2) drawWater(px, g, X, Y, i, j, B, H, T);
    else if (v === 3) drawLava(px, g, X, Y, i, j, H, T);
    else if (v === 4) drawChasm(px, g, X, Y, i, j, B, H, T);
    else if (v === 0 || v === 5) {
      if (Wl.k === 'tree') drawTree(px, g, X, Y, i, j, Wl, H, T);
      else if (open(i, j + 1) && T(i, j + 1) !== 4) { if (TI && TS && TS.wall && Wl.k !== 'shelf') drawTileWall(g, TI, TS, X, Y, i, j, H, Wl); else drawWallFace(px, g, X, Y, i, j, Wl, H, B); }
      else {
        let edge = false; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (open(i + di, j + dj)) edge = true;
        if (edge) {
          px(X, Y, Wl.top, TP, TP);
          if (open(i - 1, j)) px(X, Y, Wl.hi, 1, TP); if (open(i + 1, j)) px(X + TP - 1, Y, Wl.hi, 1, TP); if (open(i, j - 1)) px(X, Y, Wl.hi, TP, 1);
          for (let k = 0; k < 4; k++) px(X + ((H(i, j, k + 70) * 14) | 0) + 1, Y + ((H(i, j, k + 80) * 14) | 0) + 1, Wl.face2);
          if (Wl.k === 'void' && H(i, j, 5) > 0.7) px(X + 6, Y + 6, B.floor.acc + '80', 2, 2);
        }
      }
    }
    if (v === 5) { // тріщини
      // світла кромка робить тріщину помітною зблизька, але вона не світиться
      g.fillStyle = 'rgba(255,240,215,0.16)';
      { let x = X + 5, y = Y + 2; for (let q = 0; q < 11; q++) { g.fillRect(x, y, 1, 1); x += H(i, q, 1) > 0.5 ? 1 : -1; y += 1; x = Math.max(X + 2, Math.min(X + 15, x)); } }
      g.fillStyle = 'rgba(0,0,0,0.62)';
      let x = X + 4, y = Y + 2; for (let q = 0; q < 11; q++) { g.fillRect(x, y, 1, 1); x += H(i, q, 1) > 0.5 ? 1 : -1; y += 1; x = Math.max(X + 1, Math.min(X + 14, x)); }
      x = X + 11; y = Y + 4; for (let q = 0; q < 8; q++) { g.fillRect(x, y, 1, 1); x += H(q, j, 2) > 0.4 ? -1 : 0; y++; }
      px(X + 7, Y + 9, 'rgba(255,255,255,0.08)', 2, 1);
    }
    // тінь під стіною
    if (passable(v) && T(i, j - 1) === 0 && Wl.k !== 'tree') { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X, Y, TP, 3); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(X, Y + 3, TP, 3); }
  }
  // крони дерев зверху — з перекриттям
  if (Wl.k === 'tree') for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) if (T(i, j) === 0) drawCanopy(g, i * TP, j * TP, i, j, Wl, H, open);
  m.canvas = c;
}

// ---- Тайли з аркуша (v2) ----
const TPS = 2; // роздільність карти: 2 пікселі полотна на піксель текстури
// [рядок, стовпець, вага]; tint — відтінок біома; wall — фрагмент стіни
const TILESETS = {
  thresholds: { f: [[0, 0, 6], [0, 1, 6], [0, 2, 6], [0, 3, 6], [1, 2, 2], [4, 0, 1], [4, 1, 1]], tint: null, wall: [0, 4] },
  roots:      { f: [[2, 1, 4], [2, 2, 3], [2, 3, 4], [2, 0, 5], [1, 1, 3]], tint: ['#5aa040', 0.3], wall: null },
  crystal:    { f: [[3, 3, 6], [0, 2, 5], [4, 2, 3], [3, 2, 1]], tint: ['#c070ff', 0.2], wall: [1, 4] },
  crypts:     { f: [[1, 0, 4], [1, 1, 5], [1, 2, 5], [0, 1, 3], [0, 2, 3]], tint: ['#3a8a8a', 0.28], wall: [0, 4] },
  ossuary:    { f: [[5, 0, 2], [5, 1, 2], [5, 3, 4], [4, 0, 3], [4, 1, 3], [0, 3, 4]], tint: ['#d8c090', 0.25], wall: [0, 4] },
  forge:      { f: [[4, 0, 4], [4, 1, 4], [4, 2, 4], [4, 3, 2], [0, 3, 3]], tint: ['#ff5a2a', 0.38], wall: [0, 4] },
  whisper:    { f: [[3, 3, 5], [1, 2, 4], [5, 3, 3], [0, 0, 3]], tint: ['#4a7aff', 0.38], wall: [1, 4] },
  blood:      { f: [[5, 2, 3], [5, 1, 2], [0, 0, 4], [0, 2, 4], [1, 2, 3]], tint: ['#ff2a3a', 0.42], wall: [0, 4] },
  citadel:    { f: [[0, 0, 4], [0, 2, 4], [4, 1, 3], [4, 2, 3], [1, 2, 3]], tint: ['#9a7aff', 0.22], wall: [0, 4] },
  abyss:      { f: [[3, 3, 6], [3, 2, 3], [1, 2, 3], [3, 0, 1], [3, 1, 1]], tint: ['#a050ff', 0.35], wall: [1, 4] },
};
function pickW(list, r) { const tot = list.reduce((a, x) => a + x[2], 0); let v = r * tot; for (const x of list) { v -= x[2]; if (v <= 0) return x; } return list[0]; }
function drawTileFloor(g, TI, TS, X, Y, i, j, H) {
  const [row, col] = pickW(TS.f, H(i, j, 41));
  // текстуру трохи "зсуваємо", щоб плитки не повторювались
  const fl = H(i, j, 43) > 0.5;
  if (fl) { g.save(); g.translate(X + TP, Y); g.scale(-1, 1); g.drawImage(TI, col * 64 + 1, row * 64 + 1, 62, 62, 0, 0, TP, TP); g.restore(); }
  else g.drawImage(TI, col * 64 + 1, row * 64 + 1, 62, 62, X, Y, TP, TP);
  if (TS.tint) { g.globalCompositeOperation = 'color'; g.globalAlpha = TS.tint[1]; g.fillStyle = TS.tint[0]; g.fillRect(X, Y, TP, TP); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  g.fillStyle = 'rgba(8,4,14,0.22)'; g.fillRect(X, Y, TP, TP);
}
function drawTileWall(g, TI, TS, X, Y, i, j, H, Wl) {
  const [row, col] = TS.wall;
  const ox = ((H(i, j, 51) * 3) | 0) * 8;
  g.drawImage(TI, col * 64 + 6 + ox, row * 64 + 10, 32, 30, X, Y, TP, TP);
  if (TS.tint) { g.globalCompositeOperation = 'color'; g.globalAlpha = TS.tint[1] * 0.8; g.fillStyle = TS.tint[0]; g.fillRect(X, Y, TP, TP); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  g.fillStyle = Wl.hi; g.fillRect(X, Y, TP, 1);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X, Y + TP - 2, TP, 2);
}

// Декор кімнат: колони, бочки, рослини, кристали, прапори (не заважають рухові)
const DECOR_SETS = {
  thresholds: ['p16', 'p17', 'p18', 'p10', 'p12', 'p22', 'p11', 'p13'], roots: ['p23', 'p24', 'p30', 'p31', 'q2', 'p11'],
  crystal: ['p26', 'p27', 'p28', 'q5', 'p11', 'p12'], crypts: ['p16', 'p18', 'p22', 'p30', 'p29', 'p31'],
  ossuary: ['p29', 'p16', 'p18', 'p22', 'p11', 'q3'], forge: ['p10', 'p12', 'p13', 'p17', 'q3', 'p11'],
  whisper: ['p26', 'p28', 'p22', 'p18', 'q5'], blood: ['p29', 'p16', 'p17', 'p10', 'q4'],
  citadel: ['p16', 'p17', 'p18', 'p13', 'p22', 'p12'], abyss: ['p26', 'p27', 'p28', 'q5', 'p22', 'p18'],
};
const TALL_DECOR = { p16: 1, p17: 1, p18: 1, p26: 1, q5: 1, p29: 0 };
function placeDecor(m) {
  const t = m.t, B = m.biome, set = DECOR_SETS[B.id] || DECOR_SETS.catacombs;
  m.decor = [];
  const used = new Set();
  const free = (i, j) => t[j * MW + i] === 1 && !used.has(j * MW + i);
  m.rooms.forEach((r, ri) => {
    const n = rndi(1, 3) + (r.w * r.h > 70 ? 1 : 0);
    for (let k = 0; k < n * 4 && m.decor.length < 90; k++) {
      // біля стін, щоб не перекривати бій
      const i = r.x + rndi(0, r.w - 1), j = r.y + rndi(0, r.h - 1);
      if (i < 1 || j < 1 || i >= MW - 1 || j >= MH - 1 || !free(i, j)) continue;
      const wallN = t[(j - 1) * MW + i] === 0, wallS = t[(j + 1) * MW + i] === 0, wallW = t[j * MW + i - 1] === 0, wallE = t[j * MW + i + 1] === 0;
      if (!(wallN || wallW || wallE)) continue;
      const x = (i + 0.5) * TILE, y = (j + 0.5) * TILE;
      if (Math.hypot(x - m.start.x, y - m.start.y) < TILE * 2 || Math.hypot(x - m.stairs.x, y - m.stairs.y) < TILE * 2) continue;
      if (m.chests.some(c => Math.hypot(c.x - x, c.y - y) < TILE * 1.5)) continue;
      used.add(j * MW + i);
      const n2 = set[rndi(0, set.length - 1)];
      m.decor.push({ x, y: y + TILE * 0.4, n: n2, sc: n2[0] === 'q' ? 0.34 : 0.62, flip: chance(0.5), tall: !!TALL_DECOR[n2] });
      if (chance(0.5)) break;
    }
  });
  // прапори на стінах
  if (B.light === 'torch' || B.id === 'ossuary' || B.id === 'blood')
    for (let j = 1; j < MH - 1; j++) for (let i = 1; i < MW - 1; i++)
      if (t[j * MW + i] === 0 && t[(j + 1) * MW + i] === 1 && chance(0.025) && !m.lights.some(l => Math.abs(l.x - (i + 0.5) * TILE) < TILE * 2 && Math.abs(l.y - (j + 0.7) * TILE) < TILE))
        m.decor.push({ x: (i + 0.5) * TILE, y: (j + 0.95) * TILE, n: chance(0.5) ? 'p19' : 'p20', sc: 0.42, wall: true });
}

function drawFloor(px, g, X, Y, i, j, F, r, H, open) {
  const base = ((i + j) & 1) ? F.a : F.b;
  px(X, Y, base, TP, TP);
  const k = F.k;
  if (k === 'slab' || k === 'ice') {
    px(X, Y, F.line, TP, 1); px(X, Y, F.line, 1, TP);
    if (r < 0.5) px(X, Y + 8, F.line, TP, 1); else px(X + 8, Y, F.line, 1, TP);
    for (let q = 0; q < 6; q++) px(X + 1 + ((H(i, j, q + 11) * 14) | 0), Y + 1 + ((H(j, i, q + 23) * 14) | 0), q & 1 ? F.line : F.acc + '30');
    if (k === 'ice' && r > 0.75) { let x = X + 2, y = Y + 3; for (let q = 0; q < 9; q++) { px(x, y, '#e0f6ff60'); x++; y += H(i, q, 3) > 0.5 ? 1 : 0; } }
    if (k === 'slab' && r > 0.965) { px(X + 4, Y + 7, F.acc, 6, 1); px(X + 3, Y + 6, F.acc, 1, 3); px(X + 10, Y + 6, F.acc, 1, 3); }
  } else if (k === 'moss') {
    for (let q = 0; q < 10; q++) px(X + ((H(i, j, q + 5) * 15) | 0), Y + ((H(i, j, q + 9) * 15) | 0), F.moss, 2, 1);
    if (r > 0.9) { px(X + 5, Y + 9, F.acc + 'a0', 1, 1); px(X + 10, Y + 4, F.acc + '80', 1, 1); }
    if (r < 0.08) { px(X + 6, Y + 8, '#c05a8a', 3, 2); px(X + 7, Y + 10, '#e0d0c0', 1, 2); }
  } else if (k === 'grass') {
    for (let q = 0; q < 12; q++) { const x = X + ((H(i, j, q + 5) * 15) | 0), y = Y + ((H(i, j, q + 9) * 13) | 0) + 2; px(x, y, F.moss, 1, 2); px(x, y - 1, '#4a7a3a', 1, 1); }
    if (r > 0.93) { px(X + 7, Y + 7, F.acc, 2, 2); px(X + 8, Y + 9, '#3a6a2a', 1, 2); }
    else if (r > 0.88) px(X + 4, Y + 10, '#d85a6a', 2, 2);
    else if (r < 0.06) { px(X + 3, Y + 4, '#3a2e1e', 9, 6); px(X + 5, Y + 6, '#4a3a26', 4, 2); }
  } else if (k === 'sand') {
    for (let q = 0; q < 3; q++) { const y = Y + 3 + q * 5 + ((H(i, j, q) * 2) | 0); for (let x = 0; x < TP; x += 2) px(X + x, y + ((x + i * 3) % 6 < 3 ? 0 : 1), F.line); }
    for (let q = 0; q < 5; q++) px(X + ((H(i, j, q + 30) * 15) | 0), Y + ((H(i, j, q + 40) * 15) | 0), F.acc + '50');
    if (r > 0.96) { px(X + 5, Y + 6, '#6a5a40', 4, 3); px(X + 6, Y + 6, '#8a7a5a', 2, 1); }
  } else if (k === 'crystal') {
    for (let q = 0; q < 8; q++) px(X + ((H(i, j, q + 5) * 15) | 0), Y + ((H(i, j, q + 9) * 15) | 0), F.line, 2, 1);
    if (r > 0.9) { px(X + 7, Y + 6, F.acc, 2, 4); px(X + 6, Y + 8, F.acc + 'a0', 1, 2); px(X + 9, Y + 7, '#ffffff90', 1, 1); }
  } else if (k === 'iron') {
    px(X, Y, F.line, TP, 1); px(X, Y, F.line, 1, TP); px(X + 8, Y, F.line, 1, TP); px(X, Y + 8, F.line, TP, 1);
    for (const [a, b] of [[2, 2], [10, 2], [2, 10], [10, 10]]) px(X + a, Y + b, '#5a4a48');
    if (r > 0.9) px(X + 1, Y + 8, F.acc + '90', TP - 2, 1);
  } else if (k === 'wood') {
    for (let q = 0; q < 4; q++) { px(X, Y + q * 4, F.line, TP, 1); px(X + ((q * 5 + i * 7) % 16), Y + q * 4, F.line, 1, 4); }
    for (let q = 0; q < 4; q++) px(X + ((H(i, j, q + 5) * 15) | 0), Y + ((H(i, j, q + 9) * 15) | 0), '#3a2a1c');
    if (r > 0.97) { px(X + 4, Y + 5, '#8a2a2a', 6, 4); px(X + 5, Y + 6, F.acc, 4, 2); }
  } else if (k === 'void') {
    for (let q = 0; q < 3; q++) px(X + ((H(i, j, q + 5) * 15) | 0), Y + ((H(i, j, q + 9) * 15) | 0), q ? '#ffffff40' : F.acc + '70');
    if (r > 0.92) { g.strokeStyle = F.acc + '50'; g.lineWidth = 1; g.strokeRect(X + 3.5, Y + 3.5, 9, 9); px(X + 7, Y + 7, F.acc + '80', 2, 2); }
  }
}
function drawWater(px, g, X, Y, i, j, B, H, T) {
  const k = B.hazard.kind;
  if (k === 'blood') {
    px(X, Y, '#4a0a14', TP, TP);
    for (let q = 0; q < 3; q++) px(X + ((H(i, j, q + 2) * 11) | 0), Y + 3 + q * 5, '#8a1a28', 4, 1);
    const ed = '#6a2a30';
    if (T(i, j - 1) === 1) px(X, Y, ed, TP, 2); if (T(i - 1, j) === 1) px(X, Y, ed, 1, TP); if (T(i + 1, j) === 1) px(X + TP - 1, Y, ed, 1, TP);
    return;
  }
  if (k === 'quicksand') {
    px(X, Y, '#5a4628', TP, TP);
    for (let q = 0; q < 4; q++) { const y = Y + 2 + q * 4; for (let x = 0; x < TP; x += 3) px(X + x, y + ((x + q) % 2), '#6e5834', 2, 1); }
  } else {
    px(X, Y, '#13304a', TP, TP);
    for (let q = 0; q < 3; q++) px(X + ((H(i, j, q + 2) * 11) | 0), Y + 3 + q * 5, '#2a5a7a', 4, 1);
  }
  const edge = k === 'quicksand' ? '#7a6440' : '#5a8aa0';
  if (T(i, j - 1) === 1) px(X, Y, edge, TP, 2);
  if (T(i - 1, j) === 1) px(X, Y, edge, 1, TP);
  if (T(i + 1, j) === 1) px(X + TP - 1, Y, edge, 1, TP);
  if (T(i, j + 1) === 1) px(X, Y + TP - 1, edge + '80', TP, 1);
}
function drawLava(px, g, X, Y, i, j, H, T) {
  px(X, Y, '#b8380a', TP, TP);
  for (let q = 0; q < 4; q++) px(X + ((H(i, j, q + 2) * 12) | 0), Y + ((H(i, j, q + 7) * 12) | 0), '#ff9a2a', 4, 2);
  px(X + ((H(i, j, 9) * 13) | 0), Y + ((H(i, j, 10) * 13) | 0), '#ffe070', 2, 1);
  for (const [di, dj, x, y, w, h] of [[0, -1, 0, 0, TP, 2], [-1, 0, 0, 0, 2, TP], [1, 0, TP - 2, 0, 2, TP], [0, 1, 0, TP - 2, TP, 2]]) if (T(i + di, j + dj) === 1) px(X + x, Y + y, '#3a1a10', w, h);
}
function drawChasm(px, g, X, Y, i, j, B, H, T) {
  const voidy = B.hazard && B.hazard.kind === 'void';
  px(X, Y, voidy ? '#07040e' : '#040306', TP, TP);
  if (voidy) for (let q = 0; q < 2; q++) if (H(i, j, q + 3) > 0.6) px(X + ((H(i, j, q + 5) * 15) | 0), Y + ((H(i, j, q + 9) * 15) | 0), q ? '#ffffff50' : '#b07aff90');
  if (passable(T(i, j - 1))) { // обрив
    px(X, Y, B.wall.face2, TP, 4); px(X, Y + 4, B.wall.mort, TP, 2); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(X, Y + 6, TP, 4);
  }
}
function drawWallFace(px, g, X, Y, i, j, Wl, H, B) {
  const k = Wl.k;
  px(X, Y, Wl.mort, TP, TP);
  if (k === 'brick' || k === 'iceblock' || k === 'sandstone' || k === 'iron') {
    const bh = k === 'sandstone' ? 8 : 4, bw = k === 'sandstone' ? 8 : k === 'iceblock' ? 6 : 8;
    for (let row = 0; row < TP / bh; row++) {
      const off = (row + j) & 1 ? bw / 2 : 0;
      for (let bx = -off; bx < TP; bx += bw) {
        const col = H(i * 3 + bx, j * 5 + row, 7) > 0.5 ? Wl.face : Wl.face2;
        const x0 = Math.max(X, X + bx + 1), x1 = Math.min(X + TP, X + bx + bw);
        if (x1 > x0) px(x0, Y + row * bh + 1, col, x1 - x0, bh - 1);
      }
    }
    if (k === 'iceblock') { px(X + 2, Y + 2, '#d8f4ff70', 3, 1); px(X + 9, Y + 9, '#d8f4ff50', 2, 1); }
    if (k === 'sandstone' && H(i, j, 3) > 0.6) { px(X + 4, Y + 3, Wl.mort, 1, 4); px(X + 6, Y + 4, Wl.mort, 2, 1); px(X + 11, Y + 10, Wl.mort, 2, 3); }
    if (k === 'iron') { for (const [a, b] of [[2, 2], [12, 2], [2, 10], [12, 10]]) px(X + a, Y + b, Wl.hi); if (H(i, j, 4) > 0.75) px(X + 1, Y + 7, '#ff7a2a', TP - 2, 1); }
  } else if (k === 'rock' || k === 'void') {
    px(X, Y, Wl.face, TP, TP);
    for (let q = 0; q < 6; q++) px(X + ((H(i, j, q + 3) * 12) | 0), Y + ((H(i, j, q + 13) * 12) | 0), Wl.face2, 4, 3);
    for (let q = 0; q < 3; q++) px(X + ((H(i, j, q + 23) * 13) | 0), Y + ((H(i, j, q + 33) * 13) | 0), Wl.hi, 2, 1);
    if (k === 'void' && H(i, j, 6) > 0.6) { px(X + 5, Y + 2, B.floor.acc + '90', 1, 9); px(X + 6, Y + 6, B.floor.acc + '60', 3, 1); }
    if (B.light === 'crystal' && H(i, j, 7) > 0.8) { px(X + 6, Y + 5, '#ff8af0', 3, 6); px(X + 7, Y + 6, '#ffd0fa', 1, 3); }
  } else if (k === 'shelf') {
    px(X, Y, '#2a1a10', TP, TP);
    for (let s = 0; s < 2; s++) {
      const y0 = Y + 1 + s * 7;
      for (let x = 1; x < TP - 1;) {
        const w = 1 + ((H(i * 7 + x, j, s) * 2) | 0), hh = 4 + ((H(i, j * 3 + x, s) * 2) | 0);
        const cols = ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a2a6a', '#c8b890'];
        px(X + x, y0 + 6 - hh, cols[(H(i + x, j, s + 9) * cols.length) | 0], w, hh); x += w + (H(x, i, j) > 0.8 ? 1 : 0);
      }
      px(X, y0 + 6, Wl.hi, TP, 1);
    }
  }
  px(X, Y, Wl.hi, TP, 1);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X, Y + TP - 2, TP, 2);
}
function drawTree(px, g, X, Y, i, j, Wl, H, T) {
  px(X, Y, '#0c140c', TP, TP);
  if (T(i, j + 1) !== 0) { px(X + 5, Y + 6, Wl.face, 6, 10); px(X + 6, Y + 6, Wl.face2, 1, 10); px(X + 9, Y + 8, Wl.mort, 1, 6); px(X + 3, Y + 14, Wl.face2, 10, 2); }
}
function drawCanopy(g, X, Y, i, j, Wl, H, open) {
  const r = H(i, j, 1);
  const cx = X + 8 + (r - 0.5) * 4, cy = Y + 5 + (H(i, j, 2) - 0.5) * 4, R = 10 + r * 3;
  g.fillStyle = '#0a1a0c'; g.beginPath(); g.arc(cx, cy + 1, R, 0, 7); g.fill();
  g.fillStyle = Wl.top; g.beginPath(); g.arc(cx, cy, R - 1, 0, 7); g.fill();
  g.fillStyle = Wl.hi; g.beginPath(); g.arc(cx - 3, cy - 3, R * 0.55, 0, 7); g.fill();
  g.fillStyle = '#5aa04a'; for (let q = 0; q < 5; q++) g.fillRect(cx - 6 + ((H(i, j, q + 3) * 10) | 0), cy - 7 + ((H(i, j, q + 8) * 8) | 0), 2, 1);
}
