/**
 * Commerce domain model.
 *
 * These types intentionally mirror the shape of Shopify's Storefront API
 * (Product → handle / variants / options, Collection → handle, Cart → lines)
 * so a Shopify adapter can map 1:1 onto them later without touching the UI.
 */

export type Locale = 'en' | 'he';

/** A string translated into every supported locale. */
export type Localized = Record<Locale, string>;

export type CategoryHandle =
  | 'gadgets'
  | 'desk'
  | 'gaming'
  | 'phone'
  | 'organization'
  | 'decor'
  | 'personalized'
  | 'custom';

export const CATEGORY_HANDLES: CategoryHandle[] = [
  'gadgets',
  'desk',
  'gaming',
  'phone',
  'organization',
  'decor',
  'personalized',
  'custom',
];

export interface Collection {
  handle: CategoryHandle;
  title: Localized;
  description: Localized;
  /** Shape used for the collection's hero art. */
  art: ArtSpec;
}

export type ColorKey =
  | 'obsidian'
  | 'arctic'
  | 'graphite'
  | 'signal'
  | 'cobalt'
  | 'sage'
  | 'sand'
  | 'crimson'
  | 'lavender'
  | 'gold';

export interface FilamentColor {
  key: ColorKey;
  name: Localized;
  hex: string;
}

export type Availability = 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order';

export type ArtShape =
  | 'phoneStand'
  | 'headphoneStand'
  | 'vase'
  | 'lamp'
  | 'controllerStand'
  | 'cableBlock'
  | 'organizer'
  | 'tag'
  | 'planter'
  | 'sculpture'
  | 'hexShelf'
  | 'pencilCup'
  | 'drawers'
  | 'nameplate'
  | 'gear'
  | 'puck'
  | 'laptopStand'
  | 'city'
  | 'diceTower'
  | 'cardHolder';

export interface ArtSpec {
  shape: ArtShape;
  /** Optional per-shape variation (e.g. number of slots). */
  variant?: number;
  /** Text engraved on personalised products. */
  text?: string;
}

/** Mirrors a Shopify ProductVariant (one variant per filament colour). */
export interface ProductVariant {
  id: string;
  color: ColorKey;
  price: number;
  compareAtPrice?: number;
  availableForSale: boolean;
}

export interface ProductSpec {
  label: Localized;
  value: Localized;
}

export interface Product {
  id: string;
  handle: string;
  category: CategoryHandle;
  title: Localized;
  subtitle: Localized;
  description: Localized;
  highlights: Localized[];
  price: number;
  compareAtPrice?: number;
  availability: Availability;
  variants: ProductVariant[];
  specs: ProductSpec[];
  tags: Array<'bestseller' | 'new' | 'limited'>;
  rating: number;
  reviewCount: number;
  /** ISO date; used for "new arrivals" and sorting. */
  createdAt: string;
  art: ArtSpec;
}

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating';

export interface ProductQuery {
  search?: string;
  category?: CategoryHandle | 'all';
  sort?: SortKey;
  locale?: Locale;
}

/** A cart line — same identity rules as Shopify's CartLine (one per variant). */
export interface CartLine {
  variantId: string;
  productId: string;
  quantity: number;
}

export interface ShippingMethod {
  id: 'standard' | 'express' | 'pickup';
  title: Localized;
  eta: Localized;
  price: number;
}

export interface OrderAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  apartment: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface OrderLine {
  productId: string;
  variantId: string;
  handle: string;
  title: Localized;
  color: ColorKey;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  address: OrderAddress;
  shipping: ShippingMethod;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
}

export interface CustomRequest {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  category: CategoryHandle;
  description: string;
  colors: ColorKey[];
  material: string;
  dimensions: { width: string; depth: string; height: string };
  quantity: number;
  instructions: string;
  fileName?: string;
}
