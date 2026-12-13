-- Jia Li orders: run once in Supabase → SQL Editor → New query → Run.
-- Customers (anon key on the website) can only ADD pending orders; only signed-in staff can see or change them.

create table if not exists public.orders (
  id         bigint generated always as identity primary key,
  code       text generated always as ('JL-' || (1000 + id)) stored,
  name       text not null check (char_length(name) between 1 and 60),
  items      jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 30),
  total      numeric(8,2) not null check (total >= 0 and total < 1000),
  status     text not null default 'pending' check (status in ('pending','preparing','ready','completed','refunded')),
  day        date not null,
  pickup     int check (pickup between 0 and 1440),           -- minutes from midnight, Singapore time; null = to be confirmed
  note       text check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "website can place orders" on public.orders;
create policy "website can place orders" on public.orders
  for insert to anon with check (status = 'pending');

drop policy if exists "staff can read orders" on public.orders;
create policy "staff can read orders" on public.orders
  for select to authenticated using (true);

drop policy if exists "staff can update orders" on public.orders;
create policy "staff can update orders" on public.orders
  for update to authenticated using (true) with check (true);

-- live updates for the dashboard
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null; end $$;

-- 2026-12-13: customer WhatsApp number (SG mobile, 8 digits) so staff can message "ready for pickup"
alter table public.orders add column if not exists phone text check (phone ~ '^[89][0-9]{7}$');

-- 2026-12-13: website checkout calls this so the customer gets their order number back (anon still can't read orders)
create or replace function public.place_order(o jsonb) returns text
language sql security definer set search_path = public as $$
  insert into public.orders (name, phone, items, total, day, pickup, note)
  values (o->>'name', nullif(o->>'phone', ''), o->'items', (o->>'total')::numeric, (o->>'day')::date, (o->>'pickup')::int, nullif(o->>'note', ''))
  returning code;
$$;
revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;
