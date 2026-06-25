# Data Model: Inventory Management MVP

## Product

Represents a managed product.

| Field                | Type                       | Required | Rules                                                    |
| -------------------- | -------------------------- | -------- | -------------------------------------------------------- |
| id                   | string                     | yes      | Stable internal ID generated in browser                  |
| sku                  | string                     | yes      | Trimmed, non-empty, unique among active products         |
| name                 | string                     | yes      | Trimmed, non-empty                                       |
| category             | string                     | yes      | Trimmed, non-empty free input                            |
| purchasePrice        | number                     | yes      | 0 or greater                                             |
| sellingPrice         | number                     | yes      | 0 or greater                                             |
| storageLocation      | string                     | yes      | Trimmed, non-empty                                       |
| unit                 | `"個" \| "箱" \| "セット"` | yes      | Fixed selection; no custom units in MVP                  |
| optimalStockQuantity | number                     | yes      | Integer, 0 or greater                                    |
| notes                | string                     | no       | Trimmed if provided                                      |
| janCode              | string                     | no       | Trimmed if provided; strict format validation out of MVP |
| createdAt            | string                     | yes      | ISO datetime                                             |
| updatedAt            | string                     | yes      | ISO datetime                                             |

### Product Rules

- SKU uniqueness is evaluated after trimming.
- Product can be physically deleted only when it has no stock movement history.
- Editing product fields must not delete stock or movement history.
- `optimalStockQuantity` belongs to Product, not Stock.

## Stock

Represents current stock quantity for one product.

| Field           | Type   | Required | Rules                        |
| --------------- | ------ | -------- | ---------------------------- |
| productId       | string | yes      | References Product.id        |
| currentQuantity | number | yes      | Integer, always 0 or greater |
| updatedAt       | string | yes      | ISO datetime                 |

### Stock Rules

- New Product creates a Stock record with `currentQuantity = 0`.
- Stock never stores optimal stock quantity.
- Low stock is derived as `stock.currentQuantity < product.optimalStockQuantity`.
- Deleting a product with no movement history also removes its stock record.

## StockMovement

Represents successful stock inflow or outflow.

| Field               | Type                    | Required | Rules                                     |
| ------------------- | ----------------------- | -------- | ----------------------------------------- |
| id                  | string                  | yes      | Stable internal ID generated in browser   |
| productId           | string                  | yes      | References Product.id                     |
| skuSnapshot         | string                  | yes      | Product SKU at operation time             |
| productNameSnapshot | string                  | yes      | Product name at operation time            |
| type                | `"inflow" \| "outflow"` | yes      | Displayed as 入庫 or 出庫                 |
| quantity            | number                  | yes      | Positive integer                          |
| resultingQuantity   | number                  | yes      | Stock quantity after successful operation |
| notes               | string                  | no       | Trimmed if provided                       |
| occurredAt          | string                  | yes      | ISO datetime                              |

### StockMovement Rules

- Created only after successful inflow/outflow.
- Rejected operations must not create movement records.
- Outflow is rejected when `quantity > currentQuantity`.
- History remains traceable even after product edits by using product ID plus SKU/name snapshots.

## DashboardSummary

Derived view model. Not persisted.

| Field              | Type   | Source                                                                  |
| ------------------ | ------ | ----------------------------------------------------------------------- |
| totalProducts      | number | Count of active products                                                |
| totalStockQuantity | number | Sum of Stock.currentQuantity                                            |
| lowStockCount      | number | Count where current quantity is lower than Product.optimalStockQuantity |
| lowStockProducts   | Array  | Product + Stock projection                                              |
| recentMovements    | Array  | StockMovement ordered by occurredAt descending                          |

## SearchCriteria

| Field    | Type   | Rules                  |
| -------- | ------ | ---------------------- |
| sku      | string | Optional partial match |
| name     | string | Optional partial match |
| category | string | Optional partial match |

## Relationships

- Product 1:1 Stock
- Product 1:N StockMovement
- DashboardSummary derives from Product, Stock, StockMovement
- SearchCriteria filters Product and Product-backed inventory projections

## State Transitions

### Register Product

1. Validate required product fields.
2. Validate SKU uniqueness.
3. Create Product.
4. Create Stock with current quantity 0.
5. Persist snapshot.

### Edit Product

1. Validate edited fields.
2. Validate SKU uniqueness excluding current product.
3. Update Product.
4. Preserve Stock and StockMovement.
5. Persist snapshot.

### Delete Product

1. Check movement history.
2. If movement exists, reject.
3. If no movement exists, remove Product and Stock.
4. Persist snapshot.

### Inflow

1. Validate product exists.
2. Validate quantity is positive integer.
3. Add quantity to Stock.currentQuantity.
4. Create StockMovement with resulting quantity.
5. Persist snapshot.

### Outflow

1. Validate product exists.
2. Validate quantity is positive integer.
3. Reject if quantity exceeds Stock.currentQuantity.
4. Subtract quantity from Stock.currentQuantity.
5. Create StockMovement with resulting quantity.
6. Persist snapshot.
