import { AppShell } from '@/ui/layout/AppShell';

export default function StockInflowPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">入庫処理</h1>
        <p className="text-sm text-slate-600">
          登録済み商品を選択し、正の整数数量で在庫を増やします。
        </p>
      </section>
    </AppShell>
  );
}
