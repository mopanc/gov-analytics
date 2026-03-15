'use client';

import { useState } from 'react';
import type { RevenueDetail } from '@gov/shared-types';
import { formatCompactCurrency } from '@/lib/format';

interface RevenueDetailBreakdownProps {
  data: RevenueDetail | null;
  loading: boolean;
  year: number;
}

export default function RevenueDetailBreakdown({ data, loading, year }: RevenueDetailBreakdownProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['01', '02']));

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border bg-white p-6">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  if (!data || data.items.length === 0) return null;

  // Group items by parent
  const groups = new Map<string, { parent_code: string; parent_desc: string; items: typeof data.items; subtotal: number }>();
  for (const item of data.items) {
    const key = item.parent_code;
    if (!groups.has(key)) {
      groups.set(key, { parent_code: item.parent_code, parent_desc: item.parent_desc, items: [], subtotal: 0 });
    }
    const g = groups.get(key)!;
    g.items.push(item);
    g.subtotal += item.accumulated_value;
  }

  const sortedGroups = [...groups.values()].sort((a, b) => b.subtotal - a.subtotal);
  const maxValue = Math.max(...data.items.map(i => i.accumulated_value));

  const toggleGroup = (code: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  return (
    <div className="rounded-lg border bg-white p-6">
      <h2 className="mb-1 text-base font-semibold text-gray-900">Receita Fiscal Detalhada</h2>
      <p className="mb-4 text-xs text-gray-400">
        Acumulado {year} (até mês {data.month}) — valores em milhões de euros — Fonte: SEO Anexo VI
      </p>

      <div className="space-y-2">
        {sortedGroups.map((group) => {
          const isExpanded = expandedGroups.has(group.parent_code);
          const groupPct = data.total > 0
            ? Math.round((group.subtotal / data.total) * 1000) / 10
            : 0;

          return (
            <div key={group.parent_code}>
              {/* Group header */}
              <button
                onClick={() => toggleGroup(group.parent_code)}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">{isExpanded ? '▼' : '▶'}</span>
                  <span className="text-sm font-medium text-gray-900">{group.parent_desc}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-xs text-gray-400">{groupPct}%</span>
                  <span className="font-medium text-gray-700">
                    {formatCompactCurrency(group.subtotal * 1_000_000)}
                  </span>
                </div>
              </button>

              {/* Items */}
              {isExpanded && (
                <div className="ml-6 space-y-2 border-l border-gray-100 pl-4 pt-1 pb-2">
                  {group.items.map((item) => {
                    const barWidth = maxValue > 0 ? (item.accumulated_value / maxValue) * 100 : 0;

                    return (
                      <div key={item.item_code}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="truncate text-gray-700">{item.item_desc || item.item_code}</span>
                          <div className="ml-2 flex shrink-0 items-center gap-3">
                            {item.yoy_change !== null && (
                              <span className={`text-xs ${item.yoy_change >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                {item.yoy_change >= 0 ? '+' : ''}{item.yoy_change.toFixed(1)}%
                              </span>
                            )}
                            {item.execution_rate !== null && (
                              <span className="text-xs text-gray-400">
                                exec {item.execution_rate.toFixed(0)}%
                              </span>
                            )}
                            <span className="text-xs text-gray-400">{item.pct_of_total}%</span>
                            <span className="font-medium text-gray-700">
                              {formatCompactCurrency(item.accumulated_value * 1_000_000)}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
