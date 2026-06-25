import { AppShell } from '@/ui/layout/AppShell';
import { InventoryListView } from '@/ui/pages/InventoryListView';

export default function InventoryPage() {
  return (
    <AppShell>
      <InventoryListView />
    </AppShell>
  );
}
