// Interaction polish shared by both pages:
// magnetic buttons, 3D tilt cards with glare, shimmer while photos load, and drifting beans/leaves behind sections.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- shimmer skeleton until each photo has loaded ----
  const SK = '.shot-in img, .mc figure img, .card figure img, .shot img, .mosaic figure img, .step img, .dcard img';
  const skel = root => root.querySelectorAll(SK.split(',').map(s => s.trim()).join(',')).forEach(img => {
    if (img.complete && img.naturalWidth) return;
    const box = img.parentElement; box.classList.add('sk'); img.classList.add('sk-img');
    const done = () => { box.classList.remove('sk'); img.classList.remove('sk-img'); };
    img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true });
  });
  // ---- number ticker (Magic UI NumberTicker): ease a number from one value to another ----
  const tick = (el, from, to, fmt) => {
    if (!el) return;
    if (reduce || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), D = 650;
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  window.JL_FX = { skel, tick };
  skel(document);

  // ---- scroll progress bar (Magic UI ScrollProgress) ----
  const bar = document.createElement('div'); bar.className = 'sprog'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog); prog();

  // ---- border beam (Magic UI BorderBeam), tinted with each product's own colours ----
  const tint = window.JL_MENU.tint; // photo colour sampler lives in menu.js
  window.JL_FX.tint = tint;
  const BEAMED = '.menu-photo, .mc, .card';
  document.querySelectorAll(BEAMED).forEach(c => {
    const b = document.createElement('i'); b.className = 'beam'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<b></b>'; c.appendChild(b);
  });
  tint(document.querySelector('.menu-photo'));
  const wake = e => { const c = e.target.closest && e.target.closest('.mc, .card'); if (c && !c.dataset.tinted) { c.dataset.tinted = 1; tint(c); } };
  document.addEventListener('pointerover', wake); document.addEventListener('focusin', wake);
  // touch: light the card you tapped, until you tap elsewhere
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    document.querySelectorAll('.lit').forEach(c => c.classList.remove('lit'));
    const c = e.target.closest('.mc, .card'); if (c) c.classList.add('lit');
  });

  // ---- cool mode (Magic UI CoolMode): beans or leaves burst from an add button ----
  const BEAN_P = '<svg viewBox="0 0 20 28"><ellipse cx="10" cy="14" rx="9" ry="13" fill="currentColor"/><path d="M10 2c-4 4-4 8 0 12s4 8 0 12" fill="none" stroke="rgba(255,250,240,.75)" stroke-width="1.8"/></svg>';
  const LEAF_P = '<svg viewBox="0 0 24 24"><path d="M4 20C4 9 11 4 21 3c0 10-6 17-17 17Z" fill="currentColor"/><path d="M4 20 15 9" stroke="rgba(255,255,255,.6)" stroke-width="1.4"/></svg>';
  let layer;
  const burst = (x, y, leafy) => {
    if (!layer) { layer = document.createElement('div'); layer.className = 'burst'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
    const ps = [];
    for (let i = 0; i < 14; i++) {
      const el = document.createElement('i'), size = 10 + Math.random() * 14;
      el.className = leafy && Math.random() < .7 ? 'lf' : ''; el.innerHTML = el.className ? LEAF_P : BEAN_P;
      el.style.width = size + 'px'; el.style.height = size * 1.3 + 'px'; layer.appendChild(el);
      ps.push({ el, x, y, vx: (Math.random() - .5) * 9, vy: -(4 + Math.random() * 7), r: Math.random() * 360, vr: (Math.random() - .5) * 18 });
    }
    const t0 = performance.now();
    const step = t => {
      const age = (t - t0) / 1000;
      ps.forEach(p => { p.vy += .42; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        p.el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg)`; p.el.style.opacity = Math.max(0, 1 - age / 1.1); });
      if (age < 1.1) requestAnimationFrame(step); else ps.forEach(p => p.el.remove());
    };
    requestAnimationFrame(step);
  };
  if (!reduce) document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'); if (!a) return;
    const r = a.getBoundingClientRect(), m = window.JL_MENU && window.JL_MENU.byId[a.dataset.add];
    burst(r.left + r.width / 2, r.top + r.height / 2, !!m && (m.cat === 'matcha' || m.cat === 'tea'));
  }, true);

  if (reduce || !fine) return; // pointer effects only for a mouse/trackpad

  // ---- spotlight on menu rows (Magic UI MagicCard) ----
  document.addEventListener('pointermove', e => {
    const it = e.target.closest('.item'); if (!it) return;
    const r = it.getBoundingClientRect(); it.classList.add('spot');
    it.style.setProperty('--mx', e.clientX - r.left + 'px'); it.style.setProperty('--my', e.clientY - r.top + 'px');
  });
  document.addEventListener('pointerout', e => {
    const it = e.target.closest('.item'); if (it && !it.contains(e.relatedTarget)) it.classList.remove('spot');
  });

  // ---- magnetic buttons: lean a few px toward the cursor, spring back on leave ----
  const MAG = '.btn, .pill, .fab, .add.wide, .tabs button';
  document.addEventListener('pointermove', e => {
    const b = e.target.closest(MAG); if (!b) return;
    const r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    b.style.translate = `${Math.max(-8, Math.min(8, dx * .22))}px ${Math.max(-6, Math.min(6, dy * .3))}px`;
  });
  document.addEventListener('pointerout', e => {
    const b = e.target.closest(MAG); if (b && !b.contains(e.relatedTarget)) b.style.translate = '';
  });

  // ---- tilt cards with a moving glare ----
  const TILT = '.menu-photo, .mc, .card, .step, .dcard, .teaser-cups img';
  document.addEventListener('pointermove', e => {
    const c = e.target.closest(TILT); if (!c) return;
    const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.classList.add('tilting');
    c.style.transform = `perspective(900px) rotateX(${(.5 - py) * 9}deg) rotateY(${(px - .5) * 11}deg) translateZ(0)`;
    c.style.setProperty('--gx', px * 100 + '%'); c.style.setProperty('--gy', py * 100 + '%');
  });
  document.addEventListener('pointerout', e => {
    const c = e.target.closest(TILT); if (c && !c.contains(e.relatedTarget)) { c.style.transform = ''; c.classList.remove('tilting'); }
  });
})();
