import type { DashboardSummary } from '@/domain/models/dashboard';
import type { InventoryStorageSnapshot } from '@/storage/storageSchema';

import {
  listStockMovementsNewestFirst,
  projectInventory,
} from './inventoryService';

export function createDashboardSummary(
  snapshot: InventoryStorageSnapshot,
): DashboardSummary {
  const inventoryRows = projectInventory(snapshot);
  const lowStockProducts = inventoryRows.filter((row) => row.isLowStock);

  return {
    totalProducts: inventoryRows.length,
    totalStockQuantity: inventoryRows.reduce(
      (total, row) => total + row.stock.currentQuantity,
      0,
    ),
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    recentMovements: listStockMovementsNewestFirst(snapshot),
  };
}
