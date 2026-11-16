// Kiểm tra kết nối Supabase sau khi điền .env.local.  Chạy: npm run check:supabase
// Không in ra khoá nào; chỉ báo từng bước OK / lỗi và cách sửa.
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const url = env.NEXT_PUBLIC_SUPABASE_URL, anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY, service = env.SUPABASE_SERVICE_ROLE_KEY;
const ok = (m) => console.log("  ✓", m);
const bad = (m, fix) => { console.log("  ✗", m); if (fix) console.log("    → " + fix); };
let fail = 0;

console.log("1. Biến môi trường");
if (!url || !anon || !service) {
  bad("Thiếu URL / anon key / service role key trong .env.local", "Mở Supabase → Project Settings → API, copy đủ 3 giá trị.");
  process.exit(1);
}
if (!/^https:\/\/.+\.supabase\.co\/?$/.test(url)) bad("URL trông chưa đúng (dạng https://xxxx.supabase.co)"), fail++;
else ok("Đủ 3 khoá");

const pub = createClient(url, anon, { auth: { persistSession: false } });
const srv = createClient(url, service, { auth: { persistSession: false } });

console.log("2. Bảng & dữ liệu menu (đọc bằng khoá public)");
const cats = await pub.from("categories").select("id", { count: "exact", head: true });
if (cats.error) { bad("Không đọc được bảng categories: " + cats.error.message, "Chưa chạy supabase/setup-all.sql trong SQL Editor?"); fail++; }
else ok(`categories: ${cats.count} dòng`);
const prods = await pub.from("products").select("id", { count: "exact", head: true });
if (prods.error) { bad("Không đọc được products: " + prods.error.message); fail++; }
else if (!prods.count) { bad("products đang trống", "Chạy lại supabase/setup-all.sql (phần seed ở cuối file)."); fail++; }
else ok(`products: ${prods.count} món`);

console.log("3. Bảo mật (RLS)");
const leak = await pub.from("loyalty").select("phone").limit(1);
if (!leak.error && leak.data?.length) { bad("Khoá public đọc được bảng loyalty!", "Chạy lại phần policies trong setup-all.sql."); fail++; }
else ok("Khoá public không đọc được dữ liệu tích điểm");
const orderRead = await pub.from("orders").select("id").limit(1);
if (!orderRead.error && orderRead.data?.length) { bad("Khoá public đọc được đơn hàng!"); fail++; } else ok("Khoá public không đọc được đơn hàng");

console.log("4. Khoá service role (dùng ở server)");
const ld = await srv.from("loyalty").select("phone", { count: "exact", head: true });
if (ld.error) { bad("Service role không đọc được loyalty: " + ld.error.message, "Kiểm tra lại SUPABASE_SERVICE_ROLE_KEY (khoá 'service_role', không phải 'anon')."); fail++; }
else ok("Service role hoạt động");

console.log("5. Kho ảnh (Storage)");
const bucket = await srv.storage.getBucket("images");
if (bucket.error) { bad("Chưa có bucket 'images': " + bucket.error.message, "Chạy lại setup-all.sql (đoạn tạo bucket)."); fail++; }
else ok("Bucket 'images' đã có" + (bucket.data.public ? " (public)" : ""));

console.log("6. Tài khoản admin");
const admins = await srv.from("admins").select("email");
if (admins.error) { bad("Không đọc được bảng admins: " + admins.error.message); fail++; }
else if (!admins.data.length) bad("Chưa có admin nào", "Tạo 2 user ở Authentication → Users rồi chạy supabase/make-admins.sql.");
else ok(`${admins.data.length} admin: ${admins.data.map((a) => a.email.replace(/(.{2}).*(@.*)/, "$1***$2")).join(", ")}`);

console.log(fail ? `\nCòn ${fail} lỗi cần sửa ở trên.` : "\nKết nối Supabase OK! Khởi động lại server (npm run dev) để web dùng dữ liệu thật.");
process.exit(fail ? 1 : 0);
