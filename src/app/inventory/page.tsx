import { AppShell } from '@/ui/layout/AppShell';

export default function InventoryPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">在庫一覧</h1>
        <p className="text-sm text-slate-600">
          商品ごとの現在数量、適正在庫数、低在庫状態を確認します。
        </p>
      </section>
    </AppShell>
  );
}
