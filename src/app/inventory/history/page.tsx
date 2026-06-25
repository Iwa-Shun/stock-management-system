import { AppShell } from '@/ui/layout/AppShell';

export default function StockHistoryPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">在庫履歴</h1>
        <p className="text-sm text-slate-600">
          入庫・出庫の日時、商品、数量、操作後在庫、備考を新しい順に確認します。
        </p>
      </section>
    </AppShell>
  );
}
