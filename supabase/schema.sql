-- Chè Chút — schema Supabase. Chạy lần lượt trong SQL Editor: schema.sql → policies.sql → seed.sql

create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key check (id in ('hue','bui','mat','thanh')),
  name text not null,
  personality text,
  met_name text not null,
  met_price integer not null default 89000 check (met_price >= 0),
  met_image text,
  sort integer not null default 0
);

create table if not exists public.products (
  id text primary key,
  name text not null check (char_length(name) between 1 and 80),
  line_id text not null references public.categories(id),
  description text check (char_length(description) <= 300),
  price_m integer not null default 17000 check (price_m >= 0),
  price_l integer not null default 23000 check (price_l >= 0),
  hot boolean not null default false,
  cold boolean not null default true,
  signature boolean not null default false,
  image_url text,
  topshot_url text,
  visible boolean not null default true,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  phone text not null check (phone ~ '^0[0-9]{9}$'),
  method text not null check (method in ('delivery','pickup','dine_in')),
  address text check (char_length(address) <= 300),
  distance_km numeric(5,1),
  note text check (char_length(note) <= 500),
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  ship_fee integer not null default 0 check (ship_fee >= 0),
  total integer not null check (total >= 0),
  status text not null default 'new' check (status in ('new','confirmed','making','delivering','done','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.loyalty (
  phone text primary key check (phone ~ '^0[0-9]{9}$'),
  cups integer not null default 0 check (cups >= 0),         -- số chén đang tích (chưa đổi)
  redeemed integer not null default 0 check (redeemed >= 0), -- số chén tặng đã đổi
  updated_at timestamptz not null default now()
);

create table if not exists public.loyalty_log (
  id bigint generated always as identity primary key,
  phone text not null references public.loyalty(phone) on delete cascade,
  delta integer not null,
  kind text not null check (kind in ('add','redeem','adjust')),
  staff uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Hàm kiểm tra admin (dùng trong RLS)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Storage bucket ảnh (public đọc, admin ghi)
insert into storage.buckets (id, name, public) values ('images', 'images', true)
on conflict (id) do nothing;
