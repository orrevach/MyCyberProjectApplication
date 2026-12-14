import type { CommerceProvider } from './provider';
import { localProvider } from './local/localProvider';
import { shopifyProvider } from './shopify/shopifyProvider';

const selected = (import.meta.env?.VITE_COMMERCE_PROVIDER as string | undefined) ?? 'local';

/** The active commerce backend. Swap via VITE_COMMERCE_PROVIDER. */
export const commerce: CommerceProvider = selected === 'shopify' ? shopifyProvider : localProvider;

export * from './types';
export { COLORS, colorByKey, FREE_SHIPPING_THRESHOLD } from './local/catalog';
