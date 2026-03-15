import { Suspense } from 'react';
import {
  getBudgetSummary,
  getBudgetFilters,
  getExpenditureFunctional,
  getExpenditureEconomic,
  getRevenue,
  getBudgetTimeseries,
  getConsolidatedBalance,
  getGovernmentForYear,
  getRevenueDetail,
} from '@/lib/api-client';
import OrcamentoClient from './OrcamentoClient';

export const metadata = {
  title: 'Orcamento do Estado - GOV.analytics',
  description: 'Execucao orcamental do Estado Portugues',
};

export default async function OrcamentoPage() {
  try {
    const [summary, filters, cofog, economic, revenue, timeseries, consolidated, revenueDetail] = await Promise.all([
      getBudgetSummary(),
      getBudgetFilters(),
      getExpenditureFunctional(),
      getExpenditureEconomic(),
      getRevenue(),
      getBudgetTimeseries(),
      getConsolidatedBalance().catch(() => null),
      getRevenueDetail().catch(() => null),
    ]);

    const government = await getGovernmentForYear(summary.latest_year).catch(() => null);

    return (
      <Suspense fallback={<div className="py-12 text-center text-gray-400">A carregar...</div>}>
        <OrcamentoClient
          initialSummary={summary}
          initialFilters={filters}
          initialCofog={cofog}
          initialEconomic={economic}
          initialRevenue={revenue}
          initialTimeseries={timeseries}
          initialConsolidated={consolidated}
          initialGovernment={government}
          initialRevenueDetail={revenueDetail}
        />
      </Suspense>
    );
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <h2 className="font-semibold text-yellow-800">Dados orcamentais indisponiveis</h2>
        <p className="mt-1 text-sm text-yellow-700">
          A API de orcamentos nao esta acessivel. Verifica se o servidor esta a correr e os dados DGO foram ingeridos.
        </p>
      </div>
    );
  }
}
