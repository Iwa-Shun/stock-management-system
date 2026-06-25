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

export type EditProductResult =
  | {
      ok: true;
      product: Product;
      snapshot: InventoryStorageSnapshot;
    }
  | {
      ok: false;
      errors: ValidationError[];
    };

export type DeleteProductResult =
  | {
      ok: true;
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

export function editProduct(
  snapshot: InventoryStorageSnapshot,
  productId: string,
  input: ProductInput,
  dependencies: Pick<ProductServiceDependencies, 'now'> = {},
): EditProductResult {
  const product = snapshot.products.find((item) => item.id === productId);

  if (!product) {
    return {
      ok: false,
      errors: [{ field: 'productId', message: '商品が見つかりません' }],
    };
  }

  const validation = validateProductInput(input, {
    existingProducts: snapshot.products,
    currentProductId: productId,
  });

  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
    };
  }

  const updatedProduct: Product = {
    ...product,
    ...validation.value,
    updatedAt: dependencies.now?.() ?? new Date().toISOString(),
  };

  return {
    ok: true,
    product: updatedProduct,
    snapshot: {
      ...snapshot,
      products: snapshot.products.map((item) =>
        item.id === productId ? updatedProduct : item,
      ),
    },
  };
}

export function deleteProduct(
  snapshot: InventoryStorageSnapshot,
  productId: string,
): DeleteProductResult {
  const productExists = snapshot.products.some(
    (product) => product.id === productId,
  );

  if (!productExists) {
    return {
      ok: false,
      errors: [{ field: 'productId', message: '商品が見つかりません' }],
    };
  }

  const hasMovementHistory = snapshot.stockMovements.some(
    (movement) => movement.productId === productId,
  );

  if (hasMovementHistory) {
    return {
      ok: false,
      errors: [
        { field: 'productId', message: '入出庫履歴がある商品は削除できません' },
      ],
    };
  }

  return {
    ok: true,
    snapshot: {
      ...snapshot,
      products: snapshot.products.filter((product) => product.id !== productId),
      stocks: snapshot.stocks.filter((stock) => stock.productId !== productId),
    },
  };
}

function createBrowserId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `product-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
