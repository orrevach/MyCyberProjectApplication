import type {
  Collection,
  CustomRequest,
  Order,
  Product,
  ProductQuery,
  ShippingMethod,
} from './types';

/**
 * The single seam between the UI and any commerce backend.
 *
 * Today the app ships with `localProvider` (bundled demo catalog, simulated
 * checkout). To move to Shopify, implement this interface with Storefront API
 * calls (see `shopify/shopifyProvider.ts`) and switch `VITE_COMMERCE_PROVIDER`.
 * No page or component imports demo data directly.
 */
export interface CommerceProvider {
  readonly name: string;
  listCollections(): Promise<Collection[]>;
  getCollection(handle: string): Promise<Collection | undefined>;
  listProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | undefined>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  getRelatedProducts(product: Product, limit?: number): Promise<Product[]>;
  listShippingMethods(): Promise<ShippingMethod[]>;
  /** Simulated in the demo. With Shopify this becomes a checkoutUrl redirect. */
  placeOrder(order: Omit<Order, 'id' | 'createdAt'>): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  submitCustomRequest(req: Omit<CustomRequest, 'id' | 'createdAt'>): Promise<CustomRequest>;
}
