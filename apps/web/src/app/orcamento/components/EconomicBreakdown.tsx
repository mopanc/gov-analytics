'use client';

import type { BudgetClassification } from '@gov/shared-types';
import { formatCompactCurrency } from '@/lib/format';

interface EconomicBreakdownProps {
  data: BudgetClassification[];
  loading: boolean;
  year: number;
}

const ECON_COLORS: Record<string, string> = {
  '01': 'bg-blue-500',      // Pessoal
  '02': 'bg-orange-500',    // Bens e serviços
  '03': 'bg-red-500',       // Juros
  '04': 'bg-amber-500',     // Transferências correntes
  '05': 'bg-violet-500',    // Subsídios
  '06': 'bg-emerald-500',   // Outras despesas correntes
  '07': 'bg-teal-500',      // Investimento
  '08': 'bg-cyan-500',      // Transferências de capital
  '09': 'bg-pink-500',      // Activos financeiros
  '10': 'bg-slate-500',     // Passivos financeiros
  '11': 'bg-gray-500',      // Outras despesas de capital
};

export default function EconomicBreakdown({ data, loading, year }: EconomicBreakdownProps) {
  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border bg-white p-6">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  const total = data.reduce((s, d) => s + d.accumulated_value, 0);

  return (
    <div className="rounded-lg border bg-white p-6">
      <h2 className="mb-1 text-base font-semibold text-gray-900">Despesa por Classificação Económica</h2>
      <p className="mb-4 text-xs text-gray-400">Acumulado {year} — Total: {formatCompactCurrency(total * 1_000_000)}</p>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs font-medium uppercase tracking-wider text-gray-500">
              <th className="pb-3 pr-4">Classificação</th>
              <th className="pb-3 pr-4 text-right">Acumulado</th>
              <th className="pb-3 pr-4 text-right">Último Mês</th>
              <th className="pb-3 pr-4 text-right">% Total</th>
              <th className="pb-3 w-48"></th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => {
              const color = ECON_COLORS[item.classification_code] ?? 'bg-gray-400';
              return (
                <tr key={item.classification_code} className="border-b border-gray-50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 shrink-0 rounded-sm ${color}`} />
                      <span className="text-gray-700">{item.classification_desc}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right font-mono">
                    {formatCompactCurrency(item.accumulated_value * 1_000_000)}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-gray-500">
                    {formatCompactCurrency(item.monthly_value * 1_000_000)}
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                      {item.pct_of_total}%
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${color}`}
                        style={{ width: `${item.pct_of_total}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
