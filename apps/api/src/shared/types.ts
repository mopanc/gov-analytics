import type { ColumnType, Generated, Insertable, Selectable, Updateable } from 'kysely';

// ─── Meta Schema ───

export interface IngestionRunTable {
  id: Generated<string>;
  source_name: string;
  status: string;
  file_path: string | null;
  file_checksum: string | null;
  file_size_bytes: number | null;
  rows_downloaded: Generated<number>;
  rows_parsed: Generated<number>;
  rows_inserted: Generated<number>;
  rows_duplicates: Generated<number>;
  started_at: ColumnType<Date, string | undefined, string>;
  completed_at: ColumnType<Date, string | undefined, string>;
  error_message: string | null;
  created_at: Generated<Date>;
}

export interface SourceFileTable {
  id: Generated<string>;
  source_name: string;
  file_url: string;
  file_checksum: string;
  file_date: string;
  file_path: string;
  downloaded_at: Generated<Date>;
}

// ─── Staging Schema ───

export interface ContractsRawTable {
  id: Generated<number>;
  ingestion_run_id: string;
  raw_data: unknown; // JSONB
  row_hash: string;
  created_at: Generated<Date>;
}

// ─── Public Schema ───

export interface EntityTable {
  id: Generated<string>;
  nif: string;
  name: string;
  entity_type: string | null;
  district: string | null;
  created_at: Generated<Date>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export interface SupplierTable {
  id: Generated<string>;
  nif: string;
  name: string;
  country: string;
  created_at: Generated<Date>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export interface ContractTable {
  id: Generated<string>;
  source_id: string;
  entity_id: string;
  contract_type: string;
  procedure_type: string | null;
  description: string | null;
  signing_date: string;
  publication_date: string | null;
  close_date: string | null;
  execution_deadline: number | null;
  execution_place: string | null;
  district: string | null;
  municipality: string | null;
  cpv_code: string | null;
  initial_price: number | null;
  contract_price: number;
  base_price: number | null;
  effective_price: number | null;
  announcement_id: string | null;
  contract_fundamentation: string | null;
  is_centralized: boolean;
  government_number: number | null;
  year: number;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export interface ContractSupplierTable {
  contract_id: string;
  supplier_id: string;
  role: string;
  awarded_price: number | null;
}

export interface BudgetExecutionTable {
  id: Generated<string>;
  entity_id: string;
  year: number;
  month: number | null;
  budget_program: string | null;
  economic_class: string | null;
  functional_class: string | null;
  organic_class: string | null;
  approved_amount: number | null;
  committed_amount: number | null;
  paid_amount: number | null;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
}

// ─── DGO Budget Tables ───

export interface DgoExpenditureFunctionalTable {
  id: Generated<string>;
  year: number;
  month: number;
  classification_code: string;
  classification_desc: string;
  classification_level: number;
  accumulated_value: number;
  monthly_value: number | null;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
}

export interface DgoExpenditureEconomicTable {
  id: Generated<string>;
  year: number;
  month: number;
  classification_code: string;
  classification_desc: string;
  classification_level: number;
  accumulated_value: number;
  monthly_value: number | null;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
}

export interface DgoRevenueEconomicTable {
  id: Generated<string>;
  year: number;
  month: number;
  classification_code: string;
  classification_desc: string;
  classification_level: number;
  accumulated_value: number;
  monthly_value: number | null;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
}

export interface DgoIndicatorsTable {
  id: Generated<string>;
  year: number;
  month: number;
  indicator_code: string;
  indicator_desc: string;
  accumulated_value: number;
  monthly_value: number | null;
  source_name: string;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
}

// ─── DGO Revenue Detail (SEO PDF) ───

export interface DgoRevenueDetailTable {
  id: Generated<string>;
  year: number;
  month: number;
  parent_code: string;
  parent_desc: string;
  item_code: string;
  item_desc: string;
  initial_forecast: number | null;
  revised_forecast: number | null;
  accumulated_value: number;
  execution_rate: number | null;
  yoy_change: number | null;
  source_checksum: string;
  ingestion_run_id: string | null;
  created_at: Generated<Date>;
}

// ─── Database Interface ───

export interface Database {
  // Meta
  'meta.ingestion_runs': IngestionRunTable;
  'meta.source_files': SourceFileTable;

  // Staging
  'staging.contracts_raw': ContractsRawTable;

  // Public
  'public.entities': EntityTable;
  'public.suppliers': SupplierTable;
  'public.contracts': ContractTable;
  'public.contract_suppliers': ContractSupplierTable;
  'public.budget_executions': BudgetExecutionTable;

  // DGO Budget
  'public.dgo_expenditure_functional': DgoExpenditureFunctionalTable;
  'public.dgo_expenditure_economic': DgoExpenditureEconomicTable;
  'public.dgo_revenue_economic': DgoRevenueEconomicTable;
  'public.dgo_indicators': DgoIndicatorsTable;
  'public.dgo_revenue_detail': DgoRevenueDetailTable;
}

// ─── Convenience Types ───

export type Entity = Selectable<EntityTable>;
export type NewEntity = Insertable<EntityTable>;
export type EntityUpdate = Updateable<EntityTable>;

export type Supplier = Selectable<SupplierTable>;
export type NewSupplier = Insertable<SupplierTable>;

export type Contract = Selectable<ContractTable>;
export type NewContract = Insertable<ContractTable>;

export type IngestionRun = Selectable<IngestionRunTable>;
