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
import { StockInView } from '@/ui/pages/StockInView';

describe('stock inflow flow', () => {
  it('increases stock and persists an inflow movement from /inventory/inflow', async () => {
    const user = userEvent.setup();
    const product = createProductFixture({
      id: 'product-inflow',
      sku: 'IN-001',
      name: '入庫対象商品',
      category: '資材',
      optimalStockQuantity: 20,
    });
    seedInventory(product.id, product);

    renderWithInventory(
      <div className="space-y-8">
        <StockInView />
        <InventoryListView />
        <StockHistoryView />
      </div>,
    );

    expect(
      await screen.findByRole('cell', { name: 'IN-001' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '0' })).toBeInTheDocument();

    const form = within(screen.getByRole('form', { name: '入庫フォーム' }));
    await user.selectOptions(form.getByLabelText(/^商品/), product.id);
    await user.type(form.getByLabelText(/^数量/), '10');
    await user.type(form.getByLabelText(/^備考/), '初回入庫');
    await user.click(screen.getByRole('button', { name: '入庫する' }));

    expect(await screen.findByText('入庫を記録しました')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: '10' })).toHaveLength(3);
    expect(
      screen.getAllByRole('cell', { name: 'product-inflow' }),
    ).toHaveLength(1);
    expect(screen.getAllByRole('cell', { name: 'IN-001' })).toHaveLength(2);
    expect(screen.getByRole('cell', { name: '入庫' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '初回入庫' })).toBeInTheDocument();

    await waitFor(() => {
      const persisted = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
      expect(persisted).toContain('"currentQuantity":10');
      expect(persisted).toContain('"type":"inflow"');
      expect(persisted).toContain('"quantity":10');
      expect(persisted).toContain('"resultingQuantity":10');
      expect(persisted).toContain('初回入庫');
    });
  });

  it('rejects empty, zero, and negative quantities without changing stock or movements', async () => {
    const user = userEvent.setup();
    const product = createProductFixture({
      id: 'product-inflow',
      sku: 'IN-001',
      name: '入庫対象商品',
    });
    seedInventory(product.id, product);

    renderWithInventory(
      <div className="space-y-8">
        <StockInView />
        <InventoryListView />
        <StockHistoryView />
      </div>,
    );

    const form = within(
      await screen.findByRole('form', { name: '入庫フォーム' }),
    );
    await user.selectOptions(form.getByLabelText(/^商品/), product.id);

    await user.click(screen.getByRole('button', { name: '入庫する' }));
    expect(
      await screen.findByText('数量は1以上の整数です'),
    ).toBeInTheDocument();

    await user.type(form.getByLabelText(/^数量/), '0');
    await user.click(screen.getByRole('button', { name: '入庫する' }));
    expect(
      await screen.findByText('数量は1以上の整数です'),
    ).toBeInTheDocument();

    await user.clear(form.getByLabelText(/^数量/));
    await user.type(form.getByLabelText(/^数量/), '-1');
    await user.click(screen.getByRole('button', { name: '入庫する' }));
    expect(
      await screen.findByText('数量は1以上の整数です'),
    ).toBeInTheDocument();

    expect(screen.getByRole('cell', { name: '0' })).toBeInTheDocument();
    expect(screen.getByText('在庫履歴はありません')).toBeInTheDocument();
    await waitFor(() => {
      const persisted = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
      expect(persisted).toContain('"currentQuantity":0');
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
          currentQuantity: 0,
        }),
      ],
      stockMovements: [],
    }),
  );
}
