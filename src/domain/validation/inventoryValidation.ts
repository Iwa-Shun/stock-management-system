import type { Stock } from '../models/stock';

import type { ValidationError, ValidationResult } from './productValidation';

export function validateCurrentQuantity(
  quantity: number,
): ValidationResult<number> {
  if (!Number.isInteger(quantity) || quantity < 0) {
    return {
      valid: false,
      errors: [
        { field: 'currentQuantity', message: '現在数量は0以上の整数です' },
      ],
    };
  }

  return { valid: true, value: quantity, errors: [] };
}

export function validateMovementQuantity(
  quantity: number,
): ValidationResult<number> {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return {
      valid: false,
      errors: [{ field: 'quantity', message: '数量は1以上の整数です' }],
    };
  }

  return { valid: true, value: quantity, errors: [] };
}

export function validateStock(stock: Stock): ValidationResult<Stock> {
  const errors: ValidationError[] = [];

  if (!stock.productId.trim()) {
    errors.push({ field: 'productId', message: '商品IDは必須です' });
  }

  const quantityResult = validateCurrentQuantity(stock.currentQuantity);
  if (!quantityResult.valid) {
    errors.push(...quantityResult.errors);
  }

  if (!isIsoDateTime(stock.updatedAt)) {
    errors.push({ field: 'updatedAt', message: '更新日時はISO日時形式です' });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      productId: stock.productId.trim(),
      currentQuantity: stock.currentQuantity,
      updatedAt: stock.updatedAt,
    },
    errors: [],
  };
}

export function canApplyOutflow(
  currentQuantity: number,
  requestedQuantity: number,
): boolean {
  return requestedQuantity <= currentQuantity;
}

export function isIsoDateTime(value: string): boolean {
  return value.trim().length > 0 && !Number.isNaN(Date.parse(value));
}
