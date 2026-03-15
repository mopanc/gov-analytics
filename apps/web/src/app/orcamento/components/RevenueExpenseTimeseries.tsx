'use client';

import type { BudgetTimeseriesPoint } from '@gov/shared-types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { formatCompactCurrency } from '@/lib/format';

interface RevenueExpenseTimeseriesProps {
  data: BudgetTimeseriesPoint[];
}

export default function RevenueExpenseTimeseries({ data }: RevenueExpenseTimeseriesProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-6">
        <p className="text-sm text-gray-400">Sem dados de timeseries</p>
      </div>
    );
  }

  // Transform data: values are in millions, convert to billions for display
  const chartData = data.map((d) => ({
    label: d.label,
    despesa: d.total_expenditure,
    receita: d.total_revenue,
    saldo: d.balance,
  }));

  return (
    <div className="rounded-lg border bg-white p-6">
      <h2 className="mb-1 text-base font-semibold text-gray-900">Receita vs Despesa Mensal</h2>
      <p className="mb-4 text-xs text-gray-400">Valores mensais em milhões de euros</p>

      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="gradReceita" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradDespesa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11 }}
            tickFormatter={(v: string) => {
              const [y, m] = v.split('-');
              return `${m}/${y.slice(2)}`;
            }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickFormatter={(v: number) => formatCompactCurrency(v * 1_000_000)}
            width={70}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              formatCompactCurrency(value * 1_000_000),
              name === 'receita' ? 'Receita' : name === 'despesa' ? 'Despesa' : 'Saldo',
            ]}
            labelFormatter={(label: string) => {
              const [y, m] = label.split('-');
              return `${m}/${y}`;
            }}
          />
          <Legend
            formatter={(value: string) =>
              value === 'receita' ? 'Receita' : value === 'despesa' ? 'Despesa' : 'Saldo'
            }
          />
          <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
          <Area
            type="monotone"
            dataKey="receita"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#gradReceita)"
          />
          <Area
            type="monotone"
            dataKey="despesa"
            stroke="#ef4444"
            strokeWidth={2}
            fill="url(#gradDespesa)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
