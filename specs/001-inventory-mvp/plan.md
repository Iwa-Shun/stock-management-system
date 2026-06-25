# Implementation Plan: Inventory Management MVP

**Branch**: `001-inventory-mvp` | **Date**: 2026-06-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-inventory-mvp/spec.md`

## Summary

Next.js App Router + TypeScript で、バックエンドなしの在庫管理MVPを実装する。
UIはReactコンポーネントで構成し、スタイリングはTailwind CSSを使用する。商品、
現在在庫、在庫移動履歴を型付きドメインモデルとして定義し、業務ルールはUIから
分離したドメイン/サービス層に集約する。永続化は LocalStorage のみを使用し、
保存形式は将来JSONファイルやAPIへ移し替えられるよう小さな Repository 境界に
閉じ込める。

Gemini Canvas の画面設計とは、画面単位、表示データ、主要コンポーネント、低在庫表示、
入庫/出庫/履歴確認の業務導線を整合させる。ただし、認証・認可、バックエンド、
最新5件固定、パンくず、2カラム固定、PC優先のように spec に採用されていない内容は
実装要件として扱わない。

## Technical Context

**Language/Version**: TypeScript 5.x, Next.js App Router, React 18.x

**Primary Dependencies**: Next.js, React, React DOM, TypeScript, Tailwind CSS. 追加UIライブラリはMVPでは導入しない。必要な共通UIはローカルReactコンポーネントで実装する。

**Package Manager**: pnpmのみを使用する。`npm install`、`npm run`、`npx` はプロジェクト依存関係やスクリプト実行に使用しない。`.npmrc` は `save-exact=true`、`minimum-release-age=1440`、`engine-strict=true` を含めてコミットし、`pnpm-lock.yaml` を使用・コミットする。`package-lock.json` は作成・コミットしない。

**Storage**: LocalStorage. `InventoryStorageRepository` が `products`, `stocks`, `stockMovements` を単一スナップショットとして読み書きする。

**Testing**: Vitest または Jest + React Testing Library. ドメインロジックは単体テスト、主要画面はコンポーネント/統合テスト、MVP導線は手動確認またはPlaywright導入時のE2E候補として quickstart に記録する。

**Target Platform**: Next.js App Router で配信されるモダンブラウザ向けWebアプリ。

**Project Type**: Next.jsフロントエンドWebアプリ。Route Handlers、Server Actions、バックエンドAPI、DBなし。

**Performance Goals**: MVP想定データ量で、一覧検索・在庫操作・ダッシュボード集計が利用者操作後即時に反映されること。目安として数百商品・数千履歴で体感遅延を起こさない。

**Constraints**: 認証・認可なし。LocalStorage容量内で動作。1端末/単一利用環境を想定し、同時編集や競合解決は扱わない。商品・在庫・履歴の整合性を崩す保存は許可しない。

**Scale/Scope**: MVPは商品登録、商品編集、商品一覧、在庫一覧、入庫、出庫、在庫履歴、商品検索、ダッシュボードに限定する。

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- **MVPのシンプルさ**: PASS. バックエンド、DB、認証、ユーザー管理、CSV、帳票、複数倉庫などは導入しない。実装対象は spec のMVP機能に限定する。
- **DRYと保守性**: PASS. 商品・在庫・履歴・検索・バリデーションは `src/domain` に集約し、UI側はドメインサービスを呼び出す。
- **型安全性とテスト可能性**: PASS. Product, Stock, StockMovement, DashboardSummary, SearchCriteria をTypeScript型として定義し、UIなしでテストできる純粋関数を中心にする。
- **在庫整合性**: PASS. SKU一意性、負数在庫禁止、成功した入庫/出庫のみ履歴作成、操作後在庫の記録をドメイン層で強制する。
- **UIと業務ロジックの分離**: PASS. UI、ドメイン/サービス、LocalStorage Repository を分け、保存方式の変更がUIや業務ルールに波及しにくい構造にする。

## Project Structure

### Documentation (this feature)

```text
specs/001-inventory-mvp/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── ui-contract.md
│   └── storage-contract.md
└── tasks.md             # Phase 2 output; not created by this plan
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── providers.tsx
│   ├── globals.css
│   ├── dashboard/
│   │   └── page.tsx
│   ├── products/
│   │   ├── page.tsx
│   │   ├── new/
│   │   │   └── page.tsx
│   │   └── [productId]/
│   │       └── edit/
│   │           └── page.tsx
│   └── inventory/
│       ├── page.tsx
│       ├── inflow/
│       │   └── page.tsx
│       ├── outflow/
│       │   └── page.tsx
│       └── history/
│           └── page.tsx
├── domain/
│   ├── models/
│   │   ├── product.ts
│   │   ├── stock.ts
│   │   ├── stockMovement.ts
│   │   └── dashboard.ts
│   ├── services/
│   │   ├── productService.ts
│   │   ├── inventoryService.ts
│   │   ├── dashboardService.ts
│   │   └── searchService.ts
│   └── validation/
│       ├── productValidation.ts
│       └── inventoryValidation.ts
├── storage/
│   ├── inventoryRepository.ts
│   ├── localStorageInventoryRepository.ts
│   └── storageSchema.ts
├── state/
│   ├── inventoryStore.tsx
│   └── inventoryActions.ts
├── ui/
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── DataTable.tsx
│   │   ├── FormField.tsx
│   │   ├── KpiCard.tsx
│   │   └── LowStockBadge.tsx
│   ├── layout/
│   │   └── AppShell.tsx
│   └── pages/
│       ├── DashboardView.tsx
│       ├── ProductListView.tsx
│       ├── ProductFormView.tsx
│       ├── InventoryListView.tsx
│       ├── StockInView.tsx
│       ├── StockOutView.tsx
│       └── StockHistoryView.tsx
├── test/
│   ├── fixtures/
│   └── testUtils.tsx

tailwind.config.ts
postcss.config.js
next.config.mjs
.npmrc
pnpm-lock.yaml

tests/
├── unit/
│   ├── domain/
│   └── storage/
├── integration/
│   └── inventory-flows.test.tsx
└── ui/
    └── pages/
```

**Structure Decision**: Next.js App Router 構成を採用する。`src/app` はルート定義と
アプリ全体のProvider境界、`src/domain` はUI非依存、`src/storage` はLocalStorage境界、
`src/state` はアプリ状態の調停、`src/ui` はReact表示部品と画面Viewのみを担当する。
Route Handlers と Server Actions はMVPでは作成しない。

## App Router Routing

- `/` -> `/dashboard` へ遷移、またはDashboardと同じ内容を表示する。
- `/dashboard` -> Dashboard
- `/products` -> Product List
- `/products/new` -> Product Registration
- `/products/[productId]/edit` -> Product Edit
- `/inventory` -> Inventory List
- `/inventory/inflow` -> Stock Inflow
- `/inventory/outflow` -> Stock Outflow
- `/inventory/history` -> Stock History

LocalStorageと状態管理に触れる画面View、Provider、フォーム、操作ボタンはClient Component
として実装する。`src/app/**/page.tsx` は必要に応じてClient Viewを呼び出す薄いルート
コンポーネントに留め、ドメインルールを持たない。

## Domain Model

- **Product**: 商品マスタ。SKU、商品名、カテゴリ、価格、保管場所、在庫単位、適正在庫数、任意項目を持つ。SKU一意性と登録/編集バリデーションの中心。
- **Stock**: 商品ごとの現在数量。適正在庫数は持たず、Productの適正在庫数と組み合わせて低在庫判定する。
- **StockMovement**: 成功した入庫/出庫の履歴。商品ID、操作種別、数量、操作後在庫、日時、備考を保持する。
- **DashboardSummary**: Product, Stock, StockMovement から導出する表示用集計。永続化しない。
- **SearchCriteria**: SKU、商品名、カテゴリの部分一致検索条件。

## LocalStorage Design

- Storage key: `inventory-mvp:v1`
- 保存単位: 1つのJSONスナップショット。
- 形式: `{ schemaVersion, products, stocks, stockMovements }`
- 書き込みタイミング: 商品登録/編集/削除、入庫成功、出庫成功のドメイン操作完了後。
- 読み込みタイミング: アプリ初期化時に1回読み込み、以降は状態更新時に同期保存する。
- 失敗時: JSON parse失敗やschema不一致は空状態へフォールバックし、UIで初期状態として扱う。破損データの自動修復はMVP範囲外。
- ID方針: ブラウザ内生成の安定IDを使用する。SKUは業務上の一意キー、内部参照はIDで行う。

## State Management

React Context + `useReducer` を採用する。外部状態管理ライブラリはMVPでは導入しない。
Providerは `src/app/providers.tsx` に置き、`"use client"` 境界内でLocalStorageから初期化する。

- `InventoryState`: products, stocks, stockMovements, active filters/form state を保持する。
- `inventoryActions`: 登録、編集、削除、入庫、出庫、検索条件更新、初期化を表す。
- Reducer はUIイベントを状態遷移へ変換するが、在庫計算や検証はドメインサービスに委譲する。
- 派生データは selector 関数で算出する。低在庫商品、ダッシュボード集計、検索結果は永続化しない。

## UI/Domain Separation

- UI層はReactコンポーネントとして、フォーム入力、表示、クリックイベント、バリデーション結果の表示だけを担当する。
- ドメイン層はSKU一意性、必須項目、価格/数量/適正在庫数の数値検証、負数在庫禁止、履歴作成可否を担当する。
- Storage層はスナップショットの読み書きとschema変換だけを担当し、業務判断を持たない。
- Gemini Canvas と整合する画面はApp Routerの各route配下の `page.tsx` と、`src/ui/pages/*View.tsx` に分割する。表示文言や配置、Tailwind CSSによる見た目はUI層で調整し、業務ルールはドメイン層に置く。
- Next.js Server ComponentsにはLocalStorageアクセスや在庫業務ルールを置かない。LocalStorageはClient Component境界内のRepositoryからのみ利用する。

## Testing Strategy

- **Unit tests**: Product validation, SKU uniqueness, search, low-stock判定、入庫/出庫計算、履歴作成、商品削除可否。
- **Storage tests**: LocalStorage repository の読み書き、空状態、破損JSON、schemaVersion不一致。
- **Integration tests**: 商品登録後に在庫0で表示、入庫後に現在在庫と履歴が更新、出庫超過が拒否され履歴が増えない、編集後も履歴追跡できる。
- **UI tests**: 主要画面がGemini Canvasの表示項目を満たすこと、拒否理由が表示されること、検索結果なしの空状態。
- **Manual/E2E validation**: quickstart の主要フローを実行し、LocalStorage永続化とダッシュボード集計を確認する。

## Phase 0 Research

See [research.md](./research.md).

## Phase 1 Design Artifacts

- [data-model.md](./data-model.md)
- [contracts/ui-contract.md](./contracts/ui-contract.md)
- [contracts/storage-contract.md](./contracts/storage-contract.md)
- [quickstart.md](./quickstart.md)

## Post-Design Constitution Check

- **MVPのシンプルさ**: PASS. 設計成果物はNext.js App Routerフロントエンド、LocalStorage、MVP機能に限定している。
- **DRYと保守性**: PASS. バリデーション、在庫計算、検索、ダッシュボード集計の配置を `src/domain` に明記した。
- **型安全性とテスト可能性**: PASS. データモデルとテスト方針でUI非依存のドメインテストを明確化した。
- **在庫整合性**: PASS. 負数在庫禁止、SKU一意性、履歴追跡性、拒否時に履歴を作らないルールを設計に含めた。
- **UIと業務ロジックの分離**: PASS. UI/Domain/Storage/State の責務境界を明記した。

## Complexity Tracking

No constitution violations.
