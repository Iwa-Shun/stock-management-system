import { AppShell } from '@/ui/layout/AppShell';

export default function StockOutflowPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">出庫処理</h1>
        <p className="text-sm text-slate-600">
          登録済み商品を選択し、在庫数を超えない正の整数数量で在庫を減らします。
        </p>
      </section>
    </AppShell>
  );
}
