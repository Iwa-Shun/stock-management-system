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

describe('dashboard flow', () => {
  it('shows summary, low stock products, and recent movements from persisted inventory state', async () => {
    seedInventory();

    renderWithInventory(<DashboardView />);

    expect(await screen.findByText('総商品数')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('総在庫数')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByText('低在庫商品数')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();

    const lowStockSection = getSectionByHeading('低在庫商品');
    expect(
      within(lowStockSection).getByRole('cell', { name: 'LOW-001' }),
    ).toBeInTheDocument();
    expect(
      within(lowStockSection).getByRole('cell', { name: 'コピー用紙' }),
    ).toBeInTheDocument();
    expect(
      within(lowStockSection).getByRole('cell', { name: '4' }),
    ).toBeInTheDocument();
    expect(
      within(lowStockSection).getByRole('cell', { name: '10' }),
    ).toBeInTheDocument();

    const recentSection = getSectionByHeading('最新の入出庫履歴');
    const rows = within(recentSection).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(
      within(rows[1]).getByRole('cell', { name: '出庫' }),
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

  it('shows dashboard empty states when inventory is empty', async () => {
    window.localStorage.clear();

    renderWithInventory(<DashboardView />);

    expect(await screen.findByText('総商品数')).toBeInTheDocument();
    expect(screen.getAllByText('0')).toHaveLength(3);
    expect(screen.getByText('低在庫商品はありません')).toBeInTheDocument();
    expect(screen.getByText('入出庫履歴はありません')).toBeInTheDocument();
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
    optimalStockQuantity: 10,
  });
  const normalStockProduct = createProductFixture({
    id: 'product-normal',
    sku: 'OK-001',
    name: '適正商品',
    category: '資材',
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
