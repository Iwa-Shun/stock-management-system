import { AppShell } from '@/ui/layout/AppShell';
import { ProductFormView } from '@/ui/pages/ProductFormView';

export default function NewProductPage() {
  return (
    <AppShell>
      <ProductFormView mode="create" />
    </AppShell>
  );
}
