const revealEls = document.querySelectorAll('.reveal');

/* Stagger sibling .reveal items in the same parent so rows cascade in
   instead of popping together (delay consumed by CSS via --rd). */
const revealGroups = new Map();
revealEls.forEach((el) => {
  const p = el.parentElement;
  if (!p) return;
  if (!revealGroups.has(p)) revealGroups.set(p, []);
  revealGroups.get(p).push(el);
});
revealGroups.forEach((items) => {
  if (items.length < 2) return;
  items.forEach((el, i) => el.style.setProperty('--rd', `${Math.min(i, 6) * 85}ms`));
});

/* Cascade the skill tags within each group as the group reveals. */
document.querySelectorAll('.skill-group .skill-tags').forEach((wrap) => {
  Array.from(wrap.children).forEach((tag, i) => {
    tag.classList.add('sc');
    tag.style.setProperty('--rd', `${Math.min(i, 11) * 45}ms`);
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach((el) => observer.observe(el));

const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Experience map: click a node -> the grid zooms toward it and the
   role detail panel opens; [ CLOSE ] or Escape returns to the map. */
const mapShell = document.getElementById('mapShell');
const mapPanel = document.getElementById('mapPanel');
const mapDetail = document.getElementById('mapDetail');

if (mapShell && mapPanel && mapDetail) {
  const detailId = document.getElementById('detailId');
  const detailTitle = document.getElementById('detailTitle');
  const detailLines = document.getElementById('detailLines');
  const mapClose = document.getElementById('mapClose');
  let lastNode = null;

  const openNode = (btn) => {
    mapPanel.style.transformOrigin = `${btn.style.left} ${btn.style.top}`;
    detailId.textContent = `${btn.dataset.node} / OPERATIONS`;
    detailTitle.textContent = btn.dataset.title;
    detailLines.innerHTML = '';
    btn.dataset.lines.split('|').forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      detailLines.appendChild(li);
    });
    lastNode = btn;
    mapShell.classList.add('zoomed');
    document.documentElement.classList.add('scroll-locked');
    requestAnimationFrame(() => mapDetail.classList.add('open'));
    mapClose.focus();
  };

  const closeMap = () => {
    mapDetail.classList.remove('open');
    mapShell.classList.remove('zoomed');
    document.documentElement.classList.remove('scroll-locked');
    if (lastNode) lastNode.focus();
  };

  mapShell.querySelectorAll('.map-node').forEach((btn) => {
    btn.addEventListener('click', () => openNode(btn));
  });

  mapClose.addEventListener('click', closeMap);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mapShell.classList.contains('zoomed')) closeMap();
  });
}

/* Experience map: same interaction as the operations map, but each node
   pops up a role with its date, company-logo badge and impact lines. */
const xpShell = document.getElementById('xpShell');
const xpPanel = document.getElementById('xpPanel');
const xpDetail = document.getElementById('xpDetail');

if (xpShell && xpPanel && xpDetail) {
  const xpDate = document.getElementById('xpDate');
  const xpTitle = document.getElementById('xpTitle');
  const xpOrg = document.getElementById('xpOrg');
  const xpLogo = document.getElementById('xpLogo');
  const xpLines = document.getElementById('xpLines');
  const xpClose = document.getElementById('xpClose');
  let lastXp = null;

  const openXp = (btn) => {
    xpPanel.style.transformOrigin = `${btn.style.left} ${btn.style.top}`;
    xpDate.textContent = btn.dataset.date;
    xpTitle.textContent = btn.dataset.title;
    xpOrg.textContent = btn.dataset.org;
    xpLogo.innerHTML = '';
    if (btn.dataset.logo) {
      const img = document.createElement('img');
      img.src = btn.dataset.logo;
      img.alt = (btn.dataset.company || '') + ' logo';
      img.loading = 'lazy';
      xpLogo.appendChild(img);
    }
    xpLines.innerHTML = '';
    btn.dataset.lines.split('|').forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      xpLines.appendChild(li);
    });
    lastXp = btn;
    xpShell.classList.add('zoomed');
    document.documentElement.classList.add('scroll-locked');
    requestAnimationFrame(() => xpDetail.classList.add('open'));
    xpClose.focus();
  };

  const closeXp = () => {
    xpDetail.classList.remove('open');
    xpShell.classList.remove('zoomed');
    document.documentElement.classList.remove('scroll-locked');
    if (lastXp) lastXp.focus();
  };

  xpShell.querySelectorAll('.map-node').forEach((btn) => {
    btn.addEventListener('click', () => openXp(btn));
  });
  xpClose.addEventListener('click', closeXp);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && xpShell.classList.contains('zoomed')) closeXp();
  });
}

/* Timeline: click a milestone header to expand/collapse its detail. */
document.querySelectorAll('.tl-item .tl-head').forEach((head) => {
  head.addEventListener('click', () => {
    const item = head.closest('.tl-item');
    const open = item.classList.toggle('open');
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});


/* Mobile navigation */
const navToggle = document.querySelector('.nav-toggle');
if (nav && navToggle) {
  const closeMobileNav = () => {
    nav.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
  };

  navToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('menu-open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  });

  nav.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', closeMobileNav));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 640) closeMobileNav();
  });
}
