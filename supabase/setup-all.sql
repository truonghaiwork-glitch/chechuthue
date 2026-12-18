-- ============================================================
-- Chè Chút — CÀI ĐẶT SUPABASE MỘT LẦN (dán toàn bộ file này vào SQL Editor rồi bấm Run)
-- Gộp từ: schema.sql + policies.sql + seed.sql. Chạy lại nhiều lần vẫn an toàn.
-- ============================================================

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
  met_price integer not null default 79000 check (met_price >= 0),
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

-- Row Level Security cho mọi bảng. Public: chỉ đọc menu/nội dung và tạo đơn. Admin: toàn quyền.
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_content enable row level security;
alter table public.orders enable row level security;
alter table public.loyalty enable row level security;
alter table public.loyalty_log enable row level security;

-- admins: chỉ admin xem danh sách admin
drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins for select to authenticated using (public.is_admin());

-- categories / products / site_content: ai cũng đọc; admin ghi
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select to anon, authenticated using (true);
drop policy if exists categories_write on public.categories;
create policy categories_write on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_read on public.products;
create policy products_read on public.products for select to anon, authenticated
  using (visible or public.is_admin());
drop policy if exists products_write on public.products;
create policy products_write on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists content_read on public.site_content;
create policy content_read on public.site_content for select to anon, authenticated using (true);
drop policy if exists content_write on public.site_content;
create policy content_write on public.site_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- orders: public chỉ được tạo đơn mới (không đọc lại); admin đọc/sửa
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders for insert to anon, authenticated with check (status = 'new');
drop policy if exists orders_admin on public.orders;
create policy orders_admin on public.orders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- loyalty: KHÔNG có quyền public. Tra cứu public đi qua API server (service role), chỉ trả số chén.
drop policy if exists loyalty_admin on public.loyalty;
create policy loyalty_admin on public.loyalty for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists loyalty_log_admin on public.loyalty_log;
create policy loyalty_log_admin on public.loyalty_log for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Storage: ai cũng xem ảnh; chỉ admin upload/sửa/xoá
drop policy if exists images_read on storage.objects;
create policy images_read on storage.objects for select to anon, authenticated using (bucket_id = 'images');
drop policy if exists images_write on storage.objects;
create policy images_write on storage.objects for all to authenticated
  using (bucket_id = 'images' and public.is_admin())
  with check (bucket_id = 'images' and public.is_admin());

-- Seed menu Chè Chút (sinh tự động từ src/data/menu.ts). Chạy sau schema.sql + policies.sql.

insert into public.categories (id, name, personality, met_name, met_price, met_image, sort) values
  ('hue', 'Chút Huế', 'Đậm đà hồn Huế — chút xưa mà chẳng cũ chút nào.', 'Set Chút Huế', 79000, '/images/posters/set-hue-1712.webp', 1),
  ('bui', 'Chút Bùi', 'Bùi một chút, vui cả chiều!', 'Set Chút Bùi', 79000, '/images/posters/set-bui-1712.webp', 2),
  ('mat', 'Chút Mát', 'Giải nhiệt kiểu Huế, mát tới tận tim.', 'Set Chút Mát', 79000, '/images/posters/set-mat-1712.webp', 3),
  ('thanh', 'Chút Thanh', 'Thanh tao nhẹ vị, ăn hoài không thấy ngán.', 'Set Chút Thanh', 79000, '/images/posters/set-thanh-1712.webp', 4)
on conflict (id) do update set name = excluded.name, personality = excluded.personality, met_name = excluded.met_name, met_price = excluded.met_price, met_image = excluded.met_image, sort = excluded.sort;

insert into public.products (id, name, line_id, description, price_m, price_l, hot, cold, signature, image_url, topshot_url, visible, sort) values
  ('dau-van', 'Chè Đậu Ván', 'hue', 'Đậu ván bùi bùi, ngọt vừa Chút — món ruột của người Huế.', 17000, 23000, true, true, false, '/images/bowls/dau-van.webp', '/images/topshot/dau-van.webp', true, 1),
  ('dau-ngu', 'Chè Đậu Ngự', 'hue', 'Đậu ngự từng tiến vua, giờ tới lượt bạn thưởng thức.', 17000, 23000, true, true, true, '/images/bowls/dau-ngu.webp', null, true, 2),
  ('bot-loc-heo-quay', 'Chè Bột Lọc Heo Quay', 'hue', 'Ngọt mà mặn, dai mà giòn — combo khó đỡ chỉ Huế mới có.', 17000, 23000, true, true, true, '/images/bowls/bot-loc-heo-quay.webp', '/images/topshot/bot-loc-heo-quay.webp', true, 3),
  ('hat-ke', 'Chè Hạt Kê', 'hue', 'Hạt kê vàng óng, ấm bụng mấy hôm mưa Huế.', 17000, 23000, true, false, false, '/images/bowls/hat-ke.webp', null, true, 4),
  ('bot-loc-dau-xanh', 'Chè Bột Lọc Dừa', 'hue', 'Viên bột lọc trong veo, thơm dịu vị dừa.', 17000, 23000, true, true, false, '/images/bowls/bot-loc-dau-xanh.webp', '/images/topshot/bot-loc-dau-xanh.webp', true, 5),
  ('dau-do', 'Chè Đậu Đỏ', 'bui', 'Đậu đỏ hầm mềm, ăn một Chút là auto may mắn.', 17000, 23000, true, true, false, '/images/bowls/dau-do.webp', '/images/topshot/dau-do.webp', true, 6),
  ('dau-den', 'Chè Đậu Đen', 'bui', 'Đậu đen bùi béo, thanh mát cả ngày dài.', 17000, 23000, true, true, false, '/images/bowls/dau-den.webp', null, true, 7),
  ('dau-xanh', 'Chè Đậu Xanh', 'bui', 'Đậu xanh nguyên hạt, mộc mạc mà cuốn.', 17000, 23000, true, true, false, '/images/bowls/dau-xanh.webp', '/images/topshot/dau-xanh.webp', true, 8),
  ('khoai-tia', 'Chè Khoai Tía', 'bui', 'Tím lịm tìm sim, dẻo thơm khó cưỡng.', 17000, 23000, true, false, true, '/images/bowls/khoai-tia.webp', '/images/topshot/khoai-tia.webp', true, 9),
  ('khoai-mon', 'Chè Khoai Môn', 'bui', 'Khoai môn bùi bùi, béo nhẹ vừa Chút.', 17000, 23000, true, true, false, '/images/bowls/khoai-mon.webp', null, true, 10),
  ('bap-con-hen', 'Chè Bắp Cồn Hến', 'mat', 'Bắp Cồn Hến chính gốc, ngọt thanh như lời chào của Huế.', 17000, 23000, true, false, false, '/images/bowls/bap-con-hen.webp', '/images/topshot/bap-con-hen.webp', true, 11),
  ('nhan-nhuc', 'Chè Nhãn Nhục', 'mat', 'Nhãn nhục ngọt lịm, mát lòng mát dạ.', 17000, 23000, false, true, false, '/images/bowls/nhan-nhuc.webp', null, true, 12),
  ('hat-sen-long-nhan', 'Chè Hạt Sen Long Nhãn', 'mat', 'Hạt sen ôm nhãn — cặp đôi hoàng gia của chè Huế.', 17000, 23000, false, true, true, '/images/bowls/hat-sen-long-nhan.webp', '/images/topshot/hat-sen-long-nhan.webp', true, 13),
  ('dau-xanh-danh', 'Chè Đậu Xanh Đánh', 'mat', 'Đậu xanh đánh mịn như mây, ăn là ấm cả lòng.', 17000, 23000, true, false, false, '/images/bowls/dau-xanh-danh.webp', '/images/topshot/dau-xanh-danh.webp', true, 14),
  ('hat-sen', 'Chè Hạt Sen', 'mat', 'Hạt sen bở tơi, thanh tao đúng chất cố đô.', 17000, 23000, true, true, true, '/images/bowls/hat-sen.webp', '/images/topshot/hat-sen.webp', true, 15),
  ('trai-cay', 'Chè Trái Cây Dầm Đường', 'thanh', 'Trái cây dầm đường, chua ngọt tươi rói.', 17000, 23000, false, true, false, '/images/bowls/trai-cay.webp', '/images/topshot/trai-cay.webp', true, 16),
  ('thach-xuong-xao', 'Thạch Sương Sáo', 'thanh', 'Sương sáo mát rượi, giải nhiệt cấp tốc.', 17000, 23000, false, true, false, '/images/bowls/suong-sao.webp', '/images/topshot/suong-sao.webp', true, 17),
  ('buoi', 'Chè Bưởi', 'thanh', 'Chè bưởi giòn sần sật, thơm nhẹ mùi bưởi.', 17000, 23000, false, true, false, '/images/bowls/buoi.webp', null, true, 18),
  ('hoa-cau', 'Chè Hoa Cau', 'thanh', 'Tên đã xinh, vị còn xinh hơn một Chút.', 17000, 23000, true, true, false, '/images/bowls/hoa-cau.webp', '/images/topshot/hoa-cau.webp', true, 19),
  ('chuoi', 'Chè Chuối', 'thanh', 'Chuối chín ngọt mềm, hiền khô mà dễ thương.', 17000, 23000, true, true, false, '/images/bowls/chuoi.webp', '/images/topshot/chuoi.webp', true, 20)
on conflict (id) do nothing;

insert into public.site_content (key, value) values ('met_chut', '{"id":"met-chut","name":"Mẹt Chút","price":179000,"originalPrice":200000,"serves":"đủ 3–4 người","image":"/images/met/mam.webp","items":[{"name":"Chè Khoai Tía","topshot":"/images/topshot/khoai-tia.webp","image":"/images/bowls/khoai-tia.webp"},{"name":"Chè Hạt Sen","topshot":"/images/topshot/hat-sen.webp","image":"/images/bowls/hat-sen.webp"},{"name":"Chè Đậu Xanh","topshot":"/images/topshot/dau-xanh.webp","image":"/images/bowls/dau-xanh.webp"},{"name":"Chè Hạt Sen Long Nhãn","topshot":"/images/topshot/hat-sen-long-nhan.webp","image":"/images/bowls/hat-sen-long-nhan.webp"},{"name":"Chè Trái Cây","topshot":"/images/topshot/trai-cay.webp","image":"/images/bowls/trai-cay.webp"},{"name":"Chè Đậu Xanh Đánh","topshot":"/images/topshot/dau-xanh-danh.webp","image":"/images/bowls/dau-xanh-danh.webp"},{"name":"Chè Bắp Cồn Hến","topshot":"/images/topshot/bap-con-hen.webp","image":"/images/bowls/bap-con-hen.webp"},{"name":"Chè Bột Lọc Dừa","topshot":"/images/topshot/bot-loc-dau-xanh.webp","image":"/images/bowls/bot-loc-dau-xanh.webp"},{"name":"Chè Hoa Cau","topshot":"/images/topshot/hoa-cau.webp","image":"/images/bowls/hoa-cau.webp"},{"name":"Chè Chuối","topshot":"/images/topshot/chuoi.webp","image":"/images/bowls/chuoi.webp"},{"name":"Chè Đậu Đỏ","topshot":"/images/topshot/dau-do.webp","image":"/images/bowls/dau-do.webp"},{"name":"Chè Bột Lọc Heo Quay","topshot":"/images/topshot/bot-loc-heo-quay.webp","image":"/images/bowls/bot-loc-heo-quay.webp"},{"name":"Thạch Sương Sáo","topshot":"/images/topshot/suong-sao.webp","image":"/images/bowls/suong-sao.webp"},{"name":"Chè Đậu Ván","topshot":"/images/topshot/dau-van.webp","image":"/images/bowls/dau-van.webp"}]}'::jsonb)
on conflict (key) do nothing;
