import type { InventoryRepository } from './inventoryRepository';
import {
  createEmptyInventorySnapshot,
  INVENTORY_STORAGE_KEY,
  normalizeInventorySnapshot,
  type InventoryStorageSnapshot,
} from './storageSchema';

export function createLocalStorageInventoryRepository(
  storage: Storage | undefined = typeof window === 'undefined'
    ? undefined
    : window.localStorage,
): InventoryRepository {
  return new LocalStorageInventoryRepository(storage);
}

export class LocalStorageInventoryRepository implements InventoryRepository {
  constructor(private readonly storage: Storage | undefined) {}

  load(): InventoryStorageSnapshot {
    if (!this.storage) {
      return createEmptyInventorySnapshot();
    }

    const rawSnapshot = this.storage.getItem(INVENTORY_STORAGE_KEY);
    if (!rawSnapshot) {
      return createEmptyInventorySnapshot();
    }

    try {
      return normalizeInventorySnapshot(JSON.parse(rawSnapshot));
    } catch {
      return createEmptyInventorySnapshot();
    }
  }

  save(snapshot: InventoryStorageSnapshot): void {
    if (!this.storage) {
      return;
    }

    const normalizedSnapshot = normalizeInventorySnapshot(snapshot);
    this.storage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify(normalizedSnapshot),
    );
  }

  clear(): void {
    this.storage?.removeItem(INVENTORY_STORAGE_KEY);
  }
}
