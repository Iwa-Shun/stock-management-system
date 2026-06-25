import React from 'react';
import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';

import { InventoryProvider } from '@/state/inventoryStore';
import { INVENTORY_STORAGE_KEY } from '@/storage/storageSchema';
import {
  createProductFixture,
  createStockFixture,
} from '@/test/fixtures/inventoryFixtures';
import { render, screen, waitFor, within } from '@/test/testUtils';
import { InventoryListView } from '@/ui/pages/InventoryListView';
import { StockHistoryView } from '@/ui/pages/StockHistoryView';
import { StockOutView } from '@/ui/pages/StockOutView';

describe('stock outflow flow', () => {
  it('decreases stock and persists an outflow movement from /inventory/outflow', async () => {
    const user = userEvent.setup();
    const product = createProductFixture({
      id: 'product-outflow',
      sku: 'OUT-001',
      name: '出庫対象商品',
      category: '資材',
      optimalStockQuantity: 20,
    });
    seedInventory(product.id, product, 10);

    renderWithInventory(
      <div className="space-y-8">
        <StockOutView />
        <InventoryListView />
        <StockHistoryView />
      </div>,
    );

    expect(
      await screen.findByRole('cell', { name: 'OUT-001' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '10' })).toBeInTheDocument();

    const form = within(screen.getByRole('form', { name: '出庫フォーム' }));
    await user.selectOptions(form.getByLabelText(/^商品/), product.id);
    await user.type(form.getByLabelText(/^数量/), '3');
    await user.type(form.getByLabelText(/^備考/), '出荷対応');
    await user.click(screen.getByRole('button', { name: '出庫する' }));

    expect(await screen.findByText('出庫を記録しました')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: '7' })).toHaveLength(2);
    expect(
      screen.getAllByRole('cell', { name: 'product-outflow' }),
    ).toHaveLength(1);
    expect(screen.getAllByRole('cell', { name: 'OUT-001' })).toHaveLength(2);
    expect(screen.getByRole('cell', { name: '出庫' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '3' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '出荷対応' })).toBeInTheDocument();

    await waitFor(() => {
      const persisted = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
      expect(persisted).toContain('"currentQuantity":7');
      expect(persisted).toContain('"type":"outflow"');
      expect(persisted).toContain('"quantity":3');
      expect(persisted).toContain('"resultingQuantity":7');
      expect(persisted).toContain('出荷対応');
    });
  });

  it('rejects invalid and over-stock quantities without changing stock or movements', async () => {
    const user = userEvent.setup();
    const product = createProductFixture({
      id: 'product-outflow',
      sku: 'OUT-001',
      name: '出庫対象商品',
    });
    seedInventory(product.id, product, 5);

    renderWithInventory(
      <div className="space-y-8">
        <StockOutView />
        <InventoryListView />
        <StockHistoryView />
      </div>,
    );

    const form = within(
      await screen.findByRole('form', { name: '出庫フォーム' }),
    );
    await user.selectOptions(form.getByLabelText(/^商品/), product.id);

    await user.click(screen.getByRole('button', { name: '出庫する' }));
    expect(
      await screen.findByText('数量は1以上の整数です'),
    ).toBeInTheDocument();

    await user.type(form.getByLabelText(/^数量/), '0');
    await user.click(screen.getByRole('button', { name: '出庫する' }));
    expect(
      await screen.findByText('数量は1以上の整数です'),
    ).toBeInTheDocument();

    await user.clear(form.getByLabelText(/^数量/));
    await user.type(form.getByLabelText(/^数量/), '-1');
    await user.click(screen.getByRole('button', { name: '出庫する' }));
    expect(
      await screen.findByText('数量は1以上の整数です'),
    ).toBeInTheDocument();

    await user.clear(form.getByLabelText(/^数量/));
    await user.type(form.getByLabelText(/^数量/), '6');
    await user.click(screen.getByRole('button', { name: '出庫する' }));
    expect(
      await screen.findByText('現在在庫を超える出庫はできません'),
    ).toBeInTheDocument();

    expect(screen.getByRole('cell', { name: '5' })).toBeInTheDocument();
    expect(screen.getByText('在庫履歴はありません')).toBeInTheDocument();
    await waitFor(() => {
      const persisted = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
      expect(persisted).toContain('"currentQuantity":5');
      expect(persisted).toContain('"stockMovements":[]');
    });
  });
});

function renderWithInventory(ui: React.ReactElement) {
  return render(<InventoryProvider>{ui}</InventoryProvider>);
}

function seedInventory(
  productId: string,
  product: ReturnType<typeof createProductFixture>,
  currentQuantity: number,
) {
  window.localStorage.clear();
  window.localStorage.setItem(
    INVENTORY_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      products: [product],
      stocks: [
        createStockFixture({
          productId,
          currentQuantity,
        }),
      ],
      stockMovements: [],
    }),
  );
}
