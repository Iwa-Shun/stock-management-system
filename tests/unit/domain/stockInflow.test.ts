import { describe, expect, it } from 'vitest';

import { applyStockInflow } from '@/domain/services/inventoryService';
import {
  createProductFixture,
  createStockFixture,
  createStockMovementFixture,
} from '@/test/fixtures/inventoryFixtures';

const fixedNow = '2026-06-25T12:00:00.000Z';
const movementId = 'movement-inflow-1';

describe('stock inflow', () => {
  it('increases current stock and creates an inflow movement for a positive integer quantity', () => {
    const product = createProductFixture({
      id: 'product-1',
      sku: 'SKU-IN',
      name: '入庫商品',
    });
    const stock = createStockFixture({
      productId: product.id,
      currentQuantity: 0,
    });

    const result = applyStockInflow(
      {
        schemaVersion: 1,
        products: [product],
        stocks: [stock],
        stockMovements: [],
      },
      {
        productId: product.id,
        quantity: 10,
        notes: ' 初回入庫 ',
      },
      {
        now: () => fixedNow,
        createId: () => movementId,
      },
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.stock).toEqual({
        productId: product.id,
        currentQuantity: 10,
        updatedAt: fixedNow,
      });
      expect(result.movement).toEqual({
        id: movementId,
        productId: product.id,
        skuSnapshot: product.sku,
        productNameSnapshot: product.name,
        type: 'inflow',
        quantity: 10,
        resultingQuantity: 10,
        notes: '初回入庫',
        occurredAt: fixedNow,
      });
      expect(result.snapshot.stocks).toEqual([result.stock]);
      expect(result.snapshot.stockMovements).toEqual([result.movement]);
    }
  });

  it.each([0, -1, 1.5])(
    'rejects invalid quantity %s without changing stock or movements',
    (quantity) => {
      const product = createProductFixture({ id: 'product-1' });
      const stock = createStockFixture({
        productId: product.id,
        currentQuantity: 5,
      });
      const movement = createStockMovementFixture({
        id: 'movement-existing',
        productId: product.id,
      });
      const snapshot = {
        schemaVersion: 1 as const,
        products: [product],
        stocks: [stock],
        stockMovements: [movement],
      };

      const result = applyStockInflow(snapshot, {
        productId: product.id,
        quantity,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors).toContainEqual({
          field: 'quantity',
          message: '数量は1以上の整数です',
        });
      }
      expect(snapshot.stocks).toEqual([stock]);
      expect(snapshot.stockMovements).toEqual([movement]);
    },
  );

  it('rejects missing product without changing stock or movements', () => {
    const product = createProductFixture({ id: 'product-1' });
    const stock = createStockFixture({
      productId: product.id,
      currentQuantity: 5,
    });
    const snapshot = {
      schemaVersion: 1 as const,
      products: [product],
      stocks: [stock],
      stockMovements: [],
    };

    const result = applyStockInflow(snapshot, {
      productId: 'missing-product',
      quantity: 3,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({
        field: 'productId',
        message: '商品を選択してください',
      });
    }
    expect(snapshot.stocks).toEqual([stock]);
    expect(snapshot.stockMovements).toEqual([]);
  });
});
