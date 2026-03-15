'use client';

import type { BudgetClassification } from '@gov/shared-types';
import { formatCompactCurrency } from '@/lib/format';

interface CofogBreakdownProps {
  data: BudgetClassification[];
  loading: boolean;
  year: number;
}

const COFOG_COLORS: Record<string, string> = {
  '01': 'bg-slate-500',
  '02': 'bg-red-500',
  '03': 'bg-orange-500',
  '04': 'bg-amber-500',
  '05': 'bg-emerald-500',
  '06': 'bg-teal-500',
  '07': 'bg-blue-500',
  '08': 'bg-purple-500',
  '09': 'bg-indigo-500',
  '10': 'bg-pink-500',
};

export default function CofogBreakdown({ data, loading, year }: CofogBreakdownProps) {
  if (loading) {
    return (
      <div className="flex h-80 items-center justify-center rounded-lg border bg-white p-6">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  const maxPct = Math.max(...data.map((d) => d.pct_of_total));

  return (
    <div className="rounded-lg border bg-white p-6">
      <h2 className="mb-1 text-base font-semibold text-gray-900">Despesa por Função (COFOG)</h2>
      <p className="mb-4 text-xs text-gray-400">Acumulado {year} — valores em milhões de euros</p>

      <div className="space-y-3">
        {data.map((item) => {
          const barWidth = maxPct > 0 ? (item.pct_of_total / maxPct) * 100 : 0;
          const color = COFOG_COLORS[item.classification_code] ?? 'bg-gray-400';

          return (
            <div key={item.classification_code}>
              <div className="flex items-center justify-between text-sm">
                <span className="truncate text-gray-700">{item.classification_desc}</span>
                <div className="ml-2 flex shrink-0 gap-3 text-gray-500">
                  <span className="text-xs">{item.pct_of_total}%</span>
                  <span className="font-medium text-gray-700">
                    {formatCompactCurrency(item.accumulated_value * 1_000_000)}
                  </span>
                </div>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full transition-all ${color}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
