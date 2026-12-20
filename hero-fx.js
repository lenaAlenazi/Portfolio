/* Hero motion: drifting light-dust particles + a subtle 3D tilt on the name.
   Self-contained, no dependencies. Respects prefers-reduced-motion. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('heroCanvas');
  const logo = document.getElementById('heroLogo');
  const glow = document.querySelector('.hero .hero-glow');
  if (!hero || !canvas) return;

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let motes = [];

  function size() {
    const r = hero.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, Math.max(36, w / 16)));
    motes = Array.from({ length: count }, makeMote);
  }

  function makeMote() {
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      a: Math.random() * 0.35 + 0.05,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.35 + 0.08),
      tw: Math.random() * Math.PI * 2,         // twinkle phase
      tws: Math.random() * 0.02 + 0.005        // twinkle speed
    };
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      m.tw += m.tws;
      if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; }
      if (m.x < -4) m.x = w + 4;
      if (m.x > w + 4) m.x = -4;
      const alpha = m.a * (0.6 + 0.4 * Math.sin(m.tw));
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 238, 210, ' + alpha.toFixed(3) + ')';
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }

  let raf = null;
  size();
  window.addEventListener('resize', () => { dpr = Math.min(window.devicePixelRatio || 1, 2); size(); }, { passive: true });

  if (!reduce) {
    raf = requestAnimationFrame(frame);
    // pause when the hero scrolls out of view
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !raf) raf = requestAnimationFrame(frame);
          else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = null; }
        });
      }, { threshold: 0 }).observe(hero);
    }
  } else {
    // draw a single static field for reduced-motion users
    for (const m of motes) {
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 238, 210, ' + (m.a * 0.7).toFixed(3) + ')';
      ctx.fill();
    }
  }

  /* 3D tilt + parallax on pointer move (desktop, motion allowed) */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5..0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (logo) {
        logo.style.transform =
          'translateX(-50%) perspective(800px) rotateY(' + (px * 7).toFixed(2) +
          'deg) rotateX(' + (-py * 5).toFixed(2) + 'deg)';
      }
      canvas.style.transform = 'translate(' + (px * -10).toFixed(1) + 'px,' + (py * -8).toFixed(1) + 'px)';
    });
    hero.addEventListener('pointerleave', () => {
      if (logo) logo.style.transform = 'translateX(-50%)';
      canvas.style.transform = '';
    });
  }
})();
