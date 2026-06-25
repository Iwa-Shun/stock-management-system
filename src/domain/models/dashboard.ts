import type { Product, SearchCriteria } from './product';
import type { Stock } from './stock';
import type { StockMovement } from './stockMovement';

export type InventoryProjection = {
  product: Product;
  stock: Stock;
  isLowStock: boolean;
};

export type DashboardSummary = {
  totalProducts: number;
  totalStockQuantity: number;
  lowStockCount: number;
  lowStockProducts: InventoryProjection[];
  recentMovements: StockMovement[];
};

export type { SearchCriteria };
