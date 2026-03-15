import { getBudgetSummary, getRevenue } from '@/lib/api-client';
import RevenueBreakdown from '../components/RevenueBreakdown';

export const metadata = {
  title: 'Receitas - GOV.analytics',
  description: 'Fontes de receita do Estado Portugues',
};

export default async function ReceitasPage() {
  try {
    const [summary, revenue] = await Promise.all([
      getBudgetSummary(),
      getRevenue(),
    ]);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Receitas do Estado</h1>
          <p className="mt-1 text-sm text-gray-500">
            Fontes de receita — Dados DGO, acumulado {summary.latest_year}
          </p>
        </div>
        <RevenueBreakdown data={revenue} loading={false} year={summary.latest_year} />
      </div>
    );
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <p className="text-yellow-800">Dados de receita indisponiveis.</p>
      </div>
    );
  }
}
