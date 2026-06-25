import type { Product, ProductInput } from '@/domain/models/product';
import type { Stock } from '@/domain/models/stock';
import type { StockMovement } from '@/domain/models/stockMovement';
import type { InventoryStorageSnapshot } from '@/storage/storageSchema';

export const FIXTURE_DATE = '2026-06-25T00:00:00.000Z';

export const productInputFixture: ProductInput = {
  sku: 'SKU-001',
  name: 'テスト商品',
  category: '消耗品',
  purchasePrice: 100,
  sellingPrice: 180,
  storageLocation: 'A-01',
  unit: '個',
  optimalStockQuantity: 10,
  notes: '標準フィクスチャ',
  janCode: '4900000000000',
};

export const productFixture: Product = {
  id: 'product-1',
  ...productInputFixture,
  createdAt: FIXTURE_DATE,
  updatedAt: FIXTURE_DATE,
};

export const stockFixture: Stock = {
  productId: productFixture.id,
  currentQuantity: 5,
  updatedAt: FIXTURE_DATE,
};

export const stockMovementFixture: StockMovement = {
  id: 'movement-1',
  productId: productFixture.id,
  skuSnapshot: productFixture.sku,
  productNameSnapshot: productFixture.name,
  type: 'inflow',
  quantity: 5,
  resultingQuantity: 5,
  notes: '初回入庫',
  occurredAt: FIXTURE_DATE,
};

export const inventorySnapshotFixture: InventoryStorageSnapshot = {
  schemaVersion: 1,
  products: [productFixture],
  stocks: [stockFixture],
  stockMovements: [stockMovementFixture],
};

export function createProductFixture(
  overrides: Partial<Product> = {},
): Product {
  return {
    ...productFixture,
    ...overrides,
  };
}

export function createStockFixture(overrides: Partial<Stock> = {}): Stock {
  return {
    ...stockFixture,
    ...overrides,
  };
}

export function createStockMovementFixture(
  overrides: Partial<StockMovement> = {},
): StockMovement {
  return {
    ...stockMovementFixture,
    ...overrides,
  };
}
