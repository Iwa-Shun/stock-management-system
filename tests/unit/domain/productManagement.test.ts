import { describe, expect, it } from 'vitest';

import { deleteProduct, editProduct } from '@/domain/services/productService';
import { searchProducts } from '@/domain/services/searchService';
import {
  createProductFixture,
  createStockFixture,
  createStockMovementFixture,
  productInputFixture,
} from '@/test/fixtures/inventoryFixtures';

const fixedNow = '2026-06-25T12:00:00.000Z';

describe('product search', () => {
  const products = [
    createProductFixture({
      id: 'product-1',
      sku: 'PAPER-A4',
      name: 'コピー用紙',
      category: '事務用品',
    }),
    createProductFixture({
      id: 'product-2',
      sku: 'TAPE-001',
      name: '梱包テープ',
      category: '梱包資材',
    }),
    createProductFixture({
      id: 'product-3',
      sku: 'BOX-001',
      name: '配送箱',
      category: '梱包資材',
    }),
  ];

  it('filters products by partial SKU match', () => {
    expect(
      searchProducts(products, { sku: 'paper' }).map((product) => product.id),
    ).toEqual(['product-1']);
  });

  it('filters products by partial name match', () => {
    expect(
      searchProducts(products, { name: 'テープ' }).map((product) => product.id),
    ).toEqual(['product-2']);
  });

  it('filters products by partial category match', () => {
    expect(
      searchProducts(products, { category: '梱包' }).map(
        (product) => product.id,
      ),
    ).toEqual(['product-2', 'product-3']);
  });
});

describe('product edit', () => {
  it('updates product fields while preserving stock and movement history', () => {
    const product = createProductFixture({ id: 'product-1' });
    const stock = createStockFixture({ productId: product.id });
    const movement = createStockMovementFixture({ productId: product.id });

    const result = editProduct(
      {
        schemaVersion: 1,
        products: [product],
        stocks: [stock],
        stockMovements: [movement],
      },
      product.id,
      {
        ...productInputFixture,
        sku: ' SKU-EDIT ',
        name: '編集済み商品',
        category: '編集カテゴリ',
        optimalStockQuantity: 20,
      },
      {
        now: () => fixedNow,
      },
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.product).toMatchObject({
        id: product.id,
        sku: 'SKU-EDIT',
        name: '編集済み商品',
        category: '編集カテゴリ',
        optimalStockQuantity: 20,
        createdAt: product.createdAt,
        updatedAt: fixedNow,
      });
      expect(result.snapshot.stocks).toEqual([stock]);
      expect(result.snapshot.stockMovements).toEqual([movement]);
    }
  });

  it('rejects duplicate SKU excluding the current product', () => {
    const currentProduct = createProductFixture({
      id: 'product-1',
      sku: 'SKU-001',
    });
    const otherProduct = createProductFixture({
      id: 'product-2',
      sku: 'SKU-002',
    });

    const result = editProduct(
      {
        schemaVersion: 1,
        products: [currentProduct, otherProduct],
        stocks: [],
        stockMovements: [],
      },
      currentProduct.id,
      {
        ...productInputFixture,
        sku: ' SKU-002 ',
      },
      {
        now: () => fixedNow,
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
});

describe('product delete', () => {
  it('deletes a product and its stock when it has no movement history', () => {
    const product = createProductFixture({ id: 'product-1' });
    const stock = createStockFixture({ productId: product.id });

    const result = deleteProduct(
      {
        schemaVersion: 1,
        products: [product],
        stocks: [stock],
        stockMovements: [],
      },
      product.id,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.snapshot.products).toEqual([]);
      expect(result.snapshot.stocks).toEqual([]);
      expect(result.snapshot.stockMovements).toEqual([]);
    }
  });

  it('rejects deletion when movement history exists', () => {
    const product = createProductFixture({ id: 'product-1' });
    const stock = createStockFixture({ productId: product.id });
    const movement = createStockMovementFixture({ productId: product.id });

    const result = deleteProduct(
      {
        schemaVersion: 1,
        products: [product],
        stocks: [stock],
        stockMovements: [movement],
      },
      product.id,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({
        field: 'productId',
        message: '入出庫履歴がある商品は削除できません',
      });
    }
  });
});
