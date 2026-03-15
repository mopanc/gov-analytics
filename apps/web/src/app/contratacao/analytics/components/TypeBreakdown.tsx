'use client';

import type { ExplorerTypeBreakdown } from '@gov/shared-types';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { formatContractType, formatCompactCurrency } from '@/lib/format';

interface TypeBreakdownProps {
  data: ExplorerTypeBreakdown[];
  loading: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function TypeBreakdown({ data, loading }: TypeBreakdownProps) {
  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  // Aggregate by contract_type only (collapse procedure_type)
  const byType = data.reduce<Record<string, { name: string; value: number; contracts: number }>>(
    (acc, item) => {
      const key = item.contract_type;
      if (!acc[key]) {
        acc[key] = { name: formatContractType(key), value: 0, contracts: 0 };
      }
      acc[key].value += item.total_value;
      acc[key].contracts += item.total_contracts;
      return acc;
    },
    {},
  );

  const chartData = Object.values(byType).sort((a, b) => b.value - a.value);

  if (chartData.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">Sem dados</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Por Tipo de Contrato</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={90}
            paddingAngle={2}
          >
            {chartData.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => formatCompactCurrency(value)}
          />
          <Legend
            wrapperStyle={{ fontSize: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
