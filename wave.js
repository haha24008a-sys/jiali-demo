// Turns each .marquee strip into a curvy ribbon: drink names flow along a wave (SVG textPath).
// Scrolling speeds the flow up a little.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  // wait for Fraunces so the measured text length (the loop cycle) is right
  document.fonts.ready.then(() => document.querySelectorAll('.marquee').forEach((mq, n) => {
    const cs = getComputedStyle(mq), ribbon = cs.backgroundColor, ink = cs.color, star = getComputedStyle(mq.querySelector('span'), '::after').color;
    const words = [...new Set([...mq.querySelectorAll('span')].map(s => s.textContent.trim()))];
    const id = 'wavePath' + n;
    // two full waves across a 1440-wide box, extended past both edges
    const d = 'M-240 92 C -60 32, 120 32, 300 92 S 660 152, 840 92 S 1200 32, 1380 92 S 1740 152, 1920 92';
    // fill the gaps the wave leaves: hero colour above it (fading in where the hero ends), next section's colour below
    const top = mq.dataset.top, below = mq.dataset.below;
    mq.classList.add('wavy');
    mq.innerHTML = `<svg viewBox="0 0 1440 184" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="72"><stop offset="0" stop-color="${top}" stop-opacity="0"/><stop offset="1" stop-color="${top}"/></linearGradient></defs>
      ${top ? `<path d="${d} L1920 0 L-240 0 Z" fill="url(#${id}g)"/>` : ''}
      ${below ? `<path d="${d} L1920 184 L-240 184 Z" fill="${below}"/>` : ''}
      <g class="band" style="filter:drop-shadow(0 10px 14px rgba(42,26,18,.25))">
      <path d="${d}" fill="none" stroke="${ink}" stroke-width="74" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${ribbon}" stroke-width="66"/>
      <path id="${id}" d="${d}" fill="none"/>
      </g>
      <text font-family="Fraunces, Georgia, serif" font-style="italic" font-size="30" fill="${ink}" dy="10"><textPath href="#${id}"></textPath></text>
    </svg>`;
    const tp = mq.querySelector('textPath'), path = mq.querySelector('#' + id);
    const cycle = words.map(w => `<tspan>${w}</tspan><tspan fill="${star}" dx="22">✻</tspan><tspan dx="22"></tspan>`).join('');
    // repeat the words until the text covers the path plus one cycle, so the loop never shows a gap
    tp.innerHTML = cycle; const one = tp.getComputedTextLength() || 1200;
    const reps = Math.ceil((path.getTotalLength() + one) / one) + 1;
    tp.innerHTML = cycle.repeat(reps);
    if (reduce) return;
    let off = 0, last = performance.now(), lastY = scrollY, boost = 0, visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(tick); } }).observe(mq);
    function tick(t) {
      if (!visible) return;
      const dt = Math.min(64, t - last); last = t;
      boost = boost * .92 + Math.abs(scrollY - lastY) * .08; lastY = scrollY;
      off -= dt * (.06 + Math.min(boost, 40) * .02);
      if (off < -one) off += one;
      tp.setAttribute('startOffset', off);
      requestAnimationFrame(tick);
    }
  }));
})();
