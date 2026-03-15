'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import type { Government, FiltersData } from '@/lib/api-client';
import {
  getExplorerSummary,
  getExplorerTopSuppliers,
  getExplorerSpendingByRegion,
  getExplorerSpendingByType,
  getExplorerTimeseries,
  getExplorerProcedureBreakdown,
  getExplorerGovernmentComparison,
} from '@/lib/api-client';
import type {
  ExplorerSummary,
  ExplorerTopSupplier,
  ExplorerRegionSpending,
  ExplorerTypeBreakdown,
  ExplorerTimeseriesPoint,
  ExplorerProcedureBreakdown,
  GovernmentComparison,
} from '@gov/shared-types';

import ExplorerFilters from './components/ExplorerFilters';
import SummaryCards from './components/SummaryCards';
import TimeseriesChart from './components/TimeseriesChart';
import TypeBreakdown from './components/TypeBreakdown';
import ProcedureBreakdownComponent from './components/ProcedureBreakdown';
import SpendingByRegion from './components/SpendingByRegion';
import TopSuppliersTable from './components/TopSuppliersTable';
import GovernmentCompare from './components/GovernmentCompare';

interface ExplorerClientProps {
  governments: Government[];
  filtersData: FiltersData;
}

const FILTER_KEYS = ['governmentNumber', 'year', 'district', 'contractType', 'procedureType'] as const;

type FilterState = Record<(typeof FILTER_KEYS)[number], string>;

const EMPTY_FILTERS: FilterState = {
  governmentNumber: '',
  year: '',
  district: '',
  contractType: '',
  procedureType: '',
};

export default function ExplorerClient({ governments, filtersData }: ExplorerClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const abortRef = useRef<AbortController>(undefined);

  // Initialize filters from URL
  const [filters, setFilters] = useState<FilterState>(() => {
    const initial = { ...EMPTY_FILTERS };
    for (const key of FILTER_KEYS) {
      initial[key] = searchParams.get(key) ?? '';
    }
    return initial;
  });

  // Data states
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<ExplorerSummary | null>(null);
  const [topSuppliers, setTopSuppliers] = useState<ExplorerTopSupplier[]>([]);
  const [regionSpending, setRegionSpending] = useState<ExplorerRegionSpending[]>([]);
  const [typeBreakdown, setTypeBreakdown] = useState<ExplorerTypeBreakdown[]>([]);
  const [timeseries, setTimeseries] = useState<ExplorerTimeseriesPoint[]>([]);
  const [procedureBreakdown, setProcedureBreakdown] = useState<ExplorerProcedureBreakdown[]>([]);
  const [govComparison, setGovComparison] = useState<GovernmentComparison[]>([]);
  const [govLoading, setGovLoading] = useState(true);

  // Build query params from filter state
  const buildParams = useCallback((f: FilterState): Record<string, string> => {
    const params: Record<string, string> = {};
    for (const key of FILTER_KEYS) {
      if (f[key]) params[key] = f[key];
    }
    return params;
  }, []);

  // Fetch data based on current filters
  const fetchData = useCallback(
    async (f: FilterState) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const { signal } = controller;

      setLoading(true);
      const params = buildParams(f);

      try {
        const [summaryRes, suppliersRes, regionRes, typeRes, timeseriesRes, procedureRes] =
          await Promise.all([
            getExplorerSummary(params, signal),
            getExplorerTopSuppliers(params, signal),
            getExplorerSpendingByRegion(params, signal),
            getExplorerSpendingByType(params, signal),
            getExplorerTimeseries(params, signal),
            getExplorerProcedureBreakdown(params, signal),
          ]);

        if (!signal.aborted) {
          setSummary(summaryRes);
          setTopSuppliers(suppliersRes);
          setRegionSpending(regionRes);
          setTypeBreakdown(typeRes);
          setTimeseries(timeseriesRes);
          setProcedureBreakdown(procedureRes);
          setLoading(false);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        console.error('Explorer fetch error:', err);
        setLoading(false);
      }
    },
    [buildParams],
  );

  // Fetch government comparison (separate, only filtered by district)
  const fetchGovComparison = useCallback(async (district?: string) => {
    setGovLoading(true);
    try {
      const res = await getExplorerGovernmentComparison(district || undefined);
      setGovComparison(res);
    } catch (err) {
      console.error('Government comparison fetch error:', err);
    } finally {
      setGovLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchData(filters);
    fetchGovComparison(filters.district || undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync URL when filters change
  const syncUrl = useCallback(
    (f: FilterState) => {
      const params = new URLSearchParams();
      for (const key of FILTER_KEYS) {
        if (f[key]) params.set(key, f[key]);
      }
      const qs = params.toString();
      router.replace(qs ? `/contratacao/analytics?${qs}` : '/contratacao/analytics', { scroll: false });
    },
    [router],
  );

  const applyFilters = useCallback(
    (next: FilterState, changedKey?: string) => {
      setFilters(next);
      syncUrl(next);

      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        fetchData(next);
        if (!changedKey || changedKey === 'district') {
          fetchGovComparison(next.district || undefined);
        }
      }, 150);
    },
    [syncUrl, fetchData, fetchGovComparison],
  );

  const handleFilterChange = useCallback(
    (key: string, value: string) => {
      applyFilters({ ...filters, [key]: value }, key);
    },
    [filters, applyFilters],
  );

  const handleReset = useCallback(() => {
    applyFilters(EMPTY_FILTERS);
  }, [applyFilters]);

  // Called from GovernmentCompare table row click
  const handleSelectGovernment = useCallback(
    (governmentNumber: string) => {
      applyFilters({ ...filters, governmentNumber }, 'governmentNumber');
    },
    [filters, applyFilters],
  );

  return (
    <div className="space-y-6">
      {/* Filters */}
      <ExplorerFilters
        governments={governments}
        filtersData={filtersData}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* Summary Cards */}
      <SummaryCards data={summary} loading={loading} />

      {/* Government Comparison Table */}
      <GovernmentCompare
        data={govComparison}
        loading={govLoading}
        onSelectGovernment={handleSelectGovernment}
      />

      {/* Row: Timeseries + Procedure Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TimeseriesChart data={timeseries} loading={loading} />
        <ProcedureBreakdownComponent data={procedureBreakdown} loading={loading} />
      </div>

      {/* Row: Contract Types + Region */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TypeBreakdown data={typeBreakdown} loading={loading} />
        <SpendingByRegion data={regionSpending} loading={loading} />
      </div>

      {/* Top Suppliers (full width) */}
      <TopSuppliersTable data={topSuppliers} loading={loading} />
    </div>
  );
}
