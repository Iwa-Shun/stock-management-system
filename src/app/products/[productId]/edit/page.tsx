import { AppShell } from '@/ui/layout/AppShell';
import { ProductFormView } from '@/ui/pages/ProductFormView';

export default function EditProductPage({
  params,
}: {
  params: { productId: string };
}) {
  return (
    <AppShell>
      <ProductFormView mode="edit" productId={params.productId} />
    </AppShell>
  );
}
