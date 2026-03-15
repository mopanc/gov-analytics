'use client';

import { useState, useCallback } from 'react';
import type {
  BudgetSummary,
  BudgetClassification,
  BudgetTimeseriesPoint,
  BudgetFilters,
  ConsolidatedBalance,
  RevenueDetail,
} from '@gov/shared-types';
import {
  getBudgetSummary as fetchSummary,
  getExpenditureFunctional as fetchCofog,
  getExpenditureEconomic as fetchEconomic,
  getRevenue as fetchRevenue,
  getGovernmentForYear as fetchGovernment,
  getRevenueDetail as fetchRevenueDetail,
} from '@/lib/api-client';
import type { Government } from '@/lib/api-client';
import BudgetSummaryCards from './components/BudgetSummaryCards';
import BudgetFiltersComponent from './components/BudgetFilters';
import GovernmentBanner from './components/GovernmentBanner';
import CofogBreakdown from './components/CofogBreakdown';
import EconomicBreakdown from './components/EconomicBreakdown';
import RevenueBreakdown from './components/RevenueBreakdown';
import RevenueExpenseTimeseries from './components/RevenueExpenseTimeseries';
import ConsolidatedBalanceCard from './components/ConsolidatedBalanceCard';
import RevenueDetailBreakdown from './components/RevenueDetailBreakdown';

interface OrcamentoClientProps {
  initialSummary: BudgetSummary;
  initialFilters: BudgetFilters;
  initialCofog: BudgetClassification[];
  initialEconomic: BudgetClassification[];
  initialRevenue: BudgetClassification[];
  initialTimeseries: BudgetTimeseriesPoint[];
  initialConsolidated: ConsolidatedBalance | null;
  initialGovernment: Government | null;
  initialRevenueDetail: RevenueDetail | null;
}

export default function OrcamentoClient({
  initialSummary,
  initialFilters,
  initialCofog,
  initialEconomic,
  initialRevenue,
  initialTimeseries,
  initialConsolidated,
  initialGovernment,
  initialRevenueDetail,
}: OrcamentoClientProps) {
  const [summary, setSummary] = useState(initialSummary);
  const [cofog, setCofog] = useState(initialCofog);
  const [economic, setEconomic] = useState(initialEconomic);
  const [revenue, setRevenue] = useState(initialRevenue);
  const [timeseries] = useState(initialTimeseries);
  const [government, setGovernment] = useState<Government | null>(initialGovernment);
  const [revenueDetail, setRevenueDetail] = useState<RevenueDetail | null>(initialRevenueDetail);
  const [selectedYear, setSelectedYear] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const handleYearChange = useCallback(async (year: number | undefined) => {
    setSelectedYear(year);
    setLoading(true);

    try {
      const [newSummary, newCofog, newEconomic, newRevenue] = await Promise.all([
        fetchSummary(year),
        fetchCofog(year),
        fetchEconomic(year),
        fetchRevenue(year),
      ]);

      setSummary(newSummary);
      setCofog(newCofog);
      setEconomic(newEconomic);
      setRevenue(newRevenue);

      // Fetch revenue detail
      const newDetail = await fetchRevenueDetail(year).catch(() => null);
      setRevenueDetail(newDetail);

      // Fetch government for the selected year
      const targetYear = year ?? newSummary.latest_year;
      const gov = await fetchGovernment(targetYear).catch(() => null);
      setGovernment(gov);
    } catch (err) {
      console.error('Budget fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orçamento do Estado</h1>
          <p className="mt-1 text-sm text-gray-500">
            Execução orçamental — Fonte: DGO (Direcção-Geral do Orçamento)
          </p>
        </div>
        <BudgetFiltersComponent
          years={initialFilters.years}
          selectedYear={selectedYear}
          onYearChange={handleYearChange}
        />
      </div>

      {/* Government in power */}
      <GovernmentBanner government={government} year={selectedYear ?? summary.latest_year} />

      {/* Summary Cards */}
      <BudgetSummaryCards data={summary} loading={loading} />

      {/* Consolidated Balance: Estado vs Administrações Públicas */}
      <ConsolidatedBalanceCard
        consolidated={initialConsolidated}
        stateBudget={summary}
        selectedYear={selectedYear}
      />

      {/* Timeseries */}
      <RevenueExpenseTimeseries data={timeseries} />

      {/* Breakdowns */}
      <div className="grid gap-6 lg:grid-cols-2">
        <CofogBreakdown data={cofog} loading={loading} year={selectedYear ?? summary.latest_year} />
        <RevenueBreakdown data={revenue} loading={loading} year={selectedYear ?? summary.latest_year} />
      </div>

      {/* Revenue Detail: impostos individuais (SEO Anexo VI) */}
      <RevenueDetailBreakdown
        data={revenueDetail}
        loading={loading}
        year={selectedYear ?? summary.latest_year}
      />

      {/* Economic Breakdown (full width) */}
      <EconomicBreakdown data={economic} loading={loading} year={selectedYear ?? summary.latest_year} />
    </div>
  );
}
