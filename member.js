// Jia Li membership: customer sign-in (Supabase Auth) + the member's stamp card (table 'members', see membership.sql).
// Shared by every customer page. Stamps are added by the database when a logged-in member checks out (taken back on refund), never by this file.
(() => {
  const db = window.JL_DB; if (!db || !window.supabase) return;
  const sb = window.supabase.createClient(db.url, db.key);
  const PER = 8; // stamps for one free drink (must match membership.sql)
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const sgNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' }));

  let me = null, loaded = false, ch = null; const subs = new Set();
  const emit = () => subs.forEach(f => f(me));
  const load = async session => {
    if (!session) { me = null; if (ch) { sb.removeChannel(ch); ch = null; } loaded = true; return emit(); }
    const { data } = await sb.from('members').select('*').eq('id', session.user.id).maybeSingle();
    me = data || null; loaded = true; emit();
    if (me && !ch) ch = sb.channel('me').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'members', filter: `id=eq.${me.id}` },
      ({ new: r }) => { me = r; emit(); }).subscribe();
  };
  // setTimeout: awaiting Supabase calls inside this callback deadlocks supabase-js
  sb.auth.onAuthStateChange((ev, session) => setTimeout(() => load(session)));

  // free = drinks earned and not yet given; on = stamps showing on the current card (a full card stays full until the free drink is used)
  const card = m => { const free = Math.max(Math.floor(m.stamps / PER) - m.redeemed, 0), on = m.stamps % PER;
    return { free, on: free && !on ? PER : on }; };
  const bday = m => { const d = sgNow(); return !!m && m.birth_month === d.getMonth() + 1 && (m.bday_year || 0) < d.getFullYear(); };

  const BEAN = '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(35 12 12)"><ellipse cx="12" cy="12" rx="6.2" ry="9"/><path d="M12 3.4c-2.6 3 2.6 6 0 8.6s2.6 5.6 0 8.6" fill="none"/></g></svg>';
  // the card itself; m = member row, or null for a sample card (demo = stamps to show)
  const cardHtml = (m, demo = 5) => {
    const c = m ? card(m) : { on: demo, free: 0 }, name = m ? m.name : 'Your Name';
    const since = m ? new Date(m.created_at).toLocaleDateString('en-SG', { month: 'short', year: 'numeric' }) : 'Join free';
    return `<div class="jcard${c.free ? ' full' : ''}" role="img" aria-label="Jia Li member card for ${esc(name)}: ${c.on} of ${PER} stamps${c.free ? `, ${c.free} free drink${c.free > 1 ? 's' : ''} ready` : ''}">
      <span class="jc-gl" aria-hidden="true"></span>
      <div class="jc-top"><span class="jc-mark">Jia Li Coffee Roaster</span><span class="jc-k">Member</span></div>
      <div class="jc-st">${Array.from({ length: PER }, (_, i) => `<i class="${i < c.on ? 'on' : ''}" style="--i:${i}">${i < c.on ? BEAN : i === PER - 1 ? '<b>Free</b>' : ''}</i>`).join('')}</div>
      <div class="jc-bot"><div><small>Card holder</small><b class="jc-name">${esc(name)}</b></div><div class="jc-n"><small>${esc(since)}</small><b>${c.on}/${PER}</b></div></div>
    </div>`;
  };

  // 3D tilt: the card follows the mouse; on phones a touch tilts it toward the finger (and it sways gently on its own, see jl.css)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const tilt = (e, c) => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.classList.add('tilt'); c.style.setProperty('--rx', ((.5 - py) * 18).toFixed(1) + 'deg'); c.style.setProperty('--ry', ((px - .5) * 24).toFixed(1) + 'deg');
      c.style.setProperty('--gx', (px * 100).toFixed(0) + '%'); c.style.setProperty('--gy', (py * 100).toFixed(0) + '%'); };
    const untilt = c => { c.classList.remove('tilt'); c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
    const at = e => e.target.closest && e.target.closest('.jcard');
    document.addEventListener('pointermove', e => { const c = at(e); if (c) tilt(e, c); });
    document.addEventListener('pointerdown', e => { const c = at(e); if (c) tilt(e, c); });
    document.addEventListener('pointerout', e => { const c = at(e); if (c && e.pointerType === 'mouse' && !c.contains(e.relatedTarget)) untilt(c); });
    ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => { const c = at(e); if (c && e.pointerType !== 'mouse') setTimeout(() => untilt(c), 700); }));
  }

  window.JL_ME = { sb, PER, esc, card, bday, cardHtml,
    get me() { return me; }, get loaded() { return loaded; },
    on: f => { subs.add(f); if (loaded) f(me); } };

  // self-check: 8 stamps with none used = full card + 1 free; 9 stamps after using it = 1 stamp, 0 free
  console.assert(card({ stamps: 8, redeemed: 0 }).on === 8 && card({ stamps: 8, redeemed: 0 }).free === 1, 'card full');
  console.assert(card({ stamps: 9, redeemed: 1 }).on === 1 && card({ stamps: 9, redeemed: 1 }).free === 0, 'card after redeem');
})();
