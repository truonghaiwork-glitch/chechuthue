-- Cấp quyền quản trị cho 2 tài khoản đã tạo ở Authentication → Users.
-- Thay 2 email bên dưới bằng email thật của 2 tài khoản admin rồi bấm Run.
insert into public.admins (user_id, email)
select id, email from auth.users
where email in ('admin1@example.com', 'admin2@example.com')
on conflict (user_id) do nothing;

-- Kiểm tra: phải thấy đủ 2 dòng
select email, created_at from public.admins;
