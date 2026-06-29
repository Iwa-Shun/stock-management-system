# Quickstart: Inventory Management MVP

## Prerequisites

- Node.js 20.x or newer
- pnpm

## Setup

```bash
pnpm install
```

If the app has not been scaffolded yet, create the Next.js App Router + TypeScript + Tailwind CSS app according to `plan.md` before running the commands below.

## Run Locally

```bash
pnpm dev
```

Expected:

- App opens in a browser.
- No backend process or API credentials are required.
- Initial state can be empty.
- LocalStorage is used only in the browser through client components.

## Test

```bash
pnpm test
```

Expected:

- Domain tests cover SKU uniqueness, product validation, low-stock判定, inflow/outflow, negative stock prevention, movement creation, and delete rules.
- Storage tests cover LocalStorage load/save and invalid snapshot fallback.
- UI/integration tests cover major MVP flows.

## Format

```bash
pnpm format
```

To check formatting without writing files:

```bash
pnpm format:check
```

Expected:

- Prettier formats TypeScript, React, CSS, JSON, and Markdown files.
- Tailwind CSS classes are ordered by `prettier-plugin-tailwindcss`.

## Package Management Policy

- Use pnpm as the only package manager.
- Do not use `npm install`, `npm run`, or `npx` for project dependency management or script execution.
- Do not create or commit `package-lock.json`.
- Use and commit `pnpm-lock.yaml`.
- Commit `.npmrc` with `save-exact=true`, `minimum-release-age=1440`, and `engine-strict=true`.

## Manual Validation Scenarios

### 1. Register Product

1. Open Product List.
2. Create a product with SKU, name, category, purchase price, selling price, storage location, unit, and optimal stock quantity.
3. Confirm product appears in Product List.
4. Confirm Inventory List shows current stock as 0.

Expected:

- Product is saved.
- Stock record is created with current quantity 0.
- Reloading the page keeps the product and stock.

### 2. Reject Duplicate SKU

1. Register a product.
2. Try to register another product with the same trimmed SKU.

Expected:

- Registration is rejected.
- User sees a validation reason.

### 3. Inflow

1. Select an existing product.
2. Enter a positive integer quantity.
3. Confirm inflow.

Expected:

- Current stock increases.
- One inflow movement is added.
- Movement stores resulting stock quantity.

### 4. Reject Invalid Outflow

1. Select a product with current stock 5.
2. Try to outflow quantity 6.

Expected:

- Operation is rejected.
- Stock remains 5.
- No movement is created.
- User sees a validation reason.

### 5. Low Stock

1. Create or edit a product with optimal stock quantity 10.
2. Set current stock to 9 through stock operations.
3. Open Inventory List and Dashboard.

Expected:

- Product is shown as low stock because `9 < 10`.
- Dashboard low stock count includes the product.
- Dashboard low stock products include the product.

### 6. Delete Rules

1. Create a product and do not perform stock movement.
2. Delete it.
3. Create another product and perform inflow.
4. Try to delete it.

Expected:

- Product without movement history is physically deleted with its stock record.
- Product with movement history cannot be deleted.

### 7. History Traceability

1. Register a product.
2. Perform inflow.
3. Edit product name or category.
4. Open Stock History.

Expected:

- Existing movement remains visible.
- Movement remains traceable to the product and SKU/name snapshot.

## Gemini Canvas Alignment Check

Verify that implemented screens cover the Gemini Canvas screen set:

- Dashboard
- Product List
- Product Registration/Edit
- Inventory List
- Stock Inflow
- Stock Outflow
- Stock History

The UI may differ in exact layout details as long as spec-defined fields, operations, validation, low-stock display, and persistence behavior are satisfied.

Expected App Router paths:

- `/dashboard`
- `/products`
- `/products/new`
- `/products/[productId]/edit`
- `/inventory`
- `/inventory/inflow`
- `/inventory/outflow`
- `/inventory/history`

## Manual Validation Results

**Date**: 2026-06-29

**Scope**: MVP only. Authentication, authorization, backend APIs, CSV import/export, reporting, multi-location inventory, and other out-of-scope features were not validated.

| Scenario                              | Result | Evidence                                                                                                                                                                                          |
| ------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register Product                      | PASS   | `tests/integration/product-registration-flow.test.tsx` verifies product creation, product list display, inventory list display, initial stock 0, and LocalStorage save.                           |
| Reject Duplicate SKU                  | PASS   | `tests/integration/product-registration-flow.test.tsx` verifies duplicate trimmed SKU rejection and no product creation.                                                                          |
| Inflow                                | PASS   | `tests/integration/stock-inflow-flow.test.tsx` verifies positive quantity inflow, stock increase, movement creation, history display, and LocalStorage save.                                      |
| Reject Invalid Outflow                | PASS   | `tests/integration/stock-outflow-flow.test.tsx` verifies over-stock outflow rejection, unchanged stock, no movement creation, and validation feedback.                                            |
| Low Stock                             | PASS   | `tests/integration/inventory-history-flow.test.tsx` and `tests/integration/dashboard-flow.test.tsx` verify `currentQuantity < optimalStockQuantity` low-stock display in inventory and dashboard. |
| Delete Rules                          | PASS   | `tests/integration/product-management-flow.test.tsx` verifies deletion of products without movements and rejection for products with movement history.                                            |
| History Traceability                  | PASS   | `tests/integration/inventory-history-flow.test.tsx` verifies history columns, SKU/name snapshots, and newest-first ordering.                                                                      |
| Gemini Canvas / UI Contract Alignment | PASS   | `tests/ui/pages/gemini-canvas-alignment.test.tsx` verifies dashboard, product list/form, inventory list, inflow/outflow, and history screen fields/actions against `ui-contract.md`.              |
| LocalStorage Reload Persistence       | PASS   | `tests/integration/local-storage-persistence.test.tsx` verifies product, stock, and movement data survive provider remount and are visible in inventory, history, and dashboard views.            |

Final command validation:

- `pnpm format:check`: PASS
- `pnpm lint`: PASS
- `pnpm test`: PASS
- `pnpm build`: PASS
