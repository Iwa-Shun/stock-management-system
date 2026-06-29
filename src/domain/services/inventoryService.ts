import type { InventoryProjection } from '@/domain/models/dashboard';
import type { Stock } from '@/domain/models/stock';
import type { StockMovement } from '@/domain/models/stockMovement';
import {
  canApplyOutflow,
  validateMovementQuantity,
} from '@/domain/validation/inventoryValidation';
import type { ValidationError } from '@/domain/validation/productValidation';
import type { InventoryStorageSnapshot } from '@/storage/storageSchema';

export type StockMovementInput = {
  productId: string;
  quantity: number;
  notes?: string;
};

export type InventoryServiceDependencies = {
  now?: () => string;
  createId?: () => string;
};

export type StockInflowResult =
  | {
      ok: true;
      stock: Stock;
      movement: StockMovement;
      snapshot: InventoryStorageSnapshot;
    }
  | {
      ok: false;
      errors: ValidationError[];
    };

export type StockOutflowResult =
  | {
      ok: true;
      stock: Stock;
      movement: StockMovement;
      snapshot: InventoryStorageSnapshot;
    }
  | {
      ok: false;
      errors: ValidationError[];
    };

export function projectInventory(
  snapshot: InventoryStorageSnapshot,
): InventoryProjection[] {
  return snapshot.products.map((product) => {
    const stock = snapshot.stocks.find(
      (item) => item.productId === product.id,
    ) ?? {
      productId: product.id,
      currentQuantity: 0,
      updatedAt: product.updatedAt,
    };

    return {
      product,
      stock,
      isLowStock: stock.currentQuantity < product.optimalStockQuantity,
    };
  });
}

export function listStockMovementsNewestFirst(
  snapshot: InventoryStorageSnapshot,
): StockMovement[] {
  return [...snapshot.stockMovements].sort(
    (a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt),
  );
}

export function applyStockInflow(
  snapshot: InventoryStorageSnapshot,
  input: StockMovementInput,
  dependencies: InventoryServiceDependencies = {},
): StockInflowResult {
  const product = snapshot.products.find((item) => item.id === input.productId);

  if (!product) {
    return {
      ok: false,
      errors: [{ field: 'productId', message: '商品を選択してください' }],
    };
  }

  const stock = snapshot.stocks.find((item) => item.productId === product.id);

  if (!stock) {
    return {
      ok: false,
      errors: [{ field: 'productId', message: '在庫レコードが見つかりません' }],
    };
  }

  const quantity = validateMovementQuantity(input.quantity);
  if (!quantity.valid) {
    return {
      ok: false,
      errors: quantity.errors,
    };
  }

  const now = dependencies.now?.() ?? new Date().toISOString();
  const resultingQuantity = stock.currentQuantity + quantity.value;
  const updatedStock: Stock = {
    ...stock,
    currentQuantity: resultingQuantity,
    updatedAt: now,
  };
  const movement: StockMovement = {
    id: dependencies.createId?.() ?? createBrowserId('movement'),
    productId: product.id,
    skuSnapshot: product.sku,
    productNameSnapshot: product.name,
    type: 'inflow',
    quantity: quantity.value,
    resultingQuantity,
    notes: normalizeOptionalText(input.notes),
    occurredAt: now,
  };

  return {
    ok: true,
    stock: updatedStock,
    movement,
    snapshot: {
      ...snapshot,
      stocks: snapshot.stocks.map((item) =>
        item.productId === product.id ? updatedStock : item,
      ),
      stockMovements: [...snapshot.stockMovements, movement],
    },
  };
}

export function applyStockOutflow(
  snapshot: InventoryStorageSnapshot,
  input: StockMovementInput,
  dependencies: InventoryServiceDependencies = {},
): StockOutflowResult {
  const product = snapshot.products.find((item) => item.id === input.productId);

  if (!product) {
    return {
      ok: false,
      errors: [{ field: 'productId', message: '商品を選択してください' }],
    };
  }

  const stock = snapshot.stocks.find((item) => item.productId === product.id);

  if (!stock) {
    return {
      ok: false,
      errors: [{ field: 'productId', message: '在庫レコードが見つかりません' }],
    };
  }

  const quantity = validateMovementQuantity(input.quantity);
  if (!quantity.valid) {
    return {
      ok: false,
      errors: quantity.errors,
    };
  }

  if (!canApplyOutflow(stock.currentQuantity, quantity.value)) {
    return {
      ok: false,
      errors: [
        { field: 'quantity', message: '現在在庫を超える出庫はできません' },
      ],
    };
  }

  const now = dependencies.now?.() ?? new Date().toISOString();
  const resultingQuantity = stock.currentQuantity - quantity.value;
  const updatedStock: Stock = {
    ...stock,
    currentQuantity: resultingQuantity,
    updatedAt: now,
  };
  const movement: StockMovement = {
    id: dependencies.createId?.() ?? createBrowserId('movement'),
    productId: product.id,
    skuSnapshot: product.sku,
    productNameSnapshot: product.name,
    type: 'outflow',
    quantity: quantity.value,
    resultingQuantity,
    notes: normalizeOptionalText(input.notes),
    occurredAt: now,
  };

  return {
    ok: true,
    stock: updatedStock,
    movement,
    snapshot: {
      ...snapshot,
      stocks: snapshot.stocks.map((item) =>
        item.productId === product.id ? updatedStock : item,
      ),
      stockMovements: [...snapshot.stockMovements, movement],
    },
  };
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function createBrowserId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
