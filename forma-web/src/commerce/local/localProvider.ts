import type { CommerceProvider } from '../provider';
import type { CustomRequest, Order, Product, ProductQuery } from '../types';
import { COLLECTIONS, SHIPPING_METHODS } from './catalog';
import { PRODUCTS } from './products';
import { filterProducts } from '../query';

/**
 * Local, offline commerce backend. Uses the bundled demo catalog and
 * persists simulated orders / custom requests in localStorage.
 */

const ORDERS_KEY = 'forma.orders.v1';
const REQUESTS_KEY = 'forma.custom-requests.v1';

// In-memory mirror so the demo still works when storage is unavailable.
const memory = new Map<string, unknown[]>();

const read = <T>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) as T[];
  } catch {
    /* fall back to memory */
  }
  return (memory.get(key) as T[] | undefined) ?? [];
};
const write = <T>(key: string, value: T[]) => {
  memory.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) — demo continues in memory */
  }
};

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).slice(-5).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;

/** Small artificial latency keeps loading states honest during the demo. */
const delay = <T>(value: T, ms = 0) => new Promise<T>((r) => setTimeout(() => r(value), ms));

export const localProvider: CommerceProvider = {
  name: 'local',
  listCollections: () => delay(COLLECTIONS),
  getCollection: (handle) => delay(COLLECTIONS.find((c) => c.handle === handle)),
  listProducts: (query: ProductQuery = {}) => delay(filterProducts(PRODUCTS, query)),
  getProduct: (handle) => delay(PRODUCTS.find((p) => p.handle === handle)),
  getProductsByIds: (ids) => delay(PRODUCTS.filter((p) => ids.includes(p.id))),
  getRelatedProducts: (product: Product, limit = 4) => {
    const same = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);
    const others = PRODUCTS.filter((p) => p.category !== product.category && p.tags.includes('bestseller'));
    return delay([...same, ...others].slice(0, limit));
  },
  listShippingMethods: () => delay(SHIPPING_METHODS),
  placeOrder: (draft) => {
    const order: Order = { ...draft, id: makeId('FRM'), createdAt: new Date().toISOString() };
    write(ORDERS_KEY, [order, ...read<Order>(ORDERS_KEY)].slice(0, 20));
    // Simulated payment processing time.
    return delay(order, 1400);
  },
  getOrder: (id) => delay(read<Order>(ORDERS_KEY).find((o) => o.id === id)),
  submitCustomRequest: (draft) => {
    const req: CustomRequest = { ...draft, id: makeId('CST'), createdAt: new Date().toISOString() };
    write(REQUESTS_KEY, [req, ...read<CustomRequest>(REQUESTS_KEY)].slice(0, 20));
    return delay(req, 1100);
  },
};
