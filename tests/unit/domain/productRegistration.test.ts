import { describe, expect, it } from 'vitest';

import { registerProduct } from '@/domain/services/productService';
import {
  createProductFixture,
  productInputFixture,
} from '@/test/fixtures/inventoryFixtures';

const fixedNow = '2026-06-25T10:00:00.000Z';
const fixedId = 'product-created';

describe('product registration', () => {
  it('registers a product and creates initial stock with quantity 0', () => {
    const result = registerProduct(
      {
        schemaVersion: 1,
        products: [],
        stocks: [],
        stockMovements: [],
      },
      {
        ...productInputFixture,
        sku: ' SKU-NEW ',
        name: ' 新商品 ',
      },
      {
        now: () => fixedNow,
        createId: () => fixedId,
      },
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.snapshot.products).toEqual([
        expect.objectContaining({
          id: fixedId,
          sku: 'SKU-NEW',
          name: '新商品',
          category: productInputFixture.category,
          unit: productInputFixture.unit,
          optimalStockQuantity: productInputFixture.optimalStockQuantity,
          createdAt: fixedNow,
          updatedAt: fixedNow,
        }),
      ]);
      expect(result.snapshot.stocks).toEqual([
        {
          productId: fixedId,
          currentQuantity: 0,
          updatedAt: fixedNow,
        },
      ]);
      expect(result.snapshot.stockMovements).toEqual([]);
    }
  });

  it('rejects duplicated SKU after trimming', () => {
    const existingProduct = createProductFixture({ sku: 'SKU-001' });

    const result = registerProduct(
      {
        schemaVersion: 1,
        products: [existingProduct],
        stocks: [],
        stockMovements: [],
      },
      {
        ...productInputFixture,
        sku: ' SKU-001 ',
      },
      {
        now: () => fixedNow,
        createId: () => fixedId,
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({
        field: 'sku',
        message: 'SKUは一意である必要があります',
      });
    }
  });

  it('rejects missing required fields', () => {
    const result = registerProduct(
      {
        schemaVersion: 1,
        products: [],
        stocks: [],
        stockMovements: [],
      },
      {
        ...productInputFixture,
        sku: '',
        name: '',
        category: '',
        storageLocation: '',
      },
      {
        now: () => fixedNow,
        createId: () => fixedId,
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((error) => error.field)).toEqual(
        expect.arrayContaining(['sku', 'name', 'category', 'storageLocation']),
      );
    }
  });

  it('rejects unsupported inventory unit', () => {
    const result = registerProduct(
      {
        schemaVersion: 1,
        products: [],
        stocks: [],
        stockMovements: [],
      },
      {
        ...productInputFixture,
        unit: '袋' as typeof productInputFixture.unit,
      },
      {
        now: () => fixedNow,
        createId: () => fixedId,
      },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((error) => error.field)).toContain('unit');
    }
  });
});
