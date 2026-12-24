'use strict';
// ===== Інтерфейс: екрани, HUD, керування =====

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = s => { s = Math.floor(s); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };

const UI = (() => {
  let current = 'menu', settingsBack = 'menu', chronBack = 'menu', choiceSrc = 0, treeBranch = 0, treeSel = null, itemSel = null, prologueThen = null;

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'scr-' + id));
    current = id;
    if (id !== 'gear') closeSheet();
    const r = { menu: renderMenu, heroes: renderHeroes, tree: renderTree, records: renderRecords, settings: renderSettings, chronicle: renderChronicle, gear: renderGear, pause: renderPause, ach: renderAch }[id];
    if (r) r();
    $('scr-menu').classList.toggle('live', id === 'menu');
  }
  function hideAll() { document.querySelectorAll('.screen').forEach(s => s.classList.remove('on')); current = null; closeSheet(); }
  function closeSheet() { itemSel = null; const b = $('item-sheet'); b.classList.remove('on'); b.innerHTML = ''; }
  const souls = () => document.querySelectorAll('.souls-total').forEach(el => el.textContent = Save.souls);
  const fakeHero = id => ({ hero: id, gear: startGear(id) });
  const heroCard = id => { const im = new Image(); im.src = 'v2/full_' + id + '.webp'; im.alt = L(HEROES[id].name); im.className = 'card-img'; return im; };
  const dots = n => Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  // Прев'ю героя з атласу (з одягом поточного нагрудника)
  function heroPreview(hero, look, h = 150, anim = 'walk_front', fi = 0) {
    const c = document.createElement('canvas'); c.className = 'hero-cv';
    const fr = heroAnim(hero, anim), img = heroAtlas(hero, look);
    if (!fr || !img) return c;
    const f = fr[fi], sc = h / 150, W = Math.ceil(f[2] * sc) + 8, H = Math.ceil(h * 1.08);
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.drawImage(img, f[0], f[1], f[2], f[3], (W - f[2] * sc) / 2, H - 2 + f[5] * sc, f[2] * sc, f[3] * sc);
    return c;
  }

  const DASH_ICON = { wanderer: 'sk_w2', witch: 'sk_d3', warden: 'sk_s1', shade: 'sk_t3' };
  // ---------- Меню ----------
  let menuTip = 0;
  const mute = (k, back) => { const st = Save.settings; if (st[k]) { Save['_' + k] = st[k]; st[k] = 0; } else st[k] = Save['_' + k] || back; persist(); Sound.setVolume(); renderMenu(); };
  function exitGame() { confirmBox(T('exit_q'), T('exit_t'), () => { persist(); if (window.AndroidBridge && AndroidBridge.exit) AndroidBridge.exit(); else window.close(); }); }
  function renderMenu() {
    souls();
    $('menu-hero').textContent = L(HEROES[Save.hero].name);
    const c = $('btn-continue');
    c.classList.toggle('hidden', !Save.run);
    if (Save.run) c.querySelector('span').innerHTML = `${esc(T('go_on'))}<small>${esc(T('floor', Save.run.R.floor) + ' · ' + L(HEROES[Save.run.P.hero].name))}</small>`;
    $('btn-play').querySelector('span').textContent = T(Save.run ? 'new_run' : 'play');
    $('btn-play').classList.toggle('sec', !!Save.run); $('btn-play').querySelector('i').className = 'gl ' + (Save.run ? 'g-none' : 'g-play');
    const best = Save.stats.bestFloor || 0;
    $('mp-por').style.backgroundImage = `url(v2/por_${Save.hero}.webp)`; $('mp-por2').style.backgroundImage = `url(v2/por_${Save.hero}.webp)`;
    $('mp-depth').textContent = best ? T('depth_n', best) : T('never_descended'); $('mp-bar').style.width = Math.min(100, best) + '%';
    $('menu-logo').src = 'v2/logo_' + LANG + '.webp'; $('menu-logo').alt = T('title');
    $('mb-lang').className = 'mico ' + (LANG === 'en' ? 'i-en' : 'i-uk');
    $('mb-music').classList.toggle('off', !Save.settings.music); $('mb-sound').classList.toggle('off', !Save.settings.sfx);
    const tips = LORE.menuTips; $('menu-msg').textContent = L(tips[menuTip % tips.length]);
  }

  function renderHeroes() {
    const box = $('hero-list'); box.innerHTML = '';
    for (const [id, h] of Object.entries(HEROES)) {
      const owned = !!Save.heroes[id], sel = Save.hero === id;
      const card = document.createElement('div'); card.className = 'hcard' + (sel ? ' sel' : '') + (owned ? '' : ' locked');
      card.innerHTML = `<h3>${esc(L(h.name))}</h3><p class="cls">${esc(T('class_word'))}: ${esc(L(h.cls))}</p>
        <div class="pv"></div>
        <div class="dots"><span>${esc(T('st_hp'))}</span><b>${dots(h.dots[0])}</b><span>${esc(T('st_magic'))}</span><b>${dots(h.dots[1])}</b><span>${esc(T('st_speed'))}</span><b>${dots(h.dots[2])}</b></div>
        <p class="abil">${esc(L(h.abil))}</p><p class="desc">${esc(L(h.desc))}</p>`;
      card.querySelector('.pv').appendChild(heroCard(id));
      const btn = document.createElement('button'); btn.className = 'btn small' + (sel ? ' chosen' : owned ? '' : ' gold');
      if (sel) { btn.innerHTML = `${esc(T('selected'))}<small>${esc(T('ready'))}</small>`; btn.disabled = true; }
      else if (owned) { btn.textContent = T('select'); btn.onclick = () => { Save.hero = id; persist(); Sound.play('click'); renderHeroes(); }; }
      else {
        btn.innerHTML = `${esc(T('unlock'))} · ${h.cost} <span class="soul-i"></span>`;
        if (Save.souls < h.cost) btn.classList.add('off');
        btn.onclick = () => {
          if (Save.souls < h.cost) { Sound.play('deny'); toast(T('no_souls'), '#ff7a7a', 1400); return; }
          Save.souls -= h.cost; Save.heroes[id] = true; Save.hero = id; persist(); Sound.play('level'); checkAch(); renderHeroes();
        };
      }
      card.onclick = e => { if (e.target === card || e.target.closest('.pv')) { if (owned && !sel) btn.click(); } };
      card.appendChild(btn);
      box.appendChild(card);
    }
    souls();
  }

  // ---------- Дерево навичок ----------
  function renderTree() {
    souls();
    $('tree-tabs').innerHTML = TREE.map((b, i) => {
      const spent = b.nodes.reduce((s, n) => s + (Save.meta[n.id] || 0), 0);
      return `<button class="tab${i === treeBranch ? ' on' : ''}" data-b="${i}" style="--c:${b.col}">${esc(L(b.name))} <small>${spent}</small></button>`;
    }).join('');
    $('tree-tabs').querySelectorAll('.tab').forEach(t => t.onclick = () => { treeBranch = +t.dataset.b; treeSel = null; Sound.play('click'); renderTree(); });
    const b = TREE[treeBranch];
    const tiers = [0, 1, 2, 3].map(t => b.nodes.filter(n => n.tier === t));
    $('tree-view').style.setProperty('--c', b.col);
    $('tree-view').innerHTML = tiers.map((row, ti) => `<div class="tier${ti ? ' linked' : ''}">${row.map(n => {
      const lv = Save.meta[n.id] || 0, un = nodeUnlocked(n), mx = lv >= n.max;
      const pips = Array.from({ length: n.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
      return `<button class="node${un ? '' : ' locked'}${lv ? ' has' : ''}${mx ? ' max' : ''}${treeSel === n.id ? ' sel' : ''}" data-n="${n.id}">
        <span class="ic">${n.icon}${VS}</span><b>${esc(L(n.name))}</b><span class="pips">${pips}</span></button>`;
    }).join('')}</div>`).join('') + `<div id="node-sheet" class="node-sheet"></div>`;
    $('tree-view').querySelectorAll('.node').forEach(el => el.onclick = () => { treeSel = el.dataset.n; Sound.play('click'); renderTree(); });
    renderNodeSheet();
  }
  function renderNodeSheet() {
    const box = $('node-sheet'); if (!box) return;
    const n = TREE_NODES[treeSel];
    if (!n) { box.innerHTML = `<p class="muted">${esc(T('tree_pick'))}</p>`; return; }
    const lv = Save.meta[n.id] || 0, un = nodeUnlocked(n), mx = lv >= n.max, cost = nodeCost(n, lv);
    const reqTxt = n.req ? n.req.map(r => L(TREE_NODES[r].name)).join(T('or')) : '';
    box.innerHTML = `<div class="ns-head"><span class="ic">${n.icon}${VS}</span><div><h3>${esc(L(n.name))}</h3><p>${esc(L(n.desc))}</p>
      <p class="muted">${esc(T('rank', lv, n.max))}${!un ? ' · ' + esc(T('requires', reqTxt)) : ''}</p></div></div>`;
    const btn = document.createElement('button'); btn.className = 'btn' + (mx ? ' ghost' : ' gold');
    if (mx) { btn.textContent = T('maxed'); btn.disabled = true; }
    else if (!un) { btn.textContent = T('locked'); btn.disabled = true; }
    else {
      btn.innerHTML = `${esc(T('learn'))} · ${cost} <span class="soul-i"></span>`;
      if (Save.souls < cost) btn.classList.add('off');
      btn.onclick = () => {
        if (Save.souls < cost) { Sound.play('deny'); toast(T('no_souls'), '#ff7a7a', 1400); return; }
        Save.souls -= cost; Save.meta[n.id] = lv + 1; persist(); Sound.play('pick'); vibrate(20); checkAch(); renderTree();
      };
    }
    box.appendChild(btn);
  }

  // ---------- Хроніка ----------
  let chronTab = 0;
  const beastFloor = (k) => { const i = BOSS_ORDER.indexOf(k); return i >= 0 ? (i + 1) * 10 : MINI_DEFS.findIndex(m => m.k === k) * 10 + 5; };
  const beastKnown = k => !!((Save.beasts || {})[k] || Save.stats.bestFloor > beastFloor(k));
  function renderChronicle() {
    const inRun = chronBack !== 'menu';
    const tabs = ['ch_scrolls', 'ch_beasts', 'ch_heroes', 'ch_places'];
    $('chron-tabs').innerHTML = tabs.map((t, i) => `<button class="tab${i === chronTab ? ' on' : ''}" style="--c:var(--violet)" data-i="${i}">${esc(T(t))}</button>`).join('');
    $('chron-tabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { chronTab = +b.dataset.i; Sound.play('scroll'); renderChronicle(); });
    $('chron-extra').style.display = chronTab || inRun ? 'none' : '';
    const card = (num, t, sub, x, cls = '') => `<details class="scroll ${cls}"><summary>${num}<span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></summary>${x}</details>`;
    const lock = (n, t) => `<div class="scroll locked"><span class="num">${n}</span>${esc(t)}</div>`;
    let html = '', cnt = '';
    if (chronTab === 0) {
      cnt = Save.lore + ' / ' + LORE.scrolls.length;
      html = LORE.scrolls.map((sc, i) => i < Save.lore ? card(`<span class="num">${i + 1}</span>`, L(sc.t), '', `<p>${esc(L(sc.x))}</p>`) : lock(i + 1, T('scroll_locked'))).join('')
        + `<div class="group">${esc(T('hidden_scrolls'))}</div>`
        + LORE.secrets.map((sc, i) => i < (Save.secretLore || 0) ? card('<span class="num">✦</span>', L(sc.t), '', `<p>${esc(L(sc.x))}</p>`, 'secret') : lock('?', T('hidden_scroll_locked'))).join('');
    } else if (chronTab === 1) {
      const keys = []; for (let i = 0; i < 10; i++) keys.push(MINI_DEFS[i].k, BOSS_ORDER[i]);
      cnt = keys.filter(beastKnown).length + ' / ' + keys.length;
      html = keys.map(k => {
        const b = LORE.bestiary[k], i = BOSS_ORDER.indexOf(k), def = i >= 0 ? BOSS_DEFS[k] : MINI_DEFS.find(m => m.k === k), q = i >= 0 ? LORE.bossIntro[i] : b.q, f = beastFloor(k);
        return beastKnown(k) ? card(`<canvas class="mug" width="96" height="96" data-k="${k}"></canvas>`, L(def.name), L(b.r) + ' · ' + T('floor', f), `<p class="q">${esc(L(q))}</p><p>${esc(L(b.x))}</p>`, 'beast') : lock(f, T('beast_locked', f));
      }).join('');
    } else if (chronTab === 2) {
      cnt = HERO_IDS.filter(h => Save.heroes[h]).length + ' / ' + HERO_IDS.length;
      html = HERO_IDS.map((h, i) => { const s = LORE.heroes[h]; return Save.heroes[h] ? card(`<span class="num">${i + 1}</span>`, L(s.r), '', `<p>${esc(L(s.x))}</p>`) : lock(i + 1, T('hero_story_locked')); }).join('');
    } else {
      const ids = Object.keys(LORE.places); cnt = ids.filter(b => Save.biomes[b]).length + ' / ' + ids.length;
      html = ids.map((b, i) => { const bm = BIOMES.find(x => x.id === b); return Save.biomes[b] ? card(`<span class="num">${i + 1}</span>`, L(bm.name), L(LORE.zones[i]), `<p>${esc(L(LORE.places[b]))}</p>`) : lock(i + 1, T('place_locked', i * 10 + 1)); }).join('');
    }
    $('lore-count').textContent = cnt; $('scroll-list').innerHTML = html;
    $('scroll-list').querySelectorAll('.mug').forEach(c => { const f = ART_META.bosses['boss.' + c.dataset.k][0], im = ART.img.bosses, g = c.getContext('2d'); if (!im) return; const k = Math.min(92 / f[2], 92 / f[3]); g.imageSmoothingQuality = 'high'; g.drawImage(im, f[0], f[1], f[2], f[3], 48 - f[2] * k / 2, 48 - f[3] * k / 2, f[2] * k, f[3] * k); });
  }
  function showPrologue(then) {
    prologueThen = then;
    $('prologue-text').innerHTML = LORE.prologue.map((p, i) => `<p style="animation-delay:${0.3 + i * 0.9}s">${esc(L(p))}</p>`).join('');
    $('btn-descend').textContent = then ? T('descend') : T('back');
    $('btn-descend').style.animationDelay = (0.3 + LORE.prologue.length * 0.9) + 's';
    show('prologue');
  }

  function renderRecords() {
    const s = Save.stats;
    const rows = [
      [T('r_floor'), s.bestFloor || '—'], [T('r_level'), s.bestLevel || '—'], [T('r_runs'), s.runs],
      [T('r_kills'), s.kills], [T('r_bosses'), s.bosses], [T('r_items'), s.items], [T('r_scrolls'), Save.lore + ' / ' + LORE.scrolls.length],
      [T('r_souls'), s.totalSouls], [T('r_time'), fmtTime(s.playTime)],
    ];
    $('records-list').innerHTML = rows.map(([k, v]) => `<div class="rec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
    $('depth-meter').style.setProperty('--d', Math.min(100, Math.max(1, s.bestFloor) * 4) + '%');
    $('depth-val').textContent = s.bestFloor ? T('floor', s.bestFloor) : T('never_descended');
  }

  // ---------- Налаштування ----------
  function renderSettings() {
    const st = Save.settings;
    $('set-music').value = Math.round(st.music * 100); $('set-music-v').textContent = Math.round(st.music * 100) + '%';
    $('set-sfx').value = Math.round(st.sfx * 100); $('set-sfx-v').textContent = Math.round(st.sfx * 100) + '%';
    for (const k of ['vibration', 'shake', 'dmgNumbers', 'fps']) $('set-' + k).classList.toggle('on', !!st[k]);
    document.querySelectorAll('[data-seg]').forEach(b => b.classList.toggle('on', (b.dataset.seg === 'lang' ? LANG : st[b.dataset.seg]) === b.dataset.val));
  }
  function bindSettings() {
    $('set-music').addEventListener('input', e => { Save.settings.music = e.target.value / 100; $('set-music-v').textContent = e.target.value + '%'; Sound.setVolume(); persist(); });
    $('set-sfx').addEventListener('input', e => { Save.settings.sfx = e.target.value / 100; $('set-sfx-v').textContent = e.target.value + '%'; Sound.setVolume(); persist(); });
    $('set-sfx').addEventListener('change', () => Sound.play('coin'));
    for (const k of ['vibration', 'shake', 'dmgNumbers', 'fps']) $('set-' + k).addEventListener('click', () => {
      Save.settings[k] = !Save.settings[k]; persist(); Sound.play('click'); renderSettings(); if (k === 'vibration' && Save.settings.vibration) vibrate(60);
    });
    document.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => {
      Save.settings[b.dataset.seg] = b.dataset.val; persist(); Sound.play('click');
      if (b.dataset.seg === 'lang') { setLang(b.dataset.val); applyI18n(); }
      renderSettings(); layoutJoystick();
    }));
    $('btn-reset').addEventListener('click', () => confirmBox(T('reset_q'), T('reset_t'), () => { resetSave(); toast(T('reset_done'), '#ff9a9a'); show('settings'); }));
    $('btn-set-back').addEventListener('click', () => { Sound.play('click'); show(settingsBack === 'pause' ? 'pause' : 'menu'); });
  }

  function note(title, text) {
    $('cf-title').textContent = title; $('cf-text').textContent = text;
    $('cf-no').style.display = 'none'; $('cf-yes').textContent = 'OK'; $('confirm').classList.add('on');
    $('cf-yes').onclick = () => { $('confirm').classList.remove('on'); $('cf-no').style.display = ''; $('cf-yes').textContent = T('yes'); Sound.play('click'); };
  }
  function confirmBox(title, text, onYes) {
    $('cf-title').textContent = title; $('cf-text').textContent = text;
    $('confirm').classList.add('on');
    $('cf-yes').onclick = () => { $('confirm').classList.remove('on'); Sound.play('click'); onYes(); };
    $('cf-no').onclick = () => { $('confirm').classList.remove('on'); Sound.play('click'); };
  }

  // ---------- Гра ----------
  function enterGame() { hideAll(); $('hud').classList.remove('hidden'); updateHud(); }
  function leaveGame() { $('hud').classList.add('hidden'); setBoss(null); setAction(null); }

  function pause() {
    if (G.state !== 'play') return;
    G.state = 'pause'; Sound.play('click'); saveRun(); show('pause');
  }
  function resume() { hideAll(); G.state = 'play'; Sound.play('click'); input.jx = input.jy = 0; updateHud(); }
  function statRows() {
    const w = WEAPONS[P.wtype];
    return [
      [T('s_dmg'), Math.round(playerDamage())], [T('s_aps'), (P.rateMul * w.rate / P.baseRate * (P.buffs.haste > 0 ? 1.4 : 1)).toFixed(1)], [T('s_proj'), P.projectiles + w.proj],
      [T('s_crit'), Math.round(P.crit * 100) + '%'], [T('s_armor'), Math.round(P.armor)], [T('s_hp'), Math.round(P.maxHp)],
    ];
  }
  function renderPause() {
    if (!P) return;
    $('pause-info').innerHTML = T('pause_info', R.floor, P.level, fmtTime(R.time), R.kills);
    $('pause-bag').textContent = P.bag.length ? P.bag.length + '/12' + (P.newItems ? ' · ' + T('new_n', P.newItems) : '') : '';
    const ps = Object.entries(P.perks);
    $('pause-perks').innerHTML = ps.length ? ps.map(([id, n]) => {
      const pk = PERKS.find(p => p.id === id);
      return `<div class="perk-chip" style="--c:${RARITY[pk.rar].c}"><span class="ic">${pk.icon}${VS}</span>${esc(L(pk.name))}${n > 1 ? ' <b>×' + n + '</b>' : ''}</div>`;
    }).join('') : `<p class="muted">${esc(T('no_skills'))}</p>`;
    $('pause-stats').innerHTML = statRows().map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  }

  // ---------- Спорядження ----------
  function slotTile(slot) {
    const it = P.gear[slot];
    const el = document.createElement('button'); el.className = 'slot' + (it ? '' : ' empty') + (itemSel && itemSel.where === 'eq' && itemSel.slot === slot ? ' sel' : '');
    if (it) { el.style.setProperty('--c', itemColor(it)); el.appendChild(iconEl(it, 52)); }
    else { const e = document.createElement('i'); e.className = 'ico empty-ico'; el.appendChild(e); }
    const lb = document.createElement('span'); lb.textContent = it ? itemName(it) : L(SLOT_NAMES[slot]); el.appendChild(lb);
    el.onclick = () => { if (!it) return; itemSel = { where: 'eq', slot }; Sound.play('click'); renderGear(); };
    return el;
  }
  function renderGear() {
    if (!P) return;
    P.newItems = 0;
    $('gear-coins').textContent = R.coins;
    const l = $('slots-l'), r = $('slots-r'); l.innerHTML = ''; r.innerHTML = '';
    l.append(slotTile('head'), slotTile('body'), slotTile('hands')); r.append(slotTile('weapon'), slotTile('legs'), slotTile('jewel'));
    const doll = $('doll'); doll.innerHTML = ''; doll.appendChild(heroPreview(P.hero, P.look, 170));
    $('gear-stats').innerHTML = statRows().map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
    // прогрес наборів
    const sc = setCounts(P);
    $('set-info').innerHTML = Object.keys(sc).length ? Object.entries(sc).map(([si, n]) => {
      const sd = SETS[P.hero][si];
      const tiers = sd.bonus.map((b, k) => `<li class="${n >= (k + 1) * 2 ? 'on' : ''}"><b>${(k + 1) * 2}</b> ${Object.entries(b).map(([st, v]) => esc(L(STATS[st].n)) + ' ' + esc(STATS[st].fmt(v))).join(', ')}</li>`).join('');
      return `<div class="setbox" style="--c:${sd.col}"><h4>«${esc(L(sd.n))}» <small>${n}/6</small></h4><ul>${tiers}</ul></div>`;
    }).join('') : '';
    $('bag-count').textContent = P.bag.length + '/16';
    const g = $('bag-grid'); g.innerHTML = '';
    if (!P.bag.length) g.innerHTML = `<p class="muted">${esc(T('bag_empty'))}</p>`;
    P.bag.forEach((it, i) => {
      const el = document.createElement('button'); el.className = 'bagit' + (itemSel && itemSel.where === 'bag' && itemSel.i === i ? ' sel' : '') + (it.set ? ' setit' : '');
      el.style.setProperty('--c', itemColor(it)); el.appendChild(iconEl(it, 56));
      const cur = P.gear[it.slot];
      if (!cur || gearScore(it) > gearScore(cur)) { const up = document.createElement('i'); up.className = 'up'; up.textContent = '▲'; el.appendChild(up); }
      el.onclick = () => { itemSel = { where: 'bag', i }; Sound.play('click'); renderGear(); };
      g.appendChild(el);
    });
    renderItemSheet();
  }
  // груба оцінка, щоб підсвітити покращення
  function gearScore(it) {
    let s = it.tier * 12 + (it.set ? 30 : 0); const w = { dmg: 100, rate: 90, crit: 80, critdmg: 25, hp: 1, armor: 6, regen: 10, speed: 40, magnet: 10, xp: 30, coins: 20, leech: 300, burn: 40, frost: 40 };
    for (const [k, v] of Object.entries(it.stats)) s += (w[k] || 0) * v;
    if (it.slot === 'weapon') s += it.power * 60;
    return s;
  }
  function renderItemSheet() {
    const box = $('item-sheet');
    let it = null;
    if (itemSel && itemSel.where === 'bag') it = P.bag[itemSel.i];
    if (itemSel && itemSel.where === 'eq') it = P.gear[itemSel.slot];
    if (!it) { box.classList.remove('on'); box.innerHTML = ''; $('bag-grid').style.paddingBottom = '24px'; return; }
    const cur = itemSel.where === 'bag' ? P.gear[it.slot] : null;
    const rc = itemColor(it);
    let html = `<button class="sheet-x" aria-label="Close">×</button><div class="is-head" style="--c:${rc}"><div class="is-ic"></div><div><h3 style="color:${rc}">${esc(itemName(it))}</h3>
      <p class="muted">${esc(itemSub(it))} · ${esc(T('ilvl', it.lvl))}</p></div></div>`;
    if (it.set) { const sd = setDef(it); html += `<p class="winfo" style="color:${sd.col}">${esc(T('set_hint'))}</p>`; }
    const lines = itemLines(it), curMap = cur ? Object.fromEntries(itemLines(cur)) : {};
    html += `<div class="is-stats">${lines.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b>${cur ? cmp(v, curMap[k]) : ''}</div>`).join('')}`;
    if (cur) for (const [k, v] of itemLines(cur)) if (!lines.some(l => l[0] === k)) html += `<div class="lost"><span>${esc(k)}</span><b>—</b><em class="dn">${esc(v)}</em></div>`;
    html += `</div>`;
    if (cur) html += `<p class="muted">${esc(T('equipped_now', itemName(cur)))}</p>`;
    box.innerHTML = html;
    box.querySelector('.is-ic').appendChild(iconEl(it, 64));
    box.querySelector('.sheet-x').onclick = () => { itemSel = null; renderGear(); };
    if (itemSel.where === 'bag') {
      const row = document.createElement('div'); row.className = 'row2';
      const eq = document.createElement('button'); eq.className = 'btn primary'; eq.textContent = T('equip');
      eq.onclick = () => {
        const i = itemSel.i, old = P.gear[it.slot];
        P.gear[it.slot] = it; if (old) P.bag[i] = old; else P.bag.splice(i, 1);
        applyGear(P); checkArmed(); Sound.play('equip'); vibrate(15); itemSel = null; renderGear();
      };
      const sv = document.createElement('button'); sv.className = 'btn';
      sv.innerHTML = `${esc(T('salvage'))} · +${itemValue(it)} <span class="coin-i"></span>`;
      sv.onclick = () => { P.bag.splice(itemSel.i, 1); R.coins += itemValue(it); Sound.play('coin'); itemSel = null; renderGear(); };
      row.append(eq, sv); box.appendChild(row);
    } else if (it.slot !== 'weapon' && it.slot !== 'body') {
      const un = document.createElement('button'); un.className = 'btn';
      un.textContent = T('unequip');
      un.onclick = () => {
        if (P.bag.length >= 16) { toast(T('bag_full_short'), '#ff7a7a', 1400); return; }
        P.bag.push(it); P.gear[it.slot] = null; applyGear(P); Sound.play('equip', { r: 0.85 }); itemSel = null; renderGear();
      };
      box.appendChild(un);
    }
    box.classList.add('on');
    // сумка піднімається над карткою предмета, щоб її можна було догорнути до кінця
    const h = box.offsetHeight; $('bag-grid').style.paddingBottom = (h + 20) + 'px';
    const sel = document.querySelector('#scr-gear .bagit.sel, #scr-gear .slot.sel');
    if (sel) { const over = sel.getBoundingClientRect().bottom - (innerHeight - h - 12); if (over > 0) $('scr-gear').scrollTop += over; }
  }
  function cmp(v, old) {
    if (old === undefined) return `<em class="up">${esc(T('new_stat'))}</em>`;
    const a = parseFloat(String(v).replace(/[^\d.\-]/g, '')), b = parseFloat(String(old).replace(/[^\d.\-]/g, ''));
    if (isNaN(a) || isNaN(b) || Math.abs(a - b) < 0.005) return '';
    return `<em class="${a > b ? 'up' : 'dn'}">${a > b ? '▲' : '▼'} ${esc(old)}</em>`;
  }

  function openChoice(title, perks, src) {
    if (!perks.length) { toast(T('all_perks'), '#c9b8ff'); return; }
    G.state = 'choice'; choiceSrc = src;
    $('choice-title').textContent = title;
    $('choice-sub').textContent = src === 0 ? T('pick_skill') : T('pick_gift');
    const box = $('choice-cards'); box.innerHTML = '';
    perks.forEach((pk, i) => {
      const n = P.perks[pk.id] || 0, rar = RARITY[pk.rar];
      const c = document.createElement('button'); c.className = 'pcard'; c.style.setProperty('--c', rar.c); c.style.animationDelay = (i * 0.07) + 's';
      c.innerHTML = `<span class="ic">${pk.icon}${VS}</span><span class="tx"><span class="rar">${esc(L(rar.n))}${pk.max > 1 ? ` · ${n}/${pk.max}` : ''}</span><b>${esc(L(pk.name))}</b><span class="ds">${esc(L(pk.desc))}</span></span>`;
      c.onclick = () => { applyPerk(pk); closeChoice(); };
      box.appendChild(c);
    });
    const rr = $('btn-reroll');
    rr.textContent = T('reroll', P.rerolls);
    rr.disabled = P.rerolls <= 0;
    show('choice');
  }
  function closeChoice() { hideAll(); G.state = 'play'; input.jx = input.jy = 0; updateHud(); }
  function reroll() {
    if (P.rerolls <= 0) return;
    P.rerolls--; Sound.play('click');
    openChoice($('choice-title').textContent, rollPerks(3, choiceSrc === 0 ? 0 : 2), choiceSrc);
  }

  // ---------- Лотерея навичок перед головним босом ----------
  let lot = null;
  const lotCost = () => Math.round((25 + R.floor * 5) * (lot.paid ? 1.8 : 1));
  function openLottery(n, then) {
    G.state = 'lotto'; input.jx = input.jy = 0; input.dash = false; G.fade = 0; G.fadeDir = 0;
    lot = { n, then, spins: 0, paid: 0, busy: false };
    const def = bossFor(n);
    $('lot-boss').innerHTML = `${esc(T('lot_before'))} <b style="color:${def.col}">${esc(L(def.name))}</b>`;
    $('lot-strip').innerHTML = lotTiles(rollStrip(12)); $('lot-strip').style.transition = 'none'; $('lot-strip').style.transform = 'translateX(0)';
    $('lot-res').className = ''; $('lot-res').innerHTML = `<p>${esc(T('lot_hint'))}</p>`; $('lot-got').innerHTML = '';
    lotButtons(); show('lotto'); Sound.play('shrine', { v: 0.7 });
  }
  const rollStrip = k => Array.from({ length: k }, () => rollPerks(1, 1.2)[0]).filter(Boolean);
  const lotTiles = a => a.map(pk => `<div class="lt" style="--c:${RARITY[pk.rar].c}"><span class="ic">${pk.icon}${VS}</span><b>${esc(L(pk.name))}</b></div>`).join('');
  function lotButtons() {
    const s = $('btn-spin'), left = 3 - lot.spins, c = lotCost();
    s.disabled = lot.busy || left <= 0 || (lot.spins > 0 && R.coins < c);
    s.querySelector('span').innerHTML = lot.spins === 0 ? esc(T('lot_spin')) : left > 0 ? `${esc(T('lot_again'))}<small>${c} <i class="coin-i"></i> · ${esc(T('lot_have', R.coins))}</small>` : esc(T('lot_done'));
    $('btn-fight').classList.toggle('hidden', lot.spins === 0); $('btn-fight').disabled = lot.busy;
  }
  function spinLottery() {
    if (!lot || lot.busy || lot.spins >= 3) return;
    if (lot.spins > 0) { const c = lotCost(); if (R.coins < c) { Sound.play('deny'); return; } R.coins -= c; lot.paid++; }
    const win = rollPerks(1, 3 + luck() * 0.4)[0];
    if (!win) { lot.spins = 3; $('lot-res').innerHTML = `<p>${esc(T('all_perks'))}</p>`; R.lotto = lot.n; lotButtons(); return; }
    lot.spins++; lot.busy = true;
    // приз зараховуємо одразу: якщо гру закриють посеред обертання, навичка не пропаде
    applyPerk(win); R.lotto = lot.n; saveRun(); lotButtons();
    const strip = $('lot-strip'), tiles = rollStrip(34), at = 29; while (tiles.length < 34) tiles.push(win); tiles[at] = win;
    strip.innerHTML = lotTiles(tiles); strip.style.transition = 'none'; strip.style.transform = 'translateX(0)'; $('lot-res').className = ''; $('lot-res').innerHTML = '<p>…</p>';
    void strip.offsetWidth;
    const w = strip.children[1].offsetLeft - strip.children[0].offsetLeft, view = $('lot-win').clientWidth, x0 = strip.children[0].offsetLeft, tw = strip.children[0].offsetWidth;
    const end = x0 + at * w + tw / 2 - view / 2 + rand(-0.32, 0.32) * tw, dur = 4200, t0 = performance.now(), L0 = lot; let last = -1;
    const tick = now => {
      if (lot !== L0) return;
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3.4), x = end * e, i = Math.floor((x + view / 2 - x0) / w);
      strip.style.transform = `translateX(${-x}px)`;
      if (i !== last) { last = i; Sound.play('click', { v: 0.55, r: 0.9 + k * 0.5 }); $('lot-ptr').classList.remove('hit'); void $('lot-ptr').offsetWidth; $('lot-ptr').classList.add('hit'); }
      if (k < 1) requestAnimationFrame(tick); else lotResult(win, strip.children[at]);
    };
    requestAnimationFrame(tick);
  }
  function lotResult(pk, tile) {
    const rar = RARITY[pk.rar]; tile.classList.add('win'); lot.busy = false;
    $('lot-res').className = 'win r' + pk.rar; $('lot-res').style.setProperty('--c', rar.c);
    $('lot-res').innerHTML = `<small>${esc(L(rar.n))}</small><b>${esc(L(pk.name))}</b><p>${esc(L(pk.desc))}</p>`;
    $('lot-got').innerHTML += `<div class="perk-chip" style="--c:${rar.c}"><span class="ic">${pk.icon}${VS}</span>${esc(L(pk.name))}</div>`;
    Sound.play('level'); if (pk.rar >= 2) Sound.play(pk.rar === 3 ? 'revive' : 'set_item'); vibrate(pk.rar >= 2 ? 160 : 40);
    lotButtons();
  }
  function endLottery() {
    if (!lot || lot.busy || !lot.spins) return; const f = lot.then; lot = null;
    Sound.play('bell'); hideAll(); G.state = 'play'; input.jx = input.jy = 0; saveRun(); updateHud(); f();
  }

  function showDeath(r) {
    leaveGame();
    $('death-title').textContent = r.gaveUp ? T('left_abyss') : T('abyss_took');
    const rows = [[T('d_floor'), r.floor], [T('d_level'), r.level], [T('d_kills'), r.kills], [T('d_time'), fmtTime(r.time)], [T('d_items'), r.items], [T('d_souls'), r.souls], [T('d_bonus'), '+' + r.bonus]];
    $('death-stats').innerHTML = rows.map(([k, v]) => `<div class="rec"><span>${esc(k)}</span><b>${v}</b></div>`).join('');
    $('death-souls').textContent = '+' + r.earned;
    show('death');
  }

  // ---------- HUD ----------
  let lastBuffKey = '';
  function updateHud() {
    if (!P) return;
    const hpK = Math.max(0, P.hp / P.maxHp);
    $('hp-fill').style.width = (hpK * 100) + '%';
    $('hp-txt').textContent = Math.ceil(Math.max(0, P.hp)) + ' / ' + Math.round(P.maxHp);
    $('xp-fill').style.width = Math.min(100, P.xp / xpNeed(P.level) * 100) + '%';
    $('lvl-txt').textContent = T('lvl_short', P.level);
    const fl = T('floor', R.floor).toUpperCase() + ': ' + (M ? L(M.biome.name).toUpperCase() : '');
    if ($('floor-lbl').textContent !== fl) $('floor-lbl').textContent = fl;
    const pi = 'v2/por_' + P.hero + '.webp'; if ($('hud-por').dataset.h !== P.hero) { $('hud-por').dataset.h = P.hero; $('hud-por').style.backgroundImage = `url(${pi})`; $('hud-name').textContent = L(HEROES[P.hero].name); $('btn-dash').style.setProperty('--ic', `url(v2/ui.webp)`); $('dash-ic').style.cssText = uiIconStyle(DASH_ICON[P.hero], 46); }
    const tm = fmtTime(R.ft || 0); if ($('timer-v').textContent !== tm) $('timer-v').textContent = tm;
    { const bt = Save.bestT && Save.bestT[R.floor], s = bt ? T('best_t', fmtTime(bt)) : ''; if ($('timer-b').textContent !== s) $('timer-b').textContent = s; $('timer').classList.toggle('late', !!bt && R.ft > bt); }
    $('coins').textContent = R.coins; $('souls-run').textContent = R.souls;
    const dk = P.dashCd > 0 ? 1 - P.dashCd / (2.4 * P.dashCdMul) : 1;
    $('btn-dash').style.setProperty('--k', (dk * 360) + 'deg');
    $('btn-dash').classList.toggle('ready', dk >= 1);
    const badge = $('bag-badge');
    badge.classList.toggle('hidden', !P.newItems); badge.textContent = P.newItems;
    const combo = $('combo');
    if (R.combo >= 5) { combo.textContent = T('combo', R.combo); combo.classList.add('on'); } else combo.classList.remove('on');
    const bk = LANG + Object.keys(P.buffs).map(k => k + (k === 'shield' ? P.shield : Math.ceil(P.buffs[k]))).join(',');
    if (bk !== lastBuffKey) {
      lastBuffKey = bk;
      $('buffs').innerHTML = Object.keys(P.buffs).map(k => `<span class="buff" style="--c:${BUFFS[k].col}">${esc(L(BUFFS[k].n))} ${k === 'shield' ? '×' + P.shield : Math.ceil(P.buffs[k]) + T('sec')}</span>`).join('');
    }
    const b = E.find(e => e.boss && !e.dead && e.aggro);
    if (b) $('boss-fill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  }
  function setBoss(e) {
    $('boss-bar').classList.toggle('hidden', !e);
    if (e) { $('boss-name').textContent = L(e.name); $('boss-fill').style.width = '100%'; }
  }
  let actVisible = false;
  function setAction(txt) {
    const b = $('btn-act');
    if (!txt) { if (actVisible) { b.classList.add('hidden'); actVisible = false; } return; }
    if (b.textContent !== txt) b.textContent = txt;
    if (!actVisible) { b.classList.remove('hidden'); actVisible = true; }
  }
  function drawMinimap() {
    const c = $('minimap'), g = c.getContext('2d'), k = c.width / MW;
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = 'rgba(8,5,14,0.75)'; g.fillRect(0, 0, c.width, c.height);
    const mc = { 1: lighten(M.biome.floor.a, 0.35), 2: M.biome.hazard && M.biome.hazard.kind === 'blood' ? '#8a1a28' : M.biome.hazard && M.biome.hazard.kind === 'quicksand' ? '#8a7040' : '#2a6a9a', 3: '#e0501a', 4: '#05030a' };
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const v = M.t[j * MW + i]; if (explored[j * MW + i] && v) { g.fillStyle = mc[v]; g.fillRect(i * k, j * k, k, k); } }
    const dot = (x, y, col, r) => { g.fillStyle = col; g.fillRect(x / TILE * k - r / 2, y / TILE * k - r / 2, r, r); };
    const ex = (x, y) => explored[Math.floor(y / TILE) * MW + Math.floor(x / TILE)];
    if (ex(M.stairs.x, M.stairs.y)) dot(M.stairs.x, M.stairs.y, M.stairsOpen ? '#b07aff' : '#5a2030', 5);
    if (M.shrine && !M.shrine.used && ex(M.shrine.x, M.shrine.y)) dot(M.shrine.x, M.shrine.y, '#e8c8ff', 4);
    if (M.scroll && !M.scroll.taken && ex(M.scroll.x, M.scroll.y)) dot(M.scroll.x, M.scroll.y, '#f2d27a', 4);
    for (const ch of M.chests) if (!ch.open && !ch.hidden && ex(ch.x, ch.y)) dot(ch.x, ch.y, '#ffd23f', 4);
    for (const e of E) if (!e.dead && e.aggro) dot(e.x, e.y, e.boss ? '#ff3a5a' : '#c0304a', e.boss ? 5 : 2);
    dot(P.x, P.y, '#ffffff', 4);
  }

  function hurtFlash() { const f = $('hurt'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

  function toast(text, col = '#fff', ms = 2200) {
    const t = document.createElement('div'); t.className = 'toast'; t.style.setProperty('--c', col); t.textContent = text;
    $('toasts').appendChild(t);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
    setTimeout(() => t.classList.add('out'), ms - 300);
    setTimeout(() => t.remove(), ms);
  }
  function clearToasts() { $('toasts').innerHTML = ''; }
  function achToast(a) {
    const t = document.createElement('div'); t.className = 'ach-toast';
    t.innerHTML = `<span class="trophy">★</span><span><small>${esc(T('ach_unlocked'))}</small><b>${esc(L(a.n))}</b><em>+${a.r} <span class="soul-i"></span></em></span>`;
    document.body.appendChild(t); vibrate(40);
    setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3600);
  }
  function renderAch() {
    const done = ACH.filter(a => Save.ach[a.id]).length;
    $('ach-count').textContent = done + ' / ' + ACH.length;
    $('ach-list').innerHTML = ACH.map(a => {
      const ok = !!Save.ach[a.id]; let prog = '';
      if (a.secret && !ok) return `<div class="ach secret"><span class="trophy">?</span><div><b>${esc(T('secret_ach'))}</b><p>${esc(T('secret_desc'))}</p></div><em>+? <span class="soul-i"></span></em></div>`;
      if (!ok && a.goal) { const [v, g] = a.goal(); prog = `<div class="prog"><i style="width:${Math.min(100, v / g * 100)}%"></i></div><small>${Math.min(v, g)} / ${g}</small>`; }
      return `<div class="ach${ok ? ' ok' : ''}"><span class="trophy">${ok ? '★' : '☆'}</span><div><b>${esc(L(a.n))}</b><p>${esc(L(a.d))}</p>${prog}</div><em>+${a.r} <span class="soul-i"></span></em></div>`;
    }).join('');
  }
  function showVictory() {
    leaveGame();
    const lines = (Save.secretLore || 0) >= LORE.secrets.length ? [...LORE.ending, ...LORE.trueEnding] : LORE.ending;
    $('victory-text').innerHTML = lines.map((p, i) => `<p style="animation-delay:${0.3 + i * 1.1}s">${esc(L(p))}</p>`).join('');
    show('victory');
  }

  function floorBanner(n, sub, boss, quote) {
    const b = $('banner');
    b.className = boss ? 'boss' : '';
    $('banner-t').textContent = boss ? T('lair') : T('floor', n);
    $('banner-s').textContent = sub;
    $('banner-q').textContent = quote || '';
    void b.offsetWidth; b.classList.add('go');
  }

  // ---------- Керування ----------
  const joy = { id: null, bx: 0, by: 0, r: 56 };
  function layoutJoystick() {
    const base = $('joy-base');
    if (Save.settings.joystick === 'fixed') { base.classList.add('fixed'); base.style.left = ''; base.style.top = ''; }
    else base.classList.remove('fixed', 'act');
  }
  function bindInput() {
    const zone = $('touch');
    const knob = $('joy-knob'), base = $('joy-base');
    const setKnob = (dx, dy) => { knob.style.transform = `translate(${dx}px,${dy}px)`; };
    zone.addEventListener('pointerdown', e => {
      if (G.state !== 'play' || joy.id !== null) return;
      Sound.resume();
      joy.id = e.pointerId;
      if (Save.settings.joystick === 'fixed') {
        const r = base.getBoundingClientRect(); joy.bx = r.left + r.width / 2; joy.by = r.top + r.height / 2;
      } else {
        joy.bx = e.clientX; joy.by = e.clientY;
        base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px';
      }
      base.classList.add('act');
      move(e);
      try { zone.setPointerCapture(e.pointerId); } catch (_) { }
    });
    const move = e => {
      if (e.pointerId !== joy.id) return;
      let dx = e.clientX - joy.bx, dy = e.clientY - joy.by; const l = Math.hypot(dx, dy) || 1;
      const nx = dx / l, ny = dy / l;
      if (l > joy.r) {
        // плаваючий джойстик тягнеться за пальцем, фіксований просто впирається в край
        if (Save.settings.joystick !== 'fixed') {
          joy.bx = e.clientX - nx * joy.r; joy.by = e.clientY - ny * joy.r;
          const base = $('joy-base'); base.style.left = joy.bx + 'px'; base.style.top = joy.by + 'px';
        }
        dx = nx * joy.r; dy = ny * joy.r;
      }
      setKnob(dx, dy);
      const k = Math.min(1, l / joy.r), dz = 0.12;
      if (k < dz) { input.jx = input.jy = 0; }
      else { const kk = Math.min(1, (k - dz) / (0.7 - dz)); input.jx = nx * kk; input.jy = ny * kk; }
    };
    zone.addEventListener('pointermove', move);
    const end = e => {
      if (e.pointerId !== joy.id) return;
      joy.id = null; input.jx = input.jy = 0; setKnob(0, 0);
      if (Save.settings.joystick !== 'fixed') base.classList.remove('act');
    };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);

    $('btn-dash').addEventListener('pointerdown', e => { e.preventDefault(); input.dash = true; });
    $('btn-act').addEventListener('pointerdown', e => { e.preventDefault(); doAction(); });
    $('btn-pause').addEventListener('click', pause);
    $('btn-bag').addEventListener('click', () => { if (G.state !== 'play') return; pause(); itemSel = null; show('gear'); });
    $('btn-lore').addEventListener('click', () => { if (G.state !== 'play') return; pause(); chronBack = 'game'; show('chronicle'); });

    addEventListener('keydown', e => {
      input.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft') input.dash = true;
      if (e.code === 'KeyE') doAction();
      if (e.code === 'KeyI' && G.state === 'play') { pause(); show('gear'); }
      if (e.code === 'Escape') { if (G.state === 'play') pause(); else if (G.state === 'pause') resume(); }
    });
    addEventListener('keyup', e => { input.keys[e.code] = false; });
    addEventListener('blur', () => { input.keys = {}; });
  }

  function bindButtons() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (b) { Sound.play('click'); if (b.dataset.go === 'settings') settingsBack = 'menu'; if (b.dataset.go === 'chronicle') chronBack = 'menu'; show(b.dataset.go); }
    });
    const begin = () => { Sound.init(); Sound.resume(); Sound.play('click'); startRun(); };
    $('btn-play').addEventListener('click', () => {
      const go = () => { if (Save.introV !== 3) { Save.prologue = true; Save.introV = 3; persist(); Intro.play(() => begin()); } else begin(); };
      if (Save.run) confirmBox(T('new_run_q'), T('new_run_t'), go); else go();
    });
    $('btn-continue').addEventListener('click', () => { Sound.init(); Sound.resume(); Sound.play('click'); continueRun(); });
    $('btn-descend').addEventListener('click', () => { Sound.play('click'); const f = prologueThen; prologueThen = null; if (f) f(); else show('chronicle'); });
    $('btn-read-prologue').addEventListener('click', () => { Sound.play('click'); showPrologue(null); });
    $('btn-watch-intro').addEventListener('click', () => { Sound.play('click'); Intro.play(() => show('chronicle')); });
    $('btn-skip').addEventListener('click', () => { Sound.play('click'); Cine.stop(true); });
    $('btn-resume').addEventListener('click', resume);
    $('btn-gear').addEventListener('click', () => { Sound.play('click'); itemSel = null; show('gear'); });
    // зі спорядження — одразу в гру
    $('btn-gear-back').addEventListener('click', () => { itemSel = null; resume(); });
    $('btn-p-chron').addEventListener('click', () => { Sound.play('click'); chronBack = 'pause'; show('chronicle'); });
    $('btn-chron-back').addEventListener('click', leaveChronicle);
    $('btn-spin').addEventListener('click', spinLottery); $('btn-fight').addEventListener('click', endLottery);
    $('btn-exit').addEventListener('click', () => { Sound.play('click'); exitGame(); });
    $('mb-lang').addEventListener('click', () => { Save.settings.lang = LANG === 'en' ? 'uk' : 'en'; persist(); Sound.play('click'); setLang(Save.settings.lang); applyI18n(); renderMenu(); });
    $('mb-music').addEventListener('click', () => { mute('music', 0.6); Sound.play('click'); });
    $('mb-sound').addEventListener('click', () => { mute('sfx', 0.8); Sound.play('click'); });
    const nextTip = () => { menuTip++; const m = $('menu-msg'); m.classList.add('sw'); setTimeout(() => { m.textContent = L(LORE.menuTips[menuTip % LORE.menuTips.length]); m.classList.remove('sw'); }, 260); };
    $('menu-plate').addEventListener('click', () => { Sound.play('scroll', { v: 0.5 }); nextTip(); });
    setInterval(() => { if (current === 'menu' && !document.hidden) nextTip(); }, 7000);
    $('btn-p-settings').addEventListener('click', () => { settingsBack = 'pause'; Sound.play('click'); show('settings'); });
    $('btn-giveup').addEventListener('click', () => confirmBox(T('giveup_q'), T('giveup_t'), () => { hideAll(); finishRun(true); }));
    $('btn-reroll').addEventListener('click', reroll);
    $('btn-again').addEventListener('click', () => { Sound.play('click'); startRun(); });
    $('btn-d-tree').addEventListener('click', () => { Sound.play('click'); backToMenu(); show('tree'); });
    $('btn-d-menu').addEventListener('click', () => { Sound.play('click'); backToMenu(); });
    $('btn-deeper').addEventListener('click', () => { Sound.play('click'); hideAll(); $('hud').classList.remove('hidden'); M.stairsOpen = true; G.state = 'play'; });
    $('btn-victory-end').addEventListener('click', () => { Sound.play('click'); hideAll(); R.souls += 200; finishRun(false); });
  }

  function leaveChronicle() { if (chronBack === 'game') { chronBack = 'menu'; resume(); } else { Sound.play('click'); const b = chronBack; chronBack = 'menu'; show(b); } }
  function backToMenu() { Sound.amb(''); leaveGame(); clearToasts(); G.state = 'menu'; setupMenuScene(); show('menu'); }

  // Перемалювати поточний екран після зміни мови
  function refresh() { if (current) show(current); if (G.state === 'play' || G.state === 'pause') updateHud(); }

  // Кнопка «Назад» на Android
  function onBack() {
    if (Cine.playing) { Cine.stop(true); return true; }
    if ($('confirm').classList.contains('on')) { $('confirm').classList.remove('on'); return true; }
    if (G.state === 'play') { pause(); return true; }
    if (G.state === 'pause') {
      if (current === 'gear' && itemSel) { itemSel = null; renderGear(); }
      else if (current === 'chronicle') leaveChronicle();
      else if (current === 'settings') show('pause');
      else resume();
      return true;
    }
    if (G.state === 'choice' || G.state === 'victory' || G.state === 'lotto') return true;
    if (G.state === 'dead') { backToMenu(); return true; }
    if (G.state === 'menu' && current === 'tree' && treeSel) { treeSel = null; renderTree(); return true; }
    if (G.state === 'menu' && current && current !== 'menu') { show(current === 'prologue' && !prologueThen ? 'chronicle' : 'menu'); return true; }
    return false;
  }

  let bellTaps = 0, bellT = 0;
  function bindTitle() {
    const h = $('menu-title');
    h.addEventListener('click', () => {
      Sound.init(); Sound.resume();
      const now = performance.now(); if (now - bellT > 1500) bellTaps = 0; bellT = now; bellTaps++;
      Sound.play('bell'); vibrate(20);
      h.classList.remove('ring'); void h.offsetWidth; h.classList.add('ring');
      if (bellTaps === 7) {
        bellTaps = 0;
        if (!Save.ach.seven_bells) { unlockAch('seven_bells'); renderMenu(); }
        toast(T('seven_bells_msg'), '#ffd27a', 3600);
      }
    });
  }
  function init() { bindSettings(); bindInput(); bindButtons(); bindTitle(); layoutJoystick(); }

  return { init, show, hideAll, enterGame, leaveGame, pause, resume, openChoice, showDeath, updateHud, setBoss, setAction, drawMinimap,
    hurtFlash, toast, openLottery, spinLottery, endLottery, clearToasts, achToast, showVictory, note, floorBanner, onBack, backToMenu, renderPause, refresh, get current() { return current; } };
})();
