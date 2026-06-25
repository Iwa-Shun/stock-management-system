type LowStockBadgeProps = {
  isLowStock: boolean;
};

export function LowStockBadge({ isLowStock }: LowStockBadgeProps) {
  if (!isLowStock) {
    return (
      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
        適正
      </span>
    );
  }

  return (
    <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
      低在庫
    </span>
  );
}
