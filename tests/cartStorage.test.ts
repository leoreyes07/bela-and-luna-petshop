import { describe, it, expect, vi } from 'vitest';
import {
  CART_STORAGE_KEY,
  MAX_STORED_ITEMS,
  deserializeCart,
  loadCartFromStorage,
  saveCartToStorage,
  serializeCart,
  type StorageLike,
} from '../src/contexts/cartStorage';
import { TACTICAL_HARNESSES, TOYS, type CartItemType } from '../src/constants';

const harnessBlack = TACTICAL_HARNESSES.find((product) => product.id === 'th1')!;
const toyPuzzleGreen = TOYS.find((product) => product.id === 'toy1')!;

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & {
  store: Map<string, string>;
} {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    store,
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      store.delete(key);
    }),
  };
}

describe('cartStorage', () => {
  it('serializeCart stores only productId and size', () => {
    const cart: CartItemType[] = [
      { product: harnessBlack, size: 'L', price: 850 },
      { product: toyPuzzleGreen, size: 'Único', price: 700 },
    ];

    const serialized = serializeCart(cart);
    const parsed = JSON.parse(serialized) as Array<Record<string, unknown>>;

    expect(parsed).toEqual([
      { productId: 'th1', size: 'L' },
      { productId: 'toy1', size: 'Único' },
    ]);
    expect(serialized).not.toContain('price');
    expect(serialized).not.toContain('image');
  });

  it('deserializeCart rehydrates full items with canonical prices and products', () => {
    const raw = JSON.stringify([
      { productId: 'th1', size: 'L' },
      { productId: 'toy1', size: 'Único' },
      { productId: 'toy1', size: '   ' },
    ]);

    expect(deserializeCart(raw)).toEqual([
      { product: harnessBlack, size: 'L', price: 850 },
      { product: toyPuzzleGreen, size: 'Único', price: 700 },
      { product: toyPuzzleGreen, size: 'Único', price: 700 },
    ]);
  });

  it('deserializeCart ignores extra or tampered price fields', () => {
    const raw = JSON.stringify([
      { productId: 'th1', size: 'XL', price: 1, image: 'evil.png' },
    ]);

    const items = deserializeCart(raw);
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({
      product: harnessBlack,
      size: 'XL',
      price: 950,
    });
  });

  it('deserializeCart drops invalid entries while preserving valid ones', () => {
    const raw = JSON.stringify([
      null,
      'invalid',
      [],
      { productId: 'missing', size: 'M' },
      { productId: '__proto__', size: 'M' },
      { productId: 'constructor', size: 'M' },
      { productId: 'th1', size: 'XS' },
      { productId: 'th1' },
      { productId: 123, size: 'M' },
      { productId: 'th1', size: 'M'.repeat(25) },
      { productId: 'th1', size: 'M' },
    ]);

    expect(deserializeCart(raw)).toEqual([
      { product: harnessBlack, size: 'M', price: 750 },
    ]);
  });

  it('deserializeCart returns empty array on null, empty, malformed, or non-array JSON', () => {
    expect(deserializeCart(null)).toEqual([]);
    expect(deserializeCart('')).toEqual([]);
    expect(deserializeCart('{not-json')).toEqual([]);
    expect(deserializeCart(JSON.stringify({ productId: 'th1', size: 'M' }))).toEqual([]);
  });

  it('deserializeCart enforces MAX_STORED_ITEMS cap', () => {
    const entries = Array.from({ length: MAX_STORED_ITEMS + 25 }, () => ({
      productId: 'toy1',
      size: 'Único',
    }));

    const items = deserializeCart(JSON.stringify(entries));
    expect(items).toHaveLength(MAX_STORED_ITEMS);
  });

  it('saveCartToStorage persists under CART_STORAGE_KEY and removes key when empty', () => {
    const storage = createMemoryStorage();
    const cart: CartItemType[] = [{ product: harnessBlack, size: 'L', price: 850 }];

    saveCartToStorage(cart, storage);
    expect(storage.setItem).toHaveBeenCalledWith(
      CART_STORAGE_KEY,
      JSON.stringify([{ productId: 'th1', size: 'L' }]),
    );
    expect(loadCartFromStorage(storage)).toEqual(cart);

    saveCartToStorage([], storage);
    expect(storage.removeItem).toHaveBeenCalledWith(CART_STORAGE_KEY);
    expect(storage.store.has(CART_STORAGE_KEY)).toBe(false);
    expect(loadCartFromStorage(storage)).toEqual([]);
  });

  it('loadCartFromStorage and saveCartToStorage swallow storage errors gracefully', () => {
    const throwingStorage: StorageLike = {
      getItem: vi.fn(() => {
        throw new Error('SecurityError');
      }),
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError');
      }),
      removeItem: vi.fn(() => {
        throw new Error('SecurityError');
      }),
    };

    expect(loadCartFromStorage(throwingStorage)).toEqual([]);
    expect(() =>
      saveCartToStorage([{ product: harnessBlack, size: 'M', price: 750 }], throwingStorage),
    ).not.toThrow();
    expect(() => saveCartToStorage([], throwingStorage)).not.toThrow();
  });
});
