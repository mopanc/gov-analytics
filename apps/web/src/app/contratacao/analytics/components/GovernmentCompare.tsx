'use client';

import { useState } from 'react';
import type { GovernmentComparison } from '@gov/shared-types';
import { toRoman, formatCompactCurrency, formatNumber, formatContractType } from '@/lib/format';

interface GovernmentCompareProps {
  data: GovernmentComparison[];
  loading: boolean;
  onSelectGovernment: (governmentNumber: string) => void;
}

type SortKey = 'government_number' | 'total_contracts' | 'total_value' | 'monthly_avg_value' | 'avg_value' | 'direct_award_pct';

export default function GovernmentCompare({ data, loading, onSelectGovernment }: GovernmentCompareProps) {
  const [sortKey, setSortKey] = useState<SortKey>('total_value');
  const [sortAsc, setSortAsc] = useState(false);

  if (loading) {
    return (
      <div className="rounded-lg border bg-white p-6">
        <h3 className="mb-4 text-base font-semibold text-gray-900">Comparação entre Governos</h3>
        <div className="flex h-48 items-center justify-center">
          <p className="text-sm text-gray-400">A carregar dados de governos...</p>
        </div>
      </div>
    );
  }

  const relevantData = data.filter((g) => g.government_number >= 15 && g.total_contracts > 0);

  if (relevantData.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-6">
        <h3 className="mb-4 text-base font-semibold text-gray-900">Comparação entre Governos</h3>
        <p className="text-sm text-gray-400">Sem dados de governos para o período seleccionado</p>
      </div>
    );
  }

  const sorted = [...relevantData].sort((a, b) => {
    const va = a[sortKey];
    const vb = b[sortKey];
    return sortAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <span className="ml-1 text-gray-300">↕</span>;
    return <span className="ml-1">{sortAsc ? '↑' : '↓'}</span>;
  };

  const maxValue = Math.max(...relevantData.map((g) => g.total_value));

  return (
    <div className="rounded-lg border bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">Comparação entre Governos</h3>
        <p className="text-xs text-gray-400">Clique num governo para filtrar o explorador</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs font-medium uppercase tracking-wider text-gray-500">
              <th className="cursor-pointer pb-3 pr-3" onClick={() => handleSort('government_number')}>
                Governo <SortIcon col="government_number" />
              </th>
              <th className="pb-3 pr-3">Período</th>
              <th className="cursor-pointer pb-3 pr-3 text-right" onClick={() => handleSort('total_contracts')}>
                Contratos <SortIcon col="total_contracts" />
              </th>
              <th className="cursor-pointer pb-3 pr-3 text-right" onClick={() => handleSort('total_value')}>
                Valor Total <SortIcon col="total_value" />
              </th>
              <th className="cursor-pointer pb-3 pr-3 text-right" onClick={() => handleSort('monthly_avg_value')}>
                Média/Mês <SortIcon col="monthly_avg_value" />
              </th>
              <th className="cursor-pointer pb-3 pr-3 text-right" onClick={() => handleSort('avg_value')}>
                Valor Médio <SortIcon col="avg_value" />
              </th>
              <th className="cursor-pointer pb-3 pr-3 text-right" onClick={() => handleSort('direct_award_pct')}>
                % Aj. Directo <SortIcon col="direct_award_pct" />
              </th>
              <th className="pb-3 pr-3">Top Fornecedor</th>
              <th className="pb-3">Top Categoria</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((gov) => {
              const barWidth = maxValue > 0 ? (gov.total_value / maxValue) * 100 : 0;
              const period = `${gov.start.slice(0, 4)}–${gov.end ? gov.end.slice(0, 4) : 'presente'}`;

              return (
                <tr
                  key={gov.government_number}
                  className="cursor-pointer border-b border-gray-50 transition-colors hover:bg-blue-50"
                  onClick={() => onSelectGovernment(String(gov.government_number))}
                >
                  <td className="py-3 pr-3">
                    <div className="font-medium text-gray-900">
                      {toRoman(gov.government_number)} Governo
                    </div>
                    <div className="text-xs text-gray-500">
                      {gov.pm} ({gov.party})
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs text-gray-500">
                    {period}
                    <br />
                    <span className="text-gray-400">{gov.duration_months} meses</span>
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-sm">
                    {formatNumber(gov.total_contracts)}
                  </td>
                  <td className="py-3 pr-3 text-right">
                    <div className="font-mono text-sm font-medium">
                      {formatCompactCurrency(gov.total_value)}
                    </div>
                    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100 ml-auto">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-sm">
                    {formatCompactCurrency(gov.monthly_avg_value)}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-sm">
                    {formatCompactCurrency(gov.avg_value)}
                  </td>
                  <td className="py-3 pr-3 text-right">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        gov.direct_award_pct > 80
                          ? 'bg-red-100 text-red-700'
                          : gov.direct_award_pct > 60
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {gov.direct_award_pct}%
                    </span>
                  </td>
                  <td className="max-w-[160px] truncate py-3 pr-3 text-xs text-gray-600">
                    {gov.top_supplier_name ?? '—'}
                  </td>
                  <td className="py-3 text-xs text-gray-600">
                    {gov.top_contract_type ? formatContractType(gov.top_contract_type) : '—'}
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
