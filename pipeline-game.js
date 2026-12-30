/* "Ship it" — a tiny CI/CD pipeline mini-game.
   Hit SPACE / tap the track when the marker is in the green zone to pass each
   stage. Clear Build -> Test -> Deploy to ship, celebrate, and reveal links
   that scroll to each section. Self-contained, no dependencies. */
(function () {
  const shell = document.getElementById('pgShell');
  const track = document.getElementById('pgTrack');
  const zone = document.getElementById('pgZone');
  const needle = document.getElementById('pgNeedle');
  const action = document.getElementById('pgAction');
  const statusEl = document.getElementById('pgStatus');
  const win = document.getElementById('pgWin');
  const stagesEl = document.getElementById('pgStages');
  const canvas = document.getElementById('pgFx');
  if (!shell || !track || !needle || !action || !stagesEl) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STAGES = [
    { label: 'BUILD', speed: 0.85, zoneW: 30 },
    { label: 'TEST', speed: 1.3, zoneW: 23 },
    { label: 'DEPLOY', speed: 1.85, zoneW: 16 },
  ];
  const dots = Array.from(stagesEl.querySelectorAll('.pg-stage'));

  let phase = 'idle';      // idle | playing | between | won
  let idx = 0;
  let t = 0, dir = 1, raf = 0, last = 0;
  let zoneStart = 40, zoneW = 30;

  function setZone(stage) {
    zoneW = stage.zoneW;
    zoneStart = 8 + Math.random() * (84 - zoneW);
    zone.style.left = zoneStart + '%';
    zone.style.width = zoneW + '%';
  }

  function loop(ts) {
    if (phase !== 'playing') return;
    if (!last) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    const sp = STAGES[idx].speed * (reduce ? 0.55 : 1);
    t += dir * sp * dt;
    if (t >= 1) { t = 1; dir = -1; }
    if (t <= 0) { t = 0; dir = 1; }
    needle.style.left = (t * 100) + '%';
    raf = requestAnimationFrame(loop);
  }

  function nextStage() {
    phase = 'playing';
    const s = STAGES[idx];
    setZone(s);
    t = Math.random() * 0.25; dir = 1; last = 0;
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
    statusEl.textContent = s.label + ' — lock it in the green';
    action.textContent = 'Lock [Space]';
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function begin() {
    idx = 0;
    dots.forEach((d) => { d.className = 'pg-stage'; });
    win.hidden = true;
    nextStage();
  }

  function attempt() {
    if (phase !== 'playing') return;
    phase = 'between';
    cancelAnimationFrame(raf);
    const pos = t * 100;
    const pass = pos >= zoneStart && pos <= zoneStart + zoneW;
    const s = STAGES[idx];
    dots[idx].classList.remove('active');
    if (pass) {
      dots[idx].classList.add('passed');
      statusEl.textContent = s.label + ' passed \u2713';
      idx++;
      if (idx >= STAGES.length) setTimeout(winGame, 480);
      else setTimeout(nextStage, 480);
    } else {
      dots[idx].classList.add('failed');
      statusEl.textContent = s.label + ' failed \u2717 \u2014 retrying';
      if (!reduce) { shell.classList.add('shake'); setTimeout(() => shell.classList.remove('shake'), 420); }
      setTimeout(() => { dots[idx].classList.remove('failed'); nextStage(); }, 780);
    }
  }

  function winGame() {
    phase = 'won';
    dots.forEach((d) => { d.classList.remove('active', 'failed'); d.classList.add('passed'); });
    statusEl.textContent = 'Shipped to production \uD83D\uDE80';
    action.textContent = 'Run again';
    win.hidden = false;
    burst();
  }

  function burst() {
    if (reduce || !canvas) return;
    const r = shell.getBoundingClientRect();
    canvas.width = r.width; canvas.height = r.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const colors = ['#8fb2cf', '#8a9a8a', '#c8b08c', '#e9d6cc', '#8fc79b'];
    const parts = [];
    for (let i = 0; i < 96; i++) {
      parts.push({
        x: r.width / 2, y: r.height * 0.6,
        vx: (Math.random() - 0.5) * 8, vy: -(Math.random() * 9 + 3),
        g: 0.24, life: 1, c: colors[i % colors.length],
        s: Math.random() * 4 + 2,
      });
    }
    let t0 = 0;
    function draw(ts) {
      if (!t0) t0 = ts;
      const el = (ts - t0) / 1000;
      ctx.clearRect(0, 0, r.width, r.height);
      let alive = false;
      parts.forEach((p) => {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life -= 0.012;
        if (p.life > 0 && p.y < r.height + 24) {
          alive = true;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.c;
          ctx.fillRect(p.x, p.y, p.s, p.s * 1.6);
        }
      });
      if (alive && el < 3) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, r.width, r.height);
    }
    requestAnimationFrame(draw);
  }

  action.addEventListener('click', () => {
    if (phase === 'playing') attempt();
    else begin();
  });
  track.addEventListener('click', () => { if (phase === 'playing') attempt(); });
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    if (phase !== 'playing') return;
    const r = shell.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    e.preventDefault();
    attempt();
  });
})();
