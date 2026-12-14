// Sends a push alert to every staff device for a new order. Body: { id }. Called by the orders insert trigger (supabase.sql).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

const fmt = (m: number) => `${(Math.floor(m / 60) % 12) || 12}:${String(m % 60).padStart(2, '0')}${m >= 720 ? 'pm' : 'am'}`;

Deno.serve(async (req) => {
  const { id } = await req.json().catch(() => ({}));
  if (!Number.isInteger(id)) return new Response('bad id', { status: 400 });
  // claim the order: only a fresh one that hasn't alerted yet, so a replayed call sends nothing
  const { data: o, error } = await db.from('orders').update({ notified: true })
    .eq('id', id).eq('notified', false).gte('created_at', new Date(Date.now() - 10 * 60e3).toISOString())
    .select('code, name, total, day, pickup, items').maybeSingle();
  if (error) return new Response(error.message, { status: 500 });
  if (!o) return new Response('nothing to send');

  const n = (o.items ?? []).reduce((s: number, it: { qty: number }) => s + (it.qty || 0), 0);
  const day = new Date(`${o.day}T00:00:00+08:00`).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' });
  const payload = JSON.stringify({
    title: `New order ${o.code} · S$${Number(o.total).toFixed(2)}`,
    body: `${o.name} · ${n} item${n === 1 ? '' : 's'} · pickup ${day}${o.pickup == null ? '' : ` ${fmt(o.pickup)}`}`,
    tag: o.code,
  });

  const { data: subs } = await db.from('push_subs').select('endpoint, sub');
  await Promise.all((subs ?? []).map(async (s) => {
    try { await webpush.sendNotification(s.sub, payload, { TTL: 3600, urgency: 'high' }); }
    catch (e) { // 404/410: the device turned alerts off or reinstalled, forget it
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from('push_subs').delete().eq('endpoint', s.endpoint);
      else console.error('push failed', code, (e as Error).message);
    }
  }));
  return new Response(`sent to ${subs?.length ?? 0}`);
});
