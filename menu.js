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
  ];
  const byId = Object.fromEntries(M.map(m => [m.id, m]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pr = n => n === undefined ? '–' : (n % 1 ? n.toFixed(2).replace(/0$/, '') : n);
  const photo = (m, t) => m.img[t] || m.img.iced || m.img.hot;
  const imgTag = (m, t, extra = '') => `<img src="${photo(m, t)}" alt="${esc(m.name)}" loading="lazy" ${extra} onerror="this.onerror=null;this.src='assets/${m.fb}.webp'">`;
  // price of one drink with its options (l = { id, temp, oat, shot, beans })
  const unit = l => { const m = byId[l.id];
    return m[l.temp] + (l.oat ? (m.oat === 2 ? 1 : .5) : 0) + (l.shot ? 1 : 0) + (l.beans === 'so' && m.beans === 'paid' ? .5 : 0); };
  window.JL_MENU = { items: M, byId, esc, imgTag, photo, unit };

  // ---------- shop: category pills + product cards (home carousel, menu page grid) ----------
  const shop = document.getElementById('shop');
  if (shop) {
    const CATS = [['hot', 'Hot Classic', m => m.cat === 'coffee' && m.hot !== undefined, 'hot'],
      ['iced', 'Iced Classic', m => m.cat === 'coffee' && m.iced !== undefined, 'iced'],
      ['signature', 'Iced Signature', m => m.cat === 'signature', 'iced'],
      ['matcha', 'Matcha Series', m => m.cat === 'matcha', 'iced'],
      ['tea', 'Tea Series', m => m.cat === 'tea', 'iced'],
      ['deal', 'Deals', m => m.cat === 'deal', 'iced']];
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
      return `<article class="pc" data-id="${m.id}" data-temp="${temp}">
        <figure>${imgTag(m, temp)}</figure>
        <h3>${esc(m.name)}${m.badge ? ` <em>${m.badge}</em>` : ''}</h3><p>${esc(m.desc)}</p>
        <div class="pc-f"><span class="pc-p">${money(m[temp])}</span>
          ${og ? `<button type="button" class="pc-c" aria-expanded="false">Customise</button>` : ''}
          <button type="button" class="pc-a" data-add="${m.id}" data-temp="${temp}" data-opts="{}" aria-label="Add ${esc(m.name)} to cart">+</button></div>
        ${og ? `<div class="pc-o" hidden>${og}</div>` : ''}</article>`; };
    // a card's Customise picks: sync pressed buttons, price, photo and what its + button adds
    const sync = el => { const m = byId[el.dataset.id], st = JSON.parse(el.querySelector('.pc-a').dataset.opts), temp = el.dataset.temp;
      el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.o === 'temp' ? temp : st[b.dataset.o] || (b.dataset.o === 'sugar' ? 'normal' : '')) === b.dataset.v));
      el.querySelector('.pc-p').textContent = money(unit({ id: m.id, temp, ...st }));
      Object.assign(el.querySelector('.pc-a').dataset, { temp }); };
    list.addEventListener('click', e => {
      const c = e.target.closest('.pc-c'); if (c) { const o = c.closest('.pc').querySelector('.pc-o'), on = o.hidden;
        o.hidden = !on; c.setAttribute('aria-expanded', on); c.closest('.pc').classList.toggle('open', on); return; }
      const b = e.target.closest('[data-o]'); if (!b) return; const el = b.closest('.pc'), add = el.querySelector('.pc-a');
      if (b.dataset.o === 'temp') { el.dataset.temp = b.dataset.v; el.querySelector('figure').innerHTML = imgTag(byId[el.dataset.id], b.dataset.v); }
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
      list.innerHTML = M.filter(test).map(m => card(m, temp, cat)).join(''); list.querySelectorAll('.pc').forEach(el => el.querySelector('.pc-o') && sync(el));
      list.scrollLeft = 0; paintDots(); };
    pills.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { pick(b.dataset.cat); if (shop.classList.contains('grid')) history.replaceState(null, '', '#' + b.dataset.cat); } });
    pick(CATS.some(x => x[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'hot');
    console.assert(CATS.every(([, , t]) => M.some(t)), 'shop: an empty category');
  }

  // ---------- matcha page cards ----------
  const grid = document.getElementById('matchaGrid');
  if (grid) grid.innerHTML = M.filter(m => m.cat === 'matcha' || m.cat === 'tea').map(m => `<article class="mc reveal">
      <figure>${imgTag(m, m.iced !== undefined ? 'iced' : 'hot')}</figure>
      <div><div class="mc-h"><h3>${esc(m.name)}</h3><span class="mc-p">${m.hot !== undefined && m.iced !== undefined ? `$${pr(m.hot)} / $${pr(m.iced)}` : '$' + pr(m.iced ?? m.hot)}</span></div>
        <p>${esc(m.desc)}</p>${m.badge ? `<span class="chip">${m.badge}</span>` : ''}
        <button class="add wide" type="button" data-add="${m.id}">Add to order</button></div></article>`).join('');
})();
