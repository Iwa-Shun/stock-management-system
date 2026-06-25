import {
  PRODUCT_UNITS,
  type Product,
  type ProductInput,
} from '../models/product';

export type ValidationError = {
  field: string;
  message: string;
};

export type ValidationResult<T> =
  | { valid: true; value: T; errors: [] }
  | { valid: false; errors: ValidationError[] };

export type ProductValidationOptions = {
  existingProducts?: Product[];
  currentProductId?: string;
};

export function normalizeSku(value: string): string {
  return value.trim();
}

export function normalizeText(value: string): string {
  return value.trim();
}

export function normalizeOptionalText(
  value: string | undefined,
): string | undefined {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

export function isProductUnit(value: unknown): value is ProductInput['unit'] {
  return (
    typeof value === 'string' &&
    PRODUCT_UNITS.includes(value as ProductInput['unit'])
  );
}

export function validateProductInput(
  input: ProductInput,
  options: ProductValidationOptions = {},
): ValidationResult<ProductInput> {
  const errors: ValidationError[] = [];
  const normalized: ProductInput = {
    sku: normalizeSku(input.sku),
    name: normalizeText(input.name),
    category: normalizeText(input.category),
    purchasePrice: input.purchasePrice,
    sellingPrice: input.sellingPrice,
    storageLocation: normalizeText(input.storageLocation),
    unit: input.unit,
    optimalStockQuantity: input.optimalStockQuantity,
    notes: normalizeOptionalText(input.notes),
    janCode: normalizeOptionalText(input.janCode),
  };

  if (!normalized.sku) {
    errors.push({ field: 'sku', message: 'SKUは必須です' });
  }

  if (!normalized.name) {
    errors.push({ field: 'name', message: '商品名は必須です' });
  }

  if (!normalized.category) {
    errors.push({ field: 'category', message: 'カテゴリは必須です' });
  }

  if (!normalized.storageLocation) {
    errors.push({ field: 'storageLocation', message: '保管場所は必須です' });
  }

  if (!isProductUnit(normalized.unit)) {
    errors.push({
      field: 'unit',
      message: '在庫単位は個、箱、セットのいずれかです',
    });
  }

  if (!isNonNegativeFiniteNumber(normalized.purchasePrice)) {
    errors.push({
      field: 'purchasePrice',
      message: '仕入価格は0以上の数値です',
    });
  }

  if (!isNonNegativeFiniteNumber(normalized.sellingPrice)) {
    errors.push({
      field: 'sellingPrice',
      message: '販売価格は0以上の数値です',
    });
  }

  if (
    !Number.isInteger(normalized.optimalStockQuantity) ||
    normalized.optimalStockQuantity < 0
  ) {
    errors.push({
      field: 'optimalStockQuantity',
      message: '適正在庫数は0以上の整数です',
    });
  }

  const duplicateSku = options.existingProducts?.some(
    (product) =>
      product.id !== options.currentProductId &&
      normalizeSku(product.sku) === normalized.sku,
  );

  if (duplicateSku) {
    errors.push({ field: 'sku', message: 'SKUは一意である必要があります' });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, value: normalized, errors: [] };
}

function isNonNegativeFiniteNumber(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}
