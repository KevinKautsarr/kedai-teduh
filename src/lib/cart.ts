export const CART_KEY = 'kedai-teduh:cart:v1';
export const MAX_QTY = 20;

export type CartLine = { id: string; qty: number };
export type Cart = CartLine[];
export type MenuRef = { id: string; name: string; price: number; available: boolean };
export type ResolvedLine = { id: string; name: string; price: number; qty: number; lineTotal: number };

/** Mengubah qty ke rentang 0–MAX_QTY (0 berarti hapus). */
function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 0;
  return Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
}

export function setQty(cart: Cart, id: string, qty: number): Cart {
  const q = clampQty(qty);
  if (q === 0) return removeItem(cart, id);
  if (!cart.some((l) => l.id === id)) return [...cart, { id, qty: q }];
  return cart.map((l) => (l.id === id ? { id, qty: q } : l));
}

export function addItem(cart: Cart, id: string): Cart {
  const current = cart.find((l) => l.id === id)?.qty ?? 0;
  return setQty(cart, id, current + 1);
}

export function removeItem(cart: Cart, id: string): Cart {
  return cart.filter((l) => l.id !== id);
}

export function cartCount(cart: Cart): number {
  return cart.reduce((n, l) => n + l.qty, 0);
}

export function resolveCart(cart: Cart, menu: MenuRef[]): ResolvedLine[] {
  const byId = new Map(menu.map((m) => [m.id, m]));
  return cart.flatMap((l) => {
    const m = byId.get(l.id);
    if (!m || !m.available) return [];
    return [{ id: m.id, name: m.name, price: m.price, qty: l.qty, lineTotal: m.price * l.qty }];
  });
}

export function subtotal(lines: ResolvedLine[]): number {
  return lines.reduce((n, l) => n + l.lineTotal, 0);
}

export function loadCart(storage: Pick<Storage, 'getItem'> | null): Cart {
  try {
    const raw = storage?.getItem(CART_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    let cart: Cart = [];
    for (const row of data) {
      if (row && typeof row.id === 'string' && typeof row.qty === 'number') {
        cart = setQty(cart, row.id, row.qty);
      }
    }
    return cart;
  } catch {
    return [];
  }
}

export function saveCart(storage: Pick<Storage, 'setItem'> | null, cart: Cart): void {
  try {
    storage?.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Mode privat atau kuota penuh: keranjang tetap jalan di memori.
  }
}
