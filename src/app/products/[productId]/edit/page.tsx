import { AppShell } from '@/ui/layout/AppShell';

export default function EditProductPage() {
  return (
    <AppShell>
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">商品編集</h1>
        <p className="text-sm text-slate-600">
          登録済み商品のSKU、名称、カテゴリ、価格、保管場所、在庫単位、適正在庫数を編集します。
        </p>
      </section>
    </AppShell>
  );
}
