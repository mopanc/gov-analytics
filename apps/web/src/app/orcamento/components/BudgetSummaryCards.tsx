'use client';

import type { BudgetSummary } from '@gov/shared-types';
import { formatCompactCurrency } from '@/lib/format';

const MONTH_NAMES = [
  '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

interface BudgetSummaryCardsProps {
  data: BudgetSummary;
  loading: boolean;
}

function Card({
  label,
  value,
  sub,
  loading,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  loading: boolean;
  color: string;
}) {
  return (
    <div className={`rounded-lg border p-5 ${color}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
      {loading ? (
        <div className="mt-2 h-7 w-24 animate-pulse rounded bg-gray-200" />
      ) : (
        <>
          <p className="mt-1 text-2xl font-bold">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-gray-500">{sub}</p>}
        </>
      )}
    </div>
  );
}

export default function BudgetSummaryCards({ data, loading }: BudgetSummaryCardsProps) {
  const isDeficit = data.balance < 0;
  const period = `YTD ${MONTH_NAMES[data.latest_month]} ${data.latest_year}`;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-xs leading-relaxed text-amber-800">
          <span className="font-semibold">Nota:</span> Estes dados referem-se ao{' '}
          <span className="font-semibold">Orçamento do Estado</span> (execução em base de caixa).
          O Estado tem um défice estrutural porque transfere verbas para a Segurança Social, SNS e
          autarquias. O saldo oficial das Administrações Públicas (que inclui todos os subsectores)
          é publicado pelo INE/Eurostat e tipicamente apresenta valores mais favoráveis.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          label="Despesa do Estado"
          value={formatCompactCurrency(data.total_expenditure * 1_000_000)}
          sub={`${period} | ${data.yoy_expenditure_change > 0 ? '+' : ''}${data.yoy_expenditure_change}% vs ${data.latest_year - 1}`}
          loading={loading}
          color="border-red-200 bg-red-50"
        />
        <Card
          label="Receita do Estado"
          value={formatCompactCurrency(data.total_revenue * 1_000_000)}
          sub={period}
          loading={loading}
          color="border-green-200 bg-green-50"
        />
        <Card
          label={`Saldo do OE (${isDeficit ? 'défice' : 'excedente'})`}
          value={formatCompactCurrency(Math.abs(data.balance) * 1_000_000)}
          sub={`Orçamento do Estado | ${isDeficit ? 'Despesa > Receita' : 'Receita > Despesa'}`}
          loading={loading}
          color={isDeficit ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}
        />
        <Card
          label="Despesa Mensal Média"
          value={formatCompactCurrency((data.total_expenditure / data.latest_month) * 1_000_000)}
          sub={`Média de ${data.latest_month} meses`}
          loading={loading}
          color="border-blue-200 bg-blue-50"
        />
      </div>
    </div>
  );
}
