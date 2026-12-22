'use strict';
// ===== Запуск =====
(function boot() {
  cv = document.getElementById('cv');
  ctx = cv.getContext('2d', { alpha: false });
  loadSave();
  setLang(Save.settings.lang || detectLang());
  buildSprites();
  loadArt(() => { G.heroesReady = true; if (UI.artReady) UI.artReady(); });
  resize();
  addEventListener('resize', resize);
  UI.init();
  applyI18n();
  setupMenuScene();
  G.state = 'menu';
  UI.show('menu');
  requestAnimationFrame(frame);

  // заставка студії при запуску
  (function splash() {
    const box = document.getElementById('splash'), v = document.getElementById('splash-v');
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      box.classList.add('out'); setTimeout(() => { box.remove(); }, 600);
      try { v.pause(); } catch (e) { }
    };
    v.volume = Math.min(1, Save.settings.sfx + 0.2);
    v.addEventListener('ended', close); v.addEventListener('error', close);
    box.addEventListener('pointerdown', close);
    const p = v.play();
    if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(close); });
    setTimeout(close, 8000);
  })();

  // звук стартує після першого дотику (вимога браузерів)
  const unlock = () => { Sound.init(); Sound.resume(); Sound.music(G.state === 'play' && M && M.boss ? 'boss' : 'calm'); };
  addEventListener('pointerdown', unlock, { once: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Cine.pause(); if (G.state === 'play') UI.pause(); saveRun(); Sound.stopMusic(); persist(); Sound.suspend(); }
    else if (G.state !== 'boot') { Sound.resume(); Cine.resume(); Sound.music(M && M.boss && G.state !== 'menu' ? 'boss' : 'calm'); }
  });
  window.onAndroidBack = () => UI.onBack();
  window.onAndroidPause = () => { Cine.pause(); if (G.state === 'play') UI.pause(); saveRun(); persist(); Sound.suspend(); };
  window.onAndroidResume = () => { Sound.resume(); Cine.resume(); };
  addEventListener('contextmenu', e => e.preventDefault());

  // хуки для автотестів
  window.__bz = {
    G, get P() { return P; }, get R() { return R; }, get E() { return E; }, get M() { return M; },
    start: () => { startRun(); },
    sim(sec, dt = 1 / 60, bot = true) {
      let t = 0;
      while (t < sec) {
        if (bot && G.state === 'play') {
          // простий бот: йде до сходів, ухиляється ривком
          const tx = M.stairs.x - P.x, ty = M.stairs.y - P.y, l = Math.hypot(tx, ty) || 1;
          const fd = FF && (() => { const v = bfs(M.t, Math.floor(M.stairs.x / TILE), Math.floor(M.stairs.y / TILE), 200); return v; })();
          if (!this._sf || this._sfFloor !== R.floor) { this._sf = fd; this._sfFloor = R.floor; }
          const f = this._sf, ti = Math.floor(P.x / TILE), tj = Math.floor(P.y / TILE);
          let best = f[tj * MW + ti], bx = 0, by = 0;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = f[(tj + dy) * MW + ti + dx]; if (v >= 0 && v < best) { best = v; bx = dx; by = dy; } }
          if (bx || by) { const gx = (ti + bx + 0.5) * TILE - P.x, gy = (tj + by + 0.5) * TILE - P.y, gl = Math.hypot(gx, gy) || 1; input.jx = gx / gl; input.jy = gy / gl; }
          else { input.jx = tx / l; input.jy = ty / l; }
          if (Math.random() < 0.01) input.dash = true;
        }
        if (G.state === 'choice') { const c = document.querySelector('#choice-cards .pcard'); if (c) c.click(); }
        step(dt); t += dt;
      }
      input.jx = input.jy = 0;
    },
  };
})();
