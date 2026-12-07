// Staff dashboard prototype: today's pickup orders, the orders table and the barista drink queue.
// Orders live in localStorage ('jiali-orders'): demo orders are seeded once, and real checkouts on the
// website (order.js) are added to the same list, so they appear here live (storage event) in another tab.
// shortcut: localStorage only works on the same browser/device; a real version needs a shared database (e.g. Supabase) + staff login.
(() => {
  const { byId, esc } = window.JL_MENU;
  const KEY = 'jiali-orders';
  const FLOW = ['pending', 'preparing', 'ready', 'completed'];
  const LABEL = { pending: 'Pending', preparing: 'Preparing', ready: 'Ready', completed: 'Completed', refunded: 'Refunded' };
  const ICON = {
    pending: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    preparing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/></svg>',
    ready: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    completed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M20 7 9 18l-5-5"/><path d="m14 7-3 3"/></svg>',
    refunded: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  };
  const pill = s => `<span class="pill s-${s}">${ICON[s]}${LABEL[s]}</span>`;
  const money = n => '$' + n.toFixed(2);
  const fmt = m => { const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}:${String(mm).padStart(2, '0')}${h >= 12 ? 'pm' : 'am'}`; };
  const sgDay = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' });
  const sgNow = () => { const s = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return s.getHours() * 60 + s.getMinutes(); };
  // same opening hours as order.js; index = getDay(); Saturday not listed by the shop
  const HOURS = [[540, 1050], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], null];
  const $ = id => document.getElementById(id);

  // ---------- store ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const save = list => localStorage.setItem(KEY, JSON.stringify(list));
  const itemLine = it => { const m = byId[it.id]; return `${it.qty}× ${m ? m.name : it.id}`; };
  const itemOpts = it => [it.temp, ...(it.opts || [])].filter(Boolean).join(', ');

  // demo orders spread over today's opening hours (evening slots on closed days, so the demo never looks empty)
  const seed = () => {
    const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })).getDay();
    const [open, close] = HOURS[day] || [1140, 1320];
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; // fixed seed: same demo every reset
    const NAMES = ['Mei Ling', 'Arif', 'Priya', 'Jun Wei', 'Sarah', 'Hafiz', 'Nurul', 'Daniel', 'Grace', 'Kumar', 'Siti', 'Ethan', 'Aisyah', 'Wei Jie'];
    const PICK = ['latte', 'magic', 'mocha', 'matcha', 'creamy', 'dirty', 'americano', 'aerococo', 'chocolate', 'strawberry', 'cappuccino', 'autumn'].filter(id => byId[id]);
    const STAT = ['completed', 'completed', 'completed', 'refunded', 'completed', 'ready', 'ready', 'preparing', 'preparing', 'pending', 'pending', 'pending', 'pending', 'pending'];
    const span = close - open - 15;
    return NAMES.map((name, i) => {
      const n = 1 + Math.floor(rnd() * 2.2), items = [];
      for (let k = 0; k < n; k++) {
        const m = byId[PICK[Math.floor(rnd() * PICK.length)]], temp = m.iced !== undefined && (m.hot === undefined || rnd() < .75) ? 'iced' : 'hot';
        const oat = m.oat && rnd() < .3, price = m[temp] + (oat ? .5 : 0);
        items.push({ id: m.id, qty: rnd() < .15 ? 2 : 1, temp: m.hot !== undefined && m.iced !== undefined ? temp : '', opts: oat ? ['oat milk'] : [], price });
      }
      const pickup = open + Math.round((span * (i + rnd() * .6)) / NAMES.length / 15) * 15;
      return { id: 'JL-' + (1041 + i), name, items, total: items.reduce((s, it) => s + it.price * it.qty, 0), status: STAT[i],
        day: sgDay(), pickup, created: Math.max(0, pickup - 25 - Math.floor(rnd() * 90)), note: i === 6 ? 'Less ice please' : i === 11 ? 'Will be 5 mins late' : '', src: 'demo' };
    });
  };
  let orders = load() || seed();
  orders.forEach(o => { if (o.src === 'demo') o.day = sgDay(); }); // demo orders always show as today's
  save(orders);

  const today = () => orders.filter(o => o.day === sgDay());
  const update = (id, status) => { const o = orders.find(x => x.id === id); if (!o) return; o.status = status; save(orders); render(); };

  // ---------- views ----------
  let view = 'dashboard', filter = 'all', q = '', fresh = new Set();
  const views = ['dashboard', 'orders', 'queue'];
  const route = () => {
    view = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';
    document.querySelectorAll('[data-v]').forEach(s => s.hidden = s.id !== 'v-' + view);
    document.querySelectorAll('nav.tabs a').forEach(a => a.dataset.view === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    render();
  };

  const STAT_IC = {
    orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
    pending: ICON.pending, pickup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    revenue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v18M16.5 7.5C16 5.8 14.3 5 12 5c-2.8 0-4.5 1.3-4.5 3.2 0 4.6 9.3 2.6 9.3 7.4 0 2-1.9 3.4-4.8 3.4-2.5 0-4.2-.9-4.8-2.8"/></svg>',
  };

  const dashboard = () => {
    const t = today(), live = t.filter(o => o.status !== 'refunded'), now = sgNow();
    $('today').textContent = new Date().toLocaleDateString('en-SG', { timeZone: 'Asia/Singapore', weekday: 'long', day: 'numeric', month: 'long' }) + ' · pickup orders from the website';
    const tiles = [['orders', 'Total orders', t.length], ['pending', 'Waiting to start', t.filter(o => o.status === 'pending').length],
      ['pickup', 'Pickups still to come', t.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length],
      ['revenue', 'Revenue', money(live.reduce((s, o) => s + o.total, 0))]];
    $('stats').innerHTML = tiles.map(([k, l, v]) => `<div class="card stat"><div class="ic">${STAT_IC[k]}</div><div><span>${l}</span><strong>${v}</strong></div></div>`).join('');

    const max = Math.max(1, t.length);
    $('sbars').innerHTML = [...FLOW, 'refunded'].map(s => { const n = t.filter(o => o.status === s).length;
      return `<div class="sbar">${pill(s)}<div class="track" role="img" aria-label="${LABEL[s]}: ${n} of ${t.length}"><div class="fill" style="width:${n / max * 100}%;background:var(--${s})"></div></div><b>${n}</b></div>`; }).join('');

    chart(live);

    const up = t.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).sort((a, b) => a.pickup - b.pickup).slice(0, 6);
    $('next').innerHTML = up.length ? up.map(o => `<li><span class="t">${fmt(o.pickup)}</span><span class="who"><b>${esc(o.name)}</b><small>${o.items.map(itemLine).join(', ')}</small></span>${pill(o.status)}</li>`).join('')
      : '<li class="empty">Nothing waiting. Time for a coffee yourself.</li>';
    void now;
  };

  // pickups per 30-minute slot: single series, so one brand colour, no legend; hover tooltip + a hidden table for screen readers
  const chart = list => {
    const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })).getDay();
    const [open, close] = HOURS[day] || [1140, 1320];
    const bins = []; for (let m = open; m < close; m += 30) bins.push({ m, n: list.filter(o => o.pickup >= m && o.pickup < m + 30).length });
    const W = 640, H = 220, P = { l: 30, r: 8, t: 22, b: 28 }, iw = W - P.l - P.r, ih = H - P.t - P.b;
    const top = Math.max(4, ...bins.map(b => b.n)), bw = iw / bins.length, peak = Math.max(...bins.map(b => b.n));
    const y = v => P.t + ih - v / top * ih;
    const ticks = [0, Math.ceil(top / 2), top];
    const bars = bins.map((b, i) => { const x = P.l + i * bw + 3, w = bw - 6, h = b.n / top * ih, yy = P.t + ih - h, r = Math.min(4, w / 2, h);
      const d = h ? `M${x},${P.t + ih}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + w - r}Q${x + w},${yy} ${x + w},${yy + r}V${P.t + ih}Z` : '';
      return `<path class="bar${b.n === peak && peak ? ' busy' : ''}" d="${d}"/>` +
        (b.n === peak && peak ? `<text class="lab" x="${x + w / 2}" y="${yy - 6}" text-anchor="middle">busiest</text>` : '') +
        `<rect class="hit" x="${P.l + i * bw}" y="${P.t}" width="${bw}" height="${ih}" data-i="${i}"/>`; }).join('');
    const xl = bins.map((b, i) => b.m % 60 === 0 ? `<text x="${P.l + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${fmt(b.m).replace(':00', '')}</text>` : '').join('');
    $('chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pickups per half hour today. Busiest: ${peak} orders.">
      <g class="grid">${ticks.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>
      ${bars}${xl}</svg><div class="tip" id="tip"></div>
      <table class="sr"><caption>Pickups per half hour</caption><tr><th>Time</th><th>Orders</th></tr>${bins.map(b => `<tr><td>${fmt(b.m)}</td><td>${b.n}</td></tr>`).join('')}</table>`;
    const tip = $('tip'), svg = $('chart').querySelector('svg');
    svg.addEventListener('pointermove', e => { const h = e.target.closest('.hit'); if (!h) return tip.classList.remove('on');
      const b = bins[+h.dataset.i], r = svg.getBoundingClientRect(), k = r.width / W;
      tip.textContent = `${fmt(b.m)}–${fmt(b.m + 30)} · ${b.n} pickup${b.n === 1 ? '' : 's'}`;
      tip.style.left = (P.l + (+h.dataset.i + .5) * bw) * k + 'px'; tip.style.top = (Math.min(y(b.n), P.t + ih - 4)) * k + 'px'; tip.classList.add('on'); });
    svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
  };

  const table = () => {
    const counts = Object.fromEntries(['all', ...FLOW, 'refunded'].map(s => [s, s === 'all' ? orders.length : orders.filter(o => o.status === s).length]));
    $('chips').innerHTML = ['all', ...FLOW, 'refunded'].map(s => `<button class="chip" type="button" data-f="${s}" aria-pressed="${filter === s}">${s === 'all' ? 'All' : LABEL[s]} · ${counts[s]}</button>`).join('');
    const ql = q.toLowerCase();
    const list = orders.filter(o => (filter === 'all' || o.status === filter) &&
      (!ql || [o.id, o.name, ...o.items.map(itemLine)].join(' ').toLowerCase().includes(ql)))
      .sort((a, b) => (b.day + String(b.created).padStart(4, '0')).localeCompare(a.day + String(a.created).padStart(4, '0')));
    $('rows').innerHTML = list.length ? list.map(o => `<tr tabindex="0" data-o="${o.id}" class="${fresh.has(o.id) ? 'new' : ''}">
      <td class="num">${o.id}</td><td>${esc(o.name)}${o.src === 'web' ? ' <span class="pill s-ready" title="Placed on the website">web</span>' : ''}</td>
      <td><span class="items">${o.items.map(itemLine).join(', ')}</span></td><td class="num">${money(o.total)}</td><td>${pill(o.status)}</td>
      <td>${fmt(o.created)}</td><td class="num">${o.pickup == null ? 'TBC' : fmt(o.pickup)}${o.day !== sgDay() ? ` <small>${o.day.slice(5)}</small>` : ''}</td></tr>`).join('')
      : '<tr><td colspan="7" class="empty">No orders match.</td></tr>';
  };

  const byPickup = (a, b) => a.day.localeCompare(b.day) || (a.pickup ?? 9999) - (b.pickup ?? 9999);
  const when = o => (o.pickup == null ? 'TBC' : fmt(o.pickup)) + (o.day !== sgDay() ? ` · ${new Date(o.day + 'T12:00').toLocaleDateString('en-SG', { weekday: 'short' })}` : '');
  const NEXT = { pending: ['Start preparing', ''], preparing: ['Mark ready', 'ready'], ready: ['Mark completed', 'done'] };
  const queue = () => {
    const cols = ['pending', 'preparing', 'ready'];
    $('board').innerHTML = cols.map(s => { const list = orders.filter(o => o.status === s).sort(byPickup);
      return `<div class="col"><h2>${pill(s)}<b>${list.length}</b></h2>${list.length ? list.map(o => `<article class="tk">
        <header><b>${esc(o.name)}</b><span>${when(o)}</span></header>
        <div class="meta">${o.id} · ${money(o.total)}</div>
        <ul>${o.items.map(it => `<li>${itemLine(it)}${itemOpts(it) ? `<small>${esc(itemOpts(it))}</small>` : ''}</li>`).join('')}</ul>
        ${o.note ? `<div class="note">${esc(o.note)}</div>` : ''}
        <footer><button class="ghost" type="button" data-o="${o.id}">Details</button><button class="go ${NEXT[s][1]}" type="button" data-adv="${o.id}">${NEXT[s][0]}</button></footer>
      </article>`).join('') : '<p class="none">Nothing here.</p>'}</div>`; }).join('');
  };

  const counts = () => {
    $('nOrders').textContent = orders.length;
    $('nQueue').textContent = orders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length;
  };
  const render = () => { counts(); if (view === 'dashboard') dashboard(); if (view === 'orders') table(); if (view === 'queue') queue(); };

  // ---------- details dialog ----------
  const dlg = $('dlg');
  const details = id => {
    const o = orders.find(x => x.id === id); if (!o) return;
    const nx = NEXT[o.status];
    $('dlgIn').innerHTML = `<header><div><h2 id="dlgT">${o.id} · ${esc(o.name)}</h2><div style="margin-top:6px">${pill(o.status)}</div></div>
      <button class="x" type="button" data-close aria-label="Close">✕</button></header>
      <dl><dt>Pickup</dt><dd>${o.pickup == null ? 'To be confirmed' : fmt(o.pickup)}${o.day !== sgDay() ? ' (' + o.day + ')' : ' today'}</dd>
      <dt>Placed</dt><dd>${fmt(o.created)}${o.src === 'web' ? ' on the website' : ''}</dd>${o.note ? `<dt>Note</dt><dd>${esc(o.note)}</dd>` : ''}</dl>
      <table><tbody>${o.items.map(it => `<tr><td>${itemLine(it)}${itemOpts(it) ? `<br><small style="color:var(--muted)">${esc(itemOpts(it))}</small>` : ''}</td><td class="num" style="text-align:right">${money(it.price * it.qty)}</td></tr>`).join('')}
      <tr><td><b>Total</b></td><td class="num" style="text-align:right"><b>${money(o.total)}</b></td></tr></tbody></table>
      <div class="acts">${o.status !== 'refunded' ? `<button class="danger" type="button" data-refund="${o.id}">Refund ${money(o.total)}</button>` : ''}
      ${nx ? `<button class="go ${nx[1]}" type="button" data-adv="${o.id}">${nx[0]}</button>` : ''}<button class="ghost" type="button" data-close>Close</button></div>`;
    if (!dlg.open) dlg.showModal();
  };

  // ---------- events ----------
  document.addEventListener('click', e => {
    const adv = e.target.closest('[data-adv]'), ref = e.target.closest('[data-refund]'), f = e.target.closest('[data-f]');
    if (adv) { const o = orders.find(x => x.id === adv.dataset.adv), s = FLOW[FLOW.indexOf(o.status) + 1];
      update(o.id, s); toast(`${o.name}: ${LABEL[s].toLowerCase()}`); if (dlg.open) details(o.id); return; }
    if (ref) { const o = orders.find(x => x.id === ref.dataset.refund);
      if (confirm(`Refund ${money(o.total)} to ${o.name}? (Demo: no real payment is refunded.)`)) { update(o.id, 'refunded'); toast(`Refunded ${o.name}`); details(o.id); } return; }
    if (e.target.closest('[data-close]')) return dlg.close();
    if (f) { filter = f.dataset.f; return table(); }
    const row = e.target.closest('[data-o]'); if (row) details(row.dataset.o);
  });
  $('rows').addEventListener('keydown', e => { const row = e.target.closest('tr[data-o]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); details(row.dataset.o); } });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('q').addEventListener('input', e => { q = e.target.value; table(); });
  $('reset').onclick = () => { if (!confirm('Reset to the demo orders? Website test orders will be cleared.')) return; orders = seed(); save(orders); render(); toast('Demo reset'); };

  let tt; const toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };

  // live: a checkout in another tab writes to localStorage, which fires 'storage' here
  addEventListener('storage', e => {
    if (e.key !== KEY) return;
    const before = new Set(orders.map(o => o.id)); orders = load() || [];
    const added = orders.filter(o => !before.has(o.id));
    added.forEach(o => { fresh.add(o.id); toast(`New order from ${o.name} · ${money(o.total)}`); });
    render(); setTimeout(() => { added.forEach(o => fresh.delete(o.id)); }, 3000);
  });
  addEventListener('hashchange', route);
  setInterval(() => view === 'dashboard' && dashboard(), 60000);

  // self-check: seeded totals match their items
  console.assert(seed().every(o => Math.abs(o.total - o.items.reduce((s, it) => s + it.price * it.qty, 0)) < 1e-9), 'seed totals off');
  route();
})();
