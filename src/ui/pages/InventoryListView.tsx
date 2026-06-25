'use client';

import Link from 'next/link';

import type { InventoryProjection } from '@/domain/models/dashboard';
import { useInventoryStore } from '@/state/inventoryStore';
import { DataTable, type DataTableColumn } from '@/ui/components/DataTable';
import { LowStockBadge } from '@/ui/components/LowStockBadge';

const columns: Array<DataTableColumn<InventoryProjection>> = [
  {
    key: 'sku',
    header: 'SKU',
    render: ({ product }) => product.sku,
  },
  {
    key: 'name',
    header: '商品名',
    render: ({ product }) => product.name,
  },
  {
    key: 'category',
    header: 'カテゴリ',
    render: ({ product }) => product.category,
  },
  {
    key: 'storageLocation',
    header: '保管場所',
    render: ({ product }) => product.storageLocation,
  },
  {
    key: 'unit',
    header: '単位',
    render: ({ product }) => product.unit,
  },
  {
    key: 'currentQuantity',
    header: '現在数量',
    align: 'right',
    render: ({ stock }) => stock.currentQuantity,
  },
  {
    key: 'optimalStockQuantity',
    header: '適正在庫数',
    align: 'right',
    render: ({ product }) => product.optimalStockQuantity,
  },
  {
    key: 'lowStock',
    header: '状態',
    render: ({ isLowStock }) => <LowStockBadge isLowStock={isLowStock} />,
  },
  {
    key: 'actions',
    header: '操作',
    render: () => (
      <div className="flex gap-3">
        <Link
          href="/inventory/inflow"
          className="text-sm font-medium text-slate-900 underline underline-offset-4"
        >
          入庫
        </Link>
        <Link
          href="/inventory/outflow"
          className="text-sm font-medium text-slate-900 underline underline-offset-4"
        >
          出庫
        </Link>
      </div>
    ),
  },
];

export function InventoryListView() {
  const { state } = useInventoryStore();
  const rows = state.products.map((product) => {
    const stock = state.stocks.find(
      (item) => item.productId === product.id,
    ) ?? {
      productId: product.id,
      currentQuantity: 0,
      updatedAt: product.updatedAt,
    };

    return {
      product,
      stock,
      isLowStock: stock.currentQuantity < product.optimalStockQuantity,
    };
  });

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">在庫一覧</h1>
        <p className="text-sm text-slate-600">
          商品ごとの現在数量、適正在庫数、低在庫状態を確認します。
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={({ product }) => product.id}
        emptyMessage="在庫管理対象の商品はありません"
      />
    </section>
  );
}
