import { create } from "zustand";

/** POS savati — client state (Zustand), server state EMAS. */
export interface CartLine {
  variantId: string;
  name: string;
  sku?: string;
  unitPrice: number;
  quantity: number;
  discount: number; // satr chegirmasi (mutlaq summa)
}

interface CartState {
  lines: CartLine[];
  cartDiscount: number;
  customerId: string | null;
  addItem: (line: Omit<CartLine, "quantity" | "discount"> & { quantity?: number }) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  increment: (variantId: string) => void;
  decrement: (variantId: string) => void;
  setLineDiscount: (variantId: string, discount: number) => void;
  removeItem: (variantId: string) => void;
  setCartDiscount: (discount: number) => void;
  setCustomer: (customerId: string | null) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  lines: [],
  cartDiscount: 0,
  customerId: null,
  addItem: (line) =>
    set((state) => {
      const existing = state.lines.find((l) => l.variantId === line.variantId);
      if (existing) {
        return {
          lines: state.lines.map((l) =>
            l.variantId === line.variantId
              ? { ...l, quantity: l.quantity + (line.quantity ?? 1) }
              : l,
          ),
        };
      }
      return {
        lines: [
          ...state.lines,
          {
            variantId: line.variantId,
            name: line.name,
            sku: line.sku,
            unitPrice: line.unitPrice,
            quantity: line.quantity ?? 1,
            discount: 0,
          },
        ],
      };
    }),
  setQuantity: (variantId, quantity) =>
    set((state) => ({
      lines:
        quantity <= 0
          ? state.lines.filter((l) => l.variantId !== variantId)
          : state.lines.map((l) => (l.variantId === variantId ? { ...l, quantity } : l)),
    })),
  increment: (variantId) =>
    set((state) => ({
      lines: state.lines.map((l) =>
        l.variantId === variantId ? { ...l, quantity: l.quantity + 1 } : l,
      ),
    })),
  decrement: (variantId) =>
    set((state) => ({
      lines: state.lines
        .map((l) => (l.variantId === variantId ? { ...l, quantity: l.quantity - 1 } : l))
        .filter((l) => l.quantity > 0),
    })),
  setLineDiscount: (variantId, discount) =>
    set((state) => ({
      lines: state.lines.map((l) =>
        l.variantId === variantId ? { ...l, discount: Math.max(0, discount) } : l,
      ),
    })),
  removeItem: (variantId) =>
    set((state) => ({ lines: state.lines.filter((l) => l.variantId !== variantId) })),
  setCartDiscount: (cartDiscount) => set({ cartDiscount: Math.max(0, cartDiscount) }),
  setCustomer: (customerId) => set({ customerId }),
  clear: () => set({ lines: [], cartDiscount: 0, customerId: null }),
}));

/** Savat jami (client-side preview; backend create yakuniy summani qaytaradi). */
export function cartTotals(lines: CartLine[], cartDiscount: number) {
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const lineDiscounts = lines.reduce((s, l) => s + l.discount, 0);
  const discountTotal = lineDiscounts + cartDiscount;
  const total = Math.max(0, subtotal - discountTotal);
  const itemCount = lines.reduce((s, l) => s + l.quantity, 0);
  return { subtotal, discountTotal, total, itemCount };
}
