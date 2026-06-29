'use client';

import type { InventoryProjection } from '@/domain/models/dashboard';
import type { StockMovement } from '@/domain/models/stockMovement';
import { createDashboardSummary } from '@/domain/services/dashboardService';
import {
  selectInventorySnapshot,
  useInventoryStore,
} from '@/state/inventoryStore';
import { DataTable, type DataTableColumn } from '@/ui/components/DataTable';
import { KpiCard } from '@/ui/components/KpiCard';
import { LowStockBadge } from '@/ui/components/LowStockBadge';

const movementTypeLabels: Record<StockMovement['type'], string> = {
  inflow: '入庫',
  outflow: '出庫',
};

const lowStockColumns: Array<DataTableColumn<InventoryProjection>> = [
  {
    key: 'sku',
    header: 'SKU',
    render: ({ product }) => product.sku,
  },
  {
    key: 'productName',
    header: '商品名',
    render: ({ product }) => product.name,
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
    key: 'status',
    header: '状態',
    render: ({ isLowStock }) => <LowStockBadge isLowStock={isLowStock} />,
  },
];

const movementColumns: Array<DataTableColumn<StockMovement>> = [
  {
    key: 'occurredAt',
    header: '日時',
    render: (movement) => formatDateTime(movement.occurredAt),
  },
  {
    key: 'product',
    header: '商品',
    render: (movement) => movement.productNameSnapshot,
  },
  {
    key: 'sku',
    header: 'SKU',
    render: (movement) => movement.skuSnapshot,
  },
  {
    key: 'type',
    header: '操作種別',
    render: (movement) => movementTypeLabels[movement.type],
  },
  {
    key: 'quantity',
    header: '数量',
    align: 'right',
    render: (movement) => movement.quantity,
  },
  {
    key: 'resultingQuantity',
    header: '操作後在庫',
    align: 'right',
    render: (movement) => movement.resultingQuantity,
  },
  {
    key: 'notes',
    header: '備考',
    render: (movement) => movement.notes ?? '',
  },
];

export function DashboardView() {
  const { state } = useInventoryStore();
  const summary = createDashboardSummary(selectInventorySnapshot(state));

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">
          ダッシュボード
        </h1>
        <p className="text-sm text-slate-600">
          総商品数、総在庫数、低在庫商品、最近の入出庫履歴を表示します。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <KpiCard label="総商品数" value={summary.totalProducts} unit="商品" />
        <KpiCard
          label="総在庫数"
          value={summary.totalStockQuantity}
          unit="点"
        />
        <KpiCard
          label="低在庫商品数"
          value={summary.lowStockCount}
          unit="商品"
          tone={summary.lowStockCount > 0 ? 'warning' : 'default'}
        />
      </div>

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-950">低在庫商品</h2>
          <p className="text-sm text-slate-600">
            現在数量が適正在庫数を下回る商品を表示します。
          </p>
        </div>
        <DataTable
          columns={lowStockColumns}
          rows={summary.lowStockProducts}
          getRowKey={({ product }) => product.id}
          emptyMessage="低在庫商品はありません"
        />
      </section>

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-950">
            最新の入出庫履歴
          </h2>
          <p className="text-sm text-slate-600">
            入庫・出庫の履歴を新しい順に表示します。
          </p>
        </div>
        <DataTable
          columns={movementColumns}
          rows={summary.recentMovements}
          getRowKey={(movement) => movement.id}
          emptyMessage="入出庫履歴はありません"
        />
      </section>
    </section>
  );
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('ja-JP', {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date(value));
}
