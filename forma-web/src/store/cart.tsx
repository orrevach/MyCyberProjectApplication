import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react';
import { commerce, FREE_SHIPPING_THRESHOLD, type Product, type ShippingMethod } from '../commerce';
import {
  cartReducer,
  computeTotals,
  detailLines,
  PROMO_CODES,
  type CartState,
  type DetailedLine,
  type Totals,
} from './cartLogic';

/**
 * Cart store. Local today (reducer + localStorage). The public API
 * (add / update / remove / clear) maps directly onto Shopify's
 * cartLinesAdd / cartLinesUpdate / cartLinesRemove mutations.
 */

const STORAGE_KEY = 'forma.cart.v1';

interface CartValue {
  lines: DetailedLine[];
  totals: Totals;
  promo: string | null;
  isOpen: boolean;
  ready: boolean;
  open: () => void;
  close: () => void;
  add: (product: Product, variantId: string, quantity?: number) => void;
  update: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  totalsWith: (method?: ShippingMethod) => Totals;
}

const CartContext = createContext<CartValue | null>(null);

const load = (): CartState => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as CartState | null;
    if (parsed && Array.isArray(parsed.lines)) return { lines: parsed.lines, promo: parsed.promo ?? null };
  } catch {
    /* ignore corrupt storage */
  }
  return { lines: [], promo: null };
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, load);
  const [products, setProducts] = useState<Map<string, Product>>(new Map());
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);

  // Persist.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  // Resolve product data for any line we don't have cached yet.
  const missing = state.lines.map((l) => l.productId).filter((id) => !products.has(id));
  const missingKey = missing.join(',');
  useEffect(() => {
    if (!missingKey) {
      setReady(true);
      return;
    }
    let alive = true;
    commerce.getProductsByIds(missingKey.split(',')).then((found) => {
      if (!alive) return;
      setProducts((prev) => {
        const next = new Map(prev);
        found.forEach((p) => next.set(p.id, p));
        return next;
      });
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [missingKey]);

  const lines = useMemo(() => detailLines(state.lines, products), [state.lines, products]);
  const totals = useMemo(() => computeTotals(lines, state.promo), [lines, state.promo]);

  const add = useCallback((product: Product, variantId: string, quantity = 1) => {
    setProducts((prev) => (prev.has(product.id) ? prev : new Map(prev).set(product.id, product)));
    dispatch({ type: 'add', productId: product.id, variantId, quantity });
    setOpen(true);
  }, []);

  const value = useMemo<CartValue>(
    () => ({
      lines,
      totals,
      promo: state.promo,
      isOpen,
      ready,
      open: () => setOpen(true),
      close: () => setOpen(false),
      add,
      update: (variantId, quantity) => dispatch({ type: 'update', variantId, quantity }),
      remove: (variantId) => dispatch({ type: 'remove', variantId }),
      clear: () => dispatch({ type: 'clear' }),
      applyPromo: (code) => {
        const normalized = code.trim().toUpperCase();
        if (!(normalized in PROMO_CODES)) return false;
        dispatch({ type: 'promo', code: normalized });
        return true;
      },
      removePromo: () => dispatch({ type: 'promo', code: null }),
      totalsWith: (method) => computeTotals(lines, state.promo, method, FREE_SHIPPING_THRESHOLD),
    }),
    [lines, totals, state.promo, isOpen, ready, add],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
