import { describe, it, expect } from 'vitest';
import catalog from '../shared/catalog.json';
import {
  PRODUCTS,
  TACTICAL_HARNESSES,
  COLLARS,
  TOYS,
  BEDS,
  BOWLS,
  OTHERS,
  getProductDisplayPrice,
  type Product,
} from '../src/constants';

interface RawCatalogEntry {
  price: number;
  pricesBySize?: Record<string, number>;
}

const ALL_CATEGORY_PRODUCTS: Product[] = [
  ...TACTICAL_HARNESSES,
  ...COLLARS,
  ...TOYS,
  ...BEDS,
  ...BOWLS,
  ...OTHERS,
];

const catalogProducts = new Map<string, RawCatalogEntry>(
  Object.entries(catalog.products as Record<string, RawCatalogEntry>),
);

describe('shared/catalog.json integrity', () => {
  it('uses NIO currency', () => {
    expect(catalog.currency).toBe('NIO');
  });

  it('contains 32 products with strictly unique IDs across all category arrays', () => {
    const ids = ALL_CATEGORY_PRODUCTS.map((product) => product.id);
    expect(ids).toHaveLength(32);
    expect(new Set(ids).size).toBe(32);
  });

  it('stays in exact 1-to-1 sync with product IDs in src/constants.ts', () => {
    const constantIds = new Set(ALL_CATEGORY_PRODUCTS.map((product) => product.id));
    const catalogIds = new Set(catalogProducts.keys());

    const missingInCatalog = [...constantIds].filter((id) => !catalogIds.has(id));
    const orphanInCatalog = [...catalogIds].filter((id) => !constantIds.has(id));

    expect(missingInCatalog).toEqual([]);
    expect(orphanInCatalog).toEqual([]);
  });

  it('defines positive integer prices and matching minimum base price when sized', () => {
    for (const [id, entry] of catalogProducts.entries()) {
      expect(Number.isInteger(entry.price), `${id} price should be an integer`).toBe(true);
      expect(entry.price, `${id} price should be > 0`).toBeGreaterThan(0);

      if (entry.pricesBySize !== undefined) {
        const sizeEntries = Object.entries(entry.pricesBySize);
        expect(sizeEntries.length, `${id} pricesBySize should not be empty`).toBeGreaterThan(0);

        for (const [size, sizePrice] of sizeEntries) {
          expect(Number.isInteger(sizePrice), `${id}.${size} should be an integer`).toBe(true);
          expect(sizePrice, `${id}.${size} should be > 0`).toBeGreaterThan(0);
        }

        const minSizePrice = Math.min(...Object.values(entry.pricesBySize));
        expect(entry.price, `${id} base price should equal min size price`).toBe(minSizePrice);
      }
    }
  });

  it('populates presentation metadata and matching injected prices for every product', () => {
    for (const product of ALL_CATEGORY_PRODUCTS) {
      expect(product.name.trim().length, `${product.id} name`).toBeGreaterThan(0);
      expect(product.description.trim().length, `${product.id} description`).toBeGreaterThan(0);
      expect(product.category.trim().length, `${product.id} category`).toBeGreaterThan(0);
      expect(product.image.trim().length, `${product.id} image`).toBeGreaterThan(0);

      const entry = catalogProducts.get(product.id);
      expect(entry, `${product.id} should exist in catalog`).toBeDefined();
      expect(product.price).toBe(entry?.price);
      expect(product.pricesBySize).toEqual(entry?.pricesBySize);
    }
  });

  it('keeps featured PRODUCTS synced with category arrays', () => {
    const byId = new Map(ALL_CATEGORY_PRODUCTS.map((product) => [product.id, product]));
    expect(PRODUCTS.length).toBeGreaterThan(0);

    for (const featured of PRODUCTS) {
      const match = byId.get(featured.id);
      expect(match, `featured ${featured.id} should exist in category arrays`).toBeDefined();
      expect(featured.price).toBe(match?.price);
      expect(featured.pricesBySize).toEqual(match?.pricesBySize);
    }
  });

  it('formats display prices safely with getProductDisplayPrice', () => {
    expect(getProductDisplayPrice(TOYS[0], '')).toBe('C$700');
    expect(getProductDisplayPrice(TACTICAL_HARNESSES[0], '')).toBe('');
    expect(getProductDisplayPrice(TACTICAL_HARNESSES[0], 'L')).toBe('C$850');
    expect(getProductDisplayPrice(TACTICAL_HARNESSES[0], '__proto__')).toBe('');
  });
});
