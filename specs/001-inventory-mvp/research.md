# Research: Inventory Management MVP

## Decision: Next.js App Router + TypeScript frontend application

**Rationale**: The corrected technical premise is Next.js App Router + TypeScript. The app remains frontend-only because authentication, backend APIs, cloud sync, and multi-user behavior are out of scope. UI is implemented with React components, while App Router provides file-based routing for the Gemini Canvas screen set.

**Alternatives considered**:

- Backend + frontend split: rejected because the spec and constitution prohibit backend assumptions for MVP.
- React-only SPA: rejected because the approved technical premise is Next.js App Router.
- Next.js server features: rejected for MVP because LocalStorage persistence and no-backend constraints do not require Route Handlers, Server Actions, or database access.

## Decision: Tailwind CSS for styling

**Rationale**: Tailwind CSS is the corrected styling premise. It supports the Gemini Canvas table/card/form-heavy UI without adding a component framework, keeping styling close to UI components while avoiding domain logic leakage into the UI layer.

**Alternatives considered**:

- Component libraries: rejected for MVP because the plan only needs simple local components.
- Plain CSS only: rejected because Tailwind CSS is the approved styling premise.

## Decision: pnpm as the only package manager

**Rationale**: The project package-management policy requires a single package manager to avoid lockfile drift and inconsistent dependency resolution. pnpm is the only supported tool for dependency installation and script execution.

**Alternatives considered**:

- npm: rejected because `npm install`, `npm run`, `npx`, and `package-lock.json` are not allowed for this project.
- Multiple package managers: rejected because mixed lockfiles and scripts would weaken reproducibility.

## Decision: LocalStorage repository boundary

**Rationale**: The MVP requires persistence after reload without a backend. A repository interface keeps LocalStorage details away from domain and UI code while still staying simple.

**Alternatives considered**:

- Direct LocalStorage access from components: rejected because it duplicates persistence behavior and violates UI/domain separation.
- IndexedDB: rejected because the MVP data model is small and LocalStorage is explicitly requested.

## Decision: React Context + useReducer for state management

**Rationale**: The app needs shared client state across dashboard, product, inventory, and history routes. Context + reducer under a client `providers.tsx` boundary is enough for MVP and avoids additional dependencies.

**Alternatives considered**:

- Redux/Zustand/Jotai: rejected for MVP because the current state and action set are small.
- Per-route local state only: rejected because products, stocks, movements, and dashboard summaries must stay consistent across App Router screens.

## Decision: Product owns optimal stock quantity

**Rationale**: The accepted spec change states that `適正在庫数` is a Product attribute. Stock stores only the current quantity. Low stock is derived by comparing Stock.currentQuantity with Product.optimalStockQuantity.

**Alternatives considered**:

- Store optimal stock in Stock: rejected by user direction and because it would duplicate product-level inventory policy.

## Decision: Derive dashboard summary instead of storing it

**Rationale**: Dashboard counts and low-stock products are projections over products, stocks, and movements. Persisting them would create synchronization risk.

**Alternatives considered**:

- Persist DashboardSummary: rejected because it can become stale and violates DRY.

## Decision: UI contracts instead of API contracts

**Rationale**: This feature exposes no backend API. Contracts should document expected UI behavior and LocalStorage schema so implementation and tests can validate the same boundaries.

**Alternatives considered**:

- OpenAPI contract: rejected because there is no API.
- No contracts: rejected because Spec Kit planning expects contracts when user-facing interfaces exist.
