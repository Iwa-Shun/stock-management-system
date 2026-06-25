'use client';

import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';

import type { SearchCriteria } from '@/domain/models/product';
import { createLocalStorageInventoryRepository } from '@/storage/localStorageInventoryRepository';
import {
  createEmptyInventorySnapshot,
  type InventoryStorageSnapshot,
} from '@/storage/storageSchema';

import { inventoryActions, type InventoryAction } from './inventoryActions';

export type InventoryState = InventoryStorageSnapshot & {
  initialized: boolean;
  searchCriteria: SearchCriteria;
};

export type InventoryStoreValue = {
  state: InventoryState;
  dispatch: Dispatch<InventoryAction>;
};

const initialInventoryState: InventoryState = {
  ...createEmptyInventorySnapshot(),
  initialized: false,
  searchCriteria: {},
};

const InventoryStoreContext = createContext<InventoryStoreValue | undefined>(
  undefined,
);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const repository = useMemo(() => createLocalStorageInventoryRepository(), []);
  const [state, dispatch] = useReducer(inventoryReducer, initialInventoryState);

  useEffect(() => {
    dispatch(inventoryActions.initialized(repository.load()));
  }, [repository]);

  useEffect(() => {
    if (!state.initialized) {
      return;
    }

    repository.save(selectInventorySnapshot(state));
  }, [repository, state]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
    }),
    [state],
  );

  return (
    <InventoryStoreContext.Provider value={value}>
      {children}
    </InventoryStoreContext.Provider>
  );
}

export function useInventoryStore(): InventoryStoreValue {
  const context = useContext(InventoryStoreContext);

  if (!context) {
    throw new Error('useInventoryStore must be used within InventoryProvider');
  }

  return context;
}

export function inventoryReducer(
  state: InventoryState,
  action: InventoryAction,
): InventoryState {
  switch (action.type) {
    case 'inventory/initialized':
      return {
        ...state,
        ...action.payload,
        initialized: true,
      };
    case 'inventory/snapshotReplaced':
      return {
        ...state,
        ...action.payload,
        initialized: true,
      };
    case 'inventory/searchCriteriaChanged':
      return {
        ...state,
        searchCriteria: action.payload,
      };
    case 'inventory/productRegistered':
    case 'inventory/productUpdated':
    case 'inventory/productDeleted':
    case 'inventory/stockInflowApplied':
    case 'inventory/stockOutflowApplied':
      return {
        ...state,
        ...action.payload,
        initialized: true,
      };
    case 'inventory/reset':
      return {
        ...state,
        ...action.payload,
        searchCriteria: {},
      };
    default:
      return state;
  }
}

export function selectInventorySnapshot(
  state: InventoryState,
): InventoryStorageSnapshot {
  return {
    schemaVersion: state.schemaVersion,
    products: state.products,
    stocks: state.stocks,
    stockMovements: state.stockMovements,
  };
}

export function selectSearchCriteria(state: InventoryState): SearchCriteria {
  return state.searchCriteria;
}
