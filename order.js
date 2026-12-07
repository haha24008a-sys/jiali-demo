// Pickup ordering: "Add" buttons (rendered by menu.js), a cart drawer, checkout sends the order to Jia Li's WhatsApp.
(() => {
  const { byId, esc } = window.JL_MENU;
  const WA = '6588384738';
  // PayNow receiver. shortcut: assumes her PayNow is on the WhatsApp number; confirm with Jia Li (or switch to her UEN, type 2) before real use.
  const PAYNOW = { type: 0, id: '+6588384738', show: '8838 4738', name: 'Jia Li Coffee Roaster' };
  // index = getDay(), minutes from midnight; Saturday not listed by the shop
  const HOURS = [[540, 1050], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], null];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const money = n => '$' + n.toFixed(2);
  const fmt = m => { const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}:${String(mm).padStart(2, '0')}${h >= 12 ? 'pm' : 'am'}`; };

  // ---- cart state (kept across both pages) ----
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('jiali-cart')) || []; } catch { cart = []; }
  cart = cart.filter(l => l && byId[l.id] && l.qty > 0); // drops lines from older versions / removed drinks
  const save = () => localStorage.setItem('jiali-cart', JSON.stringify(cart));
  const unit = l => { const m = byId[l.id];
    return m[l.temp] + (l.oat ? (m.oat === 2 ? 1 : .5) : 0) + (l.shot ? 1 : 0) + (l.beans === 'so' && m.beans === 'paid' ? .5 : 0); };
  const desc = l => { const m = byId[l.id], bits = [];
    if (m.hot !== undefined && m.iced !== undefined) bits.push(l.temp);
    if (l.oat) bits.push(m.oat === 2 ? 'oat milk x2' : 'oat milk');
    if (l.shot) bits.push('extra shot');
    if (l.beans === 'so') bits.push('SO-Colombia beans');
    if (l.sugar && l.sugar !== 'normal') bits.push(l.sugar);
    return bits.join(', '); };

  // weekday-night deal: 10% off matcha drinks when pickup is Mon-Fri (weekday hours are 7-10pm only)
  const sub = () => cart.reduce((s, l) => s + unit(l) * l.qty, 0);
  const off = () => { const day = ($('coTime').value || '').split('|')[0]; if (!day) return 0;
    const wd = new Date(day + 'T12:00').getDay(); if (wd < 1 || wd > 5) return 0;
    return Math.round(cart.reduce((s, l) => s + (byId[l.id].cat === 'matcha' ? unit(l) * l.qty : 0), 0) * 10) / 100; };
  const OFF_LABEL = 'Weekday matcha 10% off';

  // ---- UI ----
  document.body.insertAdjacentHTML('beforeend', `
  <button class="fab" id="fab" type="button" aria-haspopup="dialog" aria-controls="cart">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h13l-1.5 10.5a2 2 0 0 1-2 1.5h-6a2 2 0 0 1-2-1.5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3c-1 1.2 1 2 0 3.2M12 3c-1 1.2 1 2 0 3.2"/></svg>
    <span>Order</span><b id="fabN">0</b>
  </button>
  <div class="scrim" id="scrim" hidden></div>
  <aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cartT" hidden>
    <div class="cart-h"><h2 id="cartT">Your order</h2><button class="cx" id="cartX" type="button" aria-label="Close order">✕</button></div>
    <p class="cart-sub">Pick up at Blk 616 CCK St 62 #06-267. We confirm every order on WhatsApp.</p>
    <ul class="lines" id="lines"></ul>
    <div class="empty" id="empty">Nothing here yet. Tap <b>+</b> next to a drink on the menu.</div>
    <button class="btn ghosty repeat" id="repeat" type="button" hidden></button>
    <div class="tot" id="tot"></div>
    <form class="co" id="co" novalidate>
      <label for="coName">Your name *</label>
      <input id="coName" name="name" autocomplete="name" required aria-describedby="coNameErr">
      <p class="err" id="coNameErr" role="alert"></p>
      <label for="coTime">Pickup time</label>
      <select id="coTime" name="time"></select>
      <label for="coNote">Notes <small>(less ice, allergies…)</small></label>
      <textarea id="coNote" name="note" rows="2" maxlength="300"></textarea>
      <button class="btn main send" type="submit">Send order on WhatsApp</button>
      <p class="fine">No payment online. Pay when you collect.</p>
    </form>
    <div class="sent" id="sent" hidden>
      <svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>
      <h3 id="sentT" tabindex="-1">Thank you for ordering!</h3>
      <p>Your order is ready to go in WhatsApp. <b>Tap Send there</b> so it reaches Jia Li. Didn't open? <a id="sentLink" target="_blank" rel="noopener">Tap here</a>.</p>
      <ul class="rcpt" id="rcpt"></ul>
      <dl class="info">
        <dt>Pickup</dt><dd id="sentTime"></dd>
        <dt>Where</dt><dd>Blk 616 Choa Chu Kang St 62, #06-267 · <a href="https://www.google.com/maps/dir/?api=1&amp;destination=Blk+616+Choa+Chu+Kang+Street+62+Singapore+680616" target="_blank" rel="noopener">Directions</a></dd>
        <dt>Payment</dt><dd>PayNow below, or pay when you collect.</dd>
        <dt>Confirm</dt><dd>Jia Li replies on WhatsApp to confirm your time. Need a change? Just reply to her there.</dd>
      </dl>
      <div class="pay">
        <h4>Pay now with PayNow</h4>
        <img id="payQr" width="200" height="200" alt="">
        <p>Scan with any bank app. The amount (<b id="payAmt"></b>) is filled in for you.</p>
        <p id="paySaveP">Ordering on this phone? <a id="paySave" download="jiali-paynow.png">Save the QR</a>, then pick it from your bank app's scanner.</p>
        <p>Or PayNow to <b>${PAYNOW.show}</b> (${PAYNOW.name}).</p>
        <p class="fine">After paying, send Jia Li the screenshot on WhatsApp.</p>
      </div>
      <p class="again-q"><b>Want to order again?</b></p>
      <div class="again"><button class="btn main" id="same" type="button">Order the same again</button>
        <button class="btn ghosty" id="clear" type="button">Start a new order</button></div>
    </div>
  </aside>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`);

  const $ = id => document.getElementById(id);
  const fab = $('fab'), cartEl = $('cart'), scrim = $('scrim'), lines = $('lines');
  let opener, toastT;
  // last sent order, so a returning customer can repeat it in one tap
  let last = null;
  try { last = JSON.parse(localStorage.getItem('jiali-last')); } catch { last = null; }
  if (last && !(Array.isArray(last.cart) && last.cart.every(l => l && byId[l.id] && l.qty > 0))) last = null;

  const slots = () => {
    const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' }));
    const now = sg.getHours() * 60 + sg.getMinutes();
    for (let i = 0; i < 8; i++) {
      const d = (sg.getDay() + i) % 7, h = HOURS[d]; if (!h) continue;
      const start = Math.max(h[0], i === 0 ? Math.ceil((now + 15) / 15) * 15 : 0), out = [];
      const day = new Date(Date.now() + i * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' });
      for (let m = start; m <= h[1] - 15; m += 15) out.push({ label: `${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAYS[d]} ${fmt(m)}`, v: `${day}|${m}` });
      if (out.length) return out;
    }
    return [];
  };

  const lineHtml = (l, i) => {
    const m = byId[l.id], temps = ['hot', 'iced'].filter(t => m[t] !== undefined);
    const chk = (key, label) => `<label class="opt"><input type="checkbox" data-i="${i}" data-k="${key}" ${l[key] ? 'checked' : ''}> ${label}</label>`;
    return `<li>
      <div class="ln"><img src="${window.JL_MENU.photo(m, l.temp)}" alt=""><b>${esc(m.name)}</b><span>${money(unit(l) * l.qty)}</span></div>
      <div class="lo">
        ${temps.length > 1 ? `<div class="seg" role="group" aria-label="Hot or iced">${temps.map(t => `<button type="button" data-i="${i}" data-temp="${t}" aria-pressed="${l.temp === t}">${t}</button>`).join('')}</div>` : `<span class="only">${l.temp}</span>`}
        <div class="qty"><button type="button" data-i="${i}" data-q="-1" aria-label="One less ${esc(m.name)}">−</button><span>${l.qty}</span><button type="button" data-i="${i}" data-q="1" aria-label="One more ${esc(m.name)}">+</button></div>
      </div>
      ${m.oat || m.shot || m.beans || m.sugar ? `<div class="lo opts">
        ${m.oat ? chk('oat', m.oat === 2 ? 'oat milk (both) +$1' : 'oat milk +$0.50') : ''}
        ${m.shot ? chk('shot', 'extra shot +$1') : ''}
        ${m.beans ? `<label class="opt">beans <select data-i="${i}" data-k="beans"><option value="house">Little Habor house blend</option><option value="so" ${l.beans === 'so' ? 'selected' : ''}>SO-Colombia${m.beans === 'paid' ? ' +$0.50' : ''}</option></select></label>` : ''}
        ${m.sugar ? `<label class="opt">sugar <select data-i="${i}" data-k="sugar">${m.sugar.map(s => `<option ${l.sugar === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>` : ''}
      </div>` : ''}</li>`;
  };

  let shownN = 0, shownTot = 0; // last values shown, so the ticker counts from there
  const render = () => {
    const n = cart.reduce((s, l) => s + l.qty, 0);
    const fx = window.JL_FX;
    if (fx) fx.tick($('fabN'), shownN, n, v => Math.round(v)); else $('fabN').textContent = n;
    fab.classList.toggle('has', n > 0);
    fab.setAttribute('aria-label', `Open order, ${n} item${n === 1 ? '' : 's'}`);
    $('empty').hidden = n > 0 || !$('sent').hidden; $('co').hidden = n === 0 || !$('sent').hidden;
    lines.innerHTML = cart.map(lineHtml).join('');
    const keep = $('coTime').value, ts = slots(); // rebuild pickup slots, keeping the customer's pick
    $('coTime').innerHTML = ts.length ? ts.map(t => `<option value="${t.v}">${t.label}</option>`).join('') : '<option value="">Next opening (we will confirm)</option>';
    if (ts.some(t => t.v === keep)) $('coTime').value = keep;
    const d = off(), total = sub() - d;
    $('tot').innerHTML = n ? `<span>Total</span><b>${money(shownTot)}</b>${d ? `<small class="deal-off">${OFF_LABEL}: −${money(d)}</small>` : ''}` : '';
    if (n && fx) fx.tick($('tot').querySelector('b'), shownTot, total, v => money(v === total ? v : Math.round(v * 10) / 10)) /* count in 10c steps */; else if (n) $('tot').querySelector('b').textContent = money(total);
    shownN = n; shownTot = total;
    $('repeat').hidden = n > 0 || !$('sent').hidden || !last;
    if (last) $('repeat').textContent = `Order again: ${last.cart.map(l => `${l.qty}x ${byId[l.id].name}`).join(', ')}`;
    save();
  };

  const toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };

  const add = (id, want) => {
    const m = byId[id]; if (!m) return;
    const temp = want && m[want] !== undefined ? want : m.iced !== undefined ? 'iced' : 'hot';
    const hit = cart.find(l => l.id === id && l.temp === temp && !l.oat && !l.shot && l.beans !== 'so' && (!l.sugar || l.sugar === 'normal'));
    hit ? hit.qty++ : cart.push({ id, temp, qty: 1, sugar: m.sugar ? 'normal' : undefined });
    $('sent').hidden = true; render(); toast(`${m.name} added · ${cart.reduce((s, l) => s + l.qty, 0)} in your order`);
    fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
  };

  // quick 'added' feedback on the button that was pressed
  const added = b => { if (b.dataset.busy) return; b.dataset.busy = 1; const txt = b.textContent;
    b.classList.add('added'); b.textContent = b.classList.contains('wide') || b.classList.contains('btn') ? 'Added ✓' : '✓';
    setTimeout(() => { b.textContent = txt; b.classList.remove('added'); delete b.dataset.busy; }, 1100); };

  const open = () => { opener = document.activeElement; scrim.hidden = cartEl.hidden = false;
    requestAnimationFrame(() => { cartEl.classList.add('on'); scrim.classList.add('on'); }); $('cartX').focus(); };
  const close = () => { cartEl.classList.remove('on'); scrim.classList.remove('on');
    setTimeout(() => { cartEl.hidden = scrim.hidden = true; }, 300); opener && opener.focus(); };

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'); if (a) { e.stopPropagation(); added(a); return add(a.dataset.add, a.dataset.temp); }
    const oc = e.target.closest('[data-open-cart]');
    if (oc && (cart.length || !oc.hash)) { e.preventDefault(); open(); } // empty cart + link: go to the menu instead
  });
  fab.onclick = open; $('cartX').onclick = close; scrim.onclick = close;
  document.addEventListener('keydown', e => {
    if (cartEl.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the drawer
      const f = [...cartEl.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  lines.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const l = cart[+b.dataset.i]; if (!l) return;
    if (b.dataset.temp) l.temp = b.dataset.temp;
    if (b.dataset.q) { l.qty += +b.dataset.q; if (l.qty < 1) cart.splice(+b.dataset.i, 1); }
    render(); const same = lines.querySelector(`[data-i="${b.dataset.i}"][data-q="${b.dataset.q}"]`); same && same.focus();
  });
  lines.addEventListener('change', e => { const k = e.target.dataset.k, l = cart[+e.target.dataset.i]; if (!k || !l) return;
    l[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; render();
    const back = lines.querySelector(`[data-i="${e.target.dataset.i}"][data-k="${k}"]`); back && back.focus(); });

  $('coTime').addEventListener('change', render);
  $('co').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('coName').value.trim();
    $('coNameErr').textContent = name ? '' : 'Please add your name so we know whose drinks these are.';
    $('coName').setAttribute('aria-invalid', !name); if (!name) return $('coName').focus();
    const d = off(), total = sub() - d;
    const msg = ['Hi Jia Li! I would like to order for pickup:', '',
      ...cart.map(l => { const d = desc(l); return `${l.qty}x ${byId[l.id].name}${d ? ` (${d})` : ''} ${money(unit(l) * l.qty)}`; }), '',
      ...(d ? [`${OFF_LABEL}: -${money(d)}`] : []), `Total: ${money(total)}`, `Name: ${name}`, `Pickup: ${$('coTime').selectedOptions[0].textContent}`,
      ...($('coNote').value.trim() ? [`Notes: ${$('coNote').value.trim()}`] : [])].join('\n');
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    logOrder(name, total);
    $('sentLink').href = url; window.open(url, '_blank', 'noopener');
    // thank-you screen: receipt + pickup info, then the cart empties (the order lives on in `last`)
    last = { cart: cart.map(l => ({ ...l })), name };
    localStorage.setItem('jiali-last', JSON.stringify(last)); localStorage.setItem('jiali-name', name);
    $('sentT').textContent = `Thank you for ordering, ${name}!`;
    $('rcpt').innerHTML = cart.map(l => { const d = desc(l);
      return `<li><span>${l.qty}x ${esc(byId[l.id].name)}${d ? ` <small>${esc(d)}</small>` : ''}</span><span>${money(unit(l) * l.qty)}</span></li>`; }).join('')
      + (d ? `<li><span>${OFF_LABEL}</span><span>−${money(d)}</span></li>` : '')
      + `<li class="sum"><span>Total</span><span>${money(total)}</span></li>`;
    $('sentTime').textContent = $('coTime').selectedOptions[0].textContent;
    payQr(total, name);
    cart = []; $('coNote').value = ''; $('sent').hidden = false; render(); $('sentT').focus();
  });
  // also save the order to Supabase for the staff dashboard (admin.html). WhatsApp stays the confirmation,
  // so if this save fails the order still reaches Jia Li; we only log it.
  const logOrder = (name, total) => {
    const db = window.JL_DB; if (!db) return;
    const [day, min] = ($('coTime').value || '').split('|');
    const row = { name: name.slice(0, 60), total: Math.round(total * 100) / 100, note: $('coNote').value.trim().slice(0, 300) || null,
      day: day || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' }), pickup: min ? +min : null,
      items: cart.map(l => { const d = desc(l).split(', ').filter(Boolean), m = byId[l.id];
        return { id: l.id, qty: l.qty, price: unit(l), temp: m.hot !== undefined && m.iced !== undefined ? l.temp : '', opts: d.filter(x => x !== l.temp) }; }) };
    fetch(`${db.url}/rest/v1/orders`, { method: 'POST', keepalive: true,
      headers: { apikey: db.key, Authorization: `Bearer ${db.key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row) })
      .then(r => { if (!r.ok) r.text().then(t => console.warn('Order not saved to dashboard:', r.status, t)); })
      .catch(err => console.warn('Order not saved to dashboard:', err));
  };
  const again = () => { cart = last.cart.map(l => ({ ...l })); $('sent').hidden = true; render(); $('coName').focus(); };
  $('same').onclick = again; $('repeat').onclick = again;
  $('clear').onclick = () => { $('sent').hidden = true; render(); close(); toast('Pick your drinks from the menu'); };
  $('coName').value = localStorage.getItem('jiali-name') || '';

  // ---- PayNow QR (SGQR / EMVCo payload with the amount locked in) ----
  const crc16 = str => { let c = 0xffff; for (const ch of str) { c ^= ch.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); };
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const paynow = (amount, ref) => { const p = f('00', '01') + f('01', '12')
      + f('26', f('00', 'SG.PAYNOW') + f('01', String(PAYNOW.type)) + f('02', PAYNOW.id) + f('03', '0'))
      + f('52', '0000') + f('53', '702') + f('54', amount.toFixed(2)) + f('58', 'SG')
      + f('59', PAYNOW.name.slice(0, 25)) + f('60', 'Singapore') + f('62', f('01', ref)) + '6304';
    return p + crc16(p); };
  let qrLib;
  const payQr = (amount, name) => {
    const ref = ('JIALI ' + name.toUpperCase().replace(/[^A-Z0-9 ]/g, '')).trim().slice(0, 25);
    $('payAmt').textContent = money(amount);
    $('payQr').alt = `PayNow QR code: ${money(amount)} to ${PAYNOW.name}`;
    qrLib = qrLib || new Promise((ok, no) => { const sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; sc.onload = ok; sc.onerror = no; document.head.append(sc); });
    qrLib.then(() => { const q = qrcode(0, 'M'); q.addData(paynow(amount, ref)); q.make();
      const n = q.getModuleCount(), cv = document.createElement('canvas'), sz = 10, m = 4; // PNG so bank apps can read it from photos
      cv.width = cv.height = (n + m * 2) * sz; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + m) * sz, (r + m) * sz, sz, sz);
      $('payQr').src = $('paySave').href = cv.toDataURL('image/png'); $('payQr').hidden = $('paySaveP').hidden = false; })
      .catch(() => { qrLib = null; $('payQr').hidden = $('paySaveP').hidden = true; }); // number + amount still shown
  };
  console.assert(crc16('123456789') === '29B1', 'PayNow CRC wrong');

  // self-check: every price used in the cart is a real number
  console.assert(Object.values(byId).every(m => [m.hot, m.iced].some(p => typeof p === 'number')), 'menu item without a price');
  render();
})();
