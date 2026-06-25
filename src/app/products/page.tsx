import { AppShell } from '@/ui/layout/AppShell';

export default function ProductsPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">商品一覧</h1>
        <p className="text-sm text-slate-600">
          SKU、商品名、カテゴリで商品を検索・確認します。
        </p>
      </section>
    </AppShell>
  );
}
