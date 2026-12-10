// Staff dashboard: today's pickup orders, the orders table and the barista drink queue.
// Orders live in Supabase (table 'orders', see supabase.sql). The website adds them; staff sign in here to see and move them,
// and new orders arrive live over Supabase Realtime.
(() => {
  const { byId, esc } = window.JL_MENU;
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
  // same opening hours as order.js; index = getDay(); Saturday not listed by the shop
  const HOURS = [[540, 1050], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], [1140, 1320], null];
  const $ = id => document.getElementById(id);

  // ---------- store (Supabase) ----------
  // own storage key: a customer logged in on the shop in this browser must not become the staff session (or the reverse)
  const sb = window.supabase.createClient(window.JL_DB.url, window.JL_DB.key, { auth: { storageKey: 'jl-staff-auth' } });
  const itemLine = it => { const m = byId[it.id]; return `${it.qty}× ${m ? m.name : it.id}`; };
  const itemOpts = it => [it.temp, ...(it.opts || [])].filter(Boolean).join(', ');
  const fromRow = r => { const c = new Date(new Date(r.created_at).toLocaleString('en-US', { timeZone: 'Asia/Singapore' }));
    return { id: r.code, db: r.id, name: r.name, items: r.items || [], total: +r.total, status: r.status, day: r.day, pickup: r.pickup,
      note: r.note || '', member: !!r.member_id, bday: !!r.birthday, created: c.getHours() * 60 + c.getMinutes(), at: Date.parse(r.created_at), src: 'web' }; };
  let orders = [];
  const loadAll = async () => {
    const since = sgDay(new Date(Date.now() - 14 * 864e5)); // two weeks back (for week-on-week) + upcoming
    const { data, error } = await sb.from('orders').select('*').gte('day', since).order('created_at', { ascending: false }).limit(500);
    if (error) return toast('Could not load orders: ' + error.message);
    orders = data.map(fromRow); render();
  };

  const today = () => orders.filter(o => o.day === sgDay());
  const update = async (id, status) => {
    const o = orders.find(x => x.id === id); if (!o) return; const was = o.status;
    o.status = status; render();
    const { error } = await sb.from('orders').update({ status }).eq('id', o.db);
    if (error) { o.status = was; render(); toast('Not saved, check your connection: ' + error.message); }
  };

  // ---------- views ----------
  let view = 'dashboard', filter = 'all', q = '', fresh = new Set();
  const views = ['dashboard', 'orders', 'queue', 'members'];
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
    const t = today(), live = t.filter(o => o.status !== 'refunded');
    $('today').textContent = new Date().toLocaleDateString('en-SG', { timeZone: 'Asia/Singapore', weekday: 'long', day: 'numeric', month: 'long' }) + ' · pickup orders from the website';
    const tiles = [['orders', 'Total orders', t.length], ['pending', 'Waiting to start', t.filter(o => o.status === 'pending').length],
      ['pickup', 'Pickups still to come', t.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length],
      ['revenue', 'Revenue', money(live.reduce((s, o) => s + o.total, 0))]];
    $('stats').innerHTML = tiles.map(([k, l, v]) => `<div class="card stat"><div class="ic">${STAT_IC[k]}</div><div><span>${l}</span><strong>${v}</strong></div></div>`).join('');

    const max = Math.max(1, t.length);
    $('sbars').innerHTML = [...FLOW, 'refunded'].map(s => { const n = t.filter(o => o.status === s).length;
      return `<div class="sbar">${pill(s)}<div class="track" role="img" aria-label="${LABEL[s]}: ${n} of ${t.length}"><div class="fill" style="width:${n / max * 100}%;background:var(--${s})"></div></div><b>${n}</b></div>`; }).join('');

    chart(live); sales(); insights();

    const up = t.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).sort((a, b) => a.pickup - b.pickup).slice(0, 6);
    $('next').innerHTML = up.length ? up.map(o => `<li><span class="t">${fmt(o.pickup)}</span><span class="who"><b>${esc(o.name)}</b><small>${o.items.map(itemLine).join(', ')}</small></span>${pill(o.status)}</li>`).join('')
      : '<li class="empty">Nothing waiting. Time for a coffee yourself.</li>';
  };

  // single-series bar chart (one brand colour, no legend), hover tooltip + a hidden table for screen readers.
  // bins: [{ x: axis label or '', v: value, tip: tooltip text, row: table label }]
  const barChart = (id, bins, { aria, caption, col, fy = v => v, mark = 'busiest', W = 640 }) => {
    const H = 220, P = { l: 44, r: 8, t: 22, b: 28 }, iw = W - P.l - P.r, ih = H - P.t - P.b;
    const peak = Math.max(...bins.map(b => b.v)), top = peak > 0 ? peak : 4, bw = iw / bins.length;
    const y = v => P.t + ih - v / top * ih;
    const ticks = [...new Map([0, top / 2, top].map(v => [fy(v), v])).values()]; // tiny counts: 0, 0.5, 1 would label 1 twice
    const bars = bins.map((b, i) => { const x = P.l + i * bw + 3, w = bw - 6, h = b.v / top * ih, yy = P.t + ih - h, r = Math.min(4, w / 2, h);
      const d = h ? `M${x},${P.t + ih}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + w - r}Q${x + w},${yy} ${x + w},${yy + r}V${P.t + ih}Z` : '';
      const hi = b.v === peak && peak > 0;
      return `<path class="bar${hi ? ' busy' : ''}" d="${d}"/>` +
        (hi ? `<text class="lab" x="${x + w / 2}" y="${yy - 6}" text-anchor="middle">${mark}</text>` : '') +
        `<rect class="hit" x="${P.l + i * bw}" y="${P.t}" width="${bw}" height="${ih}" data-i="${i}"/>`; }).join('');
    const xl = bins.map((b, i) => b.x ? `<text x="${P.l + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${b.x}</text>` : '').join('');
    const el = $(id);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">
      <g class="grid">${ticks.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${fy(v)}</text>`).join('')}</g>
      ${bars}${xl}</svg><div class="tip"></div>
      <div class="sr"><table><caption>${caption}</caption><tr><th>${col[0]}</th><th>${col[1]}</th></tr>${bins.map(b => `<tr><td>${b.row}</td><td>${b.tip}</td></tr>`).join('')}</table></div>`;
    const tip = el.querySelector('.tip'), svg = el.querySelector('svg');
    svg.addEventListener('pointermove', e => { const h = e.target.closest('.hit'); if (!h) return tip.classList.remove('on');
      const b = bins[+h.dataset.i], k = svg.getBoundingClientRect().width / W;
      tip.textContent = `${b.row} · ${b.tip}`;
      tip.style.left = (P.l + (+h.dataset.i + .5) * bw) * k + 'px'; tip.style.top = Math.min(y(b.v), P.t + ih - 4) * k + 'px'; tip.classList.add('on'); });
    svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
  };

  // today's pickups per 30-minute slot
  const chart = list => {
    const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })).getDay();
    const [open, close] = HOURS[day] || [1140, 1320];
    const bins = []; for (let m = open; m < close; m += 30) { const n = list.filter(o => o.pickup >= m && o.pickup < m + 30).length;
      bins.push({ v: n, x: m % 60 === 0 ? fmt(m).replace(':00', '') : '', row: `${fmt(m)}–${fmt(m + 30)}`, tip: `${n} pickup${n === 1 ? '' : 's'}` }); }
    barChart('chart', bins, { aria: `Pickups per half hour today. Busiest: ${Math.max(...bins.map(b => b.v))} orders.`, caption: 'Pickups per half hour', col: ['Time', 'Orders'], fy: v => Math.round(v) });
  };

  // manager view: sales for the last 7 days (refunds left out) + best sellers this week
  const sales = () => {
    const live = orders.filter(o => o.status !== 'refunded'), days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5), key = sgDay(d), on = live.filter(o => o.day === key);
      const v = Math.round(on.reduce((s, o) => s + o.total, 0) * 100) / 100;
      const wd = d.toLocaleDateString('en-SG', { timeZone: 'Asia/Singapore', weekday: 'short' });
      days.push({ v, n: on.length, x: i ? wd : 'Today', row: d.toLocaleDateString('en-SG', { timeZone: 'Asia/Singapore', weekday: 'long', day: 'numeric', month: 'short' }),
        tip: `${money(v)} · ${on.length} order${on.length === 1 ? '' : 's'}` }); }
    const week = days.reduce((s, d) => s + d.v, 0), n = days.reduce((s, d) => s + d.n, 0);
    $('wkSum').innerHTML = `<b>${money(week)}</b> from ${n} order${n === 1 ? '' : 's'} · average ${money(n ? week / n : 0)} per order`;
    barChart('salesChart', days, { aria: `Sales per day, last 7 days. Total ${money(week)}.`, caption: 'Sales per day, last 7 days', col: ['Day', 'Sales'],
      fy: v => '$' + Math.round(v), mark: 'best day' });
    const cut = sgDay(new Date(Date.now() - 6 * 864e5)), cups = {};
    live.filter(o => o.day >= cut && o.day <= sgDay()).forEach(o => o.items.forEach(it => { cups[it.id] = (cups[it.id] || 0) + it.qty; }));
    const top = Object.entries(cups).sort((a, b) => b[1] - a[1]).slice(0, 5), most = top.length ? top[0][1] : 1;
    $('topDrinks').innerHTML = top.length ? top.map(([id, q]) => { const name = esc(byId[id] ? byId[id].name : id);
      return `<div class="sbar"><span class="dn">${name}</span><div class="track" role="img" aria-label="${name}: ${q} cups"><div class="fill" style="width:${q / most * 100}%;background:var(--primary)"></div></div><b>${q}</b></div>`; }).join('')
      : '<p class="empty">No sales yet this week.</p>';
  };

  // manager insights: this week (last 7 days incl. today) against the 7 days before it
  const insights = () => {
    const td = sgDay(), w0 = sgDay(new Date(Date.now() - 6 * 864e5)), p0 = sgDay(new Date(Date.now() - 13 * 864e5));
    const thisWk = orders.filter(o => o.day >= w0 && o.day <= td), lastWk = orders.filter(o => o.day >= p0 && o.day < w0);
    const ok = l => l.filter(o => o.status !== 'refunded'), sum = l => l.reduce((s, o) => s + o.total, 0);
    const a = ok(thisWk), b = ok(lastWk), refunds = thisWk.filter(o => o.status === 'refunded');
    const delta = (now, then, money_) => { if (!then) return now ? '<em class="up">new this week</em>' : '<em>no data last week</em>';
      const pc = Math.round((now - then) / then * 100); if (!pc) return '<em>same as last week</em>';
      return `<em class="${pc > 0 ? 'up' : 'down'}">${pc > 0 ? '▲' : '▼'} ${Math.abs(pc)}% vs last week</em>`; };
    const avgA = a.length ? sum(a) / a.length : 0, avgB = b.length ? sum(b) / b.length : 0;
    const names = new Map(); orders.forEach(o => { const k = o.name.trim().toLowerCase(); if (!names.has(k)) names.set(k, new Set()); names.get(k).add(o.day); });
    const people = new Set(a.map(o => o.name.trim().toLowerCase())), back = [...people].filter(k => names.get(k).size > 1).length;
    const tiles = [['Sales', money(sum(a)), delta(sum(a), sum(b))], ['Orders', a.length, delta(a.length, b.length)],
      ['Average order', money(avgA), delta(avgA, avgB)],
      ['Customers who came back', `${back} of ${people.size}`, '<em>ordered on 2 or more days</em>'],
      ['Refunds', refunds.length ? `${refunds.length} · ${money(sum(refunds))}` : '0', refunds.length ? '<em class="down">check why in Orders</em>' : '<em>none this week</em>']];
    $('wkStats').innerHTML = tiles.map(([l, v, d]) => `<div class="card stat wkt"><div><span>${l}</span><strong>${v}</strong>${d}</div></div>`).join('');

    // busiest hours across the week, for prep and staffing
    const hrs = {}; a.forEach(o => { if (o.pickup != null) { const h = Math.floor(o.pickup / 60); hrs[h] = (hrs[h] || 0) + 1; } });
    const hk = Object.keys(hrs).map(Number), h0 = hk.length ? Math.min(...hk) : 19, h1 = hk.length ? Math.max(...hk) : 21, hb = [];
    for (let h = h0; h <= h1; h++) { const n = hrs[h] || 0; hb.push({ v: n, x: fmt(h * 60).replace(':00', ''), row: `${fmt(h * 60)}–${fmt(h * 60 + 60)}`, tip: `${n} pickup${n === 1 ? '' : 's'}` }); }
    barChart('hourChart', hb, { aria: 'Pickups per hour of day, this week.', caption: 'Pickups per hour, this week', col: ['Hour', 'Pickups'], fy: v => Math.round(v), W: 380 }); // narrow card, so a smaller canvas keeps text readable

    // what sells: cups per menu section, plus how often people pick each option
    const CAT = { coffee: 'Coffee', signature: 'Signatures', matcha: 'Matcha', tea: 'Tea' }, cat = {};
    let cups = 0, iced = 0, hot = 0; const opt = { 'oat milk': 0, 'extra shot': 0, 'less sweet': 0, 'SO-Colombia beans': 0 };
    a.forEach(o => o.items.forEach(it => { const m = byId[it.id], c = m && CAT[m.cat] ? CAT[m.cat] : 'Deals & other';
      cat[c] = (cat[c] || 0) + it.qty; cups += it.qty;
      if (it.temp === 'iced') iced += it.qty; if (it.temp === 'hot') hot += it.qty;
      (it.opts || []).forEach(x => { const k = x.startsWith('oat milk') ? 'oat milk' : /less|no sugar|half/i.test(x) ? 'less sweet' : x; if (k in opt) opt[k] += it.qty; }); }));
    const bar = (label, n, of, txt) => `<div class="sbar"><span class="dn">${label}</span><div class="track" role="img" aria-label="${label}: ${txt}"><div class="fill" style="width:${of ? n / of * 100 : 0}%;background:var(--primary)"></div></div><b>${txt}</b></div>`;
    const cm = Object.entries(cat).sort((x, y) => y[1] - x[1]);
    $('mix').innerHTML = cups ? cm.map(([c, n]) => bar(c, n, cups, Math.round(n / cups * 100) + '%')).join('') : '<p class="empty">No sales yet this week.</p>';
    const pct = n => cups ? Math.round(n / cups * 100) + '%' : '0%';
    $('addons').innerHTML = cups ? [['Iced', iced], ['Hot', hot], ['Oat milk', opt['oat milk']], ['Extra shot', opt['extra shot']], ['Less sweet', opt['less sweet']], ['SO-Colombia beans', opt['SO-Colombia beans']]]
      .map(([l, n]) => bar(l, n, cups, pct(n))).join('') + `<p class="hintx">Share of all ${cups} cups this week. Add-ons like oat milk and extra shots are extra money per cup.</p>` : '';
  };

  const table = () => {
    const counts = Object.fromEntries(['all', ...FLOW, 'refunded'].map(s => [s, s === 'all' ? orders.length : orders.filter(o => o.status === s).length]));
    $('chips').innerHTML = ['all', ...FLOW, 'refunded'].map(s => `<button class="chip" type="button" data-f="${s}" aria-pressed="${filter === s}">${s === 'all' ? 'All' : LABEL[s]} · ${counts[s]}</button>`).join('');
    const ql = q.toLowerCase();
    const list = orders.filter(o => (filter === 'all' || o.status === filter) &&
      (!ql || [o.id, o.name, ...o.items.map(itemLine)].join(' ').toLowerCase().includes(ql)))
      .sort((a, b) => b.at - a.at);
    $('rows').innerHTML = list.length ? list.map(o => `<tr tabindex="0" data-o="${o.id}" class="${fresh.has(o.id) ? 'new' : ''}">
      <td class="num">${o.id}</td><td>${esc(o.name)}${tags(o)}</td>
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
        <header><b>${esc(o.name)}${tags(o)}</b><span>${when(o)}</span></header>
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
  const render = () => { counts(); if (view === 'dashboard') dashboard(); if (view === 'orders') table(); if (view === 'queue') queue(); if (view === 'members') membersView(); };

  // ---------- members (stamp cards, table 'members' in membership.sql) ----------
  const PER = 8, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const tags = o => (o.member ? ' <span class="tag">Member</span>' : '') + (o.bday ? ' <span class="tag bd">Birthday 30%</span>' : '');
  let members = [], mq = '';
  const freeOf = m => Math.max(Math.floor(m.stamps / PER) - m.redeemed, 0);
  const loadMembers = async () => {
    const { data, error } = await sb.from('members').select('*').order('created_at', { ascending: false }).limit(2000);
    if (error) return toast('Could not load members: ' + error.message);
    members = data; render();
  };
  const membersView = () => {
    const mon = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })).getMonth() + 1, monthStart = sgDay().slice(0, 7);
    const st = [['orders', 'Members', members.length], ['pickup', 'Joined this month', members.filter(m => sgDay(new Date(m.created_at)).startsWith(monthStart)).length],
      ['pending', 'Birthdays this month', members.filter(m => m.birth_month === mon).length], ['revenue', 'Free drinks waiting', members.reduce((s, m) => s + freeOf(m), 0)]];
    $('mStats').innerHTML = st.map(([ic, l, v]) => `<div class="card stat"><div class="ic">${STAT_IC[ic]}</div><div><span>${l}</span><strong>${v}</strong></div></div>`).join('');
    const ql = mq.toLowerCase(), list = members.filter(m => !ql || (m.name + ' ' + (m.email || '')).toLowerCase().includes(ql));
    $('mRows').innerHTML = list.length ? list.map(m => { const f = freeOf(m), on = f && !(m.stamps % PER) ? PER : m.stamps % PER;
      return `<tr><td><b>${esc(m.name)}</b><br><small class="mut">${esc(m.email || '')}</small></td>
        <td><span class="mini" role="img" aria-label="${on} of ${PER} stamps">${Array.from({ length: PER }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span> <small class="mut">${on}/${PER}</small></td>
        <td class="num">${m.stamps}</td>
        <td>${f ? `<button class="go" type="button" data-redeem="${m.id}">Give free drink (${f})</button>` : '<small class="mut">—</small>'}</td>
        <td>${m.birth_month ? MON[m.birth_month - 1] + (m.birth_month === mon ? ' <span class="tag bd">this month</span>' : '') : '<small class="mut">—</small>'}</td>
        <td>${new Date(m.created_at).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' })}</td></tr>`; }).join('')
      : '<tr><td colspan="6" class="empty">No members yet.</td></tr>';
  };

  // ---------- details dialog ----------
  const dlg = $('dlg');
  const details = id => {
    const o = orders.find(x => x.id === id); if (!o) return;
    const nx = NEXT[o.status];
    $('dlgIn').innerHTML = `<header><div><h2 id="dlgT">${o.id} · ${esc(o.name)}</h2><div style="margin-top:6px">${pill(o.status)}</div></div>
      <button class="x" type="button" data-close aria-label="Close">✕</button></header>
      <dl><dt>Pickup</dt><dd>${o.pickup == null ? 'To be confirmed' : fmt(o.pickup)}${o.day !== sgDay() ? ' (' + o.day + ')' : ' today'}</dd>
      ${o.member || o.bday ? `<dt>Card</dt><dd>${o.member ? 'Member order' : ''}${o.bday ? ' · birthday 30% off applied' : ''}</dd>` : ''}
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
      if (confirm(`Refund ${money(o.total)} to ${o.name}? (This only marks it refunded. Pay the money back yourself, e.g. by PayNow.)`)) { update(o.id, 'refunded'); toast(`Refunded ${o.name}`); details(o.id); } return; }
    const rd = e.target.closest('[data-redeem]');
    if (rd) { const m = members.find(x => x.id === rd.dataset.redeem);
      if (m && confirm(`Give ${m.name} their free drink now? This uses up one full card.`)) {
        rd.disabled = true;
        sb.rpc('redeem_drink', { m: m.id }).then(({ error }) => { if (error) { rd.disabled = false; return toast('Not saved: ' + error.message); }
          m.redeemed++; render(); toast(`Free drink given to ${m.name}`); }); }
      return; }
    if (e.target.closest('[data-close]')) return dlg.close();
    if (f) { filter = f.dataset.f; return table(); }
    const row = e.target.closest('[data-o]'); if (row) details(row.dataset.o);
  });
  $('rows').addEventListener('keydown', e => { const row = e.target.closest('tr[data-o]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); details(row.dataset.o); } });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('q').addEventListener('input', e => { q = e.target.value; table(); });
  $('mq').addEventListener('input', e => { mq = e.target.value; membersView(); });

  let tt; const toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };

  // live: Supabase Realtime pushes inserts/updates from the website and other staff devices
  const live = () => sb.channel('orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, ({ eventType, new: r }) => {
    if (!r || !r.id) return; const o = fromRow(r), i = orders.findIndex(x => x.db === r.id);
    if (i >= 0) orders[i] = o; else { orders.unshift(o); fresh.add(o.id); setTimeout(() => fresh.delete(o.id), 3000); }
    if (eventType === 'INSERT') toast(`New order from ${o.name} · ${money(o.total)}`);
    render();
  }).on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, ({ eventType, new: r }) => {
    if (!r || !r.id) return; const i = members.findIndex(x => x.id === r.id);
    if (i >= 0) members[i] = r; else members.unshift(r);
    if (eventType === 'INSERT') toast(`New member: ${r.name}`);
    render();
  }).subscribe();

  // ---------- staff sign-in ----------
  const gate = $('gate'), app = document.querySelectorAll('[data-app]');
  let started = false;
  const show = signedIn => {
    gate.hidden = signedIn; app.forEach(x => x.hidden = !signedIn);
    if (signedIn && !started) { started = true; loadAll(); loadMembers(); live(); route(); }
  };
  $('login').addEventListener('submit', async e => {
    e.preventDefault(); const btn = e.submitter; btn.disabled = true; $('loginErr').textContent = '';
    const { error } = await sb.auth.signInWithPassword({ email: $('email').value.trim(), password: $('pw').value });
    btn.disabled = false;
    if (error) { $('loginErr').textContent = 'That email or password is not right.'; return $('pw').focus(); }
    $('pw').value = '';
    if (!(await isStaff())) { await sb.auth.signOut(); $('loginErr').textContent = 'This is a customer account, not a staff one.'; return; }
    show(true);
  });
  $('logout').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  // customers can sign up now, so a session alone is not enough: the user must be in the staff table (membership.sql)
  const isStaff = async () => !!(await sb.from('staff').select('user_id').maybeSingle()).data;
  sb.auth.getSession().then(async ({ data }) => show(!!data.session && await isStaff()));
  addEventListener('hashchange', route);
  setInterval(() => view === 'dashboard' && dashboard(), 60000);

  // self-check: a database row maps to the dashboard shape
  console.assert(fromRow({ id: 5, code: 'JL-1005', name: 'A', items: [], total: '6.50', status: 'pending', day: '2026-01-01', pickup: 1140, created_at: '2026-01-01T11:00:00Z' }).total === 6.5, 'fromRow total');
})();
