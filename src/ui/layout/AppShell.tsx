import type { ReactNode } from 'react';
import Link from 'next/link';

const navigationItems = [
  { label: 'ダッシュボード', href: '/dashboard' },
  { label: '商品一覧', href: '/products' },
  { label: '在庫一覧', href: '/inventory' },
  { label: '入庫処理', href: '/inventory/inflow' },
  { label: '出庫処理', href: '/inventory/outflow' },
  { label: '在庫履歴', href: '/inventory/history' },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="text-lg font-semibold text-slate-950">在庫MVP</div>
          <div className="text-sm text-slate-500">LocalStorage</div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[220px_1fr]">
        <aside className="rounded-lg border border-slate-200 bg-white p-3">
          <nav aria-label="メインナビゲーション" className="space-y-1">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
