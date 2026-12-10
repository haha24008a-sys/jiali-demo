create table if not exists public.staff (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.staff enable row level security;
drop policy if exists "staff see self" on public.staff;
create policy "staff see self" on public.staff for select to authenticated using (user_id = auth.uid());
insert into public.staff (user_id) select id from auth.users on conflict do nothing;

create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = auth.uid())
$$;

create table if not exists public.members (
  id          uuid primary key references auth.users on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  email       text,
  birth_month int check (birth_month between 1 and 12),
  stamps      int not null default 0 check (stamps >= 0),
  redeemed    int not null default 0 check (redeemed >= 0),
  bday_year   int,
  created_at  timestamptz not null default now()
);
alter table public.members enable row level security;
drop policy if exists "member or staff can read" on public.members;
create policy "member or staff can read" on public.members for select to authenticated using (id = auth.uid() or public.is_staff());

create or replace function public.new_member() returns trigger language plpgsql security definer set search_path = public as $$
declare bm text := new.raw_user_meta_data->>'birth_month';
begin
  insert into public.members (id, name, email, birth_month)
  values (new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)), 40),
    new.email,
    case when bm ~ '^(1[0-2]|[1-9])$' then bm::int end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_signup_member on auth.users;
create trigger on_signup_member after insert on auth.users for each row execute function public.new_member();

alter table public.orders add column if not exists member_id uuid references public.members(id) on delete set null;
alter table public.orders add column if not exists stamped int not null default 0;
alter table public.orders add column if not exists birthday boolean not null default false;

drop policy if exists "website can place orders" on public.orders;
create policy "website can place orders" on public.orders
  for insert to anon with check (status = 'pending' and member_id is null and not birthday and stamped = 0);

drop policy if exists "members can place orders" on public.orders;
create policy "members can place orders" on public.orders
  for insert to authenticated with check (status = 'pending' and member_id = auth.uid());

drop policy if exists "staff can read orders" on public.orders;
create policy "staff can read orders" on public.orders
  for select to authenticated using (public.is_staff());

drop policy if exists "staff can update orders" on public.orders;
create policy "staff can update orders" on public.orders
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create or replace function public.check_birthday() returns trigger language plpgsql security definer set search_path = public as $$
declare sg date := (now() at time zone 'Asia/Singapore')::date;
begin
  if new.birthday then
    update public.members set bday_year = extract(year from sg)::int
      where id = new.member_id and birth_month = extract(month from sg)::int
        and (bday_year is null or bday_year < extract(year from sg)::int);
    if not found then
      raise exception 'Birthday treat is only for members in their birthday month, once a year';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists orders_birthday on public.orders;
create trigger orders_birthday before insert on public.orders for each row execute function public.check_birthday();

create or replace function public.stamp_new_order() returns trigger language plpgsql security definer set search_path = public as $$
declare n int;
begin
  new.stamped := 0;
  if new.member_id is null then return new; end if;
  select least(coalesce(sum(case when i->>'qty' ~ '^[0-9]{1,2}$' then (i->>'qty')::int else 0 end), 0), 20)
    into n from jsonb_array_elements(new.items) i;
  new.stamped := n;
  update public.members set stamps = stamps + n where id = new.member_id;
  return new;
end $$;
drop trigger if exists orders_stamp_new on public.orders;
create trigger orders_stamp_new before insert on public.orders for each row execute function public.stamp_new_order();

create or replace function public.stamp_order() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.member_id is null then return new; end if;
  if new.status = 'refunded' and old.stamped > 0 then
    update public.members set stamps = greatest(stamps - old.stamped, 0) where id = new.member_id;
    new.stamped := 0;
  end if;
  return new;
end $$;
drop trigger if exists orders_stamp on public.orders;
create trigger orders_stamp before update on public.orders for each row execute function public.stamp_order();

create or replace function public.redeem_drink(m uuid) returns int language plpgsql security definer set search_path = public as $$
declare r int;
begin
  if not public.is_staff() then raise exception 'Staff only'; end if;
  update public.members set redeemed = redeemed + 1 where id = m and stamps / 8 > redeemed returning redeemed into r;
  if r is null then raise exception 'No free drink to redeem'; end if;
  return r;
end $$;
revoke execute on function public.redeem_drink(uuid) from public, anon;
grant execute on function public.redeem_drink(uuid) to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.members;
exception when duplicate_object then null; end $$;
