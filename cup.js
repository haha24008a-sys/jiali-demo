// A Jia Li cup that starts in the hero, peels off to dock at the side as you scroll,
// changes drink per section, and finally drops into the Order button.
(() => {
  const anchors = [...document.querySelectorAll('.cup-anchor')]; if (!anchors.length) return;
  let anchor = anchors[0]; // the visible one: wide screens use the empty side of the hero text, narrow ones the photo stage
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // levels are 0..1 of cup height, drawn back-to-front: cap, top, milk, base
  const D = {
    empty:   { label: 'a fresh cup',      iced: true },
    espresso:{ label: 'espresso, 3.5',    top: [.24, '#3b1f0f'], cap: [.29, '#c98a4a'] },
    latte:   { label: 'iced latte',       iced: true, milk: [.56, '#f4ead8'], top: [.8, '#8a5a33'] },
    creamy:  { label: 'creamy latte',     iced: true, milk: [.5, '#f4ead8'], top: [.72, '#7a4a28'], cap: [.88, '#fff6e6'] },
    matcha:  { label: 'magic matcha',     iced: true, milk: [.55, '#f6f1e2'], top: [.82, '#7da24a'] },
    mocha:   { label: 'iced mocha',       iced: true, milk: [.42, '#eadbc6'], top: [.8, '#5a3420'] },
    usual:   { label: 'your usual?',      iced: true, milk: [.6, '#f4ead8'], top: [.84, '#8a5a33'] },
    whisked: { label: 'whisked matcha',   top: [.66, '#6f9a3a'], cap: [.74, '#a8c46a'] },
    straw:   { label: 'strawberry matcha',iced: true, base: [.24, '#d9465f'], milk: [.55, '#f6f1e2'], top: [.82, '#7da24a'] },
    dirty:   { label: 'dirty matcha',     iced: true, milk: [.45, '#f1ede0'], top: [.72, '#7da24a'], cap: [.86, '#6b3c1e'] },
  };
  const MAP = { home: 'latte', story: 'espresso', signatures: 'latte', menu: 'creamy', 'matcha-bar': 'matcha', gallery: 'mocha', visit: 'usual',
                mhero: 'matcha', ritual: 'whisked', mmenu: 'straw', mdeals: 'dirty' };

  document.body.insertAdjacentHTML('beforeend', `
  <button class="cupfly" id="cupfly" type="button" data-open-cart aria-label="Order a drink">
    <span class="cupin" id="cupin">
      <svg viewBox="0 0 100 150" aria-hidden="true">
        <defs><clipPath id="cupClip"><path d="M17 30 L83 30 L76 140 Q75.5 144 71 144 L29 144 Q24.5 144 24 140 Z"/></clipPath>
          <filter id="cupBlend"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
        <g class="steamc"><path d="M40 22c-6-8 6-12 0-20"/><path d="M58 22c-6-8 6-12 0-20"/></g>
        <path d="M17 30 L83 30 L76 140 Q75.5 144 71 144 L29 144 Q24.5 144 24 140 Z" fill="#f7efe2" opacity=".82"/>
        <line class="straw" x1="62" y1="-6" x2="52" y2="120"/>
        <g clip-path="url(#cupClip)"><g filter="url(#cupBlend)">
          <rect class="lv" data-l="cap"  x="0" y="30" width="100" height="114"/>
          <rect class="lv" data-l="top"  x="0" y="30" width="100" height="114"/>
          <rect class="lv" data-l="milk" x="0" y="30" width="100" height="114"/>
          <rect class="lv" data-l="base" x="0" y="30" width="100" height="114"/>
        </g>
          <g class="ice"><rect x="30" y="44" width="16" height="15" rx="4" transform="rotate(-12 38 51)"/><rect x="52" y="50" width="15" height="14" rx="4" transform="rotate(14 59 57)"/><rect x="38" y="64" width="14" height="13" rx="4" transform="rotate(6 45 70)"/></g>
          <rect x="24" y="30" width="7" height="114" fill="rgba(255,255,255,.35)"/>
        </g>
        <path d="M17 30 L83 30 L76 140 Q75.5 144 71 144 L29 144 Q24.5 144 24 140 Z" fill="rgba(255,255,255,.12)" stroke="#fffaf1" stroke-width="2.5"/>
        <rect x="12" y="24" width="76" height="8" rx="4" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.95)" stroke-width="2"/>
        <g transform="translate(50 92)" fill="#3b2416"><ellipse cy="-7" rx="3.4" ry="5"/><ellipse cy="7" rx="3.4" ry="5"/><ellipse cx="-7" rx="5" ry="3.4"/><ellipse cx="7" rx="5" ry="3.4"/></g>
        <text x="50" y="112" text-anchor="middle" font-size="7" font-weight="700" letter-spacing="1.2" fill="#3b2416" font-family="Fraunces,serif">JIA LI</text>
      </svg>
    </span>
    <span class="cuplabel" id="cuplabel"></span>
  </button>`);
  const el = document.getElementById('cupfly'), inner = document.getElementById('cupin'), label = document.getElementById('cuplabel');
  const lv = Object.fromEntries([...el.querySelectorAll('.lv')].map(r => [r.dataset.l, r]));
  const fab = document.getElementById('fab');
  const W0 = 70; // docked cup width (px); height follows the 100x150 viewBox
  let cur = '', lastY = scrollY, tilt = 0, landed = false;

  const pour = key => {
    if (key === cur) return; cur = key; const d = D[key];
    ['cap', 'top', 'milk', 'base'].forEach(k => { const v = d[k];
      lv[k].style.transform = `scaleY(${v ? v[0] : 0})`; if (v) lv[k].style.fill = v[1]; });
    el.classList.toggle('iced', !!d.iced); el.classList.toggle('hot', !d.iced && !!(d.top || d.milk));
    label.classList.remove('on'); setTimeout(() => { label.textContent = d.label; label.classList.add('on'); }, reduce ? 0 : 180);
  };

  const secs = Object.keys(MAP).map(id => document.getElementById(id)).filter(Boolean);
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, clamp = t => Math.min(1, Math.max(0, t));

  const frame = () => {
    const vw = innerWidth, vh = innerHeight, y = scrollY;
    // where it starts: the anchor box inside the hero (moves with the page)
    anchor = anchors.find(x => x.offsetParent) || anchors[0];
    const a = anchor.getBoundingClientRect(), s0 = a.width / W0;
    // where it docks: left gutter if there is room, else small in the bottom-left corner
    const gutter = (vw - Math.min(1180, vw * .92)) / 2, side = gutter >= 100;
    const s1 = side ? 1 : .5, h1 = W0 * 1.5 * s1;
    const dx = side ? (gutter - W0) / 2 : 12, dy = side ? vh / 2 - h1 / 2 : vh - h1 - 18;
    const t = ease(clamp(y / (vh * .7)));
    let x = lerp(a.left, dx, t), yy = lerp(a.top, dy, t), s = lerp(s0, s1, t), o = 1;
    // data-late: hero already shows a big cup, so the small one only fades in once it peels away
    if (anchor.dataset.late !== undefined) o = clamp((t - .25) / .35);
    // final drop into the Order button over the last half screen of the page
    const max = document.documentElement.scrollHeight - vh, e = ease(clamp((y - (max - vh * .5)) / (vh * .45)));
    if (fab && e > 0) { const f = fab.getBoundingClientRect();
      x = lerp(x, f.left + f.width / 2 - W0 * .15, e); yy = lerp(yy, f.top - 6, e); s = lerp(s, .3, e); o = 1 - clamp((e - .75) / .25); }
    if (e >= .98 && !landed) { landed = true; fab && (fab.classList.remove('bump'), void fab.offsetWidth, fab.classList.add('bump')); }
    if (e < .5) landed = false;
    el.style.transform = `translate(${x}px,${yy}px) scale(${s})`; el.style.opacity = o;
    el.style.pointerEvents = o < .5 ? 'none' : ''; el.classList.toggle('docked', t > .95 && e < .1);
    // slosh: tilt with scroll speed, spring back
    if (!reduce) { tilt = lerp(tilt, Math.max(-14, Math.min(14, (y - lastY) * .6)), .2); inner.style.transform = `rotate(${tilt}deg)`; }
    lastY = y;
    let act = secs[0]; secs.forEach(sct => { if (sct.getBoundingClientRect().top < vh * .5) act = sct; });
    pour(t < .15 && act === secs[0] ? (MAP[act.id] === 'espresso' ? 'empty' : MAP[act.id]) : MAP[act.id]);
  };
  // run every frame while scrolling/settling so the tilt springs back smoothly
  let raf = 0, idle = 0;
  const loop = () => { frame(); if (++idle < 40) raf = requestAnimationFrame(loop); else raf = 0; };
  const kick = () => { idle = 0; if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  // appear after the intro loader (index) or right away (matcha page)
  addEventListener('load', () => setTimeout(() => { el.classList.add('show'); kick(); }, document.getElementById('loader') && !reduce && !window.__jlArrive ? 1500 : 400));
  frame();
})();
