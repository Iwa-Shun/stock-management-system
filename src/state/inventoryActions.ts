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
      type: 'inventory/productRegistered';
      payload: InventoryStorageSnapshot;
    }
  | {
      type: 'inventory/productUpdated';
      payload: InventoryStorageSnapshot;
    }
  | {
      type: 'inventory/productDeleted';
      payload: InventoryStorageSnapshot;
    }
  | {
      type: 'inventory/stockInflowApplied';
      payload: InventoryStorageSnapshot;
    }
  | {
      type: 'inventory/stockOutflowApplied';
      payload: InventoryStorageSnapshot;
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
  productRegistered(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/productRegistered',
      payload: snapshot,
    };
  },
  productUpdated(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/productUpdated',
      payload: snapshot,
    };
  },
  productDeleted(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/productDeleted',
      payload: snapshot,
    };
  },
  stockInflowApplied(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/stockInflowApplied',
      payload: snapshot,
    };
  },
  stockOutflowApplied(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/stockOutflowApplied',
      payload: snapshot,
    };
  },
  reset(snapshot: InventoryStorageSnapshot): InventoryAction {
    return {
      type: 'inventory/reset',
      payload: snapshot,
    };
  },
};
