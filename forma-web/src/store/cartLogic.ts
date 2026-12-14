import type { CartLine, Product, ShippingMethod } from '../commerce/types';

/* Pure cart logic — framework-free and unit-tested. */

export const MAX_QTY = 20;
export const PROMO_CODES: Record<string, number> = { FORMA10: 0.1 };

export interface CartState {
  lines: CartLine[];
  promo: string | null;
}

export type CartAction =
  | { type: 'add'; productId: string; variantId: string; quantity: number }
  | { type: 'update'; variantId: string; quantity: number }
  | { type: 'remove'; variantId: string }
  | { type: 'clear' }
  | { type: 'promo'; code: string | null };

const clampQty = (q: number) => Math.max(0, Math.min(MAX_QTY, Math.floor(q)));

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const qty = clampQty(action.quantity);
      if (qty <= 0) return state;
      const existing = state.lines.find((l) => l.variantId === action.variantId);
      const lines = existing
        ? state.lines.map((l) =>
            l.variantId === action.variantId ? { ...l, quantity: clampQty(l.quantity + qty) } : l,
          )
        : [...state.lines, { productId: action.productId, variantId: action.variantId, quantity: qty }];
      return { ...state, lines };
    }
    case 'update': {
      const qty = clampQty(action.quantity);
      return {
        ...state,
        lines:
          qty === 0
            ? state.lines.filter((l) => l.variantId !== action.variantId)
            : state.lines.map((l) => (l.variantId === action.variantId ? { ...l, quantity: qty } : l)),
      };
    }
    case 'remove':
      return { ...state, lines: state.lines.filter((l) => l.variantId !== action.variantId) };
    case 'clear':
      return { lines: [], promo: null };
    case 'promo':
      return { ...state, promo: action.code };
    default:
      return state;
  }
}

export interface DetailedLine extends CartLine {
  product: Product;
  color: string;
  unitPrice: number;
  lineTotal: number;
}

export function detailLines(lines: CartLine[], products: Map<string, Product>): DetailedLine[] {
  return lines.flatMap((line) => {
    const product = products.get(line.productId);
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || !variant) return [];
    return [
      {
        ...line,
        product,
        color: variant.color,
        unitPrice: variant.price,
        lineTotal: variant.price * line.quantity,
      },
    ];
  });
}

export interface Totals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeTotals(
  lines: DetailedLine[],
  promo: string | null,
  shippingMethod?: ShippingMethod,
  freeShippingThreshold = Infinity,
): Totals {
  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = round2(lines.reduce((n, l) => n + l.lineTotal, 0));
  const rate = promo ? (PROMO_CODES[promo] ?? 0) : 0;
  const discount = round2(subtotal * rate);
  let shipping = shippingMethod?.price ?? 0;
  if (shippingMethod?.id === 'standard' && subtotal >= freeShippingThreshold) shipping = 0;
  if (itemCount === 0) shipping = 0;
  return { itemCount, subtotal, discount, shipping, total: round2(subtotal - discount + shipping) };
}
