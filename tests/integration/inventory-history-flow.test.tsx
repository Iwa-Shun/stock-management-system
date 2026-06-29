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
import { InventoryListView } from '@/ui/pages/InventoryListView';
import { StockHistoryView } from '@/ui/pages/StockHistoryView';

describe('inventory and history views', () => {
  it('shows inventory fields, low stock state, and stock movements newest first', async () => {
    seedInventory();

    renderWithInventory(
      <div className="space-y-8">
        <InventoryListView />
        <StockHistoryView />
      </div>,
    );

    const inventorySection = getSectionByHeading('在庫一覧');
    expect(
      await within(inventorySection).findByRole('cell', { name: 'LOW-001' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: 'コピー用紙' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '事務用品' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: 'A-01' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '箱' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '4' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '10' }),
    ).toBeInTheDocument();
    expect(within(inventorySection).getByText('低在庫')).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '適正商品' }),
    ).toBeInTheDocument();
    expect(within(inventorySection).getByText('適正')).toBeInTheDocument();

    const historySection = getSectionByHeading('在庫履歴');
    expect(
      within(historySection).getByRole('columnheader', { name: '日時' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('columnheader', { name: '商品' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('columnheader', { name: 'SKU' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('columnheader', { name: '操作種別' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('columnheader', { name: '数量' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('columnheader', { name: '操作後在庫' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('columnheader', { name: '備考' }),
    ).toBeInTheDocument();

    const rows = within(historySection).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(
      within(rows[1]).getByRole('cell', { name: 'コピー用紙' }),
    ).toBeInTheDocument();
    expect(
      within(rows[1]).getByRole('cell', { name: 'LOW-001' }),
    ).toBeInTheDocument();
    expect(
      within(rows[1]).getByRole('cell', { name: '出庫' }),
    ).toBeInTheDocument();
    expect(
      within(rows[1]).getByRole('cell', { name: '3' }),
    ).toBeInTheDocument();
    expect(
      within(rows[1]).getByRole('cell', { name: '4' }),
    ).toBeInTheDocument();
    expect(
      within(rows[1]).getByRole('cell', { name: '出荷対応' }),
    ).toBeInTheDocument();
    expect(
      within(rows[2]).getByRole('cell', { name: '入庫' }),
    ).toBeInTheDocument();
    expect(
      within(rows[2]).getByRole('cell', { name: '初回入庫' }),
    ).toBeInTheDocument();
  });

  it('shows empty states for inventory and history', async () => {
    window.localStorage.clear();

    renderWithInventory(
      <div className="space-y-8">
        <InventoryListView />
        <StockHistoryView />
      </div>,
    );

    expect(
      await screen.findByText('在庫管理対象の商品はありません'),
    ).toBeInTheDocument();
    expect(screen.getByText('在庫履歴はありません')).toBeInTheDocument();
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
  const normalStockProduct = createProductFixture({
    id: 'product-normal',
    sku: 'OK-001',
    name: '適正商品',
    category: '資材',
    storageLocation: 'B-01',
    unit: '個',
    optimalStockQuantity: 5,
  });

  window.localStorage.clear();
  window.localStorage.setItem(
    INVENTORY_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      products: [lowStockProduct, normalStockProduct],
      stocks: [
        createStockFixture({
          productId: lowStockProduct.id,
          currentQuantity: 4,
        }),
        createStockFixture({
          productId: normalStockProduct.id,
          currentQuantity: 5,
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
        createStockMovementFixture({
          id: 'movement-outflow',
          productId: lowStockProduct.id,
          skuSnapshot: lowStockProduct.sku,
          productNameSnapshot: lowStockProduct.name,
          type: 'outflow',
          quantity: 3,
          resultingQuantity: 4,
          notes: '出荷対応',
          occurredAt: '2026-06-25T12:00:00.000Z',
        }),
      ],
    }),
  );
}
