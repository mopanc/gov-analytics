'use client';

import type { ConsolidatedBalance, BudgetSummary } from '@gov/shared-types';
import { formatCompactCurrency } from '@/lib/format';

interface ConsolidatedBalanceCardProps {
  consolidated: ConsolidatedBalance | null;
  stateBudget: BudgetSummary;
  selectedYear?: number;
}

function BalanceItem({
  label,
  value,
  sub,
  positive,
}: {
  label: string;
  value: string;
  sub?: string;
  positive: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
      <span className={`text-sm font-bold ${positive ? 'text-emerald-600' : 'text-red-600'}`}>
        {positive ? '+' : '-'}{value}
      </span>
    </div>
  );
}

export default function ConsolidatedBalanceCard({
  consolidated,
  stateBudget,
  selectedYear,
}: ConsolidatedBalanceCardProps) {
  const stateBalance = stateBudget.balance;
  const stateIsPositive = stateBalance >= 0;

  // Find the Eurostat data for the selected year (or closest available)
  const targetYear = selectedYear ?? stateBudget.latest_year;
  const yearData = consolidated?.history.find((h) => h.year === targetYear) ?? null;
  const hasData = yearData != null;
  const noDataForYear = consolidated != null && !hasData;

  return (
    <div className="rounded-lg border bg-white p-6">
      <h2 className="text-base font-semibold text-gray-900">
        Saldo Orçamental: Estado vs Administrações Públicas
      </h2>
      <p className="mb-4 mt-1 text-xs text-gray-400">
        Porque o défice do Estado não é o défice do país
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: State budget (DGO) */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className={`h-2.5 w-2.5 rounded-full ${stateIsPositive ? 'bg-emerald-500' : 'bg-red-500'}`} />
            <h3 className="text-sm font-semibold text-gray-900">Orçamento do Estado</h3>
          </div>
          <p className={`text-2xl font-bold ${stateIsPositive ? 'text-emerald-600' : 'text-red-600'}`}>
            {stateIsPositive ? '+' : '-'}{formatCompactCurrency(Math.abs(stateBalance) * 1_000_000)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Execução orçamental {stateBudget.latest_year} (base de caixa)
          </p>
          <div className="mt-3 border-t pt-3">
            <p className="text-xs text-gray-400">
              Inclui apenas o Estado central. Exclui receitas próprias da Segurança Social,
              autarquias e regiões autónomas.
            </p>
          </div>
          <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-gray-400">
            Fonte: DGO
          </p>
        </div>

        {/* Right: Consolidated (Eurostat) */}
        <div className={`rounded-lg border p-4 ${
          hasData
            ? 'border-gray-200 bg-gray-50'
            : 'border-dashed border-gray-300 bg-gray-50/50'
        }`}>
          <div className="mb-3 flex items-center gap-2">
            <div className={`h-2.5 w-2.5 rounded-full ${
              hasData
                ? (yearData.total >= 0 ? 'bg-emerald-500' : 'bg-red-500')
                : 'bg-gray-300'
            }`} />
            <h3 className="text-sm font-semibold text-gray-900">Administrações Públicas</h3>
          </div>

          {hasData ? (
            <>
              <p className={`text-2xl font-bold ${yearData.total >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {yearData.total >= 0 ? '+' : '-'}
                {formatCompactCurrency(Math.abs(yearData.total) * 1_000_000)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Contabilidade Nacional {yearData.year} ({yearData.total_pct_gdp >= 0 ? '+' : ''}{yearData.total_pct_gdp}% do PIB)
              </p>

              {/* Subsector breakdown */}
              <div className="mt-3 divide-y border-t">
                {yearData.central != null && (
                  <BalanceItem
                    label="Administração Central"
                    value={formatCompactCurrency(Math.abs(yearData.central) * 1_000_000)}
                    positive={yearData.central >= 0}
                  />
                )}
                {yearData.social_security != null && (
                  <BalanceItem
                    label="Segurança Social"
                    value={formatCompactCurrency(Math.abs(yearData.social_security) * 1_000_000)}
                    positive={yearData.social_security >= 0}
                  />
                )}
                {yearData.local != null && (
                  <BalanceItem
                    label="Admin. Local e Regional"
                    value={formatCompactCurrency(Math.abs(yearData.local) * 1_000_000)}
                    positive={yearData.local >= 0}
                  />
                )}
              </div>
              <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-gray-400">
                Fonte: Eurostat (ESA2010)
              </p>
            </>
          ) : (
            <div className="py-4">
              <p className="text-sm text-gray-400">
                {noDataForYear
                  ? `Dados do Eurostat não disponíveis para ${targetYear}`
                  : 'Dados ainda não disponíveis'}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {noDataForYear
                  ? 'O Eurostat publica dados anuais com ~10 meses de atraso.'
                  : 'Execute a ingestão Eurostat para ver o saldo consolidado oficial.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
