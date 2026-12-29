import catalog from './catalog.json';

interface RawCatalogEntry {
  price: number;
  pricesBySize?: Record<string, number>;
}

interface CatalogEntry {
  price: number;
  pricesBySize?: Map<string, number>;
}

const CATALOG_MAP = new Map<string, CatalogEntry>(
  Object.entries(catalog.products as Record<string, RawCatalogEntry>).map(([id, entry]) => [
    id,
    {
      price: entry.price,
      pricesBySize: entry.pricesBySize
        ? new Map<string, number>(Object.entries(entry.pricesBySize))
        : undefined,
    },
  ]),
);

export const CATALOG_CURRENCY: string = catalog.currency;

export interface OrderItemInput {
  productId: string;
  size?: string;
  quantity: number;
}

export interface PricedLineItem {
  productId: string;
  size?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderTotalResult {
  currency: string;
  total: number;
  lineItems: PricedLineItem[];
}

export function getUnitPrice(productId: string, size?: string): number {
  const entry = CATALOG_MAP.get(productId);
  if (!entry) {
    throw new Error(`Unknown product: ${productId}`);
  }

  if (entry.pricesBySize) {
    if (!size) {
      throw new Error(`Size is required for product: ${productId}`);
    }
    const sizePrice = entry.pricesBySize.get(size);
    if (sizePrice === undefined) {
      throw new Error(`Invalid size "${size}" for product: ${productId}`);
    }
    return sizePrice;
  }

  return entry.price;
}

export function calculateOrderTotal(items: OrderItemInput[]): OrderTotalResult {
  if (items.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  const lineItems: PricedLineItem[] = items.map((item) => {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error(`Invalid quantity for product: ${item.productId}`);
    }
    const unitPrice = getUnitPrice(item.productId, item.size);
    return {
      productId: item.productId,
      ...(item.size !== undefined ? { size: item.size } : {}),
      quantity: item.quantity,
      unitPrice,
      subtotal: unitPrice * item.quantity,
    };
  });

  const total = lineItems.reduce((sum, item) => sum + item.subtotal, 0);
  return {
    currency: CATALOG_CURRENCY,
    total,
    lineItems,
  };
}
