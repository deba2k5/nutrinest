-- NutriNest schema. Run once in the Supabase SQL editor (or `supabase db push`).
-- Money is stored in paise. Row-level security is enabled on every table.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- admins
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policies: add admins from the SQL editor only (see README).

-- ---------------------------------------------------------------- products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 2 and 120),
  category text not null check (category in ('kitchen', 'body-care', 'home')),
  size text not null default '',
  mrp integer not null check (mrp > 0),
  price integer not null check (price > 0 and price <= mrp),
  description text not null default '',
  ingredients text not null default '',
  stock integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  images text[] not null default '{}',
  bestseller boolean not null default false,
  active boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;

drop policy if exists "anyone reads active products" on public.products;
create policy "anyone reads active products" on public.products for select to anon, authenticated using (active or public.is_admin());
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  access_token text not null,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null check (length(customer_name) between 2 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text,
  address text not null check (length(address) between 10 and 300),
  city text not null default '',
  state text not null default '',
  pin text not null check (pin ~ '^[1-9][0-9]{5}$'),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  subtotal integer not null check (subtotal > 0),
  delivery_fee integer not null check (delivery_fee >= 0),
  total integer not null check (total = subtotal + delivery_fee),
  channel text not null check (channel in ('razorpay', 'whatsapp')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  status text not null default 'pending_payment' check (status in ('pending_payment', 'new', 'packed', 'shipped', 'delivered', 'cancelled')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  stock_short boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
alter table public.orders enable row level security;

drop policy if exists "customers read own orders" on public.orders;
create policy "customers read own orders" on public.orders for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admins update orders" on public.orders;
create policy "admins update orders" on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- Orders are created only by the server (service role) after it prices the cart itself.

-- ---------------------------------------------------------------- updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- payment → stock, atomically
create or replace function public.mark_order_paid(p_order_id uuid, p_payment_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders%rowtype;
  item jsonb;
  qty integer;
  short boolean := false;
  updated integer;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'order not found';
  end if;
  if o.payment_status = 'paid' then
    return; -- already processed (verify call and webhook can both arrive)
  end if;

  for item in select * from jsonb_array_elements(o.items) loop
    qty := (item ->> 'quantity')::integer;
    update public.products set stock = stock - qty where id = (item ->> 'productId')::uuid and stock >= qty;
    get diagnostics updated = row_count;
    if updated = 0 then
      short := true; -- sold out between checkout and payment: keep the payment, flag it for the team
      update public.products set stock = 0 where id = (item ->> 'productId')::uuid;
    end if;
  end loop;

  update public.orders
     set payment_status = 'paid',
         status = case when status = 'pending_payment' then 'new' else status end,
         razorpay_payment_id = p_payment_id, paid_at = now(), stock_short = short
   where id = p_order_id;
end;
$$;
revoke all on function public.mark_order_paid(uuid, text) from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid, text) to service_role;

-- ---------------------------------------------------------------- product photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "anyone views product photos" on storage.objects;
create policy "anyone views product photos" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "admins upload product photos" on storage.objects;
create policy "admins upload product photos" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "admins change product photos" on storage.objects;
create policy "admins change product photos" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "admins delete product photos" on storage.objects;
create policy "admins delete product photos" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());
