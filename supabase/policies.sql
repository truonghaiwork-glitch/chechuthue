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
