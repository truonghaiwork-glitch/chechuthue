"use server";
// Server actions cho admin. Mọi thao tác dùng client theo phiên đăng nhập → RLS (is_admin) quyết định quyền.
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/format";

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;

async function db() {
  const sb = await supabaseServer();
  if (!sb) throw new Error("Chưa cấu hình Supabase");
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  return { sb, user };
}

// ───── Đăng nhập / đăng xuất ─────
const loginSchema = z.object({ email: z.string().email("Email chưa đúng"), password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự") });

export async function signIn(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await supabaseServer();
  if (!sb) return { error: "Chưa cấu hình Supabase — kiểm tra biến môi trường trong .env.local." };
  const parsed = loginSchema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    const { error } = await sb.auth.signInWithPassword(parsed.data);
    if (error) {
      if (/fetch|network|timeout|abort/i.test(error.message)) {
        return { error: "Không kết nối được máy chủ Supabase. Vui lòng kiểm tra lại dự án Supabase hoặc kết nối mạng." };
      }
      return { error: "Sai email hoặc mật khẩu." };
    }
  } catch {
    return { error: "Không kết nối được máy chủ Supabase (hết thời gian chờ). Vui lòng thử lại sau." };
  }
  redirect("/admin");
}

export async function signOut() {
  const sb = await supabaseServer();
  try {
    await sb?.auth.signOut();
  } catch {
    /* bỏ qua nếu mất mạng */
  }
  redirect("/admin/login");
}

// ───── Đơn hàng ─────
const statusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "confirmed", "making", "delivering", "done", "cancelled"]),
});
export async function updateOrderStatus(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const { sb } = await db();
    const p = statusSchema.parse({ id: fd.get("id"), status: fd.get("status") });
    const { error } = await sb.from("orders").update({ status: p.status }).eq("id", p.id);
    if (error) return { error: `Lỗi cập nhật: ${error.message}` };
    revalidatePath("/admin");
    return { ok: true, message: "Đã cập nhật trạng thái" };
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof z.ZodError ? "Trạng thái không hợp lệ" : (e as Error).message };
  }
}

// ───── Menu ─────
const productSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300),
  price_m: z.coerce.number().int().min(0).max(1_000_000),
  price_l: z.coerce.number().int().min(0).max(1_000_000),
  hot: z.boolean(),
  cold: z.boolean(),
  signature: z.boolean(),
  visible: z.boolean(),
});

async function uploadImage(sb: NonNullable<Awaited<ReturnType<typeof supabaseServer>>>, file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("File phải là ảnh");
  if (file.size > 5 * 1024 * 1024) throw new Error("Ảnh tối đa 5 MB");
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}.${ext}`;
  const { error } = await sb.storage.from("images").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Upload ảnh thất bại: " + error.message);
  return sb.storage.from("images").getPublicUrl(path).data.publicUrl;
}

export async function saveProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const { sb } = await db();
    const p = productSchema.parse({
      id: fd.get("id"),
      name: fd.get("name"),
      description: fd.get("description") ?? "",
      price_m: fd.get("price_m"),
      price_l: fd.get("price_l"),
      hot: fd.get("hot") === "on",
      cold: fd.get("cold") === "on",
      signature: fd.get("signature") === "on",
      visible: fd.get("visible") === "on",
    });
    const update: Record<string, unknown> = { ...p, updated_at: new Date().toISOString() };
    const img = fd.get("image");
    if (img instanceof File && img.size > 0) update.image_url = await uploadImage(sb, img, `products/${p.id}`);
    const top = fd.get("topshot");
    if (top instanceof File && top.size > 0) update.topshot_url = await uploadImage(sb, top, `topshot/${p.id}`);
    const { error } = await sb.from("products").update(update).eq("id", p.id);
    if (error) return { error: error.message };
    revalidatePath("/");
    revalidatePath("/admin/menu");
    return { ok: true, message: "Đã lưu" };
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof z.ZodError ? "Dữ liệu chưa hợp lệ" : (e as Error).message };
  }
}

const lineSchema = z.object({
  id: z.enum(["hue", "bui", "mat", "thanh"]),
  name: z.string().trim().min(1).max(40),
  personality: z.string().trim().max(200),
  met_name: z.string().trim().min(1).max(60),
  met_price: z.coerce.number().int().min(0).max(5_000_000),
});
export async function saveLine(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const { sb } = await db();
    const l = lineSchema.parse(Object.fromEntries(["id", "name", "personality", "met_name", "met_price"].map((k) => [k, fd.get(k)])));
    const update: Record<string, unknown> = { ...l };
    const img = fd.get("met_image");
    if (img instanceof File && img.size > 0) update.met_image = await uploadImage(sb, img, `met/${l.id}`);
    const { error } = await sb.from("categories").update(update).eq("id", l.id);
    if (error) return { error: error.message };
    revalidatePath("/");
    revalidatePath("/admin/menu");
    return { ok: true, message: "Đã lưu" };
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof z.ZodError ? "Dữ liệu chưa hợp lệ" : (e as Error).message };
  }
}

// ───── Nội dung các phần trang ─────
export async function saveContent(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const { sb } = await db();
    const key = z.string().regex(/^[a-zA-Z_]+$/).max(40).parse(fd.get("key"));
    const value: Record<string, unknown> = {};
    const chapters: { heading: string; body: string }[] = [];
    for (const [k, v] of fd.entries()) {
      if (k === "key" || k.startsWith("$")) continue;
      const str = z.string().max(2000).parse(v);
      const m = k.match(/^chapters\.(\d+)\.(heading|body)$/);
      if (m) {
        const i = Number(m[1]);
        chapters[i] = { ...(chapters[i] ?? { heading: "", body: "" }), [m[2]]: str };
      } else value[k] = str;
    }
    if (chapters.length) value.chapters = chapters.filter((c) => c && (c.heading || c.body));
    if (key === "met_chut") {
      // giá Mẹt Chút là số
      for (const n of ["price", "originalPrice"]) if (n in value) value[n] = z.coerce.number().int().min(0).parse(value[n]);
      if (typeof value.itemNames === "string") {
        const { data } = await sb.from("site_content").select("value").eq("key", "met_chut").maybeSingle();
        const prev = (data?.value as { items?: { name: string; topshot: string; image: string }[] })?.items ?? [];
        const names = (value.itemNames as string).split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 20);
        value.items = names.map((name, i) => ({ ...(prev[i] ?? { topshot: "", image: "" }), name }));
        delete value.itemNames;
      }
      const { data } = await sb.from("site_content").select("value").eq("key", "met_chut").maybeSingle();
      Object.assign(value, { ...(data?.value as object), ...value });
    }
    const { error } = await sb.from("site_content").upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    revalidatePath("/");
    revalidatePath("/admin/content");
    return { ok: true, message: "Đã lưu" };
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof z.ZodError ? "Dữ liệu chưa hợp lệ" : (e as Error).message };
  }
}

// ───── Tích điểm ─────
export async function loyaltyAdjust(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const { sb, user } = await db();
    const phone = normalizePhone(String(fd.get("phone") || ""));
    if (!phone) return { error: "Số điện thoại chưa đúng" };
    const op = z.enum(["add", "redeem"]).parse(fd.get("op"));
    const qty = z.coerce.number().int().min(1).max(50).parse(fd.get("qty") || 1);
    const { data: row } = await sb.from("loyalty").select("cups, redeemed").eq("phone", phone).maybeSingle();
    const cups = row?.cups ?? 0;
    const redeemed = row?.redeemed ?? 0;
    if (op === "redeem" && cups < 5) return { error: `Mới có ${cups} chén, chưa đủ 5 để đổi.` };
    const next = op === "add" ? { cups: cups + qty, redeemed } : { cups: cups - 5, redeemed: redeemed + 1 };
    const { error } = await sb.from("loyalty").upsert({ phone, ...next, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    await sb.from("loyalty_log").insert({ phone, delta: op === "add" ? qty : -5, kind: op, staff: user.id });
    revalidatePath("/admin/loyalty");
    return { ok: true, message: op === "add" ? `Đã cộng ${qty} chén cho ${phone} (đang có ${next.cups}).` : `Đã đổi 1 chén tặng cho ${phone}.` };
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof z.ZodError ? "Dữ liệu chưa hợp lệ" : (e as Error).message };
  }
}
