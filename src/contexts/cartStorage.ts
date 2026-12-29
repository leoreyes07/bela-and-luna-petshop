import { getUnitPrice } from '../../shared/pricing';
import {
  BEDS,
  BOWLS,
  COLLARS,
  OTHERS,
  TACTICAL_HARNESSES,
  TOYS,
  type CartItemType,
  type Product,
} from '../constants';

export const CART_STORAGE_KEY = 'bela-and-luna:cart:v1';
export const MAX_STORED_ITEMS = 100;

const MAX_SIZE_LENGTH = 20;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface StoredCartEntry {
  productId: string;
  size: string;
}

const PRODUCTS_BY_ID = new Map<string, Product>(
  [
    ...TACTICAL_HARNESSES,
    ...COLLARS,
    ...TOYS,
    ...BEDS,
    ...BOWLS,
    ...OTHERS,
  ].map((product) => [product.id, product]),
);

export function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function serializeCart(cart: CartItemType[]): string {
  const minimalEntries: StoredCartEntry[] = cart.map((item) => ({
    productId: item.product.id,
    size: item.size,
  }));
  return JSON.stringify(minimalEntries);
}

export function deserializeCart(raw: string | null): CartItemType[] {
  if (!raw) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const items: CartItemType[] = [];

  for (const entry of parsed.slice(0, MAX_STORED_ITEMS)) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      continue;
    }

    const record = entry as Record<string, unknown>;
    const { productId, size: rawSize } = record;

    if (typeof productId !== 'string' || typeof rawSize !== 'string') {
      continue;
    }

    const product = PRODUCTS_BY_ID.get(productId);
    if (!product) {
      continue;
    }

    const trimmedSize = rawSize.trim();
    const size = !trimmedSize && !product.pricesBySize ? 'Único' : trimmedSize;
    if (!size || size.length > MAX_SIZE_LENGTH) {
      continue;
    }

    let price: number;
    try {
      price = getUnitPrice(product.id, size);
    } catch {
      continue;
    }

    items.push({ product, size, price });
  }

  return items;
}

export function loadCartFromStorage(
  storage: StorageLike | null = getBrowserStorage(),
): CartItemType[] {
  if (!storage) {
    return [];
  }

  try {
    return deserializeCart(storage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveCartToStorage(
  cart: CartItemType[],
  storage: StorageLike | null = getBrowserStorage(),
): void {
  if (!storage) {
    return;
  }

  try {
    if (cart.length === 0) {
      storage.removeItem(CART_STORAGE_KEY);
    } else {
      storage.setItem(CART_STORAGE_KEY, serializeCart(cart));
    }
  } catch {
    // Ignore storage quota or privacy-mode errors so cart remains usable in memory.
  }
}
