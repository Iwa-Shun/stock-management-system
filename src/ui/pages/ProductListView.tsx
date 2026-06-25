'use client';

import Link from 'next/link';

import type { Product } from '@/domain/models/product';
import { useInventoryStore } from '@/state/inventoryStore';
import { Button } from '@/ui/components/Button';
import { DataTable, type DataTableColumn } from '@/ui/components/DataTable';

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
    key: 'edit',
    header: '操作',
    render: (product) => (
      <Link
        href={`/products/${product.id}/edit`}
        className="text-sm font-medium text-slate-900 underline underline-offset-4"
      >
        編集
      </Link>
    ),
  },
];

export function ProductListView() {
  const { state } = useInventoryStore();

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

      <DataTable
        columns={columns}
        rows={state.products}
        getRowKey={(product) => product.id}
        emptyMessage="登録済みの商品はありません"
      />
    </section>
  );
}
