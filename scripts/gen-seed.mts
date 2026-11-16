// Sinh supabase/seed.sql từ src/data/menu.ts (nguồn dữ liệu duy nhất).
// Chạy: node --experimental-strip-types scripts/gen-seed.mts
import fs from "node:fs";
import { LINES, PRODUCTS, MET_CHUT } from "../src/data/menu.ts";

const q = (s: string | null) => (s == null ? "null" : `'${s.replace(/'/g, "''")}'`);
let sql = "-- Seed menu Chè Chút (sinh tự động từ src/data/menu.ts). Chạy sau schema.sql + policies.sql.\n\n";
sql += "insert into public.categories (id, name, personality, met_name, met_price, met_image, sort) values\n";
sql += LINES.map((l) => `  (${q(l.id)}, ${q(l.name)}, ${q(l.personality)}, ${q(l.metName)}, ${l.metPrice}, ${q(l.metImage)}, ${l.sort})`).join(",\n");
sql += "\non conflict (id) do update set name = excluded.name, personality = excluded.personality, met_name = excluded.met_name, met_price = excluded.met_price, met_image = excluded.met_image, sort = excluded.sort;\n\n";
sql += "insert into public.products (id, name, line_id, description, price_m, price_l, hot, cold, signature, image_url, topshot_url, visible, sort) values\n";
sql += PRODUCTS.map(
  (p) =>
    `  (${q(p.id)}, ${q(p.name)}, ${q(p.line)}, ${q(p.description)}, ${p.priceM}, ${p.priceL}, ${p.hot}, ${p.cold}, ${p.signature}, ${q(p.image)}, ${q(p.topshot)}, true, ${p.sort})`,
).join(",\n");
sql += "\non conflict (id) do nothing;\n\n";
sql += `insert into public.site_content (key, value) values ('met_chut', ${q(JSON.stringify(MET_CHUT))}::jsonb)\non conflict (key) do nothing;\n`;
fs.writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("seed.sql written");
