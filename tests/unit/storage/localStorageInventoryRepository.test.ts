import { beforeEach, describe, expect, it } from 'vitest';

import { createLocalStorageInventoryRepository } from '@/storage/localStorageInventoryRepository';
import {
  EMPTY_INVENTORY_SNAPSHOT,
  INVENTORY_STORAGE_KEY,
} from '@/storage/storageSchema';
import {
  createProductFixture,
  inventorySnapshotFixture,
} from '@/test/fixtures/inventoryFixtures';

describe('localStorage inventory repository', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns an empty snapshot when storage key is missing', () => {
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );

    expect(repository.load()).toEqual(EMPTY_INVENTORY_SNAPSHOT);
  });

  it('returns an empty snapshot when stored JSON is invalid', () => {
    window.localStorage.setItem(INVENTORY_STORAGE_KEY, '{ invalid-json');
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );

    expect(repository.load()).toEqual(EMPTY_INVENTORY_SNAPSHOT);
  });

  it('returns an empty snapshot when schemaVersion is unsupported', () => {
    window.localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify({
        ...inventorySnapshotFixture,
        schemaVersion: 999,
      }),
    );
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );

    expect(repository.load()).toEqual(EMPTY_INVENTORY_SNAPSHOT);
  });

  it('loads normalized valid inventory data', () => {
    window.localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify({
        ...inventorySnapshotFixture,
        products: [
          createProductFixture({
            sku: ' SKU-001 ',
            name: ' テスト商品 ',
          }),
        ],
      }),
    );
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );

    expect(repository.load().products[0]).toMatchObject({
      sku: 'SKU-001',
      name: 'テスト商品',
    });
  });

  it('saves products, stocks, and stockMovements as one snapshot', () => {
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );

    repository.save(inventorySnapshotFixture);

    expect(repository.load()).toEqual(inventorySnapshotFixture);
  });

  it('normalizes invalid product data to an empty snapshot shape', () => {
    window.localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      JSON.stringify({
        ...inventorySnapshotFixture,
        products: [
          createProductFixture({
            sku: '',
          }),
        ],
      }),
    );
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );

    expect(repository.load()).toEqual({
      schemaVersion: 1,
      products: [],
      stocks: [],
      stockMovements: [],
    });
  });

  it('clears the persisted snapshot', () => {
    const repository = createLocalStorageInventoryRepository(
      window.localStorage,
    );
    repository.save(inventorySnapshotFixture);

    repository.clear();

    expect(window.localStorage.getItem(INVENTORY_STORAGE_KEY)).toBeNull();
    expect(repository.load()).toEqual(EMPTY_INVENTORY_SNAPSHOT);
  });
});
