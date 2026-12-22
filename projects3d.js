/* ==========================================================
   04 / WORK — 3D project orbit + 3D card tilt
   No libraries: a tiny wireframe 3D renderer on <canvas>.
   Every  .show-card[data-3d]  becomes a floating 3D object.
   To add a new project: give its card  data-3d="..."  and
   data-color="..."  (see SHAPES and PALETTE below).
   ========================================================== */
(() => {
  const stage  = document.getElementById('workStage');
  const canvas = document.getElementById('workCanvas');
  const cards  = [...document.querySelectorAll('.show-card[data-3d]')];
  if (!stage || !canvas || !canvas.getContext || !cards.length) return;

  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme colours (lighter tints of the site palette so lines read on dark) */
  const PALETTE = {
    blue: '#8FB2CF', mist: '#B7CDE0', sage: '#A9BBA9',
    gold: '#C8B08C', blush: '#E9D6CC', taupe: '#B39F92'
  };

  /* ---------- geometry helpers: a shape = list of 3D line segments ---------- */
  const loop = (pts, out, closed = true) => {
    for (let i = 0; i < pts.length - 1; i++) out.push([pts[i], pts[i + 1]]);
    if (closed) out.push([pts[pts.length - 1], pts[0]]);
    return out;
  };
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2));
  const arc = (n, from, to, fn) => Array.from({ length: n + 1 }, (_, i) => fn(from + (to - from) * (i / n)));
  const box = (x0, x1, y0, y1, z0, z1, out) => {
    const c = [
      [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
      [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]
    ];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
      .forEach(([a, b]) => out.push([c[a], c[b]]));
    return out;
  };

  /* ---------- one symbolic wireframe per project ---------- */
  const SHAPES = {
    /* P-01 GreenGuard — robot rover with Pi camera and a seedling */
    rover() {
      const s = [];
      box(-0.8, 0.8, -0.15, 0.3, -0.45, 0.45, s);
      [[-0.5, -0.55], [0.5, -0.55], [-0.5, 0.55], [0.5, 0.55]].forEach(([x, z]) =>
        loop(ring(14, a => [x + Math.cos(a) * 0.24, -0.2 + Math.sin(a) * 0.24, z]), s));
      s.push([[0.45, 0.3, 0], [0.45, 0.75, 0]]);
      box(0.3, 0.62, 0.75, 0.95, -0.12, 0.12, s);
      s.push([[-0.35, 0.3, 0], [-0.35, 0.68, 0]]);
      loop([[-0.35, 0.55, 0], [-0.62, 0.72, 0.06], [-0.4, 0.8, 0]], s);
      loop([[-0.35, 0.62, 0], [-0.1, 0.82, -0.06], [-0.3, 0.88, 0]], s);
      return s;
    },

    /* P-02 Coffee Leaf Classifier — a cupped leaf with veins */
    leaf() {
      const s = [], N = 18;
      const w = t => 0.55 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.85);
      const pt = (t, k) => { const x = -1 + 2 * t, y = k * w(t); return [x, y, 0.55 * y * y - 0.15 * x * x]; };
      const up = [], low = [];
      for (let i = 0; i <= N; i++) { up.push(pt(i / N, 1)); low.push(pt(1 - i / N, -1)); }
      loop(up.concat(low.slice(1, -1)), s);
      loop([[-1.25, -0.06, -0.24]].concat(arc(10, 0, 1, t => pt(t, 0))), s, false);
      [0.22, 0.4, 0.58, 0.76].forEach(t => {
        s.push([pt(t, 0), pt(t + 0.12, 0.85)]);
        s.push([pt(t, 0), pt(t + 0.12, -0.85)]);
      });
      return s;
    },

    /* P-03 VIN Store — shopping bag with an art-studio diamond mark */
    bag() {
      const s = [];
      box(-0.7, 0.7, -0.85, 0.45, -0.35, 0.35, s);
      [-0.35, 0.35].forEach(z =>
        loop(arc(12, 0, Math.PI, a => [Math.cos(a) * 0.32, 0.45 + Math.sin(a) * 0.42, z]), s, false));
      loop([[0, -0.05, 0.35], [0.2, -0.25, 0.35], [0, -0.45, 0.35], [-0.2, -0.25, 0.35]], s);
      return s;
    },

    /* P-04 Call Center Dashboard — 3D bar chart with a trend line */
    bars() {
      const s = [];
      loop([[-1, -0.9, -0.6], [1, -0.9, -0.6], [1, -0.9, 0.6], [-1, -0.9, 0.6]], s);
      const tops = [];
      [0.7, 1.25, 0.95, 1.6].forEach((h, i) => {
        const x = -0.72 + i * 0.48;
        box(x - 0.15, x + 0.15, -0.9, -0.9 + h, -0.15, 0.15, s);
        tops.push([x, -0.9 + h + 0.22, 0]);
      });
      loop(tops, s, false);
      return s;
    },

    /* P-05 Elite Training Programs — a small Random Forest */
    forest() {
      const s = [];
      const tree = (x, z, h, r) => {
        const base = -0.35, apex = [x, base + h, z];
        const rim = ring(10, a => [x + Math.cos(a) * r, base, z + Math.sin(a) * r]);
        loop(rim, s);
        rim.forEach((p, i) => { if (i % 2 === 0) s.push([p, apex]); });
        loop(ring(10, a => [x + Math.cos(a) * r * 0.55, base + h * 0.45, z + Math.sin(a) * r * 0.55]), s);
        s.push([[x, -0.9, z], [x, base, z]]);
      };
      tree(-0.55, -0.2, 1.3, 0.38);
      tree(0.5, -0.3, 1.55, 0.42);
      tree(0, 0.45, 1.05, 0.32);
      return s;
    },

    /* P-06 Quote Web Project — browser window with a quote, page stacked behind */
    browser() {
      const s = [];
      const page = (dx, dy, z) => loop([[-1 + dx, -0.7 + dy, z], [1 + dx, -0.7 + dy, z], [1 + dx, 0.7 + dy, z], [-1 + dx, 0.7 + dy, z]], s);
      page(0, 0, 0.15);
      page(0.14, -0.12, -0.2);
      s.push([[-1, 0.48, 0.15], [1, 0.48, 0.15]]);
      [-0.86, -0.74, -0.62].forEach(x => loop(ring(8, a => [x + Math.cos(a) * 0.04, 0.59 + Math.sin(a) * 0.04, 0.15]), s));
      [-0.72, -0.52].forEach(x => {
        loop(ring(8, a => [x + Math.cos(a) * 0.07, 0.22 + Math.sin(a) * 0.07, 0.15]), s);
        s.push([[x + 0.06, 0.19, 0.15], [x - 0.02, 0.04, 0.15]]);
      });
      [[-0.3, 0.75, 0.22], [-0.75, 0.7, 0], [-0.75, 0.45, -0.22], [-0.75, 0.6, -0.44]]
        .forEach(([a, b, y]) => s.push([[a, y, 0.15], [b, y, 0.15]]));
      return s;
    },

    /* P-07 Grafana Monitoring — a dashboard screen with a rising line graph */
    monitor() {
      const s = [];
      loop([[-1, -0.55, 0], [1, -0.55, 0], [1, 0.75, 0], [-1, 0.75, 0]], s);
      loop([[-0.85, -0.4, 0.02], [0.85, -0.4, 0.02], [0.85, 0.6, 0.02], [-0.85, 0.6, 0.02]], s);
      s.push([[0, -0.55, 0], [0, -0.85, 0]]);
      loop([[-0.35, -0.95, 0], [0.35, -0.95, 0], [0.25, -0.85, 0], [-0.25, -0.85, 0]], s);
      const gx = [-0.75, -0.4, -0.1, 0.2, 0.5, 0.8];
      const gy = [-0.15, 0.1, -0.05, 0.28, 0.14, 0.46];
      for (let i = 0; i < gx.length - 1; i++) s.push([[gx[i], gy[i], 0.04], [gx[i + 1], gy[i + 1], 0.04]]);
      [-0.6, -0.3, 0].forEach((x, i) => box(x - 0.06, x + 0.06, -0.38, -0.38 + 0.12 * (i + 1), 0.03, 0.05, s));
      return s;
    },

    /* P-08 Kubernetes Multi-Master HA — a load balancer over three master nodes */
    cluster() {
      const s = [];
      box(-0.22, 0.22, 0.55, 0.95, -0.2, 0.2, s);
      const xs = [-0.7, 0, 0.7];
      xs.forEach(x => {
        box(x - 0.26, x + 0.26, -0.3, 0.22, -0.26, 0.26, s);
        s.push([[0, 0.55, 0], [x, 0.22, 0]]);
      });
      s.push([[-0.7, -0.3, 0], [0.7, -0.3, 0]]);
      xs.forEach(x => {
        s.push([[x, -0.3, 0], [x, -0.6, 0]]);
        loop(ring(5, a => [x + Math.cos(a) * 0.12, -0.74 + Math.sin(a) * 0.12, 0]), s);
      });
      return s;
    },

    /* P-09 Zero Trust — a shield with a keyhole */
    shield() {
      const s = [];
      const pts = [[0, 0.9, 0], [0.72, 0.55, 0], [0.72, -0.1, 0], [0, -0.95, 0], [-0.72, -0.1, 0], [-0.72, 0.55, 0]];
      loop(pts, s);
      loop(pts.map(p => [p[0] * 0.74, p[1] * 0.74, 0.03]), s);
      loop(ring(12, a => [Math.cos(a) * 0.16, 0.16 + Math.sin(a) * 0.16, 0.05]), s);
      s.push([[0, 0.02, 0.05], [0, -0.42, 0.05]]);
      return s;
    },

    /* fallback for any new card — octahedron gem */
    gem(r = 1) {
      const p = [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]];
      const s = [];
      [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]]
        .forEach(([a, b]) => s.push([p[a], p[b]]));
      return s;
    }
  };

  /* ---------- read the projects straight from the cards ---------- */
  const clean = el => (el ? el.textContent.trim().replace(/\s+/g, ' ') : '');
  const items = cards.map((card, i) => {
    const kind = card.getAttribute('data-3d');
    const kicker = clean(card.querySelector('.show-id'));
    return {
      card,
      segs: (SHAPES[kind] || SHAPES.gem)(),
      color: PALETTE[card.dataset.color] || PALETTE.blue,
      id: kicker.split('/')[0].trim(),
      kicker,
      title: clean(card.querySelector('.show-title')),
      stack: clean(card.querySelector('.show-stack')),
      angle: (i / cards.length) * Math.PI * 2,
      spin: i * 0.9,
      hover: 0,
      screen: { x: 0, y: 0, r: 0, z: 0 }
    };
  });
  const core = SHAPES.gem(0.32);

  /* The orbit + pop-up now show the projects, so hide the card grid.
     The cards stay in the HTML as the data source (title, text, links).
     If this script fails to run, the cards stay visible as a fallback. */
  const grid = document.querySelector('.showcase-grid');
  if (grid) {
    grid.hidden = true;
    stage.classList.add('is-alone');
  }

  const countEl = document.getElementById('stageCount');
  if (countEl) countEl.textContent = String(items.length).padStart(2, '0');

  /* ---------- camera ---------- */
  const R = 3.3, FLOOR = -1.25, LIFT = 0.05, SCALE = 0.62, DIST = 10.5, PITCH = 0.38;
  const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const NEAR = DIST - R * cp, FAR = DIST + R * cp;
  let W = 0, H = 0, DPR = 1, F = 1, CX = 0, CY = 0;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    F = Math.min(W * 1.15, H * 1.45);
    CX = W / 2; CY = H * 0.42;
  };
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);
  resize();

  /* world point -> screen [x, y, depth] */
  let cy_ = 1, sy_ = 0;
  const project = (x, y, z) => {
    const x1 = x * cy_ + z * sy_;          // orbit around vertical axis
    const z1 = -x * sy_ + z * cy_;
    const y2 = y * cp + z1 * sp;           // camera looks slightly down
    const z2 = -y * sp + z1 * cp + DIST;
    const k = F / z2;
    return [CX + x1 * k, CY - y2 * k, z2];
  };
  const depthAlpha = z => 0.3 + 0.7 * Math.min(1, Math.max(0, (FAR - z) / (FAR - NEAR)));

  /* floating dust, like the grain on the rest of the site */
  const dust = Array.from({ length: 70 }, () =>
    [(Math.random() * 2 - 1) * 6, Math.random() * 3.4 - 1.2, (Math.random() * 2 - 1) * 6]);

  /* ---------- state ---------- */
  const AUTO = 0.16;                       // auto-orbit speed (rad/s)
  let yaw = items[0].angle + Math.PI / 2;  // start with P-01 in front
  let yawVel = 0, targetYaw = null, t = 0, last = 0;
  let dragging = false, lastX = 0, lastMoveT = 0, moved = 0;
  let mouse = null, hoverIdx = -1, activeIdx = -1, lastInput = -1e9;

  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  /* ---------- drawing ---------- */
  const strokePath = (pts2d, color, alpha, width = 1, dash = null) => {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    pts2d.forEach(([a, b]) => { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); });
    ctx.stroke();
  };

  const drawFloor = () => {
    const circle = (r, color, alpha, dash) => {
      const pts = ring(72, a => project(Math.cos(a) * r, FLOOR, Math.sin(a) * r));
      strokePath(pts.map((p, i) => [p, pts[(i + 1) % pts.length]]), color, alpha, 1, dash);
    };
    circle(1.6, '#ffffff', 0.10);
    circle(R, PALETTE.blue, 0.32);
    circle(4.3, '#ffffff', 0.14, [3, 6]);

    const c = project(0, FLOOR, 0);
    strokePath(items.map(it =>
      [c, project(Math.cos(it.angle) * R, FLOOR, Math.sin(it.angle) * R)]), '#ffffff', 0.08);

    if (!reduceMotion) {                     // radar sweep
      const sw = t * 0.6;
      for (let k = 0; k < 10; k++) {
        const a = sw - k * 0.045;
        strokePath([[c, project(Math.cos(a) * 4.3, FLOOR, Math.sin(a) * 4.3)]],
          PALETTE.blue, 0.22 * (1 - k / 10));
      }
    }
  };

  const drawDust = () => {
    ctx.fillStyle = '#ffffff';
    dust.forEach(([x, y, z]) => {
      const p = project(x, y, z);
      if (p[2] < 1) return;
      ctx.globalAlpha = 0.28 * depthAlpha(p[2]);
      ctx.fillRect(p[0], p[1], 1.4, 1.4);
    });
  };

  const drawCorners = (x0, y0, x1, y1, color) => {
    const L = 9, pad = 8;
    x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
    ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
    ctx.moveTo(x0, y1 - L); ctx.lineTo(x0, y1); ctx.lineTo(x0 + L, y1);
    ctx.moveTo(x1 - L, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - L);
    ctx.stroke();
  };

  const setLetterSpacing = v => { if ('letterSpacing' in ctx) ctx.letterSpacing = v; };

  const drawItem = (it, isActive) => {
    const bx = Math.cos(it.angle) * R, bz = Math.sin(it.angle) * R;
    const bob = reduceMotion ? 0 : Math.sin(t * 1.1 + it.angle * 3) * 0.09;
    const sc = SCALE * (1 + it.hover * 0.18);
    const cs = Math.cos(it.spin), ss = Math.sin(it.spin);
    const tf = ([x, y, z]) => project(bx + (x * cs + z * ss) * sc, LIFT + bob + y * sc, bz + (-x * ss + z * cs) * sc);

    const base = project(bx, FLOOR, bz);
    const alpha = depthAlpha(it.screen.z);

    /* floor crosshair + dashed stem up to the object */
    strokePath([
      [project(bx - 0.2, FLOOR, bz), project(bx + 0.2, FLOOR, bz)],
      [project(bx, FLOOR, bz - 0.2), project(bx, FLOOR, bz + 0.2)]
    ], isActive ? PALETTE.blue : '#ffffff', alpha * 0.5);
    strokePath([[base, project(bx, LIFT + bob - sc * 0.95, bz)]], '#ffffff', alpha * 0.25, 1, [2, 4]);

    /* the wireframe itself */
    const pts = it.segs.map(([a, b]) => [tf(a), tf(b)]);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(([a, b]) => {
      x0 = Math.min(x0, a[0], b[0]); x1 = Math.max(x1, a[0], b[0]);
      y0 = Math.min(y0, a[1], b[1]); y1 = Math.max(y1, a[1], b[1]);
    });
    if (isActive) { ctx.shadowColor = it.color; ctx.shadowBlur = 12; }
    strokePath(pts, it.color, Math.min(1, alpha + it.hover * 0.3), isActive ? 1.4 : 1.1);
    ctx.shadowBlur = 0;

    /* selector corners — same language as the card hover */
    if (isActive) drawCorners(x0, y0, x1, y1, PALETTE.blue);

    /* labels */
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.fillStyle = isActive ? PALETTE.blue : '#E9E7E2';
    ctx.globalAlpha = isActive ? 1 : alpha * 0.7;
    ctx.font = '10px "Space Mono", ui-monospace, monospace';
    setLetterSpacing('2px');
    ctx.fillText(it.id, (x0 + x1) / 2, y0 - (isActive ? 16 : 10));
    setLetterSpacing('0px');
  };

  const drawCore = () => {
    const cs = Math.cos(t * 0.7), ss = Math.sin(t * 0.7);
    const y = -0.45 + (reduceMotion ? 0 : Math.sin(t * 1.4) * 0.05);
    const pts = core.map(([a, b]) => [a, b].map(([x, yy, z]) =>
      project(x * cs + z * ss, y + yy, -x * ss + z * cs)));
    strokePath(pts, PALETTE.gold, 0.7);
  };

  /* ---------- picking ---------- */
  const pick = (mx, my) => {
    let best = -1, bestZ = Infinity;
    items.forEach((it, i) => {
      const s = it.screen;
      if (Math.hypot(mx - s.x, my - s.y) < s.r && s.z < bestZ) { best = i; bestZ = s.z; }
    });
    return best;
  };

  /* ---------- readout (HTML panel under the scene) ---------- */
  const rId = stage.querySelector('.readout-id');
  const rTitle = stage.querySelector('.readout-title');
  const rStack = stage.querySelector('.readout-stack');
  const setReadout = i => {
    if (i === activeIdx) return;
    activeIdx = i;
    const it = items[i];
    if (rId) rId.textContent = it.kicker;
    if (rTitle) rTitle.textContent = it.title;
    if (rStack) rStack.textContent = it.stack;
  };

  /* ---------- main loop ---------- */
  const frame = now => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now; t += dt;

    if (targetYaw !== null) {
      const d = targetYaw - yaw;
      yaw += d * Math.min(1, dt * 6);
      if (Math.abs(d) < 0.002) { yaw = targetYaw; targetYaw = null; }
    } else if (!dragging) {
      yaw += yawVel * dt;
      yawVel *= Math.pow(0.03, dt);
      const idle = now - lastInput > 3500;
      if (!reduceMotion && idle && hoverIdx < 0) yaw += AUTO * dt;
    }
    cy_ = Math.cos(yaw); sy_ = Math.sin(yaw);

    /* where is each project on screen this frame */
    let frontIdx = 0, frontZ = Infinity;
    items.forEach((it, i) => {
      const bx = Math.cos(it.angle) * R, bz = Math.sin(it.angle) * R;
      const c = project(bx, LIFT, bz);
      it.screen.x = c[0]; it.screen.y = c[1]; it.screen.z = c[2];
      it.screen.r = (SCALE * 1.35 * F) / c[2];
      if (c[2] < frontZ) { frontZ = c[2]; frontIdx = i; }
    });

    hoverIdx = mouse && !dragging ? pick(mouse[0], mouse[1]) : -1;
    stage.classList.toggle('is-hovering', hoverIdx >= 0);
    const act = hoverIdx >= 0 ? hoverIdx : frontIdx;
    setReadout(act);

    items.forEach((it, i) => {
      it.hover += ((i === hoverIdx ? 1 : 0) - it.hover) * Math.min(1, dt * 8);
      if (!reduceMotion) it.spin += dt * (0.35 + it.hover * 0.9);
    });

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawDust();
    drawFloor();
    drawCore();
    items
      .map((it, i) => [it, i])
      .sort((a, b) => b[0].screen.z - a[0].screen.z)   // far first
      .forEach(([it, i]) => drawItem(it, i === act));
    ctx.globalAlpha = 1;

    raf = requestAnimationFrame(frame);
  };

  /* ---------- open a project: show its details pop-up
     (falls back to scrolling to the card and flashing it) ---------- */
  const open = i => {
    const card = items[i].card;
    if (typeof window.openProjectDetails === 'function') {
      window.openProjectDetails(card, stage);
      return;
    }
    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    card.classList.remove('is-target');
    void card.offsetWidth;                  // restart the highlight animation
    card.classList.add('is-target');
    clearTimeout(card._targetTimer);
    card._targetTimer = setTimeout(() => card.classList.remove('is-target'), 2400);
  };

  /* ---------- input: drag to orbit, click/tap to open ---------- */
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true; moved = 0; targetYaw = null; yawVel = 0;
    lastX = e.clientX; lastMoveT = performance.now(); lastInput = lastMoveT;
    stage.classList.add('is-dragging');
    try { stage.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });

  stage.addEventListener('pointermove', e => {
    mouse = local(e);
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    lastX = e.clientX; moved += Math.abs(dx);
    yaw -= dx * 0.008;
    yawVel = Math.max(-4, Math.min(4, (-dx * 0.008) / Math.max(0.016, (now - lastMoveT) / 1000)));
    lastMoveT = now; lastInput = now;
  });

  const endDrag = e => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (performance.now() - lastMoveT > 90) yawVel = 0;   // released after holding still
    if (e.type === 'pointerup' && moved < 6) {
      const [mx, my] = local(e);
      const i = pick(mx, my);
      if (i >= 0) open(i);
    }
    if (e.pointerType !== 'mouse') mouse = null;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', () => { if (!dragging) mouse = null; });

  /* keyboard: ← → rotate to the next project, Enter opens it */
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const n = items.length;
      const next = (activeIdx + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
      targetYaw = yaw + wrap(items[next].angle + Math.PI / 2 - yaw);
      lastInput = performance.now();
    } else if ((e.key === 'Enter' || e.key === ' ') && activeIdx >= 0) {
      e.preventDefault();
      open(activeIdx);
    }
  });

  /* ---------- only animate while the scene is on screen ---------- */
  let raf = 0, visible = false;
  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const sync = () => (visible && !document.hidden ? start() : stop());
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }, { threshold: 0.01 }).observe(stage);
  } else { visible = true; }
  document.addEventListener('visibilitychange', sync);
  sync();
})();

/* ==========================================================
   3D tilt on each project card (mouse only, respects
   reduced-motion). A soft glare follows the cursor.
   ========================================================== */
(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduceMotion) return;

  document.querySelectorAll('.show-card').forEach(card => {
    card.addEventListener('pointerenter', () => {
      card.style.transition = 'transform .15s ease-out, border-color .25s, box-shadow .25s';
    });
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateZ(0)`;
      card.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1), border-color .25s, box-shadow .25s';
      card.style.transform = '';
    });
  });
})();

/* ==========================================================
   Project details pop-up
   The full description lives inside each card in
   <div class="show-more" hidden>. Clicking "Details", the
   card image, or a 3D shape copies it into the <dialog>.
   ========================================================== */
(() => {
  const modal = document.getElementById('projectModal');
  if (!modal || typeof modal.showModal !== 'function') return;

  const $ = id => document.getElementById(id);
  const media = $('pmMedia'), idEl = $('pmId'), titleEl = $('pmTitle');
  const textEl = $('pmText'), stackEl = $('pmStack'), linksEl = $('pmLinks');
  const inner = modal.querySelector('.pm-inner');
  const clean = el => (el ? el.textContent.trim().replace(/\s+/g, ' ') : '');
  let opener = null;

  const fill = card => {
    const m = card.querySelector('.show-media');
    media.replaceChildren(...(m ? [m.cloneNode(true)] : []));
    idEl.textContent = clean(card.querySelector('.show-id'));
    titleEl.textContent = clean(card.querySelector('.show-title'));
    textEl.replaceChildren(...[...card.querySelectorAll('.show-more > *')].map(n => n.cloneNode(true)));
    stackEl.textContent = clean(card.querySelector('.show-stack'));
    linksEl.replaceChildren(...[...card.querySelectorAll('.show-links a')].map(a => a.cloneNode(true)));
    linksEl.hidden = !linksEl.children.length;
  };

  window.openProjectDetails = (card, from) => {
    fill(card);
    opener = from || card.querySelector('.show-open');
    if (!modal.open) modal.showModal();
    document.documentElement.classList.add('scroll-locked');
    if (inner) inner.scrollTop = 0;
    $('pmClose').focus();
  };

  const close = () => { if (modal.open) modal.close(); };
  $('pmClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });   // click on the dark backdrop
  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('scroll-locked');
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  });

  document.querySelectorAll('.show-card').forEach(card => {
    const btn = card.querySelector('.show-open');
    if (btn) btn.addEventListener('click', () => window.openProjectDetails(card, btn));
    const pic = card.querySelector('.show-media');
    if (pic) pic.addEventListener('click', () => window.openProjectDetails(card, btn));
  });
})();
