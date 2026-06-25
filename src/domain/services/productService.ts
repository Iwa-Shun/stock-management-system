import type { Product, ProductInput } from '@/domain/models/product';
import type { Stock } from '@/domain/models/stock';
import {
  type ValidationError,
  validateProductInput,
} from '@/domain/validation/productValidation';
import type { InventoryStorageSnapshot } from '@/storage/storageSchema';

export type ProductServiceDependencies = {
  now?: () => string;
  createId?: () => string;
};

export type RegisterProductResult =
  | {
      ok: true;
      product: Product;
      stock: Stock;
      snapshot: InventoryStorageSnapshot;
    }
  | {
      ok: false;
      errors: ValidationError[];
    };

export function registerProduct(
  snapshot: InventoryStorageSnapshot,
  input: ProductInput,
  dependencies: ProductServiceDependencies = {},
): RegisterProductResult {
  const validation = validateProductInput(input, {
    existingProducts: snapshot.products,
  });

  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
    };
  }

  const now = dependencies.now?.() ?? new Date().toISOString();
  const productId = dependencies.createId?.() ?? createBrowserId();
  const product: Product = {
    id: productId,
    ...validation.value,
    createdAt: now,
    updatedAt: now,
  };
  const stock: Stock = {
    productId,
    currentQuantity: 0,
    updatedAt: now,
  };

  return {
    ok: true,
    product,
    stock,
    snapshot: {
      ...snapshot,
      products: [...snapshot.products, product],
      stocks: [...snapshot.stocks, stock],
    },
  };
}

function createBrowserId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `product-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
