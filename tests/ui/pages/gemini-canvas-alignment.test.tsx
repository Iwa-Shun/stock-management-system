import React from 'react';
import { describe, expect, it } from 'vitest';

import { InventoryProvider } from '@/state/inventoryStore';
import { INVENTORY_STORAGE_KEY } from '@/storage/storageSchema';
import {
  createProductFixture,
  createStockFixture,
  createStockMovementFixture,
} from '@/test/fixtures/inventoryFixtures';
import { render, screen, within } from '@/test/testUtils';
import { DashboardView } from '@/ui/pages/DashboardView';
import { InventoryListView } from '@/ui/pages/InventoryListView';
import { ProductFormView } from '@/ui/pages/ProductFormView';
import { ProductListView } from '@/ui/pages/ProductListView';
import { StockHistoryView } from '@/ui/pages/StockHistoryView';
import { StockInView } from '@/ui/pages/StockInView';
import { StockOutView } from '@/ui/pages/StockOutView';

describe('Gemini Canvas and UI contract alignment', () => {
  it('renders the dashboard summary, low stock list, and recent movements', async () => {
    seedInventory();

    renderWithInventory(<DashboardView />);

    expect(
      await screen.findByRole('heading', { name: 'ダッシュボード' }),
    ).toBeInTheDocument();
    expect(screen.getByText('総商品数')).toBeInTheDocument();
    expect(screen.getByText('総在庫数')).toBeInTheDocument();
    expect(screen.getByText('低在庫商品数')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '低在庫商品' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '最新の入出庫履歴' }),
    ).toBeInTheDocument();
  });

  it('renders product list, search controls, and product create/edit forms', async () => {
    seedInventory();

    const { unmount } = renderWithInventory(
      <div className="space-y-8">
        <ProductListView />
        <ProductFormView mode="create" />
      </div>,
    );

    const productListSection = getSectionByHeading('商品一覧');
    expect(
      await within(productListSection).findByLabelText('SKU検索'),
    ).toBeInTheDocument();
    expect(
      within(productListSection).getByLabelText('商品名検索'),
    ).toBeInTheDocument();
    expect(
      within(productListSection).getByLabelText('カテゴリ検索'),
    ).toBeInTheDocument();
    for (const header of [
      'SKU',
      '商品名',
      'カテゴリ',
      '仕入価格',
      '販売価格',
      '単位',
      '操作',
    ]) {
      expect(
        within(productListSection).getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }
    expect(
      within(productListSection).getByRole('link', { name: '新規登録' }),
    ).toBeInTheDocument();
    expect(
      within(productListSection).getAllByRole('link', { name: '編集' }).length,
    ).toBeGreaterThan(0);

    assertProductFormFields(
      within(screen.getByRole('form', { name: '商品登録フォーム' })),
    );

    unmount();
    seedInventory();

    renderWithInventory(
      <ProductFormView mode="edit" productId="product-low" />,
    );
    assertProductFormFields(
      within(screen.getByRole('form', { name: '商品編集フォーム' })),
    );
  });

  it('renders inventory list, stock operation forms, and stock history columns', async () => {
    seedInventory();

    renderWithInventory(
      <div className="space-y-8">
        <InventoryListView />
        <StockInView />
        <StockOutView />
        <StockHistoryView />
      </div>,
    );

    const inventorySection = getSectionByHeading('在庫一覧');
    for (const header of [
      'SKU',
      '商品名',
      'カテゴリ',
      '保管場所',
      '単位',
      '現在数量',
      '適正在庫数',
      '状態',
      '操作',
    ]) {
      expect(
        within(inventorySection).getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }
    expect(within(inventorySection).getByText('低在庫')).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('link', { name: '入庫' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('link', { name: '出庫' }),
    ).toBeInTheDocument();

    const stockInForm = within(
      screen.getByRole('form', { name: '入庫フォーム' }),
    );
    expect(stockInForm.getByLabelText(/^商品/)).toBeInTheDocument();
    expect(stockInForm.getByLabelText(/^数量/)).toBeInTheDocument();
    expect(stockInForm.getByLabelText(/^備考/)).toBeInTheDocument();

    const stockOutForm = within(
      screen.getByRole('form', { name: '出庫フォーム' }),
    );
    expect(stockOutForm.getByLabelText(/^商品/)).toBeInTheDocument();
    expect(stockOutForm.getByLabelText(/^数量/)).toBeInTheDocument();
    expect(stockOutForm.getByLabelText(/^備考/)).toBeInTheDocument();

    const historySection = getSectionByHeading('在庫履歴');
    for (const header of [
      '日時',
      '商品',
      'SKU',
      '操作種別',
      '数量',
      '操作後在庫',
      '備考',
    ]) {
      expect(
        within(historySection).getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }
  });
});

function renderWithInventory(ui: React.ReactElement) {
  return render(<InventoryProvider>{ui}</InventoryProvider>);
}

function getSectionByHeading(name: string): HTMLElement {
  const section = screen.getByRole('heading', { name }).closest('section');
  expect(section).not.toBeNull();
  return section as HTMLElement;
}

function assertProductFormFields(form: ReturnType<typeof within>) {
  for (const label of [
    /^SKU/,
    /^商品名/,
    /^カテゴリ/,
    /^仕入価格/,
    /^販売価格/,
    /^保管場所/,
    /^在庫単位/,
    /^適正在庫数/,
    /^備考/,
    /^JANコード/,
  ]) {
    expect(form.getByLabelText(label)).toBeInTheDocument();
  }
}

function seedInventory() {
  const lowStockProduct = createProductFixture({
    id: 'product-low',
    sku: 'LOW-001',
    name: 'コピー用紙',
    category: '事務用品',
    storageLocation: 'A-01',
    unit: '箱',
    optimalStockQuantity: 10,
  });

  window.localStorage.clear();
  window.localStorage.setItem(
    INVENTORY_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      products: [lowStockProduct],
      stocks: [
        createStockFixture({
          productId: lowStockProduct.id,
          currentQuantity: 4,
        }),
      ],
      stockMovements: [
        createStockMovementFixture({
          id: 'movement-inflow',
          productId: lowStockProduct.id,
          skuSnapshot: lowStockProduct.sku,
          productNameSnapshot: lowStockProduct.name,
          type: 'inflow',
          quantity: 7,
          resultingQuantity: 7,
          notes: '初回入庫',
          occurredAt: '2026-06-25T09:00:00.000Z',
        }),
      ],
    }),
  );
}
