import type { InventoryStorageSnapshot } from './storageSchema';

export type InventoryRepository = {
  load(): InventoryStorageSnapshot;
  save(snapshot: InventoryStorageSnapshot): void;
  clear(): void;
};
