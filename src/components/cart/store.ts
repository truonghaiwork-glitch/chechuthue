"use client";
// Store giỏ hàng + sự kiện phản ứng của Bé Chút. Không phụ thuộc thư viện.
// Lưu sessionStorage (18/12 theo yêu cầu chủ quán): mỗi lượt truy cập mới (tab/trình duyệt mới) bắt đầu với giỏ trống;
// tải lại trang trong cùng tab vẫn giữ giỏ.
import { useSyncExternalStore } from "react";
import { sound } from "@/lib/sound";

export type Size = "M" | "L";
export type Temp = "nong" | "lanh";
export type CartItem = {
  key: string;
  productId: string;
  name: string;
  image: string | null;
  size: Size | null; // null cho mẹt
  temp: Temp | null;
  unitPrice: number;
  qty: number;
  /** giá theo size + nóng/lạnh khả dụng, để đổi trong giỏ (chỉ món lẻ) */
  priceM?: number;
  priceL?: number;
  canHot?: boolean;
  canCold?: boolean;
};

type ProductLike = { id: string; name: string; image: string | null; priceM: number; priceL: number; hot: boolean; cold: boolean };
const keyOf = (productId: string, size: Size | null, temp: Temp | null) => [productId, size ?? '-', temp ?? '-'].join('|');

type State = { items: CartItem[]; open: boolean; bump: number };
let state: State = { items: [], open: false, bump: 0 };
const listeners = new Set<() => void>();
const KEY = "chechut-cart-v1";
let hydrated = false;

function emit() {
  listeners.forEach((l) => l());
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state.items));
  } catch {
    /* private mode */
  }
}
function set(next: Partial<State>) {
  state = { ...state, ...next };
  emit();
}
function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    localStorage.removeItem(KEY); // giỏ cũ từ bản lưu lâu dài trước đây
    const raw = sessionStorage.getItem(KEY);
    if (raw) state = { ...state, items: JSON.parse(raw) as CartItem[] };
  } catch {
    /* bỏ qua */
  }
}

export const cart = {
  subscribe(l: () => void) {
    hydrate();
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  get: () => state,
  add(item: Omit<CartItem, "key" | "qty">, qty = 1) {
    const key = keyOf(item.productId, item.size, item.temp);
    const existing = state.items.find((i) => i.key === key);
    const items = existing
      ? state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 99) } : i))
      : [...state.items, { ...item, key, qty }];
    set({ items, bump: state.bump + 1 });
    mascot.react("added", item.name);
    sound.suppressTick();
    sound.play("pop");
  },
  addProduct(p: ProductLike, size: Size = 'M', temp?: Temp) {
    const t: Temp = temp ?? (p.cold ? 'lanh' : 'nong');
    cart.add({ productId: p.id, name: p.name, image: p.image, size, temp: t, unitPrice: size === 'M' ? p.priceM : p.priceL, priceM: p.priceM, priceL: p.priceL, canHot: p.hot, canCold: p.cold });
  },
  addSet(id: string, name: string, image: string | null, price: number) {
    cart.add({ productId: id, name, image, size: null, temp: null, unitPrice: price });
  },
  /** đổi size / nóng-lạnh của một dòng trong giỏ (gộp nếu trùng) */
  update(key: string, patch: { size?: Size; temp?: Temp }) {
    const it = state.items.find((i) => i.key === key);
    if (!it) return;
    const size = patch.size ?? it.size;
    const temp = patch.temp ?? it.temp;
    const nk = keyOf(it.productId, size, temp);
    const unitPrice = size === 'L' ? (it.priceL ?? it.unitPrice) : size === 'M' ? (it.priceM ?? it.unitPrice) : it.unitPrice;
    const others = state.items.filter((i) => i.key !== key);
    const dup = others.find((i) => i.key === nk);
    const items = dup
      ? others.map((i) => (i.key === nk ? { ...i, qty: Math.min(i.qty + it.qty, 99) } : i))
      : state.items.map((i) => (i.key === key ? { ...i, key: nk, size, temp, unitPrice } : i));
    set({ items });
  },
  setQty(key: string, qty: number) {
    set({ items: qty <= 0 ? state.items.filter((i) => i.key !== key) : state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 99) } : i)) });
  },
  clear: () => set({ items: [] }),
  open: () => {
    sound.suppressTick();
    sound.play("whoosh");
    set({ open: true });
  },
  close: () => set({ open: false }),
};

const SERVER: State = { items: [], open: false, bump: 0 };
export function useCart() {
  return useSyncExternalStore(cart.subscribe, cart.get, () => SERVER);
}
export const cartCount = (s: State) => s.items.reduce((n, i) => n + i.qty, 0);
export const cartSubtotal = (s: State) => s.items.reduce((n, i) => n + i.qty * i.unitPrice, 0);

// ───── Bé Chút phản ứng (toast + mascot) ─────
export type Reaction = { id: number; kind: "added" | "ordered" | "info"; text: string };
type MascotListener = (r: Reaction) => void;
const mascotListeners = new Set<MascotListener>();
let rid = 0;
export const mascot = {
  on(l: MascotListener) {
    mascotListeners.add(l);
    return () => {
      mascotListeners.delete(l);
    };
  },
  react(kind: Reaction["kind"], text: string) {
    const r = { id: ++rid, kind, text };
    mascotListeners.forEach((l) => l(r));
  },
};
