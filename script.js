/* ────────────────────────────────────────────
   A·Ho · Rect Ripple (directional fill + press ripple)
   data-rr-mode="wipe"（既定）… 入った辺から矩形が満ち、抜けた辺へ引く
   data-rr-mode="grid"        … 小さな正方形群が、触れた所から距離順に弾けて満ちる
   JS は「どこから」を渡すだけで、満ち引きは CSS（.is-filled）がする
   ──────────────────────────────────────────── */

(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let last;     // ひとつ前のポインターの位置。速く横切っても、入った辺を取り違えない
  let finger;   // 触れている指。上から降りたのか、隣のボタンから滑り込んだのかを見分ける
  addEventListener('pointermove', ({ clientX, clientY }) => { last = { clientX, clientY }; });

  const span = (name) => Object.assign(document.createElement('span'), { className: name });
  const clamp = (v) => Math.min(1, Math.max(0, v));

  // 画面の点を、ボタンの左上 (0, 0) 〜 右下 (1, 1) で表す。外の点は 0〜1 をはみ出す
  const locate = (btn, { clientX, clientY }) => {
    const r = btn.getBoundingClientRect();
    return { x: (clientX - r.left) / r.width, y: (clientY - r.top) / r.height };
  };

  // ── mode: wipe ── 閉じた形（大きさ 0 の矩形）を --rr-shut に渡す
  const initWipe = (btn) => {
    const fill = span('rr-fill');
    fill.ariaHidden = 'true';
    const label = btn.querySelector('.rr-label');
    if (label) fill.append(label.cloneNode(true));   // 反転色の写し。塗りごと切り抜かれて、縁の所で色が替わる
    btn.prepend(fill);

    const to = ({ x, y }, landed) => {
      const near = Math.min(x, 1 - x, y, 1 - y);   // いちばん近い辺。外の点なら、いちばん越えている辺
      const shut = landed ? [y, 1 - x, 1 - y, x]   // 指が降りた点
        : near === x ? [0, 1, 0, 0]                // 左
        : near === 1 - x ? [0, 0, 0, 1]            // 右
        : near === y ? [0, 0, 1, 0]                // 上
        : [1, 0, 0, 0];                            // 下
      btn.style.setProperty('--rr-shut', `inset(${shut.map((v) => `${v * 100}%`).join(' ')})`);
    };
    const from = (p, landed) => {
      if (fill.getAnimations().length) return;     // まだ引いている途中なら、その形から満ち直す
      fill.style.transition = 'none';
      to(p, landed);
      void fill.offsetWidth;
      fill.style.transition = '';
    };
    return { from, to };
  };

  // ── mode: grid ── 触れた所からの距離（0〜1）を、マスごとに --d へ渡す
  const initGrid = (btn) => {
    const box = span('rr-grid');
    btn.prepend(box);
    let cols, rows;
    const tracks = (axis) => getComputedStyle(box)[`gridTemplate${axis}`].split(' ').length;

    const to = (p) => {
      const x = clamp(p.x), y = clamp(p.y);
      const far = Math.hypot(Math.max(x, 1 - x), Math.max(y, 1 - y));   // いちばん遠い角まで
      const d = (cx, cy) => Math.hypot(cx - x, cy - y) / far;
      [...box.children].forEach((cell, i) => {
        cell.style.setProperty('--d', d((i % cols + 0.5) / cols, (Math.floor(i / cols) + 0.5) / rows));
      });
      btn.style.setProperty('--rr-mid', d(0.5, 0.5));
    };
    const from = (p) => {
      if (!box.getAnimations({ subtree: true }).length) {   // 毎回いまの大きさで敷く。書体の遅れや画面の向きに追いつく
        box.replaceChildren();
        cols = tracks('Columns');
        rows = tracks('Rows');
        box.append(...Array.from({ length: cols * rows }, () => span('rr-cell')));
      }
      to(p);
      void box.offsetWidth;
    };
    return { from, to };
  };

  const init = (btn) => {
    const { from, to } = (btn.dataset.rrMode === 'grid' ? initGrid : initWipe)(btn);   // どこから満ち、どこへ引くか
    let over = false, key = false;   // カーソルか指が中にいる／キーボードで選ばれている
    const filled = () => btn.classList.contains('is-filled');

    const fill = (p, landed) => {
      if (filled()) return;
      from(p, landed);
      btn.classList.add('is-filled');
    };
    const drain = (p) => {           // p が無ければ、満ち始めた所へ戻る
      if (over || key || !filled()) return;
      if (p) to(p);
      btn.classList.remove('is-filled');
    };
    const settled = () => Promise.allSettled(btn.getAnimations({ subtree: true }).map((a) => a.finished));

    const ripple = ({ x, y }) => {
      if (still.matches) return;
      const rip = span('rr-ripple');
      rip.style.transformOrigin = `${x * 100}% ${y * 100}%`;
      rip.onanimationend = rip.onanimationcancel = () => rip.remove();
      (btn.querySelector('.rr-fill') ?? btn).append(rip);
    };

    // ── カーソルと指 ──
    const enter = (p, landed) => { fill(p, landed); over = true; };
    const leave = (p) => {
      if (!over) return;
      over = false;
      drain(p);
    };
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch' || e.pointerId === finger) enter(locate(btn, last ?? e));
    });
    btn.addEventListener('pointerdown', (e) => {
      const p = locate(btn, e);
      if (e.pointerType === 'touch') {
        finger = e.pointerId;
        if (e.target.hasPointerCapture(finger)) e.target.releasePointerCapture(finger);   // 指でも隣のボタンへ渡れるように
        enter(p, true);
      }
      if (!e.button) ripple(p);
    });
    btn.addEventListener('pointerup', async (e) => {
      if (e.pointerType !== 'touch') return;
      const p = locate(btn, e);
      over = false;
      await settled();   // 軽く触れただけでも、満ちきってから引く
      drain(p);
    });
    btn.addEventListener('pointerleave', (e) => leave(locate(btn, e)));
    btn.addEventListener('pointercancel', () => {   // 押したのではなく、縦に流し始めた
      btn.querySelectorAll('.rr-ripple').forEach((rip) => { rip.animate({ opacity: 0 }, 120).onfinish = () => rip.remove(); });
      leave();
    });

    // ── キーボード ── 選択が来た側から満ち、移った側へ引く
    const toward = (el, x) => {
      if (!el) return { x, y: 0.5 };
      const r = el.getBoundingClientRect();
      return locate(btn, { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    };
    btn.addEventListener('focus', (e) => {
      if (!btn.matches(':focus-visible')) return;
      fill(toward(e.relatedTarget, 0));
      key = true;
    });
    btn.addEventListener('blur', (e) => {
      key = false;
      drain(toward(e.relatedTarget, 1));
    });
    btn.addEventListener('click', (e) => { if (!e.detail) ripple({ x: 0.5, y: 0.5 }); });   // Enter・Space

    // ── data-rr-intro ── 初めて画面に入ったときに 1 回だけ、左から右へ通り抜けて見せる（値は遅らせる ms）
    if ('rrIntro' in btn.dataset && !still.matches) {
      new IntersectionObserver((entries, io) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        setTimeout(async () => {
          fill({ x: 0, y: 0.5 });
          await settled();
          drain({ x: 1, y: 0.5 });
        }, btn.dataset.rrIntro);
      }, { threshold: 0.9 }).observe(btn);
    }
  };

  document.querySelectorAll('[data-rect-ripple]').forEach(init);
})();
