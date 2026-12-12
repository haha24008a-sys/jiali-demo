// Jia Li's real menu (from their online shop), shared by the home menu, matcha page and order cart.
// hot/iced = price, or undefined when that version isn't sold. Photos: their shop photos, compressed into assets/shop/.
(() => {
  const P = id => `assets/shop/${id}.webp`;
  const SUGAR3 = ['normal', 'less sweet', 'no sugar'], SUGAR2 = ['normal', 'less sweet'];
  const M = [
    // --- coffee classics ---
    { id: 'espresso', cat: 'coffee', name: 'Espresso', hot: 3.5, img: { hot: P('cnKCYOcgh2OT1meIeOSl') }, fb: 'jiali-38',
      desc: 'A 3-origin blend (Brazil, Timor Leste, Colombia): dark cherries, hazelnuts and fresh green apple acidity.', shot: 1, beans: 'free' },
    { id: 'americano', cat: 'coffee', name: 'Americano', hot: 4, iced: 4.5, img: { hot: P('cvuGdEP0WouETZJOFwZf'), iced: P('LqnACVFgaWG7Mcpv70Wd') }, fb: 'jiali-41',
      desc: 'Medium body with continental complexity. Hot water opens up the aromatic oils for a surprisingly aromatic cup.', shot: 1, beans: 'paid' },
    { id: 'piccolo', cat: 'coffee', name: 'Piccolo', hot: 4, img: { hot: P('BfonJlQ2aQOkimpgRl7v') }, fb: 'jiali-39',
      desc: 'A ristretto shot with a little steamed milk, so the coffee is softened rather than diluted.', shot: 1, oat: 1, beans: 'paid' },
    { id: 'latte', cat: 'coffee', name: 'Latte', hot: 4.5, iced: 5, img: { hot: P('sIa5di0Ghb5gyem7hknp'), iced: P('dupiDHkkZyD6yQsJDP6z') }, fb: 'jiali-16',
      desc: 'The coffee equivalent of a warm hug: milk chocolate, toasted hazelnut and a hint of red apple sweetness.', shot: 1, oat: 1, beans: 'paid' },
    { id: 'cappuccino', cat: 'coffee', name: 'Cappuccino', hot: 4.5, iced: 5, img: { hot: P('jfNqptQAGRDhdRNTJ1UY'), iced: P('kt0cklHGBs08tmJ3ctjT') }, fb: 'jiali-13',
      desc: 'Thick dark crema against white foam. Heavy, nutty and chocolatey, with a dash of cocoa on top.', shot: 1, oat: 1, beans: 'paid' },
    { id: 'mocha', cat: 'coffee', name: 'Mocha', hot: 5, iced: 5.5, img: { hot: P('xcZ5IUIj1BnfDTSfyrkV'), iced: P('taIqJ7gjd4ExU1WOem2I') }, fb: 'jiali-25',
      desc: 'Homemade dark mocha sauce: velvety and rich, the perfect bridge between coffee and chocolate.', shot: 1, oat: 1, beans: 'paid' },
    { id: 'creamy', cat: 'coffee', name: 'Creamy Latte', hot: 5, iced: 5.5, img: { hot: P('RzlW3lhsr0TAHZnJhVhA'), iced: P('7tChjLwOnU33Cqqz9mQm') }, fb: 'jiali-31',
      desc: 'Butter-topped for a silky texture: milk chocolate, a buttery finish and a hint of butterscotch.', shot: 1, oat: 1 },
    { id: 'chocolate', cat: 'coffee', name: 'Chocolate', hot: 4.5, iced: 5, img: { hot: P('38wXFqI4RlJW8NROMmbY'), iced: P('laiTJUUh7V8u6S4fCwVb') }, fb: 'jiali-29',
      desc: 'Homemade chocolate sauce, sweet enough to be a treat and dark enough to taste grown-up. No coffee.', oat: 1 },
    // --- signatures ---
    { id: 'aerococo', cat: 'signature', name: 'Aerococo', iced: 6, badge: 'Signature', img: { iced: P('sfcskMvvp9MnrL8ezvMm') }, fb: 'jiali-32',
      desc: 'Coconut water with aerated Colombia single-origin coffee. Simple, refreshing, loved by the neighbourhood.' },
    { id: 'cocobrew', cat: 'signature', name: 'Cocobrew', iced: 6, badge: 'Signature', img: { iced: P('B61AtOb7kpjKgRUolcJQ') }, fb: 'jiali-32',
      desc: 'Cold brew steeped in coconut water with SO Colombia coffee and a few tea leaves, brewed with patience.' },
    { id: 'tonic', cat: 'signature', name: 'Espresso Tonic', iced: 6, badge: 'Signature', img: { iced: P('6Aq84A5PzKsLf0yION4e') }, fb: 'jiali-30',
      desc: 'Super cold and fizzy, with a juicy citrus-like sweetness. Like a coffee mocktail.' },
    { id: 'montblanc', cat: 'signature', name: 'Osmanthus Mont Blanc', iced: 6.5, badge: 'New', img: { iced: P('isIVnAg2ZXELv512FM4f') }, fb: 'jiali-02',
      desc: 'Floral and elegant, topped with osmanthus cold foam. Autumn in a glass.' },
    // --- matcha ---
    { id: 'magic', cat: 'matcha', name: 'Magic Matcha', iced: 6.5, badge: 'Signature', img: { iced: P('J2iUQTLhAZNP4QTXOGBh') }, fb: 'jiali-03',
      desc: 'An upside-down matcha: a pillowy cloud of sweet matcha foam floating over ice-cold milk.', oat: 1, sugar: SUGAR3 },
    { id: 'matcha', cat: 'matcha', name: 'Matcha', hot: 5.5, iced: 6, img: { hot: P('hJgK39pihRXzNWTDv5hl'), iced: P('AZp1TW5oWjeT3wlInLT8') }, fb: 'jiali-34',
      desc: 'Ceremonial-grade matcha, hand-whisked with no clumps: fresh, grassy, smooth and rich.', oat: 1, sugar: SUGAR3 },
    { id: 'dirty', cat: 'matcha', name: 'Dirty Matcha', hot: 6.5, iced: 7, img: { hot: P('6b6kXapXdABRBo9CMNAc'), iced: P('IvWP53xfXhdhqvd5J49F') }, fb: 'jiali-27',
      desc: 'Creamy matcha meets a bold espresso shot. The coffee softens, the matcha sweetens.', shot: 1, oat: 1, sugar: SUGAR3 },
    { id: 'strawberry', cat: 'matcha', name: 'Strawberry Matcha', iced: 6.5, badge: 'New', img: { iced: P('O29EJymceOOJVjMvXfJK') }, fb: 'jiali-21',
      desc: 'A fan favourite in three tones: jammy summer strawberries under smooth, earthy matcha.', oat: 1, sugar: SUGAR2 },
    { id: 'mango', cat: 'matcha', name: 'Mango Matcha', iced: 6.5, badge: 'New', img: { iced: P('4xLxHa5NGkSNn9P9iFOt') }, fb: 'jiali-12',
      desc: 'Bold umami matcha with golden ripe mango. A layered tropical holiday.', oat: 1, sugar: SUGAR2 },
    { id: 'guava', cat: 'matcha', name: 'Guava Matcha', iced: 6.5, badge: 'New', img: { iced: P('2zZQxZCcma98WByisntx') }, fb: 'jiali-23',
      desc: 'A vibrant tropical escape that brings a splash of pink to your matcha.', oat: 1, sugar: SUGAR2 },
    { id: 'cocochacha', cat: 'matcha', name: 'Cocochacha', iced: 6.5, img: { iced: P('o0QlyASRsBBoMPI8ddXk') }, fb: 'jiali-28',
      desc: 'Pure coconut water and quality matcha: naturally sweet, full of electrolytes and very light.' },
    // --- tea ---
    { id: 'tgy', cat: 'tea', name: 'Tie Guan Yin (Roasted)', iced: 4.5, img: { iced: P('okzFWvHLGXHhhYqbz9NY') }, fb: 'jiali-11',
      desc: 'Premium roasted Tie Guan Yin, steeped and served chilled over ice. Floral, with an oolong finish.' },
    { id: 'autumn', cat: 'tea', name: 'Autumn Tie Guan Yin', iced: 5, badge: 'New', img: { iced: P('BmBAq7tpelJGwsD0YCSI') }, fb: 'jiali-11',
      desc: 'Smooth cold-brew Tie Guan Yin under sweet osmanthus cold foam.' },
    { id: 'spring', cat: 'tea', name: 'Spring Tie Guan Yin', iced: 5.5, badge: 'New', img: { iced: P('oLTWQH01kN9Mb4vA6r6p') }, fb: 'jiali-11',
      desc: 'Slow-steeped Tie Guan Yin cold brew under velvety matcha cold foam. Roasted tea meets creamy green.' },
    // --- deal ---
    { id: 'deal', cat: 'deal', name: '2 for $10: Ice Mocha + Ice Matcha', iced: 10, badge: 'Limited', img: { iced: P('eV1uKH0SQNpureeufJUz') }, fb: 'jiali-06',
      desc: 'One Ice Mocha and one Ice Matcha for $10. Oat milk +$0.50 each.', oat: 2, sugar: SUGAR3 },
    // --- coffee beans: retail 250g bags (prices from Jia Li, 2026-12-12)
    { id: 'harbour', cat: 'beans', name: 'Little Habor', bag: 15, badge: 'Blend', img: { bag: P('bag-little-harbour') }, fb: 'jiali-38',
      desc: 'A balanced, comforting daily cup bringing together coffees from Brazil, Guatemala and Colombia through a mix of pulped natural and fully washed processing. Expect rich dark cherries and sweet red apples, with a smooth hazelnut finish.',
      info: { kind: 'Signature blend', rows: [['Origin', 'Brazil, Colombia, Guatemala'], ['Farm', 'Cerrado, Quebraditas, Baja Verapaz'], ['Process', 'Mixed (pulped natural + fully washed)']],
        notes: [['Dark Cherries', '#6e1423'], ['Red Apples', '#c8302c'], ['Hazelnuts', '#a0703c']] } },
    { id: 'naranja', cat: 'beans', name: 'Naranja Salsa', bag: 20, badge: 'Single origin', img: { bag: P('bag-naranja') }, fb: 'jiali-38',
      desc: 'Grown at 1,900 MASL at Finca Quebraditas in Oporapa, Huila, Colombia, this Orange Bourbon lot is crafted using a Washed Double Anaerobic Thermal Shock process. The result is a vibrant, fruit-forward cup bursting with white nectarines, candied orange and sweet pineapples: juicy, expressive and clean from start to finish.',
      info: { kind: 'Single origin', rows: [['Origin', 'Colombia'], ['Region', 'Oporapa, Huila'], ['Altitude', '1,900 MASL'], ['Farm', 'Finca Quebraditas'], ['Varietal', 'Orange Bourbon'], ['Process', 'Washed Double Anaerobic Thermal Shock']],
        notes: [['White Nectarine', '#eea77a'], ['Candied Orange', '#e27522'], ['Pineapple', '#e3b92f']] } },
  ];
  const ROASTS = ['espresso roast', 'filter roast'], GRINDS = ['whole bean', 'espresso grind', 'filter grind', 'french press grind'];
  const byId = Object.fromEntries(M.map(m => [m.id, m]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pr = n => n === undefined ? '–' : (n % 1 ? n.toFixed(2).replace(/0$/, '') : n);
  const photo = (m, t) => m.img[t] || m.img.iced || m.img.hot;
  const imgTag = (m, t, extra = '') => `<img src="${photo(m, t)}" alt="${esc(m.name)}" loading="lazy" ${extra} onerror="this.onerror=null;this.src='assets/${m.fb}.webp'">`;
  // price of one drink with its options (l = { id, temp, oat, shot, beans })
  const unit = l => { const m = byId[l.id];
    return m[l.temp] + (l.oat ? (m.oat === 2 ? 1 : .5) : 0) + (l.shot ? 1 : 0) + (l.beans === 'so' && m.beans === 'paid' ? .5 : 0); };
  // Sample a card photo: bucket saturated pixels by hue (grey studio backdrop and white cups drop out), keep the two biggest hue groups.
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), tints = new Map();
  cv.width = cv.height = 32;
  const palette = img => {
    if (tints.has(img.currentSrc)) return tints.get(img.currentSrc);
    let d; try { cx.clearRect(0, 0, 32, 32); cx.drawImage(img, 0, 0, 32, 32); d = cx.getImageData(0, 0, 32, 32).data; } catch { return null; }
    const bins = Array.from({ length: 12 }, (_, i) => ({ i, n: 0, r: 0, g: 0, b: 0 }));
    for (let p = 0; p < d.length; p += 4) {
      const r = d[p], g = d[p + 1], b = d[p + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
      if (mx < 45 || c / mx < .28) continue;
      const h = (mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60;
      const k = bins[Math.floor(h / 30) % 12]; k.n++; k.r += r; k.g += g; k.b += b;
    }
    const top = bins.filter(k => k.n > 3).sort((x, y) => y.n - x.n);
    const col = (k, dim = 1) => { const r = k.r / k.n, g = k.g / k.n, b = k.b / k.n, f = Math.min(1.3, 235 / Math.max(r, g, b)) * dim; return `rgb(${r * f | 0},${g * f | 0},${b * f | 0})`; };
    const far = top.find(k => Math.min(Math.abs(k.i - top[0].i), 12 - Math.abs(k.i - top[0].i)) >= 2 && k.n > top[0].n * .08);
    const out = top.length ? [col(top[0]), far ? col(far) : col(top[0], .62)] : null; // one-colour drinks get a deeper shade of it
    tints.set(img.currentSrc, out); return out;
  };
  const tint = card => {
    const img = card && card.querySelector('img'); if (!img) return;
    const go = () => { const t = img.naturalWidth && palette(img); if (t) { card.style.setProperty('--c1', t[0]); card.style.setProperty('--c2', t[1]); } };
    img.complete ? go() : img.addEventListener('load', go, { once: true });
  };
  // sale: 10% off everything except the Deals tab, until the end of Sun 7 Mar 2027 (Singapore time)
  const SALE = { pct: 10, until: Date.parse('2027-03-08T00:00:00+08:00'), label: '10% off everything' };
  const onSale = m => Date.now() < SALE.until && m.cat !== 'deal';
  const salePrice = (m, n) => onSale(m) ? Math.round(n * (100 - SALE.pct)) / 100 : n;
  const priceHtml = (m, n) => onSale(m) ? `<s>S$${n.toFixed(2)}</s> S$${salePrice(m, n).toFixed(2)}` : `S$${n.toFixed(2)}`;
  window.JL_MENU = { items: M, byId, esc, imgTag, photo, unit, tint, ROASTS, GRINDS, SALE, onSale, salePrice };

  // sale countdown strip, hung under the fixed header; removes itself when the sale ends
  const top = document.getElementById('top');
  if (top && Date.now() < SALE.until) {
    top.insertAdjacentHTML('beforeend', `<p class="sale-bar" role="status"><b>${SALE.label}</b> · ends in <time></time></p>`);
    const bar = top.querySelector('.sale-bar'), t = bar.querySelector('time'), pad = n => String(n).padStart(2, '0');
    const tick = () => { const s = Math.floor((SALE.until - Date.now()) / 1000);
      if (s <= 0) { bar.remove(); clearInterval(iv); return; }
      t.textContent = `${Math.floor(s / 86400)}d ${pad(Math.floor(s / 3600) % 24)}h ${pad(Math.floor(s / 60) % 60)}m ${pad(s % 60)}s`; };
    const iv = setInterval(tick, 1000); tick(); }

  // ---------- shop: category pills + product cards (home carousel, menu page grid) ----------
  const shop = document.getElementById('shop');
  if (shop) {
    const CATS = [['hot', 'Hot Classic', m => m.cat === 'coffee' && m.hot !== undefined, 'hot'],
      ['iced', 'Iced Classic', m => m.cat === 'coffee' && m.iced !== undefined, 'iced'],
      ['signature', 'Iced Signature', m => m.cat === 'signature', 'iced'],
      ['matcha', 'Matcha Series', m => m.cat === 'matcha', 'iced'],
      ['tea', 'Tea Series', m => m.cat === 'tea', 'iced'],
      ['deal', 'Deals', m => m.cat === 'deal', 'iced'],
      ['beans', 'Coffee Beans', m => m.cat === 'beans', 'bag']];
    const pills = shop.querySelector('.pills'), list = shop.querySelector('.cards'), dots = shop.querySelector('.dots');
    pills.innerHTML = CATS.map(([c, l]) => `<button type="button" data-cat="${c}" aria-pressed="false">${l}</button>`).join('');
    const money = n => 'S$' + n.toFixed(2);
    const grp = (k, label, opts) => `<div class="og"><span>${label}</span><div>${opts.map(([v, t]) => `<button type="button" data-o="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
    const card = (m, temp, cat) => { const both = m.hot !== undefined && m.iced !== undefined && cat !== 'hot' && cat !== 'iced'; // classic tabs already fix hot/iced
      const og = [both && grp('temp', 'Temperature', [['hot', 'Hot'], ['iced', 'Iced']]),
        m.oat && grp('oat', 'Milk preference', [['', 'Regular milk'], ['1', `Oat milk +$${m.oat === 2 ? '1' : '0.50'}`]]),
        m.shot && grp('shot', 'Caffeine boost', [['', 'Standard'], ['1', 'Extra shot +$1']]),
        m.beans && grp('beans', 'Beans', [['', 'House blend'], ['so', `SO-Colombia${m.beans === 'paid' ? ' +$0.50' : ''}`]]),
        m.sugar && grp('sugar', 'Sweetness', m.sugar.map(x => [x, x[0].toUpperCase() + x.slice(1)]))].filter(Boolean).join('');
      return `<article class="pc" data-id="${m.id}" data-temp="${temp}">${onSale(m) ? `<span class="sale-tag" aria-label="${SALE.pct}% off">−${SALE.pct}%</span>` : ''}
        <figure>${imgTag(m, temp)}</figure>
        <h3>${esc(m.name)}${m.badge ? ` <em>${m.badge}</em>` : ''}</h3><p>${esc(m.desc)}</p>
        <div class="pc-f"><span class="pc-p">${priceHtml(m, m[temp])}</span>
          ${m.info ? `<button type="button" class="pc-c" data-info="${m.id}">Details</button>` : og ? `<button type="button" class="pc-c" aria-expanded="false">Customise</button>` : ''}
          <button type="button" class="pc-a" data-add="${m.id}" data-temp="${temp}" data-opts="{}" aria-label="Add ${esc(m.name)} to cart">+</button></div>
        ${og ? `<div class="pc-o" hidden>${og}</div>` : ''}</article>`; };
    // a card's Customise picks: sync pressed buttons, price, photo and what its + button adds
    const sync = el => { const m = byId[el.dataset.id], st = JSON.parse(el.querySelector('.pc-a').dataset.opts), temp = el.dataset.temp;
      el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.o === 'temp' ? temp : st[b.dataset.o] || (b.dataset.o === 'sugar' ? 'normal' : '')) === b.dataset.v));
      el.querySelector('.pc-p').innerHTML = priceHtml(m, unit({ id: m.id, temp, ...st }));
      Object.assign(el.querySelector('.pc-a').dataset, { temp }); };
    list.addEventListener('click', e => {
      const inf = e.target.closest('[data-info], .pc figure, .pc h3'), bean = inf && byId[inf.dataset.info || inf.closest('.pc').dataset.id];
      if (bean && bean.info) return sheet(bean);
      const c = e.target.closest('.pc-c'); if (c) { const o = c.closest('.pc').querySelector('.pc-o'), on = o.hidden;
        o.hidden = !on; c.setAttribute('aria-expanded', on); c.closest('.pc').classList.toggle('open', on); return; }
      const b = e.target.closest('[data-o]'); if (!b) return; const el = b.closest('.pc'), add = el.querySelector('.pc-a');
      if (b.dataset.o === 'temp') { el.dataset.temp = b.dataset.v; el.querySelector('figure').innerHTML = imgTag(byId[el.dataset.id], b.dataset.v); tint(el); }
      else { const st = JSON.parse(add.dataset.opts); st[b.dataset.o] = b.dataset.v; add.dataset.opts = JSON.stringify(st); }
      sync(el); });
    // carousel dots (home): one per screenful of cards
    const paintDots = () => { if (!dots) return; const n = Math.max(1, Math.ceil(list.scrollWidth / list.clientWidth - .05)), i = Math.round(list.scrollLeft / list.clientWidth);
      dots.innerHTML = n < 2 ? '' : Array.from({ length: n }, (_, k) => `<button type="button" aria-label="Page ${k + 1} of ${n}" aria-current="${k === i}"></button>`).join(''); };
    dots && dots.addEventListener('click', e => { const k = [...dots.children].indexOf(e.target); if (k >= 0) list.scrollTo({ left: k * list.clientWidth, behavior: 'smooth' }); });
    let raf; list.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paintDots); }, { passive: true });
    addEventListener('resize', paintDots);
    const pick = c => { const [cat, , test, temp] = CATS.find(x => x[0] === c) || CATS[0];
      pills.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
      list.innerHTML = M.filter(test).map(m => card(m, temp, cat)).join(''); list.querySelectorAll('.pc').forEach(el => { tint(el); el.querySelector('.pc-o') && sync(el); });
      list.scrollLeft = 0; paintDots(); };
    // 3D tilt toward the cursor (mouse/trackpad only, motion allowed)
    if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
      list.addEventListener('pointermove', e => { const c = e.target.closest('.pc'); if (!c) return;
        const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.classList.add('tilting'); c.style.transform = `perspective(900px) rotateX(${(.5 - py) * 8}deg) rotateY(${(px - .5) * 10}deg)`; });
      list.addEventListener('pointerout', e => { const c = e.target.closest('.pc'); if (c && !c.contains(e.relatedTarget)) { c.style.transform = ''; c.classList.remove('tilting'); } });
    } else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // touch: the tapped card tilts slightly and its photo pops, until another card is tapped
      list.addEventListener('pointerdown', e => { const c = e.target.closest('.pc'); if (!c || c.classList.contains('tilting')) return;
        list.querySelectorAll('.tilting').forEach(x => { x.classList.remove('tilting'); x.style.transform = ''; });
        c.classList.add('tilting'); c.style.transform = 'perspective(900px) rotateX(4deg) rotateY(-5deg)'; });
    }
    pills.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { pick(b.dataset.cat); if (shop.classList.contains('grid')) history.replaceState(null, '', '#' + b.dataset.cat); } });
    pick(CATS.some(x => x[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'hot');
    console.assert(CATS.every(([, , t]) => M.some(t)), 'shop: an empty category');
  }

  // ---------- coffee bean detail sheet (origin, farm, process, tasting notes, roast/grind/qty) ----------
  let dlg;
  const sheet = m => {
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'bs'; dlg.setAttribute('aria-labelledby', 'bsT'); document.body.append(dlg);
      dlg.addEventListener('click', e => {
        if (e.target === dlg || e.target.closest('.bs-x')) return dlg.close();
        const add = dlg.querySelector('[data-add]'), st = JSON.parse(add.dataset.opts), b = e.target.closest('[data-r],[data-q]');
        if (b && b.dataset.r) st.roast = b.dataset.r;
        if (b && b.dataset.q) st.qty = Math.max(1, Math.min(20, st.qty + +b.dataset.q));
        if (b) paint(st);
        if (e.target.closest('[data-add]')) setTimeout(() => dlg.close(), 450); });
      dlg.addEventListener('change', e => { const st = JSON.parse(dlg.querySelector('[data-add]').dataset.opts); st.grind = e.target.value; paint(st); }); }
    const i = m.info;
    dlg.innerHTML = `<button type="button" class="bs-x" aria-label="Close">×</button>
      <figure>${imgTag(m, 'bag')}</figure>
      <div class="bs-b"><span class="bs-k">${esc(i.kind)}</span><h2 id="bsT">${esc(m.name)}</h2><p>${esc(m.desc)}</p>
        <dl>${i.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
          <div><dt>Tasting notes</dt><dd class="bs-n">${i.notes.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</dd></div></dl></div>
      <div class="bs-o">
        <div><span>Roast</span><div class="bs-seg">${ROASTS.map(r => `<button type="button" data-r="${r}">${r.split(' ')[0]}</button>`).join('')}</div></div>
        <div><span>Weight</span><b class="bs-pill">250g</b></div>
        <div><label for="bsG">Grind size</label><select id="bsG">${GRINDS.map(g => `<option value="${g}">${g[0].toUpperCase() + g.slice(1)}</option>`).join('')}</select></div>
        <div><span>Quantity</span><div class="bs-q"><button type="button" data-q="-1" aria-label="One less bag">−</button><output>1</output><button type="button" data-q="1" aria-label="One more bag">+</button></div></div>
        <button type="button" class="bs-add" data-add="${m.id}" data-temp="bag" data-opts="{}"></button></div>`;
    paint({ roast: ROASTS[0], grind: GRINDS[0], qty: 1 });
    dlg.showModal(); dlg.scrollTop = 0; };
  const paint = st => { const add = dlg.querySelector('[data-add]'), m = byId[add.dataset.add];
    add.dataset.opts = JSON.stringify(st); add.textContent = `Add to order · S$${(salePrice(m, m.bag) * st.qty).toFixed(2)}`;
    dlg.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.roast));
    dlg.querySelector('#bsG').value = st.grind; dlg.querySelector('.bs-q output').textContent = st.qty; };

  // home 'About our beans': a tappable photo tile per bag, opening the same detail sheet
  const minis = document.querySelector('[data-bean-minis]');
  if (minis) { minis.innerHTML = M.filter(m => m.info).map(m => `<button type="button" data-info="${m.id}" aria-label="${esc(m.name)} details">
      <figure>${imgTag(m, 'bag')}</figure><b>${esc(m.name)}</b><small>${esc(m.info.kind)} · ${priceHtml(m, m.bag)}</small></button>`).join('');
    minis.addEventListener('click', e => { const b = e.target.closest('[data-info]'); b && sheet(byId[b.dataset.info]); }); }

  // ---------- matcha page cards ----------
  const grid = document.getElementById('matchaGrid');
  if (grid) grid.innerHTML = M.filter(m => m.cat === 'matcha' || m.cat === 'tea').map(m => `<article class="mc reveal">
      <figure>${imgTag(m, m.iced !== undefined ? 'iced' : 'hot')}</figure>
      <div><div class="mc-h"><h3>${esc(m.name)}</h3><span class="mc-p">${m.hot !== undefined && m.iced !== undefined ? `$${pr(m.hot)} / $${pr(m.iced)}` : '$' + pr(m.iced ?? m.hot)}</span></div>
        <p>${esc(m.desc)}</p>${m.badge ? `<span class="chip">${m.badge}</span>` : ''}
        <button class="add wide" type="button" data-add="${m.id}">Add to order</button></div></article>`).join('');
})();
