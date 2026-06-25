'use client';

import type { ReactNode } from 'react';

import { InventoryProvider } from '@/state/inventoryStore';

export function Providers({ children }: { children: ReactNode }) {
  return <InventoryProvider>{children}</InventoryProvider>;
}
