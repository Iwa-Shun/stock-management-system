import type { SearchCriteria } from '@/domain/models/product';
import type { InventoryStorageSnapshot } from '@/storage/storageSchema';

export type InventoryAction =
  | {
      type: 'inventory/initialized';
      payload: InventoryStorageSnapshot;
    }
  | {
      type: 'inventory/snapshotReplaced';
      payload: InventoryStorageSnapshot;
    }
  | {
      type: 'inventory/searchCriteriaChanged';
      payload: SearchCriteria;
    }
  | {
      type: 'inventory/reset';
      payload: InventoryStorageSnapshot;
    };

export const inventoryActions = {
  initialized(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/initialized',
      payload: snapshot,
    };
  },
  snapshotReplaced(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/snapshotReplaced',
      payload: snapshot,
    };
  },
  searchCriteriaChanged(criteria: SearchCriteria): InventoryAction {
    return {
      type: 'inventory/searchCriteriaChanged',
      payload: criteria,
    };
  },
  reset(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/reset',
      payload: snapshot,
    };
  },
};
