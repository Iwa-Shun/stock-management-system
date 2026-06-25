import React from 'react';
import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';

import { InventoryProvider } from '@/state/inventoryStore';
import { INVENTORY_STORAGE_KEY } from '@/storage/storageSchema';
import {
  createProductFixture,
  createStockFixture,
  createStockMovementFixture,
} from '@/test/fixtures/inventoryFixtures';
import { render, screen, waitFor, within } from '@/test/testUtils';
import { InventoryListView } from '@/ui/pages/InventoryListView';
import { ProductFormView } from '@/ui/pages/ProductFormView';
import { ProductListView } from '@/ui/pages/ProductListView';

describe('product management flow', () => {
  it('filters products by SKU, product name, and category', async () => {
    const user = userEvent.setup();
    seedInventory([
      createProductFixture({
        id: 'product-1',
        sku: 'PAPER-A4',
        name: 'コピー用紙',
        category: '事務用品',
      }),
      createProductFixture({
        id: 'product-2',
        sku: 'TAPE-001',
        name: '梱包テープ',
        category: '梱包資材',
      }),
    ]);

    renderWithInventory(<ProductListView />);
    expect(
      await screen.findByRole('cell', { name: 'PAPER-A4' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'TAPE-001' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('SKU検索'), 'paper');
    expect(screen.getByRole('cell', { name: 'PAPER-A4' })).toBeInTheDocument();
    expect(
      screen.queryByRole('cell', { name: 'TAPE-001' }),
    ).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText('SKU検索'));
    await user.type(screen.getByLabelText('商品名検索'), 'テープ');
    expect(
      screen.queryByRole('cell', { name: 'PAPER-A4' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'TAPE-001' })).toBeInTheDocument();

    await user.clear(screen.getByLabelText('商品名検索'));
    await user.type(screen.getByLabelText('カテゴリ検索'), '資材');
    expect(
      screen.queryByRole('cell', { name: 'PAPER-A4' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'TAPE-001' })).toBeInTheDocument();
  });

  it('edits a product and reflects changes in product and inventory lists', async () => {
    const user = userEvent.setup();
    seedInventory([
      createProductFixture({
        id: 'product-1',
        sku: 'SKU-001',
        name: '旧商品',
        category: '旧カテゴリ',
        optimalStockQuantity: 10,
      }),
    ]);

    renderWithInventory(
      <div className="space-y-8">
        <ProductFormView mode="edit" productId="product-1" />
        <ProductListView />
        <InventoryListView />
      </div>,
    );

    expect(await screen.findByDisplayValue('旧商品')).toBeInTheDocument();
    const form = within(screen.getByRole('form', { name: '商品編集フォーム' }));
    await user.clear(form.getByLabelText(/^商品名/));
    await user.type(form.getByLabelText(/^商品名/), '新商品');
    await user.clear(form.getByLabelText(/^カテゴリ/));
    await user.type(form.getByLabelText(/^カテゴリ/), '新カテゴリ');
    await user.clear(form.getByLabelText(/^適正在庫数/));
    await user.type(form.getByLabelText(/^適正在庫数/), '15');
    await user.click(screen.getByRole('button', { name: '更新する' }));

    expect(await screen.findByText('商品を更新しました')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: '新商品' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: '新カテゴリ' })).toHaveLength(2);
    expect(screen.getByRole('cell', { name: '15' })).toBeInTheDocument();

    await waitFor(() => {
      expect(window.localStorage.getItem(INVENTORY_STORAGE_KEY)).toContain(
        '新商品',
      );
    });
  });

  it('deletes only products without movement history and rejects deleting products with history', async () => {
    const user = userEvent.setup();
    seedInventory([
      createProductFixture({
        id: 'product-delete',
        sku: 'DEL-001',
        name: '削除可能商品',
        category: '削除カテゴリ',
      }),
      createProductFixture({
        id: 'product-history',
        sku: 'HIS-001',
        name: '履歴あり商品',
        category: '履歴カテゴリ',
      }),
    ]);

    renderWithInventory(
      <div className="space-y-8">
        <ProductListView />
        <InventoryListView />
      </div>,
    );

    expect(
      await screen.findAllByRole('cell', { name: 'DEL-001' }),
    ).toHaveLength(2);
    const deletableRow = screen
      .getAllByRole('cell', { name: 'DEL-001' })[0]
      .closest('tr');
    expect(deletableRow).not.toBeNull();
    await user.click(
      within(deletableRow as HTMLTableRowElement).getByRole('button', {
        name: '削除',
      }),
    );

    expect(
      screen.queryByRole('cell', { name: 'DEL-001' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('cell', { name: '削除可能商品' }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'HIS-001' })).toHaveLength(2);

    const protectedRow = screen
      .getAllByRole('cell', { name: 'HIS-001' })[0]
      .closest('tr');
    expect(protectedRow).not.toBeNull();
    await user.click(
      within(protectedRow as HTMLTableRowElement).getByRole('button', {
        name: '削除',
      }),
    );

    expect(
      await screen.findByText('入出庫履歴がある商品は削除できません'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'HIS-001' })).toHaveLength(2);
  });
});

function renderWithInventory(ui: React.ReactElement) {
  return render(<InventoryProvider>{ui}</InventoryProvider>);
}

function seedInventory(products: ReturnType<typeof createProductFixture>[]) {
  window.localStorage.clear();
  window.localStorage.setItem(
    INVENTORY_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      products,
      stocks: products.map((product) =>
        createStockFixture({
          productId: product.id,
          currentQuantity: product.id === 'product-history' ? 2 : 0,
        }),
      ),
      stockMovements: products.some(
        (product) => product.id === 'product-history',
      )
        ? [
            createStockMovementFixture({
              id: 'movement-history',
              productId: 'product-history',
              skuSnapshot: 'HIS-001',
              productNameSnapshot: '履歴あり商品',
              resultingQuantity: 2,
            }),
          ]
        : [],
    }),
  );
}
