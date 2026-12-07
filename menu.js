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
  window.JL_MENU = { items: M, byId, esc, imgTag, photo };

  // ---------- home page menu board ----------
  const board = document.getElementById('menuBoard');
  if (board) {
    const CATS = [['coffee', 'Coffee'], ['signature', 'Signatures'], ['matcha', 'Matcha'], ['tea', 'Tea']];
    const tabs = document.getElementById('menuTabs'), panels = document.getElementById('menuPanels');
    const shot = document.getElementById('menuShot'), cap = document.getElementById('menuCap');
    // Signatures tab is written in a script font that draws itself when picked (see .sig in site.css)
    const lab = (c, l) => c === 'signature' ? `<span class="sr">${l}</span><svg class="sig" viewBox="0 0 132 36" aria-hidden="true"><text x="66" y="27" text-anchor="middle">${l}</text></svg>` : l;
    tabs.innerHTML = CATS.map(([c, l], i) => `<button role="tab" id="t-${c}" class="tab-${c}" aria-controls="p-${c}" aria-selected="${!i}" ${i ? 'tabindex="-1"' : ''}>${lab(c, l)}</button>`).join('');
    panels.innerHTML = CATS.map(([c], i) => `<div class="panel${i ? '' : ' on'}" id="p-${c}" role="tabpanel" aria-labelledby="t-${c}">${
      M.filter(m => m.cat === c).map(m => `<div class="item" data-id="${m.id}" tabindex="0">
        <div><b>${esc(m.name)}</b>${m.badge ? `<em class="badge">${m.badge}</em>` : ''}<small>${esc(m.desc.split(/[.:]/)[0])}</small></div>
        <span class="dots"></span><span class="pr${m.hot === undefined ? ' na' : ''}">${pr(m.hot)}</span><span class="pr${m.iced === undefined ? ' na' : ''}">${pr(m.iced)}</span>
        <button class="add" type="button" data-add="${m.id}" aria-label="Add ${esc(m.name)} to order">+</button></div>`).join('')}</div>`).join('');
    let shown = '', temp = 'iced';
    // photo card: picture, description, hot/iced switch, price and an add-to-order button
    const paint = m => {
      shot.innerHTML = imgTag(m, temp); if (window.JL_FX) { window.JL_FX.skel(shot); window.JL_FX.tint && window.JL_FX.tint(shot.closest('.menu-photo')); }
      const both = m.hot !== undefined && m.iced !== undefined;
      cap.innerHTML = `<b>${esc(m.name)}</b><span>${esc(m.desc)}</span>
        <span class="cap-buy">${both ? `<span class="seg" role="group" aria-label="Hot or iced">${['hot', 'iced'].map(t => `<button type="button" data-ctemp="${t}" aria-pressed="${t === temp}">${t}</button>`).join('')}</span>` : `<span class="only">${temp}</span>`}
          <b class="cap-price">$${m[temp].toFixed(2)}</b>
          <button class="btn main sm" type="button" data-add="${m.id}" data-temp="${temp}">Add to order</button></span>`; };
    const show = id => { if (id === shown) return; shown = id; const m = byId[id];
      if (m[temp] === undefined) temp = m.iced !== undefined ? 'iced' : 'hot';
      shot.classList.add('swap'); setTimeout(() => { paint(m); shot.classList.remove('swap'); }, 180); };
    cap.addEventListener('click', e => { const b = e.target.closest('[data-ctemp]'); if (!b) return;
      temp = b.dataset.ctemp; paint(byId[shown]); cap.querySelector(`[data-ctemp="${temp}"]`).focus(); });
    panels.addEventListener('mouseover', e => { const r = e.target.closest('.item'); r && show(r.dataset.id); });
    panels.addEventListener('focusin', e => { const r = e.target.closest('.item'); r && show(r.dataset.id); });
    const tb = [...tabs.children];
    const pick = t => { window.JL_SCENE && JL_SCENE(t.id.slice(2)); tb.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).classList.toggle('on', on); });
      show(document.querySelector(`#${t.getAttribute('aria-controls')} .item`).dataset.id); };
    tb.forEach((t, i) => { t.onclick = () => pick(t);
      t.onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tb[(i + d + tb.length) % tb.length]; pick(n); n.focus(); } }; });
    window.JL_SCENE && JL_SCENE('coffee');
    show('latte');
  }

  // ---------- matcha page cards ----------
  const grid = document.getElementById('matchaGrid');
  if (grid) grid.innerHTML = M.filter(m => m.cat === 'matcha' || m.cat === 'tea').map(m => `<article class="mc reveal">
      <figure>${imgTag(m, m.iced !== undefined ? 'iced' : 'hot')}</figure>
      <div><div class="mc-h"><h3>${esc(m.name)}</h3><span class="mc-p">${m.hot !== undefined && m.iced !== undefined ? `$${pr(m.hot)} / $${pr(m.iced)}` : '$' + pr(m.iced ?? m.hot)}</span></div>
        <p>${esc(m.desc)}</p>${m.badge ? `<span class="chip">${m.badge}</span>` : ''}
        <button class="add wide" type="button" data-add="${m.id}">Add to order</button></div></article>`).join('');
})();
