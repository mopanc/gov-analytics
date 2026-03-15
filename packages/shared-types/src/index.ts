// ─── API Response Types ───
// Shared between @gov/api and @gov/web

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ─── Contract ───

export interface ContractSummary {
  id: string;
  source_id: string;
  contract_type: string;
  procedure_type: string | null;
  description: string | null;
  signing_date: string;
  initial_price: number | null;
  contract_price: number;
  cpv_code: string | null;
  year: number;
  entity_name: string;
  entity_nif: string;
}

export interface ContractDetail extends ContractSummary {
  publication_date: string | null;
  execution_deadline: number | null;
  execution_place: string | null;
  entity_id: string;
  suppliers: ContractSupplier[];
}

export interface ContractSupplier {
  id: string;
  nif: string;
  name: string;
  country: string;
  role: string;
  awarded_price: number | null;
}

// ─── Supplier ───

export interface Supplier {
  id: string;
  nif: string;
  name: string;
  country: string;
  created_at: string;
  updated_at: string;
}

export interface SupplierContract {
  id: string;
  description: string | null;
  contract_price: number;
  signing_date: string;
  procedure_type: string | null;
  entity_name: string;
  role: string;
  awarded_price: number | null;
}

// ─── Analytics ───

export interface DashboardSummary {
  total_contracts: number;
  total_value: number;
  total_suppliers: number;
  total_entities: number;
  latest_month: {
    month: string;
    num_contracts: number;
    total_value: number;
  } | null;
}

export interface TopSupplier {
  supplier_id: string;
  nif: string;
  name: string;
  total_contracts: number;
  total_value: number;
  avg_contract_value: number;
}

export interface YearlyBreakdown {
  year: number;
  procedure_type: string;
  total_contracts: number;
  total_value: number;
  avg_value: number;
  median_value: number;
}

export interface MonthlyTimeseries {
  month: string;
  contract_type: string;
  num_contracts: number;
  total_value: number;
  direct_awards: number;
  direct_award_value: number;
}

export interface EntityConcentration {
  entity_id: string;
  entity_name: string;
  unique_suppliers: number;
  total_spent: number;
  hhi_index: number;
}

// ─── Explorer ───

export interface ExplorerSummary {
  total_contracts: number;
  total_value: number;
  avg_value: number;
  unique_suppliers: number;
  unique_entities: number;
}

export interface ExplorerTopSupplier {
  supplier_id: string;
  nif: string;
  name: string;
  total_contracts: number;
  total_value: number;
  avg_contract_value: number;
}

export interface ExplorerRegionSpending {
  region: string;
  total_contracts: number;
  total_value: number;
  unique_suppliers: number;
}

export interface ExplorerTypeBreakdown {
  contract_type: string;
  procedure_type: string | null;
  total_contracts: number;
  total_value: number;
}

export interface ExplorerTimeseriesPoint {
  month: string;
  total_contracts: number;
  total_value: number;
}

export interface GovernmentComparison {
  government_number: number;
  pm: string;
  party: string;
  start: string;
  end: string | null;
  total_contracts: number;
  total_value: number;
  avg_value: number;
  duration_months: number;
  monthly_avg_value: number;
  direct_award_count: number;
  direct_award_pct: number;
  open_tender_count: number;
  open_tender_pct: number;
  top_contract_type: string;
  top_contract_type_value: number;
  top_supplier_name: string | null;
  top_supplier_value: number;
}

export interface ExplorerProcedureBreakdown {
  procedure_type: string;
  total_contracts: number;
  total_value: number;
  pct_contracts: number;
  pct_value: number;
}

// ─── Budget (DGO) ───

export interface BudgetSummary {
  latest_year: number;
  latest_month: number;
  total_expenditure: number;
  total_expenditure_functional: number;
  total_revenue: number;
  balance: number;
  yoy_expenditure_change: number;
}

export interface BudgetClassification {
  classification_code: string;
  classification_desc: string;
  accumulated_value: number;
  monthly_value: number;
  pct_of_total: number;
}

export interface BudgetTimeseriesPoint {
  year: number;
  month: number;
  total_expenditure: number;
  total_revenue: number;
  balance: number;
  label: string;
}

export interface BudgetFilters {
  years: { year: number; max_month: number }[];
}

// ─── Revenue Detail (SEO Anexo VI) ───

export interface RevenueDetailItem {
  parent_code: string;
  parent_desc: string;
  item_code: string;
  item_desc: string;
  accumulated_value: number;
  initial_forecast: number | null;
  execution_rate: number | null;
  yoy_change: number | null;
  pct_of_total: number;
}

export interface RevenueDetail {
  year: number;
  month: number;
  total: number;
  items: RevenueDetailItem[];
}

// ─── Eurostat (Administrações Públicas) ───

export interface GovBalanceByYear {
  year: number;
  total: number;           // S13 - Total AP (MIO_EUR)
  total_pct_gdp: number;   // S13 - Total AP (% PIB)
  central: number | null;  // S1311 - Admin Central (MIO_EUR)
  local: number | null;    // S1313 - Admin Local (MIO_EUR)
  social_security: number | null; // S1314 - Seg Social (MIO_EUR)
}

export interface ConsolidatedBalance {
  latest_year: number;
  balance_mio_eur: number;    // S13 total em M€
  balance_pct_gdp: number;    // S13 total em % PIB
  subsectors: {
    central: number | null;
    local: number | null;
    social_security: number | null;
  };
  history: GovBalanceByYear[];
}
