import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '../commerce/local/products';
import { SHIPPING_METHODS, FREE_SHIPPING_THRESHOLD } from '../commerce/local/catalog';
import { cartReducer, computeTotals, detailLines, MAX_QTY, type CartState } from '../store/cartLogic';

const vase = PRODUCTS.find((p) => p.handle === 'helix-vase')!;
const stand = PRODUCTS.find((p) => p.handle === 'lean-phone-stand')!;
const map = new Map(PRODUCTS.map((p) => [p.id, p]));
const empty: CartState = { lines: [], promo: null };
const add = (s: CartState, productId: string, variantId: string, quantity = 1) =>
  cartReducer(s, { type: 'add', productId, variantId, quantity });

describe('cartReducer', () => {
  it('adds a line and merges repeated adds of the same variant', () => {
    let s = add(empty, vase.id, vase.variants[0].id, 1);
    s = add(s, vase.id, vase.variants[0].id, 2);
    expect(s.lines).toHaveLength(1);
    expect(s.lines[0].quantity).toBe(3);
  });

  it('keeps different colours as separate lines', () => {
    let s = add(empty, vase.id, vase.variants[0].id);
    s = add(s, vase.id, vase.variants[1].id);
    expect(s.lines).toHaveLength(2);
  });

  it('updates, clamps and removes quantities', () => {
    let s = add(empty, vase.id, vase.variants[0].id);
    s = cartReducer(s, { type: 'update', variantId: vase.variants[0].id, quantity: 999 });
    expect(s.lines[0].quantity).toBe(MAX_QTY);
    s = cartReducer(s, { type: 'update', variantId: vase.variants[0].id, quantity: 0 });
    expect(s.lines).toHaveLength(0);
  });

  it('removes and clears', () => {
    let s = add(add(empty, vase.id, vase.variants[0].id), stand.id, stand.variants[0].id);
    s = cartReducer(s, { type: 'remove', variantId: vase.variants[0].id });
    expect(s.lines.map((l) => l.productId)).toEqual([stand.id]);
    s = cartReducer({ ...s, promo: 'FORMA10' }, { type: 'clear' });
    expect(s).toEqual(empty);
  });

  it('ignores non-positive adds', () => {
    expect(add(empty, vase.id, vase.variants[0].id, 0)).toBe(empty);
  });
});

describe('computeTotals', () => {
  const standard = SHIPPING_METHODS.find((m) => m.id === 'standard')!;
  const express = SHIPPING_METHODS.find((m) => m.id === 'express')!;

  it('computes subtotal, item count and promo discount', () => {
    const s = add(add(empty, vase.id, vase.variants[0].id, 2), stand.id, stand.variants[0].id, 1);
    const lines = detailLines(s.lines, map);
    const t = computeTotals(lines, 'FORMA10');
    expect(t.itemCount).toBe(3);
    expect(t.subtotal).toBe(vase.price * 2 + stand.price);
    expect(t.discount).toBeCloseTo(t.subtotal * 0.1);
    expect(t.total).toBeCloseTo(t.subtotal - t.discount);
  });

  it('applies free standard shipping over the threshold only', () => {
    const small = detailLines(add(empty, stand.id, stand.variants[0].id, 1).lines, map);
    expect(computeTotals(small, null, standard, FREE_SHIPPING_THRESHOLD).shipping).toBe(standard.price);
    const big = detailLines(add(empty, vase.id, vase.variants[0].id, 3).lines, map);
    expect(computeTotals(big, null, standard, FREE_SHIPPING_THRESHOLD).shipping).toBe(0);
    expect(computeTotals(big, null, express, FREE_SHIPPING_THRESHOLD).shipping).toBe(express.price);
  });

  it('charges nothing for an empty cart', () => {
    expect(computeTotals([], null, express).total).toBe(0);
  });
});
