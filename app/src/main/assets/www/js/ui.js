'use strict';
// ===== Інтерфейс: екрани, HUD, керування =====

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = s => { s = Math.floor(s); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };

const UI = (() => {
  let current = 'menu', settingsBack = 'menu', choiceSrc = 0, choiceList = [];

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'scr-' + id));
    current = id;
    if (id === 'menu') renderMenu();
    if (id === 'heroes') renderHeroes();
    if (id === 'altar') renderAltar();
    if (id === 'records') renderRecords();
    if (id === 'settings') renderSettings();
  }
  function hideAll() { document.querySelectorAll('.screen').forEach(s => s.classList.remove('on')); current = null; }

  // ---------- Меню ----------
  function renderMenu() {
    document.querySelectorAll('.souls-total').forEach(el => el.textContent = Save.souls);
    $('menu-hero').textContent = HEROES[Save.hero].name;
    const pv = $('menu-hero-pv'); pv.innerHTML = ''; pv.appendChild(spritePreview('hero_' + Save.hero, 5));
  }

  function renderHeroes() {
    const box = $('hero-list'); box.innerHTML = '';
    for (const [id, h] of Object.entries(HEROES)) {
      const owned = !!Save.heroes[id], sel = Save.hero === id;
      const card = document.createElement('div'); card.className = 'card hero' + (sel ? ' sel' : '');
      const pv = document.createElement('div'); pv.className = 'pv'; pv.appendChild(spritePreview('hero_' + id, 4));
      if (!owned) pv.classList.add('locked');
      const info = document.createElement('div'); info.className = 'info';
      info.innerHTML = `<h3>${esc(h.name)}</h3><p>${esc(h.desc)}</p><ul>${h.stats.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
      const btn = document.createElement('button'); btn.className = 'btn small' + (sel ? ' ghost' : owned ? '' : ' gold');
      if (sel) { btn.textContent = 'Обрано'; btn.disabled = true; }
      else if (owned) { btn.textContent = 'Обрати'; btn.onclick = () => { Save.hero = id; persist(); Sound.play('click'); renderHeroes(); }; }
      else {
        btn.innerHTML = `Відкрити · ${h.cost} <span class="soul-i"></span>`;
        if (Save.souls < h.cost) btn.classList.add('off');
        btn.onclick = () => {
          if (Save.souls < h.cost) { Sound.play('deny'); toast('Не вистачає душ', '#ff7a7a', 1400); return; }
          Save.souls -= h.cost; Save.heroes[id] = true; Save.hero = id; persist(); Sound.play('level'); renderHeroes();
        };
      }
      info.appendChild(btn);
      card.append(pv, info); box.appendChild(card);
    }
    document.querySelectorAll('.souls-total').forEach(el => el.textContent = Save.souls);
  }

  function renderAltar() {
    const box = $('altar-list'); box.innerHTML = '';
    for (const m of META) {
      const lvl = Save.meta[m.id] || 0, maxed = lvl >= m.max, cost = metaCost(m, lvl);
      const row = document.createElement('div'); row.className = 'card meta';
      const pips = Array.from({ length: m.max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('');
      row.innerHTML = `<div class="info"><h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p><div class="pips">${pips}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'btn small' + (maxed ? ' ghost' : ' gold');
      if (maxed) { btn.textContent = 'Макс.'; btn.disabled = true; }
      else {
        btn.innerHTML = `${cost} <span class="soul-i"></span>`;
        if (Save.souls < cost) btn.classList.add('off');
        btn.onclick = () => {
          if (Save.souls < cost) { Sound.play('deny'); toast('Не вистачає душ', '#ff7a7a', 1400); return; }
          Save.souls -= cost; Save.meta[m.id] = lvl + 1; persist(); Sound.play('pick'); renderAltar();
        };
      }
      row.appendChild(btn); box.appendChild(row);
    }
    document.querySelectorAll('.souls-total').forEach(el => el.textContent = Save.souls);
  }

  function renderRecords() {
    const s = Save.stats;
    const rows = [
      ['Найглибший поверх', s.bestFloor || '—'], ['Найвищий рівень', s.bestLevel || '—'], ['Забігів', s.runs],
      ['Ворогів знищено', s.kills], ['Босів переможено', s.bosses], ['Душ зібрано', s.totalSouls], ['Час у безодні', fmtTime(s.playTime)],
    ];
    $('records-list').innerHTML = rows.map(([k, v]) => `<div class="rec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
    const max = Math.max(1, s.bestFloor);
    $('depth-meter').style.setProperty('--d', Math.min(100, max * 4) + '%');
    $('depth-val').textContent = s.bestFloor ? 'Поверх ' + s.bestFloor : 'Ще не спускався';
  }

  // ---------- Налаштування ----------
  function renderSettings() {
    const st = Save.settings;
    $('set-music').value = Math.round(st.music * 100); $('set-music-v').textContent = Math.round(st.music * 100) + '%';
    $('set-sfx').value = Math.round(st.sfx * 100); $('set-sfx-v').textContent = Math.round(st.sfx * 100) + '%';
    for (const k of ['vibration', 'shake', 'dmgNumbers', 'fps']) $('set-' + k).classList.toggle('on', !!st[k]);
    document.querySelectorAll('[data-seg]').forEach(b => b.classList.toggle('on', st[b.dataset.seg] === b.dataset.val));
  }
  function bindSettings() {
    $('set-music').addEventListener('input', e => { Save.settings.music = e.target.value / 100; $('set-music-v').textContent = e.target.value + '%'; Sound.setVolume(); persist(); });
    $('set-sfx').addEventListener('input', e => { Save.settings.sfx = e.target.value / 100; $('set-sfx-v').textContent = e.target.value + '%'; Sound.setVolume(); persist(); });
    $('set-sfx').addEventListener('change', () => Sound.play('coin'));
    for (const k of ['vibration', 'shake', 'dmgNumbers', 'fps']) $('set-' + k).addEventListener('click', () => {
      Save.settings[k] = !Save.settings[k]; persist(); Sound.play('click'); renderSettings(); if (k === 'vibration' && Save.settings.vibration) vibrate(60);
    });
    document.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => {
      Save.settings[b.dataset.seg] = b.dataset.val; persist(); Sound.play('click'); renderSettings(); layoutJoystick();
    }));
    $('btn-reset').addEventListener('click', () => confirmBox('Скинути весь прогрес?', 'Душі, герої, покращення і рекорди буде видалено. Налаштування залишаться.', () => {
      resetSave(); toast('Прогрес скинуто', '#ff9a9a'); show('settings');
    }));
    $('btn-set-back').addEventListener('click', () => { Sound.play('click'); if (settingsBack === 'pause') { show('pause'); renderPause(); } else show('menu'); });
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
    G.state = 'pause'; Sound.play('click'); show('pause'); renderPause();
  }
  function resume() { hideAll(); G.state = 'play'; Sound.play('click'); input.jx = input.jy = 0; }
  function renderPause() {
    $('pause-info').innerHTML = `Поверх <b>${R.floor}</b> · Рівень <b>${P.level}</b> · ${fmtTime(R.time)} · <b>${R.kills}</b> вбивств`;
    const ps = Object.entries(P.perks);
    $('pause-perks').innerHTML = ps.length ? ps.map(([id, n]) => {
      const pk = PERKS.find(p => p.id === id);
      return `<div class="perk-chip" style="--c:${RARITY[pk.rar].c}"><span class="ic">${pk.icon}${VS}</span>${esc(pk.name)}${n > 1 ? ' <b>×' + n + '</b>' : ''}</div>`;
    }).join('') : '<p class="muted">Навичок ще немає. Набирай досвід, щоб їх отримати.</p>';
    const st = [
      ['Урон', Math.round(playerDamage())], ['Постріли/с', (P.rateMul / P.baseRate * (P.buffs.haste > 0 ? 1.4 : 1)).toFixed(1)], ['Снаряди', P.projectiles],
      ['Крит', Math.round(P.crit * 100) + '%'], ['Броня', P.armor], ['Швидкість', Math.round(P.speedMul * 100) + '%'],
    ];
    $('pause-stats').innerHTML = st.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  }

  function openChoice(title, perks, src) {
    if (!perks.length) { toast('Ти вже маєш усі навички', '#c9b8ff'); return; }
    G.state = 'choice'; choiceSrc = src; choiceList = perks;
    $('choice-title').textContent = title;
    $('choice-sub').textContent = src === 0 ? 'Обери навичку' : 'Обери дар';
    const box = $('choice-cards'); box.innerHTML = '';
    perks.forEach((pk, i) => {
      const n = P.perks[pk.id] || 0, rar = RARITY[pk.rar];
      const c = document.createElement('button'); c.className = 'pcard'; c.style.setProperty('--c', rar.c); c.style.animationDelay = (i * 0.07) + 's';
      c.innerHTML = `<span class="ic">${pk.icon}${VS}</span><span class="tx"><span class="rar">${rar.n}${pk.max > 1 ? ` · ${n}/${pk.max}` : ''}</span><b>${esc(pk.name)}</b><span class="ds">${esc(pk.desc)}</span></span>`;
      c.onclick = () => { applyPerk(pk); closeChoice(); };
      box.appendChild(c);
    });
    const rr = $('btn-reroll');
    rr.textContent = 'Переролл · ' + P.rerolls;
    rr.disabled = P.rerolls <= 0;
    show('choice');
  }
  function closeChoice() { hideAll(); G.state = 'play'; input.jx = input.jy = 0; updateHud(); }
  function reroll() {
    if (P.rerolls <= 0) return;
    P.rerolls--; Sound.play('click');
    openChoice($('choice-title').textContent, rollPerks(3, choiceSrc === 0 ? 0 : 2), choiceSrc);
  }

  function showDeath(r) {
    leaveGame();
    $('death-title').textContent = r.gaveUp ? 'Ти покинув безодню' : 'Безодня забрала тебе';
    const rows = [['Поверх', r.floor], ['Рівень', r.level], ['Вбивств', r.kills], ['Час', fmtTime(r.time)], ['Монет зібрано', r.coins], ['Душі з забігу', r.souls], ['Бонус глибини', '+' + r.bonus]];
    $('death-stats').innerHTML = rows.map(([k, v]) => `<div class="rec"><span>${k}</span><b>${v}</b></div>`).join('');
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
    $('lvl-txt').textContent = 'Рів. ' + P.level;
    $('coins').textContent = R.coins; $('souls-run').textContent = R.souls;
    $('floor-lbl').textContent = 'Поверх ' + R.floor;
    const dk = P.dashCd > 0 ? 1 - P.dashCd / (2.4 * P.dashCdMul) : 1;
    $('btn-dash').style.setProperty('--k', (dk * 360) + 'deg');
    $('btn-dash').classList.toggle('ready', dk >= 1);
    const combo = $('combo');
    if (R.combo >= 5) { combo.textContent = 'Серія ×' + R.combo; combo.classList.add('on'); } else combo.classList.remove('on');
    const bk = Object.keys(P.buffs).map(k => k + (k === 'shield' ? P.shield : Math.ceil(P.buffs[k]))).join(',');
    if (bk !== lastBuffKey) {
      lastBuffKey = bk;
      $('buffs').innerHTML = Object.keys(P.buffs).map(k => `<span class="buff" style="--c:${BUFFS[k].col}">${BUFFS[k].n} ${k === 'shield' ? '×' + P.shield : Math.ceil(P.buffs[k]) + 'с'}</span>`).join('');
    }
    const b = E.find(e => e.boss && !e.dead && e.aggro);
    if (b) $('boss-fill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
  }
  function setBoss(e) {
    $('boss-bar').classList.toggle('hidden', !e);
    if (e) { $('boss-name').textContent = e.name; $('boss-fill').style.width = '100%'; }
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
    g.fillStyle = '#5c4f78';
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) if (explored[j * MW + i] && M.t[j * MW + i]) g.fillRect(i * k, j * k, k, k);
    const dot = (x, y, col, r) => { g.fillStyle = col; g.fillRect(x / TILE * k - r / 2, y / TILE * k - r / 2, r, r); };
    const ex = (x, y) => explored[Math.floor(y / TILE) * MW + Math.floor(x / TILE)];
    if (ex(M.stairs.x, M.stairs.y)) dot(M.stairs.x, M.stairs.y, M.stairsOpen ? '#b07aff' : '#5a2030', 5);
    if (M.shrine && !M.shrine.used && ex(M.shrine.x, M.shrine.y)) dot(M.shrine.x, M.shrine.y, '#e8c8ff', 4);
    for (const ch of M.chests) if (!ch.open && ex(ch.x, ch.y)) dot(ch.x, ch.y, '#ffd23f', 4);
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

  function floorBanner(n, sub, boss) {
    const b = $('banner');
    b.className = boss ? 'boss' : '';
    $('banner-t').textContent = boss ? 'Лігво' : 'Поверх ' + n;
    $('banner-s').textContent = sub;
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
      let dx = e.clientX - joy.bx, dy = e.clientY - joy.by; const l = Math.hypot(dx, dy);
      if (l > joy.r) { dx = dx / l * joy.r; dy = dy / l * joy.r; }
      setKnob(dx, dy);
      const k = Math.min(1, l / joy.r); const dz = 0.12;
      if (k < dz) { input.jx = input.jy = 0; }
      else { const kk = (k - dz) / (1 - dz); input.jx = dx / (l || 1) * kk; input.jy = dy / (l || 1) * kk; }
    };
    zone.addEventListener('pointermove', move);
    const end = e => {
      if (e.pointerId !== joy.id) return;
      joy.id = null; input.jx = input.jy = 0; setKnob(0, 0);
      if (Save.settings.joystick !== 'fixed') base.classList.remove('act');
    };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);

    $('btn-dash').addEventListener('pointerdown', e => { e.preventDefault(); input.dash = true; });
    $('btn-act').addEventListener('pointerdown', e => { e.preventDefault(); useShrine(); });
    $('btn-pause').addEventListener('click', pause);

    addEventListener('keydown', e => {
      input.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft') input.dash = true;
      if (e.code === 'KeyE') useShrine();
      if (e.code === 'Escape') { if (G.state === 'play') pause(); else if (G.state === 'pause') resume(); }
    });
    addEventListener('keyup', e => { input.keys[e.code] = false; });
    addEventListener('blur', () => { input.keys = {}; });
  }

  function bindButtons() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (b) { Sound.play('click'); if (b.dataset.go === 'settings') settingsBack = 'menu'; show(b.dataset.go); }
    });
    $('btn-play').addEventListener('click', () => { Sound.init(); Sound.resume(); Sound.play('click'); startRun(); });
    $('btn-resume').addEventListener('click', resume);
    $('btn-p-settings').addEventListener('click', () => { settingsBack = 'pause'; Sound.play('click'); show('settings'); });
    $('btn-giveup').addEventListener('click', () => confirmBox('Завершити забіг?', 'Ти отримаєш душі, зібрані до цього моменту.', () => { hideAll(); finishRun(true); }));
    $('btn-reroll').addEventListener('click', reroll);
    $('btn-again').addEventListener('click', () => { Sound.play('click'); startRun(); });
    $('btn-d-altar').addEventListener('click', () => { Sound.play('click'); backToMenu(); show('altar'); });
    $('btn-d-menu').addEventListener('click', () => { Sound.play('click'); backToMenu(); });
  }

  function backToMenu() {
    leaveGame(); clearToasts(); G.state = 'menu'; setupMenuScene(); show('menu');
  }

  // Кнопка «Назад» на Android
  function onBack() {
    if ($('confirm').classList.contains('on')) { $('confirm').classList.remove('on'); return true; }
    if (G.state === 'play') { pause(); return true; }
    if (G.state === 'pause') { if (current === 'settings') { show('pause'); renderPause(); } else resume(); return true; }
    if (G.state === 'choice') return true;
    if (G.state === 'dead') { backToMenu(); return true; }
    if (G.state === 'menu' && current && current !== 'menu') { show('menu'); return true; }
    return false;
  }

  function init() { bindSettings(); bindInput(); bindButtons(); layoutJoystick(); }

  return { init, show, hideAll, enterGame, leaveGame, pause, resume, openChoice, showDeath, updateHud, setBoss, setAction, drawMinimap, hurtFlash, toast, clearToasts, floorBanner, onBack, backToMenu, renderPause };
})();
