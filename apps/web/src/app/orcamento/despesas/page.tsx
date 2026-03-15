import { getBudgetSummary, getExpenditureFunctional, getExpenditureEconomic } from '@/lib/api-client';
import CofogBreakdown from '../components/CofogBreakdown';
import EconomicBreakdown from '../components/EconomicBreakdown';

export const metadata = {
  title: 'Despesas - GOV.analytics',
  description: 'Despesa publica por funcao e classificacao economica',
};

export default async function DespesasPage() {
  try {
    const [summary, cofog, economic] = await Promise.all([
      getBudgetSummary(),
      getExpenditureFunctional(),
      getExpenditureEconomic(),
    ]);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Despesas do Estado</h1>
          <p className="mt-1 text-sm text-gray-500">
            Despesa por funcao (COFOG) e classificacao economica — Dados DGO, acumulado {summary.latest_year}
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <CofogBreakdown data={cofog} loading={false} year={summary.latest_year} />
          <div />
        </div>
        <EconomicBreakdown data={economic} loading={false} year={summary.latest_year} />
      </div>
    );
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <p className="text-yellow-800">Dados de despesa indisponiveis.</p>
      </div>
    );
  }
}
