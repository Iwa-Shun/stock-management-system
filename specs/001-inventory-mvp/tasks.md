# Tasks: 在庫管理システムMVP

**Input**: `specs/001-inventory-mvp/` の設計ドキュメント

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [contracts/](./contracts/)

**Tech Stack**: Next.js App Router, TypeScript, Tailwind CSS, LocalStorage, no backend, no authentication/authorization

**Tests**: 必須。在庫ルール、バリデーション、永続化、User Storyの受け入れ条件に対するドメイン、ストレージ、統合、UIテストを含める。

**Organization**: タスクはUser Storyごとにグルーピングし、段階的に実装できる順序で並べる。各タスクは1PRレベルの粒度とする。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 依存関係を満たした後に並列実行できる
- **[Story]**: User Storyフェーズのタスクにのみ付与するラベル
- すべてのタスクに具体的なファイルパスを含める

---

## Phase 1: セットアップ（共通基盤）

**Purpose**: Next.js App Router + TypeScript + Tailwind CSS のプロジェクト骨格とテスト基盤を作成する。

- [x] T001 `package.json`, `next.config.mjs`, `tsconfig.json`, `.eslintrc.json`, `.prettierrc`, `.prettierignore`, `tailwind.config.ts`, `postcss.config.js`, `.npmrc`, `pnpm-lock.yaml` にNext.js App Router、pnpm、Prettierのプロジェクト設定を作成する
- [x] T002 `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/providers.tsx`, `src/app/globals.css` に基本のApp RouterシェルとTailwindエントリを作成する
- [x] T003 [P] `vitest.config.ts`, `src/test/testUtils.tsx`, `tests/unit/.gitkeep`, `tests/integration/.gitkeep`, `tests/ui/.gitkeep` に単体/UIテスト基盤を設定する
- [x] T004 [P] `src/ui/components/Button.tsx`, `src/ui/components/FormField.tsx`, `src/ui/components/DataTable.tsx`, `src/ui/components/KpiCard.tsx`, `src/ui/components/LowStockBadge.tsx` に共通Tailwind UIプリミティブを追加する
- [x] T005 [P] `src/ui/layout/AppShell.tsx` に共通アプリケーションレイアウトコンポーネントを追加する

**Checkpoint**: プロジェクトを起動でき、空のシェルを描画でき、テストコマンドを実行できる。

---

## Phase 2: 基礎実装（ブロッキング前提）

**Purpose**: すべてのUser Storyが必要とする共通のドメイン、ストレージ、状態管理基盤を構築する。

**Critical**: このフェーズが完了するまで、User Storyの実装を開始してはならない。

- [x] T006 [P] `src/domain/models/product.ts`, `src/domain/models/stock.ts`, `src/domain/models/stockMovement.ts`, `src/domain/models/dashboard.ts` にProduct、Stock、StockMovement、DashboardSummary、SearchCriteriaの型を定義する
- [x] T007 [P] `src/test/fixtures/inventoryFixtures.ts` に商品、在庫、在庫移動の共通テストフィクスチャを追加する
- [x] T008 [P] `tests/unit/domain/validation.test.ts` に商品項目、SKU正規化、在庫数量、適正在庫数(0許可・負数禁止・整数のみ)のドメインバリデーションテスト
- [x] T009 `src/domain/validation/productValidation.ts`, `src/domain/validation/inventoryValidation.ts` に商品と在庫のバリデーションヘルパーを実装する
- [x] T010 [P] `tests/unit/storage/localStorageInventoryRepository.test.ts` に空データ、不正データ、未対応schema、読み込み、保存、クリアのLocalStorageストレージ契約テストを追加する
- [x] T011 `src/storage/storageSchema.ts`, `src/storage/inventoryRepository.ts`, `src/storage/localStorageInventoryRepository.ts` にストレージスキーマとRepository境界を実装する
- [x] T012 `src/state/inventoryActions.ts`, `src/state/inventoryStore.tsx`, `src/app/providers.tsx` にReact Context + useReducer ベースの在庫状態管理として、reducer、actions、selectors、client Provider連携を追加する
- [x] T013 `src/app/dashboard/page.tsx`, `src/app/products/page.tsx`, `src/app/products/new/page.tsx`, `src/app/products/[productId]/edit/page.tsx`, `src/app/inventory/page.tsx`, `src/app/inventory/inflow/page.tsx`, `src/app/inventory/outflow/page.tsx`, `src/app/inventory/history/page.tsx` にAppShellへ接続したApp Routerページのプレースホルダーを追加する

**Checkpoint**: ドメイン型、バリデーション、ストレージ、状態管理、ルート骨格、共通UIが利用可能になっている。

---

## Phase 3: User Story 1 - 商品を登録して在庫管理対象にする (Priority: P1) MVP

**Goal**: 利用者が必須項目を入力して商品を登録でき、商品一覧と在庫一覧に表示され、初期在庫が0として扱われる。

**Independent Test**: 有効な商品を登録し、商品一覧と在庫一覧に表示されること、重複SKUまたは必須項目不足が拒否されることを確認する。

**Dependencies**: Phase 1、Phase 2

### Tests for User Story 1

- [x] T014 [P] [US1] `tests/unit/domain/productRegistration.test.ts` に登録成功、重複SKU拒否、必須項目不足、在庫単位制限、初期在庫作成の商品登録ドメインテストを追加する
- [x] T015 [P] [US1] `tests/integration/product-registration-flow.test.tsx` に `/products/new` で商品を作成し、現在在庫0を表示する商品登録UI/統合テストを追加する

### Implementation for User Story 1

- [x] T016 [US1] `src/domain/services/productService.ts` に在庫作成を含む商品登録サービスを実装する
- [x] T017 [US1] `src/ui/pages/ProductFormView.tsx` に共通ProductFormViewを作成し、create modeで利用する
- [x] T018 [US1] `src/app/products/new/page.tsx` で新規作成ルートをProductFormViewへ接続する
- [x] T019 [US1] `src/ui/pages/ProductListView.tsx` に登録済み商品項目を表示する最小の商品一覧Viewを実装する
- [x] T020 [US1] `src/ui/pages/InventoryListView.tsx` に商品項目と現在在庫0を表示する最小の在庫一覧Viewを実装する
- [x] T021 [US1] `src/app/products/page.tsx`, `src/app/inventory/page.tsx` で商品一覧と在庫一覧ルートを接続する

**Checkpoint**: US1が動作し、独立してテストできる。

---

## Phase 4: User Story 2 - 商品情報を確認・検索・編集する (Priority: P1)

**Goal**: 利用者が商品を一覧で確認し、SKU/商品名/カテゴリで検索し、商品情報を編集でき、在庫移動履歴がない商品のみ削除できる。

**Independent Test**: 複数商品を登録し、各検索条件で検索し、商品を編集し、履歴がない商品を削除し、履歴がある商品の削除が拒否されることを確認する。

**Dependencies**: Phase 1、Phase 2、登録済み商品と商品フォーム再利用のためのUS1

### Tests for User Story 2

- [x] T022 [P] [US2] `tests/unit/domain/productManagement.test.ts` に検索、編集、削除ルールのドメインテストを追加する
- [x] T023 [P] [US2] `tests/integration/product-management-flow.test.tsx` に `/products` と `/products/[productId]/edit` の商品一覧・編集UI/統合テストを追加する

### Implementation for User Story 2

- [x] T024 [US2] `src/domain/services/searchService.ts`, `src/domain/services/productService.ts` に検索サービスと商品編集/削除操作を実装する
- [x] T025 [US2] `src/ui/pages/ProductListView.tsx` に検索コントロール、検索結果なし状態、編集リンク、削除アクションを追加する
- [x] T026 [US2] `src/ui/pages/ProductFormView.tsx` を編集モードとバリデーションフィードバックに対応させる
- [x] T027 [US2] `src/app/products/[productId]/edit/page.tsx` で編集ルートとproductId検索を接続する
- [x] T028 [US2] `src/state/inventoryStore.tsx` で商品編集と削除がLocalStorage連携済み状態を更新するようにする

**Checkpoint**: US2が動作し、独立してテストできる。

---

## Phase 5: User Story 3 - 入庫により在庫を増やす (Priority: P1)

**Goal**: 利用者が登録済み商品を選択し、正の入庫数量と任意の備考を入力して在庫を増やし、入庫履歴を作成できる。

**Independent Test**: 在庫0の商品に数量10を入庫し、現在在庫が10になり、入庫履歴が1件作成されることを確認する。

**Dependencies**: Phase 1、Phase 2、登録済み商品のためのUS1

### Tests for User Story 3

- [x] T029 [P] [US3] `tests/unit/domain/stockInflow.test.ts` に正の数量、0/負数拒否、在庫増加、履歴作成の入庫ドメインテストを追加する
- [x] T030 [P] [US3] `tests/integration/stock-inflow-flow.test.tsx` に `/inventory/inflow` で在庫を増やし履歴を永続化する入庫UI/統合テストを追加する

### Implementation for User Story 3

- [x] T031 [US3] `src/domain/services/inventoryService.ts` に入庫サービスと履歴作成を実装する
- [x] T032 [US3] `src/ui/pages/StockInView.tsx` に商品セレクト、数量入力、備考入力、バリデーション、送信フローを実装する
- [x] T033 [US3] `src/app/inventory/inflow/page.tsx` で入庫ルートをStockInViewへ接続する
- [x] T034 [US3] `src/state/inventoryActions.ts`, `src/state/inventoryStore.tsx` に入庫actionをreducerとLocalStorage永続化へ統合する

**Checkpoint**: US3が動作し、独立してテストできる。

---

## Phase 6: User Story 4 - 出庫により在庫を減らす (Priority: P1)

**Goal**: 利用者が登録済み商品を選択し、正の出庫数量と任意の備考を入力して在庫を減らし、在庫超過出庫を拒否し、成功時のみ出庫履歴を作成できる。

**Independent Test**: 在庫10から数量3を出庫して在庫7と履歴を確認し、在庫5から数量6の出庫を試して拒否、在庫変更なし、履歴追加なしを確認する。

**Dependencies**: Phase 1、Phase 2、登録済み商品のためのUS1、履歴処理再利用のためUS3を推奨

### Tests for User Story 4

- [x] T035 [P] [US4] `tests/unit/domain/stockOutflow.test.ts` に正の数量、0/負数拒否、在庫減少、在庫超過拒否、拒否時に履歴を作成しない出庫ドメインテストを追加する
- [x] T036 [P] [US4] `tests/integration/stock-outflow-flow.test.tsx` に `/inventory/outflow` の成功と在庫超過拒否の出庫UI/統合テストを追加する

### Implementation for User Story 4

- [x] T037 [US4] `src/domain/services/inventoryService.ts` に出庫バリデーションと履歴作成を追加する
- [x] T038 [US4] `src/ui/pages/StockOutView.tsx` に商品セレクト、数量入力、備考入力、在庫超過フィードバック、送信フローを実装する
- [x] T039 [US4] `src/app/inventory/outflow/page.tsx` で出庫ルートをStockOutViewへ接続する
- [x] T040 [US4] `src/state/inventoryActions.ts`, `src/state/inventoryStore.tsx` に出庫actionをreducerとLocalStorage永続化へ統合する

**Checkpoint**: US4が動作し、独立してテストできる。

---

## Phase 7: User Story 5 - 在庫状況と履歴を確認する (Priority: P2)

**Goal**: 利用者が現在の在庫状況を確認し、日時、SKU、商品名、操作種別、数量、操作後在庫、備考を含む在庫移動履歴を追跡できる。

**Independent Test**: 複数回の入庫/出庫を行い、在庫一覧の現在在庫と在庫履歴の操作後在庫が整合し、新しい順で表示されることを確認する。

**Dependencies**: Phase 1、Phase 2、商品のためのUS1、履歴データのためのUS3/US4

### Tests for User Story 5

- [x] T041 [P] [US5] `tests/unit/domain/inventoryProjection.test.ts` に在庫投影と履歴並び順のテストを追加する
- [x] T042 [P] [US5] `tests/integration/inventory-history-flow.test.tsx` に `/inventory` と `/inventory/history` の在庫・履歴UI/統合テストを追加する

### Implementation for User Story 5

- [x] T043 [US5] `src/domain/services/inventoryService.ts` に現在在庫、適正在庫、低在庫フラグ、在庫移動履歴の並び順を含む在庫投影ロジックを実装する
- [x] T044 [US5] `src/ui/pages/InventoryListView.tsx` にSKU、商品名、カテゴリ、保管場所、単位、現在数量、適正在庫数、低在庫表示、入出庫アクションを含む在庫一覧Viewを完成させる
- [x] T045 [US5] `src/ui/pages/StockHistoryView.tsx` に在庫移動カラム、新しい順の表示、空状態を含む在庫履歴Viewを実装する
- [x] T046 [US5] `src/app/inventory/history/page.tsx` で履歴ルートをStockHistoryViewへ接続する

**Checkpoint**: US5が動作し、独立してテストできる。

---

## Phase 8: User Story 6 - ダッシュボードで全体状況を把握する (Priority: P2)

**Goal**: 利用者が総商品数、総在庫数、低在庫商品数、低在庫商品、最近の入出庫履歴を確認できる。

**Independent Test**: 商品登録と入庫/出庫を行った後、ダッシュボードの集計値と最近の履歴が保存済みデータと一致することを確認する。

**Dependencies**: Phase 1、Phase 2、商品のためのUS1、履歴データのためのUS3/US4、在庫投影のためのUS5

### Tests for User Story 6

- [x] T047 [P] [US6] `tests/unit/domain/dashboardSummary.test.ts` に総数、低在庫商品数、低在庫商品、最近の履歴のダッシュボード集計テストを追加する
- [x] T048 [P] [US6] `tests/integration/dashboard-flow.test.tsx` に `/dashboard` が永続化済み状態から集計を表示するダッシュボードUI/統合テストを追加する

### Implementation for User Story 6

- [x] T049 [US6] `src/domain/services/dashboardService.ts` に総数、低在庫商品、最近の履歴を導出するダッシュボード集計サービスを実装する
- [x] T050 [US6] `src/ui/pages/DashboardView.tsx` にKPIカード、低在庫商品リスト、最近の履歴、空状態を含むDashboardViewを実装する
- [x] T051 [US6] `src/app/dashboard/page.tsx`, `src/app/page.tsx` でダッシュボードルートとルートページの挙動を接続する

**Checkpoint**: US6が動作し、独立してテストできる。

---

## Phase 9: 仕上げと横断検証

**Purpose**: MVP範囲外の機能を追加せずに、MVPの完成度を検証する。

- [x] T052 [P] `tests/ui/pages/gemini-canvas-alignment.test.tsx` に画面項目・画面遷移・表示列がui-contract.md と一致することを検証する
- [x] T053 [P] `tests/integration/local-storage-persistence.test.tsx` にLocalStorageのリロード後永続化の統合カバレッジを追加する
- [x] T054 手動検証シナリオを実行し、結果を `specs/001-inventory-mvp/quickstart.md` に記録する
- [x] T055 pnpmでlint・test・buildを実行し、発見された不具合を修正する

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 Setup**: 依存関係なし。
- **Phase 2 Foundational**: Phase 1に依存する。すべてのUser Storyをブロックする。
- **Phase 3 US1**: Phase 2に依存する。
- **Phase 4 US2**: Phase 2に依存し、US1の商品フォーム/一覧基盤を利用する。
- **Phase 5 US3**: Phase 2とUS1で登録された商品に依存する。
- **Phase 6 US4**: Phase 2とUS1で登録された商品に依存する。利用可能であればUS3の履歴作成パターンを再利用する。
- **Phase 7 US5**: US1に加え、US3/US4の在庫移動データに依存する。
- **Phase 8 US6**: US1に加え、US3/US4の在庫移動データとUS5の在庫投影に依存する。
- **Phase 9 Polish**: 選択したUser Storyの完了に依存する。MVP全体の検証はUS1〜US6に依存する。

### User Story Dependencies

- **US1 (P1)**: 最初に独立した価値を提供するMVPスライス。基盤完了後は他Storyへの依存なし。
- **US2 (P1)**: 基盤完了後に開始できるが、商品フォーム/一覧を再利用するためUS1後が最も効率的。
- **US3 (P1)**: 登録済み商品が必要なためUS1後に開始できる。
- **US4 (P1)**: US1後に開始できる。US3の履歴作成パターンを利用できる。
- **US5 (P2)**: 十分な検証にはUS3/US4の在庫移動データが必要。
- **US6 (P2)**: 商品、在庫、在庫移動、低在庫投影が必要。

### Testing Order Within Each Story

1. ドメインテストとUI/統合テストを先に作成する。
2. ドメインサービスの振る舞いを実装する。
3. React Viewコンポーネントを実装する。
4. App Routerページを接続する。
5. 必要に応じてreducer/state/persistenceを統合する。
6. Story固有のテストと手動の独立検証を実行する。

---

## Parallel Opportunities

- T001/T002の方針を理解した後、T003、T004、T005は並列実行できる。
- Foundation中、T006、T007、T008、T010は並列実行できる。
- 各Story内では、[P]付きのテストタスクを実装タスクより前に並列実行できる。
- US1が商品作成と基盤ルートを提供した後、US2、US3、US4は並列開発できる。
- US3/US4の在庫移動データが存在した後、US5とUS6は並列開発できる。ただし共有する `inventoryService.ts` とselectorsには注意する。

## Parallel Example: User Story 1

```text
Task: "T014 [US1] `tests/unit/domain/productRegistration.test.ts` に商品登録ドメインテストを追加する"
Task: "T015 [US1] `tests/integration/product-registration-flow.test.tsx` に商品登録UI/統合テストを追加する"
```

## Parallel Example: User Story 3

```text
Task: "T029 [US3] `tests/unit/domain/stockInflow.test.ts` に入庫ドメインテストを追加する"
Task: "T030 [US3] `tests/integration/stock-inflow-flow.test.tsx` に入庫UI/統合テストを追加する"
```

---

## Implementation Strategy

### MVP First

1. Phase 1とPhase 2を完了する。
2. US1: 商品登録。
3. US2: 商品検索・編集・削除。
4. US3: 入庫。
5. US4: 出庫。
6. US5: 在庫一覧・履歴確認。
7. US6: ダッシュボード。

### Incremental Delivery

1. Setup + foundation。
2. US1: 商品登録と初期在庫0。
3. US2: 商品検索/編集/削除。
4. US3: 入庫。
5. US4: 出庫と在庫超過拒否。
6. US5: 在庫一覧と履歴確認。
7. US6: ダッシュボード。

### MVP Scope Boundary

認証、認可、バックエンドAPI、database、Server Actions、Route Handlers、CSV import/export、帳票、バーコード連携、複数倉庫、監査ログ、高度なダッシュボードグラフ、ユーザー管理を追加しない。

---

## Format Validation

- すべてのタスク行は `- [ ] T### ...` のチェックリスト形式を使用する。
- User Storyタスクには `[US#]` ラベルを含める。
- 並列実行可能なタスクには `[P]` を含める。
- 各タスクには少なくとも1つの具体的なファイルパスを含める。
