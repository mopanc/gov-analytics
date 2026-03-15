import { getBudgetTimeseries, getYearlyBreakdown, getEntityConcentration } from '@/lib/api-client';
import { formatCurrency, formatNumber, formatProcedureType } from '@/lib/format';
import RevenueExpenseTimeseries from '../components/RevenueExpenseTimeseries';

export const metadata = {
  title: 'Analytics Orcamento - GOV.analytics',
  description: 'Analise temporal e concentracao orcamental',
};

export default async function OrcamentoAnalyticsPage() {
  let timeseries;
  let yearlyBreakdown;
  let concentration;

  try {
    [timeseries, yearlyBreakdown, concentration] = await Promise.all([
      getBudgetTimeseries(),
      getYearlyBreakdown(),
      getEntityConcentration(15),
    ]);
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <p className="text-yellow-800">API indisponivel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Analytics Orcamental</h1>
        <p className="mt-1 text-gray-500">Timeseries multi-ano, evolucao e concentracao</p>
      </div>

      {/* Revenue vs Expense timeseries */}
      <RevenueExpenseTimeseries data={timeseries} />

      {/* Yearly breakdown */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Evolucao Anual por Tipo de Procedimento</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-gray-500">
              <tr>
                <th className="pb-2 pr-4">Ano</th>
                <th className="pb-2 pr-4">Procedimento</th>
                <th className="pb-2 pr-4 text-right">Contratos</th>
                <th className="pb-2 pr-4 text-right">Valor Total</th>
                <th className="pb-2 text-right">Valor Medio</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {yearlyBreakdown.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="py-2 pr-4 font-medium">{row.year}</td>
                  <td className="py-2 pr-4">{formatProcedureType(row.procedure_type)}</td>
                  <td className="py-2 pr-4 text-right">{formatNumber(row.total_contracts)}</td>
                  <td className="py-2 pr-4 text-right">{formatCurrency(row.total_value)}</td>
                  <td className="py-2 text-right">{formatCurrency(row.avg_value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Concentration */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Concentracao de Fornecedores por Entidade</h2>
        <p className="mb-4 text-xs text-gray-500">
          HHI &gt; 2500 = alta concentracao (potencial risco). HHI &lt; 1500 = mercado diversificado.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-gray-500">
              <tr>
                <th className="pb-2 pr-4">Entidade</th>
                <th className="pb-2 pr-4 text-right">Fornecedores</th>
                <th className="pb-2 pr-4 text-right">Despesa Total</th>
                <th className="pb-2 text-right">HHI</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {concentration.map((row) => (
                <tr key={row.entity_id} className="hover:bg-gray-50">
                  <td className="py-2 pr-4 font-medium">{row.entity_name}</td>
                  <td className="py-2 pr-4 text-right">{row.unique_suppliers}</td>
                  <td className="py-2 pr-4 text-right">{formatCurrency(row.total_spent)}</td>
                  <td className="py-2 text-right">
                    <span
                      className={
                        row.hhi_index > 2500
                          ? 'font-bold text-red-600'
                          : row.hhi_index > 1500
                            ? 'text-yellow-600'
                            : 'text-green-600'
                      }
                    >
                      {Math.round(row.hhi_index)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
