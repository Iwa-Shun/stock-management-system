import { AppShell } from '@/ui/layout/AppShell';
import { DashboardView } from '@/ui/pages/DashboardView';

export default function HomePage() {
  return (
    <AppShell>
      <DashboardView />
    </AppShell>
  );
}
