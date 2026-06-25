import React from 'react';
import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';

import { InventoryProvider } from '@/state/inventoryStore';
import { ProductFormView } from '@/ui/pages/ProductFormView';
import { ProductListView } from '@/ui/pages/ProductListView';
import { InventoryListView } from '@/ui/pages/InventoryListView';
import { render, screen, waitFor, within } from '@/test/testUtils';

describe('product registration flow', () => {
  it('creates a product from /products/new flow and shows current stock as 0', async () => {
    const user = userEvent.setup();

    window.localStorage.clear();
    render(
      <InventoryProvider>
        <div className="space-y-8">
          <ProductFormView mode="create" />
          <ProductListView />
          <InventoryListView />
        </div>
      </InventoryProvider>,
    );

    const form = getProductRegistrationForm();
    await user.type(form.getByLabelText(/^SKU/), 'SKU-100');
    await user.type(form.getByLabelText(/^商品名/), 'コピー用紙');
    await user.type(form.getByLabelText(/^カテゴリ/), '事務用品');
    await user.type(form.getByLabelText(/^仕入価格/), '300');
    await user.type(form.getByLabelText(/^販売価格/), '450');
    await user.type(form.getByLabelText(/^保管場所/), 'A-10');
    await user.selectOptions(form.getByLabelText(/^在庫単位/), '箱');
    await user.type(form.getByLabelText(/^適正在庫数/), '12');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(await screen.findByText('商品を登録しました')).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'SKU-100' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: 'コピー用紙' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: '事務用品' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: '箱' })).toHaveLength(2);
    expect(screen.getByRole('cell', { name: '0' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '12' })).toBeInTheDocument();

    await waitFor(() => {
      const persisted = window.localStorage.getItem('inventory-mvp:v1');
      expect(persisted).toContain('SKU-100');
      expect(persisted).toContain('"currentQuantity":0');
    });
  });

  it('shows validation feedback and does not create a product for duplicate SKU', async () => {
    const user = userEvent.setup();

    window.localStorage.clear();
    render(
      <InventoryProvider>
        <div className="space-y-8">
          <ProductFormView mode="create" />
          <ProductListView />
        </div>
      </InventoryProvider>,
    );

    await fillRequiredProductFields(user, 'SKU-DUP', '商品A');
    await user.click(screen.getByRole('button', { name: '登録する' }));
    expect(await screen.findByText('商品を登録しました')).toBeInTheDocument();

    await fillRequiredProductFields(user, ' SKU-DUP ', '商品B');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(
      await screen.findByText('SKUは一意である必要があります'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('cell', { name: '商品B' }),
    ).not.toBeInTheDocument();
  });
});

async function fillRequiredProductFields(
  user: ReturnType<typeof userEvent.setup>,
  sku: string,
  name: string,
) {
  const form = getProductRegistrationForm();
  await user.clear(form.getByLabelText(/^SKU/));
  await user.type(form.getByLabelText(/^SKU/), sku);
  await user.clear(form.getByLabelText(/^商品名/));
  await user.type(form.getByLabelText(/^商品名/), name);
  await user.clear(form.getByLabelText(/^カテゴリ/));
  await user.type(form.getByLabelText(/^カテゴリ/), 'カテゴリ');
  await user.clear(form.getByLabelText(/^仕入価格/));
  await user.type(form.getByLabelText(/^仕入価格/), '100');
  await user.clear(form.getByLabelText(/^販売価格/));
  await user.type(form.getByLabelText(/^販売価格/), '150');
  await user.clear(form.getByLabelText(/^保管場所/));
  await user.type(form.getByLabelText(/^保管場所/), 'A-01');
  await user.selectOptions(form.getByLabelText(/^在庫単位/), '個');
  await user.clear(form.getByLabelText(/^適正在庫数/));
  await user.type(form.getByLabelText(/^適正在庫数/), '5');
}

function getProductRegistrationForm() {
  return within(screen.getByRole('form', { name: '商品登録フォーム' }));
}
