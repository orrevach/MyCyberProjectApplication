import { describe, expect, it } from 'vitest';
import { COLLECTIONS } from '../commerce/local/catalog';
import { PRODUCTS } from '../commerce/local/products';
import { filterProducts } from '../commerce/query';
import { CATEGORY_HANDLES } from '../commerce/types';
import en from '../i18n/en';
import he from '../i18n/he';

describe('demo catalog integrity', () => {
  it('has unique ids, handles and variant ids', () => {
    const uniq = (xs: string[]) => new Set(xs).size === xs.length;
    expect(uniq(PRODUCTS.map((p) => p.id))).toBe(true);
    expect(uniq(PRODUCTS.map((p) => p.handle))).toBe(true);
    expect(uniq(PRODUCTS.flatMap((p) => p.variants.map((v) => v.id)))).toBe(true);
  });

  it('fills every category and every collection exists', () => {
    expect(COLLECTIONS.map((c) => c.handle).sort()).toEqual([...CATEGORY_HANDLES].sort());
    for (const h of CATEGORY_HANDLES) expect(PRODUCTS.filter((p) => p.category === h).length).toBeGreaterThanOrEqual(3);
  });

  it('is fully translated', () => {
    for (const p of PRODUCTS) {
      for (const f of [p.title, p.subtitle, p.description]) {
        expect(f.en.length).toBeGreaterThan(0);
        expect(f.he).toMatch(/[֐-׿]/);
      }
    }
  });
});

describe('filterProducts', () => {
  it('filters by category', () => {
    const r = filterProducts(PRODUCTS, { category: 'gaming' });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((p) => p.category === 'gaming')).toBe(true);
  });

  it('searches English and Hebrew titles case-insensitively', () => {
    expect(filterProducts(PRODUCTS, { search: 'VASE' }).map((p) => p.handle)).toContain('helix-vase');
    expect(filterProducts(PRODUCTS, { search: 'אגרטל' }).map((p) => p.handle)).toContain('helix-vase');
    expect(filterProducts(PRODUCTS, { search: 'no-such-thing' })).toHaveLength(0);
  });

  it('sorts by price and date', () => {
    const asc = filterProducts(PRODUCTS, { sort: 'price-asc' }).map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const newest = filterProducts(PRODUCTS, { sort: 'newest' }).map((p) => p.createdAt);
    expect(newest).toEqual([...newest].sort().reverse());
  });

  it('puts sold-out products last in featured order', () => {
    const r = filterProducts(PRODUCTS, { sort: 'featured' });
    expect(r[r.length - 1].availability).toBe('out_of_stock');
  });
});

describe('dictionaries', () => {
  it('have identical key structure in English and Hebrew', () => {
    const shape = (o: unknown): unknown =>
      Array.isArray(o) ? o.map(shape) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o;
    expect(shape(he)).toEqual(shape(en));
  });
});
