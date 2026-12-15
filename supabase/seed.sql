-- Seed menu Chè Chút (sinh tự động từ src/data/menu.ts). Chạy sau schema.sql + policies.sql.

insert into public.categories (id, name, personality, met_name, met_price, met_image, sort) values
  ('hue', 'Chút Huế', 'Đậm đà hồn Huế — chút xưa mà chẳng cũ chút nào.', 'Set Chút Huế', 89000, '/images/posters/set-hue-1512.webp', 1),
  ('bui', 'Chút Bùi', 'Bùi một chút, vui cả chiều!', 'Set Chút Bùi', 89000, '/images/posters/set-bui-1512.webp', 2),
  ('mat', 'Chút Mát', 'Giải nhiệt kiểu Huế, mát tới tận tim.', 'Set Chút Mát', 89000, '/images/posters/set-mat-1512.webp', 3),
  ('thanh', 'Chút Thanh', 'Thanh tao nhẹ vị, ăn hoài không thấy ngán.', 'Set Chút Thanh', 89000, '/images/posters/set-thanh-1512.webp', 4)
on conflict (id) do update set name = excluded.name, personality = excluded.personality, met_name = excluded.met_name, met_price = excluded.met_price, met_image = excluded.met_image, sort = excluded.sort;

insert into public.products (id, name, line_id, description, price_m, price_l, hot, cold, signature, image_url, topshot_url, visible, sort) values
  ('dau-van', 'Chè Đậu Ván', 'hue', 'Đậu ván bùi bùi, ngọt vừa Chút — món ruột của người Huế.', 17000, 23000, true, true, false, '/images/bowls/dau-van.webp', '/images/topshot/dau-van.webp', true, 1),
  ('dau-ngu', 'Chè Đậu Ngự', 'hue', 'Đậu ngự từng tiến vua, giờ tới lượt bạn thưởng thức.', 17000, 23000, true, true, true, '/images/bowls/dau-ngu.webp', null, true, 2),
  ('bot-loc-heo-quay', 'Chè Bột Lọc Heo Quay', 'hue', 'Ngọt mà mặn, dai mà giòn — chỉ Huế mới có.', 17000, 23000, true, true, true, '/images/bowls/bot-loc-heo-quay.webp', '/images/topshot/bot-loc-heo-quay.webp', true, 3),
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

insert into public.site_content (key, value) values ('met_chut', '{"id":"met-chut","name":"Mẹt Chút","price":189000,"originalPrice":200000,"serves":"đủ 3–4 người","image":"/images/met/mam.webp","items":[{"name":"Chè Khoai Tía","topshot":"/images/topshot/khoai-tia.webp","image":"/images/bowls/khoai-tia.webp"},{"name":"Chè Hạt Sen","topshot":"/images/topshot/hat-sen.webp","image":"/images/bowls/hat-sen.webp"},{"name":"Chè Đậu Xanh","topshot":"/images/topshot/dau-xanh.webp","image":"/images/bowls/dau-xanh.webp"},{"name":"Chè Hạt Sen Long Nhãn","topshot":"/images/topshot/hat-sen-long-nhan.webp","image":"/images/bowls/hat-sen-long-nhan.webp"},{"name":"Chè Trái Cây","topshot":"/images/topshot/trai-cay.webp","image":"/images/bowls/trai-cay.webp"},{"name":"Chè Đậu Xanh Đánh","topshot":"/images/topshot/dau-xanh-danh.webp","image":"/images/bowls/dau-xanh-danh.webp"},{"name":"Chè Bắp Cồn Hến","topshot":"/images/topshot/bap-con-hen.webp","image":"/images/bowls/bap-con-hen.webp"},{"name":"Chè Bột Lọc Dừa","topshot":"/images/topshot/bot-loc-dau-xanh.webp","image":"/images/bowls/bot-loc-dau-xanh.webp"},{"name":"Chè Hoa Cau","topshot":"/images/topshot/hoa-cau.webp","image":"/images/bowls/hoa-cau.webp"},{"name":"Chè Chuối","topshot":"/images/topshot/chuoi.webp","image":"/images/bowls/chuoi.webp"},{"name":"Chè Đậu Đỏ","topshot":"/images/topshot/dau-do.webp","image":"/images/bowls/dau-do.webp"},{"name":"Chè Bột Lọc Heo Quay","topshot":"/images/topshot/bot-loc-heo-quay.webp","image":"/images/bowls/bot-loc-heo-quay.webp"},{"name":"Thạch Sương Sáo","topshot":"/images/topshot/suong-sao.webp","image":"/images/bowls/suong-sao.webp"},{"name":"Chè Đậu Ván","topshot":"/images/topshot/dau-van.webp","image":"/images/bowls/dau-van.webp"}]}'::jsonb)
on conflict (key) do nothing;
