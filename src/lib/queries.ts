import "server-only";
import { DEFAULT_CONTENT, type SiteContent } from "@/data/content";
import { FALLBACK_MENU, type Line, type MenuData, type Product } from "@/data/menu";
import { supabasePublic } from "./supabase/server";

type ProductRow = {
  id: string;
  name: string;
  line_id: Line["id"];
  description: string | null;
  price_m: number;
  price_l: number;
  hot: boolean;
  cold: boolean;
  signature: boolean;
  image_url: string | null;
  topshot_url: string | null;
  visible: boolean;
  sort: number;
};
type LineRow = {
  id: Line["id"];
  name: string;
  personality: string | null;
  met_name: string;
  met_price: number;
  met_image: string | null;
  sort: number;
};

export function mapProduct(r: ProductRow): Product {
  return {
    id: r.id,
    name: r.name,
    line: r.line_id,
    description: r.description ?? "",
    priceM: r.price_m,
    priceL: r.price_l,
    hot: r.hot,
    cold: r.cold,
    signature: r.signature,
    image: r.image_url,
    topshot: r.topshot_url,
    visible: r.visible,
    sort: r.sort,
  };
}
export type { ProductRow };

/** Đọc menu từ Supabase; lỗi hoặc chưa cấu hình → fallback src/data/menu.ts */
export async function getMenu(): Promise<MenuData> {
  const sb = supabasePublic();
  if (!sb) return FALLBACK_MENU;
  try {
    const [p, l, m] = await Promise.all([
      sb.from("products").select("*").eq("visible", true).order("sort"),
      sb.from("categories").select("*").order("sort"),
      sb.from("site_content").select("value").eq("key", "met_chut").maybeSingle(),
    ]);
    if (p.error || l.error || !p.data?.length) return FALLBACK_MENU;
    const products = (p.data as ProductRow[]).map(mapProduct);
    const lines: Line[] = l.data?.length
      ? (l.data as LineRow[]).map((r) => {
          const fb = FALLBACK_MENU.lines.find((x) => x.id === r.id);
          return {
            id: r.id,
            name: r.name,
            personality: r.personality ?? fb?.personality ?? "",
            metName: r.met_name,
            metPrice: r.met_price,
            // ảnh set mặc định trong Supabase (tên cũ, đã bị cache) → dùng bản mới trong code; ảnh admin tự upload giữ nguyên
            metImage: (r.met_image && !/^\/images\/posters\/set-(hue|bui|mat|thanh)(-\d+)?\.webp$/.test(r.met_image) ? r.met_image : fb?.metImage) || "",
            sort: r.sort,
          };
        })
      : FALLBACK_MENU.lines;
    const met = m.data?.value ? { ...FALLBACK_MENU.met, ...(m.data.value as object) } : FALLBACK_MENU.met;
    return { lines, products, met };
  } catch {
    return FALLBACK_MENU;
  }
}

/** Nội dung các phần trang: mặc định + ghi đè từ bảng site_content */
export async function getContent(): Promise<SiteContent> {
  const sb = supabasePublic();
  if (!sb) return DEFAULT_CONTENT;
  try {
    const { data, error } = await sb.from("site_content").select("key,value");
    if (error || !data) return DEFAULT_CONTENT;
    const out = structuredClone(DEFAULT_CONTENT) as Record<string, unknown>;
    for (const row of data as { key: string; value: unknown }[]) {
      if (row.key in out && row.value && typeof row.value === "object") {
        out[row.key] = { ...(out[row.key] as object), ...(row.value as object) };
      }
    }
    return out as SiteContent;
  } catch {
    return DEFAULT_CONTENT;
  }
}
