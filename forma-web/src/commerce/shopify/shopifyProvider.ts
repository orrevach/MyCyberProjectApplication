import type { CommerceProvider } from '../provider';

/**
 * Shopify Storefront API adapter — NOT CONNECTED.
 *
 * Integration plan (no UI changes required):
 *  1. Set VITE_COMMERCE_PROVIDER=shopify, VITE_SHOPIFY_STORE_DOMAIN and
 *     VITE_SHOPIFY_STOREFRONT_TOKEN in `.env.local`.
 *  2. Implement each method below with a GraphQL request to
 *     `https://${domain}/api/2025-01/graphql.json` and map the response onto
 *     the types in `../types.ts`:
 *       - Product.handle / variants / selectedOptions(Color) → Product
 *       - Collection.handle → Collection (keep the same handles as the demo)
 *       - product.metafields → specs / highlights / art
 *       - Localized fields → use the `@inContext(language: HE|EN)` directive
 *  3. Replace the cart store's local reducer actions with `cartCreate` /
 *     `cartLinesAdd` / `cartLinesUpdate` / `cartLinesRemove` mutations
 *     (see src/store/cart.tsx — line identity is already variant-based).
 *  4. `placeOrder` becomes a redirect to `cart.checkoutUrl` (Shopify-hosted
 *     checkout); the confirmation page can read the order via webhook / API.
 */
const notConnected = (): never => {
  throw new Error('Shopify provider is not connected yet. Use VITE_COMMERCE_PROVIDER=local.');
};

export const shopifyProvider: CommerceProvider = {
  name: 'shopify',
  listCollections: async () => notConnected(),
  getCollection: async () => notConnected(),
  listProducts: async () => notConnected(),
  getProduct: async () => notConnected(),
  getProductsByIds: async () => notConnected(),
  getRelatedProducts: async () => notConnected(),
  listShippingMethods: async () => notConnected(),
  placeOrder: async () => notConnected(),
  getOrder: async () => notConnected(),
  submitCustomRequest: async () => notConnected(),
};
