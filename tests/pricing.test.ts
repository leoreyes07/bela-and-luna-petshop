import { describe, it, expect } from 'vitest';
import { CATALOG_CURRENCY, getUnitPrice, calculateOrderTotal } from '../shared/pricing';

describe('getUnitPrice', () => {
  it('returns base price for unsized products with or without size', () => {
    expect(getUnitPrice('toy1')).toBe(700);
    expect(getUnitPrice('toy1', 'M')).toBe(700);
    expect(getUnitPrice('other1')).toBe(480);
    expect(getUnitPrice('other1', 'M')).toBe(480);
    expect(getUnitPrice('other3')).toBe(600);
    expect(getUnitPrice('other3', 'M')).toBe(600);
  });

  it('returns exact size price for sized products', () => {
    expect(getUnitPrice('th1', 'M')).toBe(750);
    expect(getUnitPrice('th1', 'L')).toBe(850);
    expect(getUnitPrice('th1', 'XL')).toBe(950);
    expect(getUnitPrice('bed6', 'XS')).toBe(700);
    expect(getUnitPrice('bed6', 'XL')).toBe(1200);
    expect(getUnitPrice('bowl1', 'S')).toBe(100);
    expect(getUnitPrice('bowl1', 'XL')).toBe(400);
  });

  it('throws for unknown product IDs and prototype property names', () => {
    expect(() => getUnitPrice('unknown')).toThrow(/Unknown product/);
    expect(() => getUnitPrice('__proto__')).toThrow(/Unknown product/);
    expect(() => getUnitPrice('constructor')).toThrow(/Unknown product/);
    expect(() => getUnitPrice('toString')).toThrow(/Unknown product/);
  });

  it('throws for missing, invalid, or prototype key sizes on sized products', () => {
    expect(() => getUnitPrice('th1')).toThrow(/Size is required/);
    expect(() => getUnitPrice('th1', 'XS')).toThrow(/Invalid size/);
    expect(() => getUnitPrice('th1', '__proto__')).toThrow(/Invalid size/);
  });
});

describe('calculateOrderTotal', () => {
  it('sums multiple items and quantities accurately', () => {
    const result = calculateOrderTotal([
      { productId: 'th1', size: 'L', quantity: 2 },
      { productId: 'toy1', quantity: 1 },
      { productId: 'bowl1', size: 'S', quantity: 3 },
    ]);

    expect(result.currency).toBe(CATALOG_CURRENCY);
    expect(result.total).toBe(2700);
    expect(result.lineItems).toEqual([
      { productId: 'th1', size: 'L', quantity: 2, unitPrice: 850, subtotal: 1700 },
      { productId: 'toy1', quantity: 1, unitPrice: 700, subtotal: 700 },
      { productId: 'bowl1', size: 'S', quantity: 3, unitPrice: 100, subtotal: 300 },
    ]);
  });

  it('throws for an empty order', () => {
    expect(() => calculateOrderTotal([])).toThrow(/at least one item/);
  });

  it('throws for invalid quantities', () => {
    for (const quantity of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() =>
        calculateOrderTotal([{ productId: 'toy1', quantity }]),
      ).toThrow(/Invalid quantity/);
    }
  });
});
