import { sql, type RawBuilder } from 'kysely';
import { db } from '../../config/database.js';

// ─── Filter Types ───

export interface ExplorerFilters {
  governmentNumber?: number;
  year?: number;
  district?: string;
  municipality?: string;
  contractType?: string;
  procedureType?: string;
}

// ─── Shared Filter Helper ───
// Builds a Kysely sql fragment with parameterized bindings

function buildWhereClause(filters: ExplorerFilters, alias = 'c'): RawBuilder<unknown> {
  const parts: RawBuilder<unknown>[] = [];

  if (filters.governmentNumber !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.government_number`)} = ${filters.governmentNumber}`);
  }
  if (filters.year !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.year`)} = ${filters.year}`);
  }
  if (filters.district !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.district`)} = ${filters.district}`);
  }
  if (filters.municipality !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.municipality`)} = ${filters.municipality}`);
  }
  if (filters.contractType !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.contract_type`)} = ${filters.contractType}`);
  }
  if (filters.procedureType !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.procedure_type`)} = ${filters.procedureType}`);
  }

  if (parts.length === 0) return sql``;

  let combined = parts[0];
  for (let i = 1; i < parts.length; i++) {
    combined = sql`${combined} AND ${parts[i]}`;
  }
  return sql`WHERE ${combined}`;
}

function buildWhereClauseAnd(filters: ExplorerFilters, alias = 'c'): RawBuilder<unknown> {
  const parts: RawBuilder<unknown>[] = [];

  if (filters.governmentNumber !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.government_number`)} = ${filters.governmentNumber}`);
  }
  if (filters.year !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.year`)} = ${filters.year}`);
  }
  if (filters.district !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.district`)} = ${filters.district}`);
  }
  if (filters.municipality !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.municipality`)} = ${filters.municipality}`);
  }
  if (filters.contractType !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.contract_type`)} = ${filters.contractType}`);
  }
  if (filters.procedureType !== undefined) {
    parts.push(sql`${sql.ref(`${alias}.procedure_type`)} = ${filters.procedureType}`);
  }

  if (parts.length === 0) return sql`WHERE`;

  let combined = parts[0];
  for (let i = 1; i < parts.length; i++) {
    combined = sql`${combined} AND ${parts[i]}`;
  }
  return sql`WHERE ${combined} AND`;
}

function hasFilters(filters: ExplorerFilters): boolean {
  return Object.values(filters).some((v) => v !== undefined);
}

// ─── 1. Summary ───

export async function getExplorerSummary(filters: ExplorerFilters) {
  const where = buildWhereClause(filters);

  const result = await sql<{
    total_contracts: number;
    total_value: number;
    avg_value: number;
    unique_suppliers: number;
    unique_entities: number;
  }>`
    SELECT
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value,
      COALESCE(AVG(c.contract_price), 0)::float AS avg_value,
      COUNT(DISTINCT cs.supplier_id)::int AS unique_suppliers,
      COUNT(DISTINCT c.entity_id)::int AS unique_entities
    FROM public.contracts c
    LEFT JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    ${where}
  `.execute(db);

  return result.rows[0];
}

// ─── 2. Top Suppliers ───

export async function getExplorerTopSuppliers(filters: ExplorerFilters, limit: number = 20) {
  const where = buildWhereClause(filters);

  const result = await sql<{
    supplier_id: string;
    nif: string;
    name: string;
    total_contracts: number;
    total_value: number;
    avg_contract_value: number;
  }>`
    SELECT
      s.id AS supplier_id,
      s.nif,
      s.name,
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value,
      COALESCE(AVG(c.contract_price), 0)::float AS avg_contract_value
    FROM public.contracts c
    JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    JOIN public.suppliers s ON s.id = cs.supplier_id
    ${where}
    GROUP BY s.id, s.nif, s.name
    ORDER BY total_value DESC
    LIMIT ${limit}
  `.execute(db);

  return result.rows;
}

// ─── 3. Spending by Region ───

export async function getExplorerSpendingByRegion(filters: ExplorerFilters) {
  // If a district is selected, drill down to municipality level
  const groupCol = filters.district ? 'c.municipality' : 'c.district';
  const whereAnd = buildWhereClauseAnd(filters);

  const result = await sql<{
    region: string;
    total_contracts: number;
    total_value: number;
    unique_suppliers: number;
  }>`
    SELECT
      ${sql.ref(groupCol)} AS region,
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value,
      COUNT(DISTINCT cs.supplier_id)::int AS unique_suppliers
    FROM public.contracts c
    LEFT JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    ${whereAnd} ${sql.ref(groupCol)} IS NOT NULL
    GROUP BY ${sql.ref(groupCol)}
    ORDER BY total_value DESC
  `.execute(db);

  return result.rows;
}

// ─── 4. Spending by Type ───

export async function getExplorerSpendingByType(filters: ExplorerFilters) {
  const where = buildWhereClause(filters);

  const result = await sql<{
    contract_type: string;
    procedure_type: string | null;
    total_contracts: number;
    total_value: number;
  }>`
    SELECT
      c.contract_type,
      c.procedure_type,
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value
    FROM public.contracts c
    ${where}
    GROUP BY c.contract_type, c.procedure_type
    ORDER BY total_value DESC
  `.execute(db);

  return result.rows;
}

// ─── 5. Timeseries ───

export async function getExplorerTimeseries(filters: ExplorerFilters) {
  const where = buildWhereClause(filters);

  const result = await sql<{
    month: string;
    total_contracts: number;
    total_value: number;
  }>`
    SELECT
      TO_CHAR(DATE_TRUNC('month', c.signing_date), 'YYYY-MM') AS month,
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value
    FROM public.contracts c
    ${where}
    GROUP BY DATE_TRUNC('month', c.signing_date)
    ORDER BY month ASC
  `.execute(db);

  return result.rows;
}

// ─── 6. Government Comparison (enriched) ───

export async function getExplorerGovernmentComparison(district?: string) {
  const districtFilter = district
    ? sql`WHERE c.government_number IS NOT NULL AND c.district = ${district}`
    : sql`WHERE c.government_number IS NOT NULL`;

  const result = await sql<{
    government_number: number;
    total_contracts: number;
    total_value: number;
    avg_value: number;
    direct_award_count: number;
    open_tender_count: number;
  }>`
    SELECT
      c.government_number,
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value,
      COALESCE(AVG(c.contract_price), 0)::float AS avg_value,
      COUNT(*) FILTER (WHERE c.procedure_type IN ('direct_award', 'ajuste_direto_regime_geral'))::int AS direct_award_count,
      COUNT(*) FILTER (WHERE c.procedure_type IN ('open_tender', 'concurso_público_simplificado'))::int AS open_tender_count
    FROM public.contracts c
    ${districtFilter}
    GROUP BY c.government_number
    ORDER BY c.government_number
  `.execute(db);

  return result.rows;
}

// ─── 7. Top supplier per government ───

export async function getTopSupplierPerGovernment(district?: string) {
  const districtFilter = district
    ? sql`AND c.district = ${district}`
    : sql``;

  const result = await sql<{
    government_number: number;
    supplier_name: string;
    total_value: number;
  }>`
    SELECT DISTINCT ON (government_number)
      c.government_number,
      s.name AS supplier_name,
      SUM(c.contract_price)::float AS total_value
    FROM public.contracts c
    JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    JOIN public.suppliers s ON s.id = cs.supplier_id
    WHERE c.government_number IS NOT NULL
    ${districtFilter}
    GROUP BY c.government_number, s.id, s.name
    ORDER BY government_number, total_value DESC
  `.execute(db);

  return result.rows;
}

// ─── 8. Top contract type per government ───

export async function getTopContractTypePerGovernment(district?: string) {
  const districtFilter = district
    ? sql`AND c.district = ${district}`
    : sql``;

  const result = await sql<{
    government_number: number;
    contract_type: string;
    total_value: number;
  }>`
    SELECT DISTINCT ON (government_number)
      c.government_number,
      c.contract_type,
      SUM(c.contract_price)::float AS total_value
    FROM public.contracts c
    WHERE c.government_number IS NOT NULL
    ${districtFilter}
    GROUP BY c.government_number, c.contract_type
    ORDER BY government_number, total_value DESC
  `.execute(db);

  return result.rows;
}

// ─── 9. Procedure Breakdown ───

export async function getExplorerProcedureBreakdown(filters: ExplorerFilters) {
  const where = buildWhereClause(filters);

  const result = await sql<{
    procedure_type: string;
    total_contracts: number;
    total_value: number;
  }>`
    SELECT
      COALESCE(c.procedure_type, 'unknown') AS procedure_type,
      COUNT(*)::int AS total_contracts,
      COALESCE(SUM(c.contract_price), 0)::float AS total_value
    FROM public.contracts c
    ${where}
    GROUP BY c.procedure_type
    ORDER BY total_value DESC
  `.execute(db);

  // Calculate percentages
  const totalContracts = result.rows.reduce((s, r) => s + r.total_contracts, 0);
  const totalValue = result.rows.reduce((s, r) => s + r.total_value, 0);

  return result.rows.map((r) => ({
    ...r,
    pct_contracts: totalContracts > 0 ? Math.round((r.total_contracts / totalContracts) * 1000) / 10 : 0,
    pct_value: totalValue > 0 ? Math.round((r.total_value / totalValue) * 1000) / 10 : 0,
  }));
}
