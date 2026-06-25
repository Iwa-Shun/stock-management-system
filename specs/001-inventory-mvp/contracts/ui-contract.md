# UI Contract: Inventory Management MVP

This contract defines user-facing screens and expected behavior. It is not a backend API contract.

The UI is implemented with React components in a Next.js App Router application. Styling is provided by Tailwind CSS. Screens may be composed from Client Components where LocalStorage-backed state or user interaction is required.

## Screens

## Route Mapping

- `/dashboard` -> Dashboard
- `/products` -> Product List
- `/products/new` -> Product Form in create mode
- `/products/[productId]/edit` -> Product Form in edit mode
- `/inventory` -> Inventory List
- `/inventory/inflow` -> Stock Inflow
- `/inventory/outflow` -> Stock Outflow
- `/inventory/history` -> Stock History

### Dashboard

Must display:

- Total product count
- Total stock quantity
- Low stock product count
- Low stock products
- Recent stock movements ordered newest first

Rules:

- Low stock products are derived from `Stock.currentQuantity < Product.optimalStockQuantity`.
- Dashboard summary is recalculated from current state, not loaded from persisted summary data.

### Product List

Must display:

- SKU
- Product name
- Category
- Purchase price
- Selling price
- Unit
- Edit action

Must provide:

- Search by SKU, product name, or category
- New product action
- Empty result state when no product matches

### Product Form

Must support create and edit.

Required inputs:

- SKU
- Product name
- Category
- Purchase price
- Selling price
- Storage location
- Unit (`個`, `箱`, `セット`)
- Optimal stock quantity

Optional inputs:

- Notes
- JAN code

Validation feedback:

- Missing required fields
- Duplicate SKU
- Negative price
- Invalid optimal stock quantity

### Inventory List

Must display:

- SKU
- Product name
- Category
- Storage location
- Unit
- Current quantity
- Optimal stock quantity
- Low stock indication
- Inflow/outflow action

Rules:

- Low stock indication appears when current quantity is lower than optimal stock quantity.

### Stock Inflow

Required inputs:

- Product
- Quantity

Optional inputs:

- Notes

Rules:

- Quantity must be a positive integer.
- Successful inflow increases current stock and creates one movement record.

### Stock Outflow

Required inputs:

- Product
- Quantity

Optional inputs:

- Notes

Rules:

- Quantity must be a positive integer.
- Quantity greater than current stock is rejected.
- Rejected outflow does not change stock and does not create a movement record.

### Stock History

Must display:

- Datetime
- SKU
- Product name
- Operation type
- Quantity
- Resulting stock quantity
- Notes

Rules:

- Movements are ordered newest first by default.
- Edited product data must remain traceable through product ID plus SKU/name snapshots.
