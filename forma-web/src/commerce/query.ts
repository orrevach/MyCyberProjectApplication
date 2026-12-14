import type { Product, ProductQuery } from './types';

const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[֑-ׇ]/g, '');

/**
 * Pure search / filter / sort over a product list. Used by the local provider
 * (and unit-tested); a Shopify provider would translate the same query into a
 * Storefront `products(query:, sortKey:)` call instead.
 */
export function filterProducts(products: Product[], query: ProductQuery = {}): Product[] {
  const { search = '', category = 'all', sort = 'featured' } = query;
  const term = normalize(search.trim());

  let result = products.filter((p) => category === 'all' || p.category === category);

  if (term) {
    result = result.filter((p) =>
      [p.title.en, p.title.he, p.subtitle.en, p.subtitle.he, p.category, ...p.tags]
        .map(normalize)
        .some((field) => field.includes(term)),
    );
  }

  const sorted = [...result];
  switch (sort) {
    case 'newest':
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    default: {
      // Featured: bestsellers first, then in-stock before sold-out, then by popularity.
      const score = (p: Product) =>
        (p.tags.includes('bestseller') ? 1000 : 0) +
        (p.availability === 'out_of_stock' ? -2000 : 0) +
        p.reviewCount / 10;
      sorted.sort((a, b) => score(b) - score(a));
    }
  }
  return sorted;
}
