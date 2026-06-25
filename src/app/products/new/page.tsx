import { AppShell } from '@/ui/layout/AppShell';

export default function NewProductPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">商品登録</h1>
        <p className="text-sm text-slate-600">
          SKU、商品名、カテゴリ、価格、保管場所、在庫単位、適正在庫数を登録します。
        </p>
      </section>
    </AppShell>
  );
}
