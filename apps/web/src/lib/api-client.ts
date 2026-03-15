import type {
  PaginatedResponse,
  ContractSummary,
  ContractDetail,
  Supplier,
  SupplierContract,
  DashboardSummary,
  TopSupplier,
  YearlyBreakdown,
  MonthlyTimeseries,
  EntityConcentration,
  ExplorerSummary,
  ExplorerTopSupplier,
  ExplorerRegionSpending,
  ExplorerTypeBreakdown,
  ExplorerTimeseriesPoint,
  GovernmentComparison,
  ExplorerProcedureBreakdown,
  BudgetSummary,
  BudgetClassification,
  BudgetTimeseriesPoint,
  BudgetFilters,
  ConsolidatedBalance,
  RevenueDetail,
} from '@gov/shared-types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

async function fetchApi<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${API_BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url.toString(), { next: { revalidate: 300 } });
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

// Contracts
export const getContracts = (params?: Record<string, string>) =>
  fetchApi<PaginatedResponse<ContractSummary>>('/contracts', params);

export const getContract = (id: string) =>
  fetchApi<ContractDetail>(`/contracts/${id}`);

// Suppliers
export const getSuppliers = (params?: Record<string, string>) =>
  fetchApi<PaginatedResponse<Supplier>>('/suppliers', params);

export const getSupplier = (id: string) =>
  fetchApi<Supplier>(`/suppliers/${id}`);

export const getSupplierContracts = (id: string, params?: Record<string, string>) =>
  fetchApi<PaginatedResponse<SupplierContract>>(`/suppliers/${id}/contracts`, params);

// Analytics
export const getDashboardSummary = () =>
  fetchApi<DashboardSummary>('/analytics/summary');

export const getTopSuppliers = (limit = 20) =>
  fetchApi<TopSupplier[]>('/analytics/top-suppliers', { limit: String(limit) });

export const getYearlyBreakdown = () =>
  fetchApi<YearlyBreakdown[]>('/analytics/yearly-breakdown');

export const getMonthlyTimeseries = (startDate?: string, endDate?: string) =>
  fetchApi<MonthlyTimeseries[]>('/analytics/monthly-timeseries', {
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
  });

export const getEntityConcentration = (limit = 20) =>
  fetchApi<EntityConcentration[]>('/analytics/entity-concentration', { limit: String(limit) });

// Map / Location
export interface DistrictSpending {
  district: string;
  total_contracts: number;
  total_value: number;
  unique_entities: number;
  unique_suppliers: number;
  avg_value: number;
  direct_awards: number;
}

export interface MunicipalitySpending {
  district: string;
  municipality: string;
  total_contracts: number;
  total_value: number;
  unique_entities: number;
  unique_suppliers: number;
  avg_value: number;
}

export interface FiltersData {
  years: number[];
  districts: { district: string; count: number }[];
}

export interface Government {
  number: number;
  pm: string;
  party: string;
  start: string;
  end: string | null;
  finance_minister: string;
}

export const getSpendingByDistrict = () =>
  fetchApi<DistrictSpending[]>('/analytics/spending-by-district');

export const getSpendingByMunicipality = (district?: string) =>
  fetchApi<MunicipalitySpending[]>('/analytics/spending-by-municipality', {
    ...(district && { district }),
  });

export const getFilters = () =>
  fetchApi<FiltersData>('/analytics/filters');

export const getGovernments = () =>
  fetchApi<Government[]>('/analytics/governments');

export const getGovernmentForYear = (year: number) =>
  fetchApi<Government>(`/analytics/government/${year}`);

// ─── Client-side fetch (no Next.js cache) ───

const CLIENT_API_BASE =
  typeof window !== 'undefined'
    ? (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api')
    : API_BASE;

async function fetchApiClient<T>(
  path: string,
  params?: Record<string, string>,
  signal?: AbortSignal,
): Promise<T> {
  const url = new URL(`${CLIENT_API_BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

// ─── Explorer ───

export type ExplorerFilterParams = Record<string, string>;

export const getExplorerSummary = (params?: ExplorerFilterParams, signal?: AbortSignal) =>
  fetchApiClient<ExplorerSummary>('/analytics/explorer/summary', params, signal);

export const getExplorerTopSuppliers = (params?: ExplorerFilterParams, signal?: AbortSignal) =>
  fetchApiClient<ExplorerTopSupplier[]>('/analytics/explorer/top-suppliers', { limit: '20', ...params }, signal);

export const getExplorerSpendingByRegion = (params?: ExplorerFilterParams, signal?: AbortSignal) =>
  fetchApiClient<ExplorerRegionSpending[]>('/analytics/explorer/spending-by-region', params, signal);

export const getExplorerSpendingByType = (params?: ExplorerFilterParams, signal?: AbortSignal) =>
  fetchApiClient<ExplorerTypeBreakdown[]>('/analytics/explorer/spending-by-type', params, signal);

export const getExplorerTimeseries = (params?: ExplorerFilterParams, signal?: AbortSignal) =>
  fetchApiClient<ExplorerTimeseriesPoint[]>('/analytics/explorer/timeseries', params, signal);

export const getExplorerProcedureBreakdown = (params?: ExplorerFilterParams, signal?: AbortSignal) =>
  fetchApiClient<ExplorerProcedureBreakdown[]>('/analytics/explorer/procedure-breakdown', params, signal);

export const getExplorerGovernmentComparison = (district?: string, signal?: AbortSignal) =>
  fetchApiClient<GovernmentComparison[]>(
    '/analytics/explorer/government-comparison',
    district ? { district } : undefined,
    signal,
  );

// ─── Budget (DGO) ───

export const getBudgetSummary = (year?: number) =>
  fetchApi<BudgetSummary>('/budgets/summary', year ? { year: String(year) } : undefined);

export const getExpenditureFunctional = (year?: number, month?: number) =>
  fetchApi<BudgetClassification[]>('/budgets/expenditure/functional', {
    ...(year && { year: String(year) }),
    ...(month && { month: String(month) }),
  });

export const getExpenditureEconomic = (year?: number, month?: number) =>
  fetchApi<BudgetClassification[]>('/budgets/expenditure/economic', {
    ...(year && { year: String(year) }),
    ...(month && { month: String(month) }),
  });

export const getRevenue = (year?: number, month?: number) =>
  fetchApi<BudgetClassification[]>('/budgets/revenue', {
    ...(year && { year: String(year) }),
    ...(month && { month: String(month) }),
  });

export const getBudgetTimeseries = (startYear?: number, endYear?: number) =>
  fetchApi<BudgetTimeseriesPoint[]>('/budgets/timeseries', {
    ...(startYear && { startYear: String(startYear) }),
    ...(endYear && { endYear: String(endYear) }),
  });

export const getBudgetFilters = () =>
  fetchApi<BudgetFilters>('/budgets/filters');

export const getConsolidatedBalance = () =>
  fetchApi<ConsolidatedBalance>('/budgets/consolidated');

export const getRevenueDetail = (year?: number, month?: number) =>
  fetchApi<RevenueDetail>('/budgets/revenue/detail', {
    ...(year && { year: String(year) }),
    ...(month && { month: String(month) }),
  });
