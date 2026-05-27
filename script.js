/* ────────────────────────────────────────────
   A·Ho · Rect Ripple (directional fill + click ripple)
   モード（data-rr-mode）:
     "wipe"（既定）… 入った辺から矩形が方向性を持って満ち引き
     "grid"        … 小さな正方形群がカーソル起点にモザイク伝播で満ちる
   どちらも pointerdown で矩形リップルが弾ける。
   ──────────────────────────────────────────── */

(() => {
  // ポインタに最も近い辺（入口/出口）
  const nearestEdge = (btn, e) => {
    const r = btn.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width;
    const dy = (e.clientY - r.top) / r.height;
    const toL = dx, toR = 1 - dx, toT = dy, toB = 1 - dy;
    const m = Math.min(toL, toR, toT, toB);
    if (m === toL) return { origin: '0% 50%', axis: 'X' };
    if (m === toR) return { origin: '100% 50%', axis: 'X' };
    if (m === toT) return { origin: '50% 0%', axis: 'Y' };
    return { origin: '50% 100%', axis: 'Y' };
  };

  // クリックの矩形リップル（全モード共通）
  const addRipple = (btn) => {
    btn.addEventListener('pointerdown', (e) => {
      const r = btn.getBoundingClientRect();
      const rip = document.createElement('span');
      rip.className = 'rr-ripple';
      rip.style.left = `${e.clientX - r.left}px`;
      rip.style.top = `${e.clientY - r.top}px`;
      btn.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove());
    });
  };

  // ── mode: wipe ──
  const initWipe = (btn) => {
    const fill = document.createElement('span');
    fill.className = 'rr-fill';
    btn.prepend(fill);
    const s0 = (a) => (a === 'X' ? 'scaleX(0)' : 'scaleY(0)');
    const s1 = (a) => (a === 'X' ? 'scaleX(1)' : 'scaleY(1)');

    btn.addEventListener('pointerenter', (e) => {
      const { origin, axis } = nearestEdge(btn, e);
      fill.style.transition = 'none';
      fill.style.transformOrigin = origin;
      fill.style.transform = s0(axis);
      void fill.offsetWidth;
      fill.style.transition = '';
      fill.style.transform = s1(axis);
      btn.classList.add('is-filled');
    });
    btn.addEventListener('pointerleave', (e) => {
      const { origin, axis } = nearestEdge(btn, e);
      fill.style.transformOrigin = origin;
      fill.style.transform = s0(axis);
      btn.classList.remove('is-filled');
    });
    addRipple(btn);
  };

  // ── mode: grid（モザイク伝播） ──
  const initGrid = (btn) => {
    const SPREAD = 330;   // 伝播の総時間(ms)
    let grid, cells = [], cols = 1, rows = 1;

    const build = () => {
      const r = btn.getBoundingClientRect();
      const cell = parseFloat(getComputedStyle(btn).getPropertyValue('--rr-cell')) || 22;
      // 低背ボタンでも縦伝播に解像度が出るよう最低 3 行を確保
      cols = Math.max(3, Math.round(r.width / cell));
      rows = Math.max(3, Math.round(r.height / cell));
      if (grid) grid.remove();
      grid = document.createElement('span');
      grid.className = 'rr-grid';
      grid.style.setProperty('--cols', cols);
      grid.style.setProperty('--rows', rows);
      cells = [];
      for (let i = 0; i < cols * rows; i++) {
        const c = document.createElement('span');
        c.className = 'rr-cell';
        grid.appendChild(c);
        cells.push(c);
      }
      btn.prepend(grid);
    };

    const propagate = (e, on) => {
      const r = btn.getBoundingClientRect();
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      const cw = r.width / cols, ch = r.height / rows;
      const d = cells.map((_, i) => {
        const cx = ((i % cols) + 0.5) * cw;
        const cy = (Math.floor(i / cols) + 0.5) * ch;
        // ボタンを単位正方形とみなして正規化 → 幅広/低背でも縦横が均等に伝播
        const nx = (cx - ox) / r.width;
        const ny = (cy - oy) / r.height;
        return Math.hypot(nx, ny);
      });
      const max = Math.max(0.001, ...d);
      cells.forEach((c, i) => {
        c.style.transitionDelay = `${(d[i] / max) * SPREAD}ms`;
        c.style.transform = on ? 'scale(1.05)' : 'scale(0)';
      });
    };

    build();
    btn.addEventListener('pointerenter', (e) => { propagate(e, true); btn.classList.add('is-filled'); });
    btn.addEventListener('pointerleave', (e) => { propagate(e, false); btn.classList.remove('is-filled'); });
    addRipple(btn);

    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { if (!btn.matches(':hover')) build(); }, 200);
    });
  };

  document.querySelectorAll('[data-rect-ripple]').forEach((btn) => {
    (btn.dataset.rrMode === 'grid' ? initGrid : initWipe)(btn);
  });
})();
