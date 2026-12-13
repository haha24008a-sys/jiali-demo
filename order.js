// Pickup ordering: "Add" buttons (rendered by menu.js), a cart drawer, checkout sends the order to Jia Li's WhatsApp.
(() => {
  const { byId, esc, unit } = window.JL_MENU;
  const WA = '6588384738';
  // PayNow receiver. shortcut: assumes her PayNow is on the WhatsApp number; confirm with Jia Li (or switch to her UEN, type 2) before real use.
  const PAYNOW = { type: 0, id: '+6588384738', show: '8838 4738', name: 'Jia Li Coffee Roaster' };
  // index = getDay(), minutes from midnight; Saturday not listed by the shop
  const HOURS = [[540, 1050], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], null];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const money = n => 'S$' + n.toFixed(2);
  const fmt = m => { const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}:${String(mm).padStart(2, '0')}${h >= 12 ? 'pm' : 'am'}`; };

  // ---- cart state (kept across both pages) ----
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('jiali-cart')) || []; } catch { cart = []; }
  cart = cart.filter(l => l && byId[l.id] && l.qty > 0); // drops lines from older versions / removed drinks
  const save = () => localStorage.setItem('jiali-cart', JSON.stringify(cart));
  const desc = l => { const m = byId[l.id], bits = [];
    if (m.hot !== undefined && m.iced !== undefined) bits.push(l.temp);
    if (l.oat) bits.push(m.oat === 2 ? 'oat milk x2' : 'oat milk');
    if (l.shot) bits.push('extra shot');
    if (l.beans === 'so') bits.push('SO-Colombia beans');
    if (l.sugar && l.sugar !== 'normal') bits.push(l.sugar);
    if (m.bag) bits.push('250g', l.roast, l.grind);
    return bits.join(', '); };

  // sale discount (menu.js SALE): 10% off every line except the Deals tab, until the sale ends
  const sub = () => cart.reduce((s, l) => s + unit(l) * l.qty, 0);
  const { SALE, onSale } = window.JL_MENU;
  const off = () => Math.round(cart.reduce((s, l) => s + (onSale(byId[l.id]) ? unit(l) * l.qty : 0), 0) * SALE.pct) / 100;
  const OFF_LABEL = SALE.label;

  // ---- UI ----
  document.body.insertAdjacentHTML('beforeend', `
  <button class="fab" id="fab" type="button" aria-haspopup="dialog" aria-controls="cart">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h13l-1.5 10.5a2 2 0 0 1-2 1.5h-6a2 2 0 0 1-2-1.5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3c-1 1.2 1 2 0 3.2M12 3c-1 1.2 1 2 0 3.2"/></svg>
    <span>Order</span><b id="fabN">0</b>
  </button>
  <div class="scrim" id="scrim" hidden></div>
  <aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cartT" hidden>
    <div class="cart-h"><h2 id="cartT">Your cart</h2><button class="cx" id="cartX" type="button" aria-label="Close order">✕</button></div>
    <p class="cart-sub">Pick up at Blk 616 CCK St 62 #06-267.</p>
    <ul class="lines" id="lines"></ul>
    <div class="empty" id="empty">Nothing here yet. Tap <b>+</b> next to a drink on the menu.</div>
    <button class="btn ghosty repeat" id="repeat" type="button" hidden></button>
    <div class="tot" id="tot"></div>
    <form class="co" id="co" novalidate>
      <label for="coName">Your name *</label>
      <input id="coName" name="name" autocomplete="name" required aria-describedby="coNameErr">
      <p class="err" id="coNameErr" role="alert"></p>
      <label for="coPhone">WhatsApp number * <small>(we'll message you when it's ready)</small></label>
      <input id="coPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" required placeholder="8123 4567" aria-describedby="coPhoneErr">
      <p class="err" id="coPhoneErr" role="alert"></p>
      <label for="coTime">Pickup time</label>
      <select id="coTime" name="time"></select>
      <label for="coNote">Notes <small>(less ice, allergies…)</small></label>
      <textarea id="coNote" name="note" rows="2" maxlength="300"></textarea>
      <button class="btn main send" type="submit">Checkout</button>
      <p class="fine">Pay by PayNow after checkout, or when you collect.</p>
    </form>
    <div class="sent" id="sent" hidden>
      <div class="pay">
        <p class="pay-k">Scan to pay · PayNow</p>
        <img id="payQr" width="200" height="200" alt="">
        <b class="pay-amt" id="payAmt"></b>
        <p id="paySaveP"><a class="btn ghosty sm" id="paySave" download="jiali-paynow.png">Save QR code</a></p>
        <p class="fine">Or PayNow to <b>${PAYNOW.show}</b> (${PAYNOW.name}). Show your payment screen when you collect.</p>
      </div>
      <h3 id="sentT" tabindex="-1">Thank you for ordering!</h3>
      <p id="sentCode" class="code"></p>
      <p id="sentMsg"></p>
      <p><a id="sentLink" class="walink" target="_blank" rel="noopener">Send this order on WhatsApp</a></p>
      <ul class="rcpt" id="rcpt"></ul>
      <dl class="info">
        <dt>Pickup</dt><dd id="sentTime"></dd>
        <dt>Where</dt><dd>Blk 616 Choa Chu Kang St 62, #06-267 · <a href="https://www.google.com/maps/dir/?api=1&amp;destination=Blk+616+Choa+Chu+Kang+Street+62+Singapore+680616" target="_blank" rel="noopener">Directions</a></dd>
      </dl>
      <p class="again-q"><b>Want to order again?</b></p>
      <div class="again"><button class="btn main" id="same" type="button">Order the same again</button>
        <button class="btn ghosty" id="clear" type="button">Start a new order</button></div>
      <p class="fine"><a href="orders.html">See my orders</a></p>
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
        ${temps.length > 1 ? `<div class="seg" role="group" aria-label="Hot or iced">${temps.map(t => `<button type="button" data-i="${i}" data-temp="${t}" aria-pressed="${l.temp === t}">${t}</button>`).join('')}</div>` : `<span class="only">${m.bag ? '250g bag' : l.temp}</span>`}
        <div class="qty"><button type="button" data-i="${i}" data-q="-1" aria-label="One less ${esc(m.name)}">−</button><span>${l.qty}</span><button type="button" data-i="${i}" data-q="1" aria-label="One more ${esc(m.name)}">+</button></div>
      </div>
      ${m.bag ? `<div class="lo opts">${[['roast', window.JL_MENU.ROASTS], ['grind', window.JL_MENU.GRINDS]].map(([k, os]) =>
        `<label class="opt">${k} <select data-i="${i}" data-k="${k}">${os.map(o => `<option ${l[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}</div>` : ''}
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

  // o = options picked on a menu card's Customise panel: { oat, shot, beans: 'so', sugar }, or a bean bag's sheet: { roast, grind, qty }
  const add = (id, want, o = {}) => {
    const m = byId[id]; if (!m) return;
    const temp = want && m[want] !== undefined ? want : m.iced !== undefined ? 'iced' : 'hot';
    const line = { id, temp, qty: 1, oat: !!(m.oat && o.oat), shot: !!(m.shot && o.shot), beans: m.beans && o.beans === 'so' ? 'so' : undefined,
      sugar: m.sugar ? (m.sugar.includes(o.sugar) ? o.sugar : 'normal') : undefined };
    const { ROASTS, GRINDS } = window.JL_MENU;
    if (m.bag) Object.assign(line, { qty: Math.max(1, Math.min(20, o.qty | 0 || 1)), roast: ROASTS.includes(o.roast) ? o.roast : ROASTS[0], grind: GRINDS.includes(o.grind) ? o.grind : GRINDS[0] });
    const hit = cart.find(l => l.id === id && l.temp === temp && !!l.oat === line.oat && !!l.shot === line.shot
      && (l.beans === 'so') === (line.beans === 'so') && (l.sugar || 'normal') === (line.sugar || 'normal') && l.roast === line.roast && l.grind === line.grind);
    hit ? hit.qty += line.qty : cart.push(line);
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
    const a = e.target.closest('[data-add]'); if (a) { e.stopPropagation(); added(a);
      let o = {}; try { o = JSON.parse(a.dataset.opts || '{}'); } catch { o = {}; }
      return add(a.dataset.add, a.dataset.temp, o); }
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
  $('co').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('co').querySelector('.send'); if (btn.disabled) return;
    const name = $('coName').value.trim();
    $('coNameErr').textContent = name ? '' : 'Please add your name so we know whose drinks these are.';
    $('coName').setAttribute('aria-invalid', !name); if (!name) return $('coName').focus();
    const phone = sgPhone($('coPhone').value);
    $('coPhoneErr').textContent = phone ? '' : 'Please add a Singapore mobile number, like 8123 4567.';
    $('coPhone').setAttribute('aria-invalid', !phone); if (!phone) return $('coPhone').focus();
    const d = off(), total = sub() - d, when = $('coTime').selectedOptions[0].textContent;
    const lines = c => ['Hi Jia Li! I would like to order for pickup:', ...(c ? [`Order: ${c}`] : []), '',
      ...cart.map(l => { const d = desc(l); return `${l.qty}x ${byId[l.id].name}${d ? ` (${d})` : ''} ${money(unit(l) * l.qty)}`; }), '',
      ...(d ? [`${OFF_LABEL}: -${money(d)}`] : []), `Total: ${money(total)}`, `Name: ${name}`, `WhatsApp: ${phone}`, `Pickup: ${when}`,
      ...($('coNote').value.trim() ? [`Notes: ${$('coNote').value.trim()}`] : [])].join('\n');
    const rcpt = cart.map(l => { const d = desc(l);
      return `<li><span>${l.qty}x ${esc(byId[l.id].name)}${d ? ` <small>${esc(d)}</small>` : ''}</span><span>${money(unit(l) * l.qty)}</span></li>`; }).join('')
      + (d ? `<li><span>${OFF_LABEL}</span><span>−${money(d)}</span></li>` : '')
      + `<li class="sum"><span>Total</span><span>${money(total)}</span></li>`;
    const snap = cart.map(l => ({ ...l }));
    btn.disabled = true; btn.textContent = 'Processing…';
    const { saved, code } = await logOrder(name, total, phone), msg = lines(code);
    btn.disabled = false; btn.textContent = 'Checkout';
    $('sentLink').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    $('sentLink').classList.toggle('must', !saved);
    $('sentMsg').textContent = saved ? 'Your order is in. Jia Li can see it now and will have it ready for pickup.'
      : 'We could not reach our order system. Please tap below to send your order on WhatsApp.';
    // thank-you screen: PayNow, receipt + pickup info, then the cart empties (the order lives on in `last` and My Orders)
    last = { cart: snap, name };
    localStorage.setItem('jiali-last', JSON.stringify(last)); localStorage.setItem('jiali-name', name); localStorage.setItem('jiali-phone', phone);
    let mine = []; try { mine = JSON.parse(localStorage.getItem('jiali-mine')) || []; } catch { mine = []; }
    mine.unshift({ at: Date.now(), code, name, when, total, saved, items: snap.map(l => ({ n: `${l.qty}x ${byId[l.id].name}`, d: desc(l), p: unit(l) * l.qty })) });
    localStorage.setItem('jiali-mine', JSON.stringify(mine.slice(0, 20)));
    $('sentT').textContent = `Thank you for ordering, ${name}!`;
    $('sentCode').textContent = code ? `Your order number is ${code}.` : '';
    $('rcpt').innerHTML = rcpt; $('sentTime').textContent = when;
    payQr(total, name);
    cart = [];
    $('coNote').value = ''; $('sent').hidden = false; render(); $('sentT').focus();
  });
  // also save the order to Supabase for the staff dashboard (admin.html). WhatsApp stays the confirmation,
  // so if this save fails the order still reaches Jia Li; we only log it.
  // resolves true when the order reached the dashboard
  // SG mobile: 8 digits starting 8 or 9; spaces, dashes and a +65 prefix are fine. Returns '' when invalid.
  const sgPhone = v => { const d = v.replace(/\D/g, '').replace(/^65(?=\d{8}$)/, ''); return /^[89]\d{7}$/.test(d) ? d : ''; };
  const logOrder = (name, total, phone) => {
    const db = window.JL_DB; if (!db) return Promise.resolve(false);
    const [day, min] = ($('coTime').value || '').split('|');
    const row = { name: name.slice(0, 60), phone, total: Math.round(total * 100) / 100, note: $('coNote').value.trim().slice(0, 300) || null,
      day: day || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' }), pickup: min ? +min : null,
      items: cart.map(l => { const d = desc(l).split(', ').filter(Boolean), m = byId[l.id];
        return { id: l.id, qty: l.qty, price: unit(l), temp: m.hot !== undefined && m.iced !== undefined ? l.temp : '', opts: d.filter(x => x !== l.temp) }; }) };
    const headers = { apikey: db.key, Authorization: `Bearer ${db.key}`, 'Content-Type': 'application/json' };
    const fail = why => { console.warn('Order not saved to dashboard:', why); return { saved: false, code: '' }; };
    // place_order (supabase.sql) inserts and hands back the order number; plain insert is the fallback if it's missing
    return fetch(`${db.url}/rest/v1/rpc/place_order`, { method: 'POST', keepalive: true, headers, body: JSON.stringify({ o: row }) })
      .then(async r => {
        if (r.ok) return { saved: true, code: String(await r.json()) };
        if (r.status !== 404) return fail(`${r.status} ${await r.text()}`);
        const r2 = await fetch(`${db.url}/rest/v1/orders`, { method: 'POST', keepalive: true, headers: { ...headers, Prefer: 'return=minimal' }, body: JSON.stringify(row) });
        return r2.ok ? { saved: true, code: '' } : fail(`${r2.status} ${await r2.text()}`);
      })
      .catch(fail);
  };
  const again = () => { cart = last.cart.map(l => ({ ...l })); $('sent').hidden = true; render(); $('coName').focus(); };
  $('same').onclick = again; $('repeat').onclick = again;
  $('clear').onclick = () => { $('sent').hidden = true; render(); close(); toast('Pick your drinks from the menu'); };
  $('coName').value = localStorage.getItem('jiali-name') || '';
  $('coPhone').value = localStorage.getItem('jiali-phone') || '';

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
  console.assert(Object.values(byId).every(m => [m.hot, m.iced, m.bag].some(p => typeof p === 'number')), 'menu item without a price');
  render();
})();
