import { describe, expect, it } from 'vitest';

import { createDashboardSummary } from '@/domain/services/dashboardService';
import {
  createProductFixture,
  createStockFixture,
  createStockMovementFixture,
} from '@/test/fixtures/inventoryFixtures';

describe('dashboard summary', () => {
  it('derives product count, total stock, low stock products, and recent movements from inventory snapshot', () => {
    const lowStockProduct = createProductFixture({
      id: 'product-low',
      sku: 'LOW-001',
      optimalStockQuantity: 10,
    });
    const normalStockProduct = createProductFixture({
      id: 'product-normal',
      sku: 'OK-001',
      optimalStockQuantity: 5,
    });
    const olderMovement = createStockMovementFixture({
      id: 'movement-older',
      occurredAt: '2026-06-25T09:00:00.000Z',
    });
    const newerMovement = createStockMovementFixture({
      id: 'movement-newer',
      occurredAt: '2026-06-25T12:00:00.000Z',
    });

    const summary = createDashboardSummary({
      schemaVersion: 1,
      products: [lowStockProduct, normalStockProduct],
      stocks: [
        createStockFixture({
          productId: lowStockProduct.id,
          currentQuantity: 4,
        }),
        createStockFixture({
          productId: normalStockProduct.id,
          currentQuantity: 5,
        }),
        createStockFixture({
          productId: 'orphan-stock',
          currentQuantity: 100,
        }),
      ],
      stockMovements: [olderMovement, newerMovement],
    });

    expect(summary.totalProducts).toBe(2);
    expect(summary.totalStockQuantity).toBe(9);
    expect(summary.lowStockCount).toBe(1);
    expect(summary.lowStockProducts.map(({ product }) => product.id)).toEqual([
      lowStockProduct.id,
    ]);
    expect(summary.recentMovements.map((movement) => movement.id)).toEqual([
      'movement-newer',
      'movement-older',
    ]);
  });

  it('returns empty summary for an empty snapshot', () => {
    const summary = createDashboardSummary({
      schemaVersion: 1,
      products: [],
      stocks: [],
      stockMovements: [],
    });

    expect(summary).toEqual({
      totalProducts: 0,
      totalStockQuantity: 0,
      lowStockCount: 0,
      lowStockProducts: [],
      recentMovements: [],
    });
  });
});
