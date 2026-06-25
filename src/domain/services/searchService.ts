import type { Product, SearchCriteria } from '@/domain/models/product';

export function searchProducts(
  products: Product[],
  criteria: SearchCriteria,
): Product[] {
  const sku = normalizeSearchText(criteria.sku);
  const name = normalizeSearchText(criteria.name);
  const category = normalizeSearchText(criteria.category);

  return products.filter((product) => {
    if (sku && !normalizeSearchText(product.sku).includes(sku)) {
      return false;
    }

    if (name && !normalizeSearchText(product.name).includes(name)) {
      return false;
    }

    if (category && !normalizeSearchText(product.category).includes(category)) {
      return false;
    }

    return true;
  });
}

function normalizeSearchText(value: string | undefined): string {
  return value?.trim().toLocaleLowerCase('ja-JP') ?? '';
}
