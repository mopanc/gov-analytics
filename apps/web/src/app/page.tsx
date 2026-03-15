import Link from 'next/link';
import {
  getDashboardSummary,
  getTopSuppliers,
  getBudgetSummary,
  getExpenditureFunctional,
  getRevenue,
  getSpendingByDistrict,
  getGovernments,
} from '@/lib/api-client';
import { formatCurrency, formatNumber, formatCompactCurrency } from '@/lib/format';
import { StatCard } from '@/components/ui/StatCard';
import { BarRow } from '@/components/ui/BarRow';
import type { DashboardSummary, TopSupplier, BudgetSummary, BudgetClassification } from '@gov/shared-types';
import type { DistrictSpending, Government } from '@/lib/api-client';
import LiveRevenueCounter from '@/components/home/LiveRevenueCounter';
import HomepageMap from '@/components/home/HomepageMap';

const COFOG_COLORS: Record<string, string> = {
  '01': 'bg-slate-500',
  '02': 'bg-red-500',
  '03': 'bg-orange-500',
  '04': 'bg-amber-500',
  '05': 'bg-emerald-500',
  '06': 'bg-teal-500',
  '07': 'bg-blue-500',
  '08': 'bg-purple-500',
  '09': 'bg-indigo-500',
  '10': 'bg-pink-500',
};

export default async function DashboardPage() {
  let contractSummary: DashboardSummary;
  let topSuppliers: TopSupplier[];
  let budgetSummary: BudgetSummary | null = null;
  let cofog: BudgetClassification[] = [];
  let revenue: BudgetClassification[] = [];
  let districtData: DistrictSpending[] = [];
  let governments: Government[] = [];

  try {
    [contractSummary, topSuppliers] = await Promise.all([
      getDashboardSummary(),
      getTopSuppliers(5),
    ]);
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <h2 className="font-semibold text-yellow-800">API indisponivel</h2>
        <p className="mt-1 text-sm text-yellow-700">
          A API nao esta acessivel. Certifica-te que o servidor esta a correr em localhost:3001.
        </p>
      </div>
    );
  }

  // Optional data (budget, map, governments)
  try {
    [budgetSummary, cofog, revenue, districtData, governments] = await Promise.all([
      getBudgetSummary(),
      getExpenditureFunctional(),
      getRevenue(),
      getSpendingByDistrict(),
      getGovernments(),
    ]);
  } catch {
    // Budget/map data unavailable
  }

  const hasBudget = budgetSummary !== null;
  const maxCofogPct = cofog.length > 0 ? Math.max(...cofog.slice(0, 5).map((c) => c.pct_of_total)) : 0;
  const currentGov = governments.length > 0 ? governments[governments.length - 1] : null;

  return (
    <div className="space-y-8">
      {/* Hero: Live Revenue Counter */}
      {hasBudget && (
        <LiveRevenueCounter
          totalRevenue={budgetSummary!.total_revenue}
          latestMonth={budgetSummary!.latest_month}
          latestYear={budgetSummary!.latest_year}
        />
      )}

      {/* KPI Cards */}
      {hasBudget ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Despesa Total"
            value={formatCompactCurrency(budgetSummary!.total_expenditure * 1_000_000)}
            sub={`YTD ${budgetSummary!.latest_year} (${budgetSummary!.yoy_expenditure_change > 0 ? '+' : ''}${budgetSummary!.yoy_expenditure_change}% vs anterior)`}
            color="red"
          />
          <StatCard
            label="Receita Total"
            value={formatCompactCurrency(budgetSummary!.total_revenue * 1_000_000)}
            sub={`YTD ${budgetSummary!.latest_year}`}
            color="green"
          />
          <StatCard
            label="Saldo"
            value={formatCompactCurrency(Math.abs(budgetSummary!.balance) * 1_000_000)}
            sub={budgetSummary!.balance >= 0 ? 'Excedente' : 'Defice'}
            color={budgetSummary!.balance >= 0 ? 'green' : 'red'}
          />
          <StatCard
            label="Contratos Publicos"
            value={formatNumber(contractSummary.total_contracts)}
            sub={`${formatNumber(contractSummary.total_suppliers)} fornecedores`}
            color="blue"
          />
          <StatCard
            label="Valor Contratos"
            value={formatCompactCurrency(contractSummary.total_value)}
            sub={`${formatNumber(contractSummary.total_entities)} entidades`}
            color="amber"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total de Contratos" value={formatNumber(contractSummary.total_contracts)} />
          <StatCard label="Valor Total" value={formatCurrency(contractSummary.total_value)} />
          <StatCard label="Fornecedores" value={formatNumber(contractSummary.total_suppliers)} />
          <StatCard label="Entidades" value={formatNumber(contractSummary.total_entities)} />
        </div>
      )}

      {/* Main grid: Map + Sidebar */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* LEFT: Map */}
        <div className="lg:col-span-2">
          {districtData.length > 0 ? (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h2 className="mb-3 text-base font-semibold text-gray-900">Mapa de Despesa</h2>
              <HomepageMap districtData={districtData} governments={governments} />
            </div>
          ) : (
            <div className="flex h-[580px] items-center justify-center rounded-lg border bg-white">
              <p className="text-sm text-gray-400">Mapa indisponivel</p>
            </div>
          )}
        </div>

        {/* RIGHT: Government + COFOG + Top Suppliers */}
        <div className="space-y-4">
          {/* Current Government */}
          {currentGov && (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs font-medium uppercase text-gray-400">Governo Actual</p>
              <p className="mt-1 font-semibold">{currentGov.pm}</p>
              <p className="text-sm text-gray-500">{currentGov.party}</p>
            </div>
          )}

          {/* Top COFOG (5 items) */}
          {hasBudget && cofog.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h3 className="mb-3 text-sm font-semibold text-gray-700">Top Despesas (COFOG)</h3>
              <div className="space-y-2">
                {cofog.slice(0, 5).map((c) => (
                  <BarRow
                    key={c.classification_code}
                    label={c.classification_desc}
                    value={formatCompactCurrency(c.accumulated_value * 1_000_000)}
                    pct={c.pct_of_total}
                    maxPct={maxCofogPct}
                    color={COFOG_COLORS[c.classification_code] ?? 'bg-gray-400'}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Top 5 Suppliers */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-700">Top Fornecedores</h3>
              <Link href="/contratacao/fornecedores" className="text-xs text-blue-600 hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="space-y-2">
              {topSuppliers.map((s, i) => (
                <div key={s.supplier_id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-xs text-gray-400">{i + 1}.</span>
                    <Link
                      href={`/contratacao/fornecedores/${s.supplier_id}`}
                      className="truncate text-blue-600 hover:underline"
                    >
                      {s.name}
                    </Link>
                  </div>
                  <span className="ml-2 shrink-0 text-xs font-medium text-gray-600">
                    {formatCompactCurrency(s.total_value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/orcamento"
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Ver orcamento completo &rarr;
        </Link>
        <Link
          href="/contratacao/contratos"
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Explorar contratos &rarr;
        </Link>
        <Link
          href="/contratacao/analytics"
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Analytics &rarr;
        </Link>
      </div>
    </div>
  );
}
