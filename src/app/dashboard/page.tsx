import { AppShell } from '@/ui/layout/AppShell';

export default function DashboardPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">
          ダッシュボード
        </h1>
        <p className="text-sm text-slate-600">
          総商品数、総在庫数、低在庫商品、最近の入出庫履歴を表示します。
        </p>
      </section>
    </AppShell>
  );
}
