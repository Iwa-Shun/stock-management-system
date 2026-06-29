import { describe, expect, it } from 'vitest';

import {
  listStockMovementsNewestFirst,
  projectInventory,
} from '@/domain/services/inventoryService';
import {
  createProductFixture,
  createStockFixture,
  createStockMovementFixture,
} from '@/test/fixtures/inventoryFixtures';

describe('inventory projection', () => {
  it('projects products with current stock, optimal stock, and low stock flag', () => {
    const lowStockProduct = createProductFixture({
      id: 'product-low',
      sku: 'LOW-001',
      optimalStockQuantity: 10,
    });
    const exactStockProduct = createProductFixture({
      id: 'product-exact',
      sku: 'EXACT-001',
      optimalStockQuantity: 10,
    });

    const rows = projectInventory({
      schemaVersion: 1,
      products: [lowStockProduct, exactStockProduct],
      stocks: [
        createStockFixture({
          productId: lowStockProduct.id,
          currentQuantity: 9,
        }),
        createStockFixture({
          productId: exactStockProduct.id,
          currentQuantity: 10,
        }),
      ],
      stockMovements: [],
    });

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      product: lowStockProduct,
      stock: {
        productId: lowStockProduct.id,
        currentQuantity: 9,
      },
      isLowStock: true,
    });
    expect(rows[1]).toMatchObject({
      product: exactStockProduct,
      stock: {
        productId: exactStockProduct.id,
        currentQuantity: 10,
      },
      isLowStock: false,
    });
  });

  it('uses zero stock fallback when a product has no stock record', () => {
    const product = createProductFixture({
      id: 'product-no-stock',
      updatedAt: '2026-06-25T09:00:00.000Z',
      optimalStockQuantity: 1,
    });

    const [row] = projectInventory({
      schemaVersion: 1,
      products: [product],
      stocks: [],
      stockMovements: [],
    });

    expect(row.stock).toEqual({
      productId: product.id,
      currentQuantity: 0,
      updatedAt: product.updatedAt,
    });
    expect(row.isLowStock).toBe(true);
  });
});

describe('stock movement history projection', () => {
  it('orders movements newest first', () => {
    const older = createStockMovementFixture({
      id: 'movement-older',
      occurredAt: '2026-06-25T09:00:00.000Z',
    });
    const newer = createStockMovementFixture({
      id: 'movement-newer',
      occurredAt: '2026-06-25T12:00:00.000Z',
    });

    const rows = listStockMovementsNewestFirst({
      schemaVersion: 1,
      products: [],
      stocks: [],
      stockMovements: [older, newer],
    });

    expect(rows.map((movement) => movement.id)).toEqual([
      'movement-newer',
      'movement-older',
    ]);
  });
});
