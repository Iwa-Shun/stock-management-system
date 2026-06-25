'use client';

import type { StockMovement } from '@/domain/models/stockMovement';
import { listStockMovementsNewestFirst } from '@/domain/services/inventoryService';
import {
  selectInventorySnapshot,
  useInventoryStore,
} from '@/state/inventoryStore';
import { DataTable, type DataTableColumn } from '@/ui/components/DataTable';

const movementTypeLabels: Record<StockMovement['type'], string> = {
  inflow: '入庫',
  outflow: '出庫',
};

const columns: Array<DataTableColumn<StockMovement>> = [
  {
    key: 'occurredAt',
    header: '日時',
    render: (movement) => formatDateTime(movement.occurredAt),
  },
  {
    key: 'productId',
    header: '商品ID',
    render: (movement) => movement.productId,
  },
  {
    key: 'sku',
    header: 'SKU',
    render: (movement) => movement.skuSnapshot,
  },
  {
    key: 'productName',
    header: '商品名',
    render: (movement) => movement.productNameSnapshot,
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

export function StockHistoryView() {
  const { state } = useInventoryStore();
  const movements = listStockMovementsNewestFirst(
    selectInventorySnapshot(state),
  );

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">在庫履歴</h1>
        <p className="text-sm text-slate-600">
          入庫・出庫の日時、商品、数量、操作後在庫、備考を新しい順に確認します。
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={movements}
        getRowKey={(movement) => movement.id}
        emptyMessage="在庫履歴はありません"
      />
    </section>
  );
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('ja-JP', {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date(value));
}
