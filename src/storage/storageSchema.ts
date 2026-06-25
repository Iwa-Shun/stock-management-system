import type { Product } from '@/domain/models/product';
import type { Stock } from '@/domain/models/stock';
import type { StockMovement } from '@/domain/models/stockMovement';
import { validateCurrentQuantity } from '@/domain/validation/inventoryValidation';
import {
  isProductUnit,
  validateProductInput,
} from '@/domain/validation/productValidation';

export const INVENTORY_STORAGE_KEY = 'inventory-mvp:v1';
export const INVENTORY_SCHEMA_VERSION = 1;

export type InventoryStorageSnapshot = {
  schemaVersion: typeof INVENTORY_SCHEMA_VERSION;
  products: Product[];
  stocks: Stock[];
  stockMovements: StockMovement[];
};

export const EMPTY_INVENTORY_SNAPSHOT: InventoryStorageSnapshot = {
  schemaVersion: INVENTORY_SCHEMA_VERSION,
  products: [],
  stocks: [],
  stockMovements: [],
};

export function createEmptyInventorySnapshot(): InventoryStorageSnapshot {
  return {
    schemaVersion: INVENTORY_SCHEMA_VERSION,
    products: [],
    stocks: [],
    stockMovements: [],
  };
}

export function normalizeInventorySnapshot(
  value: unknown,
): InventoryStorageSnapshot {
  if (!isRecord(value) || value.schemaVersion !== INVENTORY_SCHEMA_VERSION) {
    return createEmptyInventorySnapshot();
  }

  if (
    !Array.isArray(value.products) ||
    !Array.isArray(value.stocks) ||
    !Array.isArray(value.stockMovements)
  ) {
    return createEmptyInventorySnapshot();
  }

  const products = normalizeProducts(value.products);
  const productIds = new Set(products.map((product) => product.id));
  const stocks = normalizeStocks(value.stocks, productIds);
  const stockMovements = normalizeStockMovements(
    value.stockMovements,
    productIds,
  );

  return {
    schemaVersion: INVENTORY_SCHEMA_VERSION,
    products,
    stocks,
    stockMovements,
  };
}

function normalizeProducts(values: unknown[]): Product[] {
  const products: Product[] = [];

  for (const value of values) {
    if (!isProductRecord(value)) {
      return [];
    }

    const productInput = {
      sku: value.sku,
      name: value.name,
      category: value.category,
      purchasePrice: value.purchasePrice,
      sellingPrice: value.sellingPrice,
      storageLocation: value.storageLocation,
      unit: value.unit,
      optimalStockQuantity: value.optimalStockQuantity,
      notes: value.notes,
      janCode: value.janCode,
    };
    const validation = validateProductInput(productInput, {
      existingProducts: products,
    });

    if (
      !validation.valid ||
      !isIsoDateTime(value.createdAt) ||
      !isIsoDateTime(value.updatedAt)
    ) {
      return [];
    }

    products.push({
      ...validation.value,
      id: value.id.trim(),
      createdAt: value.createdAt,
      updatedAt: value.updatedAt,
    });
  }

  return products;
}

function normalizeStocks(values: unknown[], productIds: Set<string>): Stock[] {
  const stocks: Stock[] = [];
  const seenProductIds = new Set<string>();

  for (const value of values) {
    if (
      !isStockRecord(value) ||
      !productIds.has(value.productId) ||
      seenProductIds.has(value.productId)
    ) {
      return [];
    }

    const quantity = validateCurrentQuantity(value.currentQuantity);
    if (!quantity.valid || !isIsoDateTime(value.updatedAt)) {
      return [];
    }

    seenProductIds.add(value.productId);
    stocks.push({
      productId: value.productId,
      currentQuantity: quantity.value,
      updatedAt: value.updatedAt,
    });
  }

  return stocks;
}

function normalizeStockMovements(
  values: unknown[],
  productIds: Set<string>,
): StockMovement[] {
  const movements: StockMovement[] = [];
  const seenMovementIds = new Set<string>();

  for (const value of values) {
    if (
      !isStockMovementRecord(value) ||
      !productIds.has(value.productId) ||
      seenMovementIds.has(value.id)
    ) {
      return [];
    }

    if (
      !Number.isInteger(value.quantity) ||
      value.quantity <= 0 ||
      !Number.isInteger(value.resultingQuantity) ||
      value.resultingQuantity < 0 ||
      !isIsoDateTime(value.occurredAt)
    ) {
      return [];
    }

    seenMovementIds.add(value.id);
    movements.push({
      id: value.id.trim(),
      productId: value.productId,
      skuSnapshot: value.skuSnapshot.trim(),
      productNameSnapshot: value.productNameSnapshot.trim(),
      type: value.type,
      quantity: value.quantity,
      resultingQuantity: value.resultingQuantity,
      notes:
        typeof value.notes === 'string' && value.notes.trim()
          ? value.notes.trim()
          : undefined,
      occurredAt: value.occurredAt,
    });
  }

  return movements;
}

function isProductRecord(value: unknown): value is Product {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    typeof value.sku === 'string' &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    typeof value.purchasePrice === 'number' &&
    typeof value.sellingPrice === 'number' &&
    typeof value.storageLocation === 'string' &&
    isProductUnit(value.unit) &&
    typeof value.optimalStockQuantity === 'number' &&
    (value.notes === undefined || typeof value.notes === 'string') &&
    (value.janCode === undefined || typeof value.janCode === 'string') &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

function isStockRecord(value: unknown): value is Stock {
  return (
    isRecord(value) &&
    isNonEmptyString(value.productId) &&
    typeof value.currentQuantity === 'number' &&
    typeof value.updatedAt === 'string'
  );
}

function isStockMovementRecord(value: unknown): value is StockMovement {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.productId) &&
    isNonEmptyString(value.skuSnapshot) &&
    isNonEmptyString(value.productNameSnapshot) &&
    (value.type === 'inflow' || value.type === 'outflow') &&
    typeof value.quantity === 'number' &&
    typeof value.resultingQuantity === 'number' &&
    (value.notes === undefined || typeof value.notes === 'string') &&
    typeof value.occurredAt === 'string'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isIsoDateTime(value: string): boolean {
  return value.trim().length > 0 && !Number.isNaN(Date.parse(value));
}
