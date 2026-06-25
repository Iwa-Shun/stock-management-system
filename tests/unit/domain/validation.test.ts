import { describe, expect, it } from 'vitest';

import { validateCurrentQuantity } from '@/domain/validation/inventoryValidation';
import {
  normalizeSku,
  validateProductInput,
} from '@/domain/validation/productValidation';
import {
  createProductFixture,
  productInputFixture,
} from '@/test/fixtures/inventoryFixtures';

describe('product validation', () => {
  it('trims SKU and required text fields', () => {
    const result = validateProductInput({
      ...productInputFixture,
      sku: ' SKU-001 ',
      name: ' テスト商品 ',
      category: ' 消耗品 ',
      storageLocation: ' A-01 ',
      notes: ' 備考 ',
      janCode: ' 4900000000000 ',
    });

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.value).toMatchObject({
        sku: 'SKU-001',
        name: 'テスト商品',
        category: '消耗品',
        storageLocation: 'A-01',
        notes: '備考',
        janCode: '4900000000000',
      });
    }
  });

  it('rejects missing required product fields', () => {
    const result = validateProductInput({
      ...productInputFixture,
      sku: ' ',
      name: '',
      category: ' ',
      storageLocation: '',
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.map((error) => error.field)).toEqual(
        expect.arrayContaining(['sku', 'name', 'category', 'storageLocation']),
      );
    }
  });

  it('normalizes SKU before duplicate checks', () => {
    const result = validateProductInput(
      {
        ...productInputFixture,
        sku: ' SKU-001 ',
      },
      {
        existingProducts: [createProductFixture({ id: 'product-existing' })],
      },
    );

    expect(normalizeSku(' SKU-001 ')).toBe('SKU-001');
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toContainEqual({
        field: 'sku',
        message: 'SKUは一意である必要があります',
      });
    }
  });

  it('allows optimal stock quantity 0 and rejects negative or decimal values', () => {
    expect(
      validateProductInput({
        ...productInputFixture,
        optimalStockQuantity: 0,
      }).valid,
    ).toBe(true);

    for (const optimalStockQuantity of [-1, 1.5]) {
      const result = validateProductInput({
        ...productInputFixture,
        optimalStockQuantity,
      });

      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.errors.map((error) => error.field)).toContain(
          'optimalStockQuantity',
        );
      }
    }
  });

  it('rejects negative price and unsupported units', () => {
    const result = validateProductInput({
      ...productInputFixture,
      purchasePrice: -1,
      sellingPrice: -10,
      unit: '袋' as typeof productInputFixture.unit,
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.map((error) => error.field)).toEqual(
        expect.arrayContaining(['purchasePrice', 'sellingPrice', 'unit']),
      );
    }
  });
});

describe('inventory validation', () => {
  it('allows zero stock and rejects negative or decimal stock quantity', () => {
    expect(validateCurrentQuantity(0).valid).toBe(true);
    expect(validateCurrentQuantity(12).valid).toBe(true);
    expect(validateCurrentQuantity(-1).valid).toBe(false);
    expect(validateCurrentQuantity(1.5).valid).toBe(false);
  });
});
