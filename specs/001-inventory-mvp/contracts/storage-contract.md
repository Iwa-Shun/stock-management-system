# Storage Contract: LocalStorage

## Storage Key

`inventory-mvp:v1`

## Snapshot Shape

```ts
type InventoryStorageSnapshot = {
  schemaVersion: 1;
  products: ProductRecord[];
  stocks: StockRecord[];
  stockMovements: StockMovementRecord[];
};
```

## ProductRecord

```ts
type ProductRecord = {
  id: string;
  sku: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  storageLocation: string;
  unit: '個' | '箱' | 'セット';
  optimalStockQuantity: number;
  notes?: string;
  janCode?: string;
  createdAt: string;
  updatedAt: string;
};
```

## StockRecord

```ts
type StockRecord = {
  productId: string;
  currentQuantity: number;
  updatedAt: string;
};
```

`StockRecord` must not store optimal stock quantity.

## StockMovementRecord

```ts
type StockMovementRecord = {
  id: string;
  productId: string;
  skuSnapshot: string;
  productNameSnapshot: string;
  type: 'inflow' | 'outflow';
  quantity: number;
  resultingQuantity: number;
  notes?: string;
  occurredAt: string;
};
```

## Repository Interface

```ts
type InventoryRepository = {
  load(): InventoryStorageSnapshot;
  save(snapshot: InventoryStorageSnapshot): void;
  clear(): void;
};
```

## Load Rules

- Missing key returns an empty valid snapshot.
- Invalid JSON returns an empty valid snapshot.
- Unsupported `schemaVersion` returns an empty valid snapshot for MVP.
- Loaded data is normalized through domain validation before use.

## Save Rules

- Save only after a successful domain operation.
- Save products, stocks, and stockMovements together as one snapshot.
- Do not persist DashboardSummary or search results.

## Empty Snapshot

```ts
const EMPTY_INVENTORY_SNAPSHOT = {
  schemaVersion: 1,
  products: [],
  stocks: [],
  stockMovements: [],
};
```
