'use client';

import type { ExplorerSummary } from '@gov/shared-types';
import { formatNumber, formatCompactCurrency } from '@/lib/format';

interface SummaryCardsProps {
  data: ExplorerSummary | null;
  loading: boolean;
}

export default function SummaryCards({ data, loading }: SummaryCardsProps) {
  const cards = [
    { label: 'Contratos', value: data ? formatNumber(data.total_contracts) : '—', color: 'blue' },
    { label: 'Valor Total', value: data ? formatCompactCurrency(data.total_value) : '—', color: 'green' },
    { label: 'Valor Médio', value: data ? formatCompactCurrency(data.avg_value) : '—', color: 'purple' },
    { label: 'Fornecedores', value: data ? formatNumber(data.unique_suppliers) : '—', color: 'orange' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'border-blue-200 bg-blue-50',
    green: 'border-green-200 bg-green-50',
    purple: 'border-purple-200 bg-purple-50',
    orange: 'border-orange-200 bg-orange-50',
  };

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-lg border p-4 ${colorMap[card.color]} ${loading ? 'animate-pulse' : ''}`}
        >
          <p className="text-sm text-gray-600">{card.label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{loading ? '...' : card.value}</p>
        </div>
      ))}
    </div>
  );
}
