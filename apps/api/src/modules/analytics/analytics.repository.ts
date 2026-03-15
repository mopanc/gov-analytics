import { sql } from 'kysely';
import { db } from '../../config/database.js';

export async function getTopSuppliers(limit: number = 20) {
  return sql<{
    supplier_id: string;
    nif: string;
    name: string;
    total_contracts: number;
    total_value: number;
    avg_contract_value: number;
  }>`
    SELECT * FROM analytics.top_suppliers_by_volume
    ORDER BY total_value DESC
    LIMIT ${limit}
  `.execute(db);
}

export async function getYearlyBreakdown() {
  return sql<{
    year: number;
    procedure_type: string;
    total_contracts: number;
    total_value: number;
    avg_value: number;
    median_value: number;
  }>`
    SELECT * FROM analytics.yearly_procedure_breakdown
    ORDER BY year DESC, total_value DESC
  `.execute(db);
}

export async function getMonthlyTimeseries(startDate?: string, endDate?: string) {
  type Row = {
    month: string;
    contract_type: string;
    num_contracts: number;
    total_value: number;
    direct_awards: number;
    direct_award_value: number;
  };

  let query = db
    .selectFrom('analytics.monthly_contract_timeseries' as never)
    .selectAll()
    .orderBy('month' as never, 'asc');

  if (startDate) {
    query = query.where('month' as never, '>=', startDate as never);
  }
  if (endDate) {
    query = query.where('month' as never, '<=', endDate as never);
  }

  const rows = await query.execute();
  return { rows: rows as unknown as Row[] };
}

export async function getEntityConcentration(limit: number = 20) {
  return sql<{
    entity_id: string;
    entity_name: string;
    unique_suppliers: number;
    total_spent: number;
    hhi_index: number;
  }>`
    SELECT * FROM analytics.entity_supplier_concentration
    ORDER BY total_spent DESC
    LIMIT ${limit}
  `.execute(db);
}

export async function getSpendingByDistrict() {
  return sql<{
    district: string;
    total_contracts: number;
    total_value: number;
    unique_entities: number;
    unique_suppliers: number;
    avg_value: number;
    direct_awards: number;
  }>`
    SELECT
      district,
      total_contracts::int,
      total_value::float,
      unique_entities::int,
      unique_suppliers::int,
      avg_value::float,
      direct_awards::int
    FROM analytics.spending_by_district
    ORDER BY total_value DESC
  `.execute(db);
}

export async function getSpendingByMunicipality(district?: string) {
  const cols = `district, municipality, total_contracts::int, total_value::float, unique_entities::int, unique_suppliers::int, avg_value::float`;
  if (district) {
    return sql<{
      district: string;
      municipality: string;
      total_contracts: number;
      total_value: number;
      unique_entities: number;
      unique_suppliers: number;
      avg_value: number;
    }>`
      SELECT ${sql.raw(cols)} FROM analytics.spending_by_municipality
      WHERE district = ${district}
      ORDER BY total_value DESC
    `.execute(db);
  }
  return sql<{
    district: string;
    municipality: string;
    total_contracts: number;
    total_value: number;
    unique_entities: number;
    unique_suppliers: number;
    avg_value: number;
  }>`
    SELECT ${sql.raw(cols)} FROM analytics.spending_by_municipality
    ORDER BY total_value DESC
  `.execute(db);
}

export async function getAvailableYears() {
  return sql<{ year: number }>`
    SELECT DISTINCT year FROM public.contracts ORDER BY year DESC
  `.execute(db);
}

export async function getAvailableDistricts() {
  return sql<{ district: string; count: number }>`
    SELECT district, COUNT(*)::int as count
    FROM public.contracts
    WHERE district IS NOT NULL
    GROUP BY district
    ORDER BY district
  `.execute(db);
}

export async function getDashboardSummary() {
  const [totals, latestMonth] = await Promise.all([
    sql<{
      total_contracts: number;
      total_value: number;
      total_suppliers: number;
      total_entities: number;
    }>`
      SELECT
        (SELECT COUNT(*) FROM public.contracts)::int AS total_contracts,
        (SELECT COALESCE(SUM(contract_price), 0) FROM public.contracts) AS total_value,
        (SELECT COUNT(*) FROM public.suppliers)::int AS total_suppliers,
        (SELECT COUNT(*) FROM public.entities)::int AS total_entities
    `.execute(db),
    sql<{ month: string; num_contracts: number; total_value: number }>`
      SELECT month, num_contracts, total_value
      FROM analytics.monthly_contract_timeseries
      ORDER BY month DESC
      LIMIT 1
    `.execute(db),
  ]);

  return {
    ...totals.rows[0],
    latest_month: latestMonth.rows[0] ?? null,
  };
}
