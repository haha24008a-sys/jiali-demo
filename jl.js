// Shared page bits: menu drawer, header background on scroll, hero video.
(() => {
  const top = document.getElementById('top'), burger = top.querySelector('.burger'), nav = document.getElementById('nav');
  const set = on => { nav.hidden = !on; burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); top.classList.toggle('nav-on', on); };
  burger.onclick = () => set(nav.hidden);
  nav.addEventListener('click', e => e.target.closest('a') && set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) { set(false); burger.focus(); } });
  if (!top.classList.contains('solid')) { const f = () => top.classList.toggle('on', scrollY > 40); addEventListener('scroll', f, { passive: true }); f(); }
  const v = document.getElementById('heroVid');
  if (v && !matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {}); // reduced motion: poster frame only
  // hero headline draws itself: each line is SVG text whose outline is traced, then filled in (reduced motion: plain text stays)
  const h1 = document.getElementById('heroT');
  if (h1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.fonts.ready.then(() => {
    const lines = h1.innerHTML.split(/<br\s*\/?>/i).map(t => t.replace(/<[^>]+>/g, '').trim()), NS = 'http://www.w3.org/2000/svg';
    h1.setAttribute('aria-label', lines.join(' '));
    const draw = () => {
      const fs = parseFloat(getComputedStyle(h1).fontSize), svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('aria-hidden', 'true'); svg.classList.add('draw');
      h1.replaceChildren(svg);
      const texts = lines.map((t, i) => { const el = document.createElementNS(NS, 'text');
        el.textContent = t; el.setAttribute('x', 2); el.setAttribute('y', fs * (0.8 + i)); el.style.setProperty('--d', i * 0.9 + 's'); svg.append(el); return el; });
      const w = Math.ceil(Math.max(...texts.map(t => t.getComputedTextLength()))) + 6;
      svg.setAttribute('width', w); svg.setAttribute('height', Math.ceil(fs * (lines.length + 0.15)));
      svg.setAttribute('viewBox', `0 0 ${w} ${Math.ceil(fs * (lines.length + 0.15))}`);
    };
    draw();
    let rt, last = innerWidth; addEventListener('resize', () => { if (innerWidth === last) return; last = innerWidth; clearTimeout(rt); rt = setTimeout(draw, 200); }); // width only: phone URL bar resizes height
  });
  // looping section videos: if the phone blocked autoplay (iOS Low Power Mode), start them on the first touch or scroll
  const loops = [...document.querySelectorAll('.ph video')];
  const kick = () => loops.forEach(x => x.paused && x.play().catch(() => {}));
  if (loops.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) { kick(); ['touchstart', 'scroll', 'click'].forEach(t => addEventListener(t, kick, { once: true, passive: true })); }
})();
