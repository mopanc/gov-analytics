'use client';

import type { ExplorerProcedureBreakdown } from '@gov/shared-types';
import { formatProcedureType, formatCompactCurrency, formatNumber } from '@/lib/format';

interface ProcedureBreakdownProps {
  data: ExplorerProcedureBreakdown[];
  loading: boolean;
}

const BAR_COLORS: Record<string, string> = {
  direct_award: 'bg-red-400',
  open_tender: 'bg-blue-500',
  prior_consultation: 'bg-amber-400',
  framework_agreement: 'bg-emerald-500',
  restricted_tender: 'bg-violet-500',
  negotiated: 'bg-cyan-500',
  competitive_dialogue: 'bg-pink-400',
  urgent_open_tender: 'bg-blue-400',
  innovation_partnership: 'bg-teal-400',
  design_contest: 'bg-indigo-400',
  institutional: 'bg-gray-400',
  unknown: 'bg-gray-300',
};

export default function ProcedureBreakdown({ data, loading }: ProcedureBreakdownProps) {
  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">Sem dados</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.total_value));

  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Por Tipo de Procedimento</h3>
      <div className="space-y-2">
        {data.map((item) => {
          const barWidth = maxValue > 0 ? (item.total_value / maxValue) * 100 : 0;
          const color = BAR_COLORS[item.procedure_type] ?? 'bg-gray-300';

          return (
            <div key={item.procedure_type} className="group">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate text-gray-700">
                  {formatProcedureType(item.procedure_type)}
                </span>
                <div className="ml-2 flex shrink-0 gap-3 text-gray-500">
                  <span>{formatNumber(item.total_contracts)} ({item.pct_contracts}%)</span>
                  <span className="font-medium text-gray-700">{formatCompactCurrency(item.total_value)}</span>
                </div>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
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
