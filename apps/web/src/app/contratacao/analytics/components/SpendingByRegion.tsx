'use client';

import type { ExplorerRegionSpending } from '@gov/shared-types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatCompactCurrency } from '@/lib/format';

interface SpendingByRegionProps {
  data: ExplorerRegionSpending[];
  loading: boolean;
}

export default function SpendingByRegion({ data, loading }: SpendingByRegionProps) {
  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  const chartData = data.slice(0, 15);

  if (chartData.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">Sem dados</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Por Região</h3>
      <ResponsiveContainer width="100%" height={Math.max(260, chartData.length * 28)}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11 }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
          />
          <YAxis
            type="category"
            dataKey="region"
            tick={{ fontSize: 11 }}
            width={120}
          />
          <Tooltip
            formatter={(value: number) => [formatCompactCurrency(value), 'Valor']}
          />
          <Bar dataKey="total_value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
