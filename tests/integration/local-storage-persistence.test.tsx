import React from 'react';
import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';

import { InventoryProvider } from '@/state/inventoryStore';
import { INVENTORY_STORAGE_KEY } from '@/storage/storageSchema';
import { render, screen, waitFor, within } from '@/test/testUtils';
import { DashboardView } from '@/ui/pages/DashboardView';
import { InventoryListView } from '@/ui/pages/InventoryListView';
import { ProductFormView } from '@/ui/pages/ProductFormView';
import { StockHistoryView } from '@/ui/pages/StockHistoryView';
import { StockInView } from '@/ui/pages/StockInView';

describe('LocalStorage persistence', () => {
  it('reloads product, stock, and movement data after provider remount', async () => {
    const user = userEvent.setup();
    window.localStorage.clear();

    const { unmount } = renderWithInventory(
      <div className="space-y-8">
        <ProductFormView mode="create" />
        <StockInView />
      </div>,
    );

    const productForm = within(
      screen.getByRole('form', { name: '商品登録フォーム' }),
    );
    await user.type(productForm.getByLabelText(/^SKU/), 'PERSIST-001');
    await user.type(productForm.getByLabelText(/^商品名/), '永続商品');
    await user.type(productForm.getByLabelText(/^カテゴリ/), '保管品');
    await user.type(productForm.getByLabelText(/^仕入価格/), '100');
    await user.type(productForm.getByLabelText(/^販売価格/), '150');
    await user.type(productForm.getByLabelText(/^保管場所/), 'Z-01');
    await user.selectOptions(productForm.getByLabelText(/^在庫単位/), '個');
    await user.type(productForm.getByLabelText(/^適正在庫数/), '5');
    await user.click(screen.getByRole('button', { name: '登録する' }));
    expect(await screen.findByText('商品を登録しました')).toBeInTheDocument();

    const stockInForm = within(
      screen.getByRole('form', { name: '入庫フォーム' }),
    );
    await user.selectOptions(
      stockInForm.getByLabelText(/^商品/),
      screen.getByRole('option', { name: 'PERSIST-001 / 永続商品' }),
    );
    await user.type(stockInForm.getByLabelText(/^数量/), '8');
    await user.type(stockInForm.getByLabelText(/^備考/), '永続入庫');
    await user.click(screen.getByRole('button', { name: '入庫する' }));
    expect(await screen.findByText('入庫を記録しました')).toBeInTheDocument();

    await waitFor(() => {
      const persisted = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
      expect(persisted).toContain('PERSIST-001');
      expect(persisted).toContain('"currentQuantity":8');
      expect(persisted).toContain('"type":"inflow"');
      expect(persisted).toContain('永続入庫');
    });

    unmount();

    renderWithInventory(
      <div className="space-y-8">
        <InventoryListView />
        <StockHistoryView />
        <DashboardView />
      </div>,
    );

    const inventorySection = getSectionByHeading('在庫一覧');
    expect(
      await within(inventorySection).findByRole('cell', {
        name: 'PERSIST-001',
      }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '永続商品' }),
    ).toBeInTheDocument();
    expect(
      within(inventorySection).getByRole('cell', { name: '8' }),
    ).toBeInTheDocument();

    const historySection = getSectionByHeading('在庫履歴');
    expect(
      within(historySection).getByRole('cell', { name: '入庫' }),
    ).toBeInTheDocument();
    expect(
      within(historySection).getByRole('cell', { name: '永続入庫' }),
    ).toBeInTheDocument();

    expect(screen.getByText('総商品数')).toBeInTheDocument();
    expect(screen.getByText('総在庫数')).toBeInTheDocument();
    expect(screen.getByText('低在庫商品数')).toBeInTheDocument();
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
