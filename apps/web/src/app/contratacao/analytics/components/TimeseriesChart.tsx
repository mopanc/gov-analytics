'use client';

import type { ExplorerTimeseriesPoint } from '@gov/shared-types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatCompactCurrency } from '@/lib/format';

interface TimeseriesChartProps {
  data: ExplorerTimeseriesPoint[];
  loading: boolean;
}

export default function TimeseriesChart({ data, loading }: TimeseriesChartProps) {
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
        <p className="text-sm text-gray-400">Sem dados para o período seleccionado</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Evolução Mensal</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11 }}
            tickFormatter={(v: string) => {
              const [y, m] = v.split('-');
              return `${m}/${y.slice(2)}`;
            }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
            width={70}
          />
          <Tooltip
            formatter={(value: number) => [formatCompactCurrency(value), 'Valor']}
            labelFormatter={(label: string) => {
              const [y, m] = label.split('-');
              return `${m}/${y}`;
            }}
          />
          <Line
            type="monotone"
            dataKey="total_value"
            stroke="#3b82f6"
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
