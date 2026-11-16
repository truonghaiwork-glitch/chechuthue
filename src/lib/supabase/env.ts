export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
/** true khi đã cấu hình Supabase; nếu không, trang dùng dữ liệu fallback trong src/data */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
