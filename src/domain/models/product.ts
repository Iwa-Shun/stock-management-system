export const PRODUCT_UNITS = ['個', '箱', 'セット'] as const;

export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  storageLocation: string;
  unit: ProductUnit;
  optimalStockQuantity: number;
  notes?: string;
  janCode?: string;
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = {
  sku: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  storageLocation: string;
  unit: ProductUnit;
  optimalStockQuantity: number;
  notes?: string;
  janCode?: string;
};

export type SearchCriteria = {
  sku?: string;
  name?: string;
  category?: string;
};
