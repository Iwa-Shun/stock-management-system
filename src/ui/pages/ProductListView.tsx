'use client';

import Link from 'next/link';
import { type ChangeEvent, useMemo, useState } from 'react';

import type { Product, SearchCriteria } from '@/domain/models/product';
import { deleteProduct } from '@/domain/services/productService';
import { searchProducts } from '@/domain/services/searchService';
import { inventoryActions } from '@/state/inventoryActions';
import {
  selectInventorySnapshot,
  useInventoryStore,
} from '@/state/inventoryStore';
import { Button } from '@/ui/components/Button';
import { DataTable, type DataTableColumn } from '@/ui/components/DataTable';

export function ProductListView() {
  const { state, dispatch } = useInventoryStore();
  const [deleteError, setDeleteError] = useState<string>();
  const rows = useMemo(
    () => searchProducts(state.products, state.searchCriteria),
    [state.products, state.searchCriteria],
  );

  function updateCriteria(field: keyof SearchCriteria, value: string) {
    setDeleteError(undefined);
    dispatch(
      inventoryActions.searchCriteriaChanged({
        ...state.searchCriteria,
        [field]: value,
      }),
    );
  }

  function handleDelete(productId: string) {
    const result = deleteProduct(selectInventorySnapshot(state), productId);

    if (!result.ok) {
      setDeleteError(result.errors[0]?.message ?? '商品を削除できません');
      return;
    }

    setDeleteError(undefined);
    dispatch(inventoryActions.productDeleted(result.snapshot));
  }

  const columns: Array<DataTableColumn<Product>> = [
    {
      key: 'sku',
      header: 'SKU',
      render: (product) => product.sku,
    },
    {
      key: 'name',
      header: '商品名',
      render: (product) => product.name,
    },
    {
      key: 'category',
      header: 'カテゴリ',
      render: (product) => product.category,
    },
    {
      key: 'purchasePrice',
      header: '仕入価格',
      align: 'right',
      render: (product) => product.purchasePrice.toLocaleString('ja-JP'),
    },
    {
      key: 'sellingPrice',
      header: '販売価格',
      align: 'right',
      render: (product) => product.sellingPrice.toLocaleString('ja-JP'),
    },
    {
      key: 'unit',
      header: '単位',
      render: (product) => product.unit,
    },
    {
      key: 'actions',
      header: '操作',
      render: (product) => (
        <div className="flex items-center gap-3">
          <Link
            href={`/products/${product.id}/edit`}
            className="text-sm font-medium text-slate-900 underline underline-offset-4"
          >
            編集
          </Link>
          <button
            type="button"
            onClick={() => handleDelete(product.id)}
            className="text-sm font-medium text-red-700 underline underline-offset-4"
          >
            削除
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-slate-950">商品一覧</h1>
          <p className="text-sm text-slate-600">
            登録済みの商品情報を確認します。
          </p>
        </div>
        <Button type="button" variant="secondary">
          <Link href="/products/new">新規登録</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-3">
        <SearchInput
          label="SKU検索"
          value={state.searchCriteria.sku ?? ''}
          onChange={(event) => updateCriteria('sku', event.target.value)}
        />
        <SearchInput
          label="商品名検索"
          value={state.searchCriteria.name ?? ''}
          onChange={(event) => updateCriteria('name', event.target.value)}
        />
        <SearchInput
          label="カテゴリ検索"
          value={state.searchCriteria.category ?? ''}
          onChange={(event) => updateCriteria('category', event.target.value)}
        />
      </div>

      {deleteError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {deleteError}
        </p>
      ) : null}

      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(product) => product.id}
        emptyMessage={
          state.products.length === 0
            ? '登録済みの商品はありません'
            : '検索条件に一致する商品はありません'
        }
      />
    </section>
  );
}

function SearchInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="space-y-1.5">
      <span className="block text-sm font-medium text-slate-800">{label}</span>
      <input
        value={value}
        onChange={onChange}
        className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
    </label>
  );
}
