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
  // looping section videos: download only when the visitor scrolls near (data-src), then autoplay;
  // if the phone blocks autoplay (iOS Low Power Mode), start on the next tap
  const loops = [...document.querySelectorAll('.ph video[data-src]')];
  if (loops.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const tapPlay = x => ['touchend', 'click'].forEach(t => addEventListener(t, () => x.play().catch(() => {}), { once: true, passive: true }));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.src = e.target.dataset.src; e.target.play().catch(() => tapPlay(e.target));
    }), { rootMargin: '600px 0px' });
    loops.forEach(x => io.observe(x));
  }
})();
