// Page-to-page colour wash: leaving grows a circle of the next page's colour from the click,
// arriving lifts that colour away like a curtain. Loaded at the top of <body> so it covers before first paint.
(() => {
  const PAGES = { 'index.html': ['#3d2518', 'coffee time…'], 'matcha.html': ['#5e8a30', 'to the matcha bar…'] };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pageOf = url => { const p = new URL(url, location.href).pathname.split('/').pop(); return p === '' ? 'index.html' : p; };
  const ov = document.createElement('div'); ov.className = 'pagewash'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = '<span></span>'; document.body.prepend(ov);

  // arriving: start covered, then lift
  let arrive = null; try { arrive = JSON.parse(sessionStorage.getItem('jl-wash')); } catch {}
  sessionStorage.removeItem('jl-wash');
  window.__jlArrive = !!arrive;
  if (arrive) { document.documentElement.classList.add('arrived'); addEventListener('DOMContentLoaded', () => document.body.classList.add('ready')); }
  if (arrive && !reduce) {
    ov.style.background = arrive.c; ov.firstChild.textContent = arrive.t; ov.className = 'pagewash cover';
    addEventListener('DOMContentLoaded', () => setTimeout(() => { ov.className = 'pagewash lift'; setTimeout(() => ov.className = 'pagewash', 900); }, 120));
  }

  // leaving: intercept links to the other page (not same-page hashes, not new tabs)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || reduce || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href); if (url.origin !== location.origin) return;
    const to = pageOf(url.href); if (!PAGES[to] || to === pageOf(location.href)) return;
    e.preventDefault();
    const [c, t] = PAGES[to];
    sessionStorage.setItem('jl-wash', JSON.stringify({ c, t }));
    ov.style.background = c; ov.firstChild.textContent = t;
    ov.style.setProperty('--x', e.clientX + 'px'); ov.style.setProperty('--y', e.clientY + 'px');
    ov.className = 'pagewash grow';
    setTimeout(() => { location.href = url.href; }, 620);
  });
  // back/forward cache: don't come back to a covered page
  addEventListener('pageshow', e => { if (e.persisted) ov.className = 'pagewash'; });
})();
