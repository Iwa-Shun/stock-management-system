import type { ReactNode } from 'react';

type KpiCardTone = 'default' | 'warning';

type KpiCardProps = {
  label: string;
  value: ReactNode;
  unit?: string;
  tone?: KpiCardTone;
};

const toneClassNames: Record<KpiCardTone, string> = {
  default: 'border-slate-200 bg-white text-slate-950',
  warning: 'border-red-200 bg-red-50 text-red-700',
};

export function KpiCard({
  label,
  value,
  unit,
  tone = 'default',
}: KpiCardProps) {
  return (
    <section
      className={['rounded-lg border p-4', toneClassNames[tone]].join(' ')}
    >
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-semibold">{value}</span>
        {unit ? <span className="text-sm text-slate-500">{unit}</span> : null}
      </div>
    </section>
  );
}
