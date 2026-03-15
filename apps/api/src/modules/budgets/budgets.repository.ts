import { sql } from 'kysely';
import { db } from '../../config/database.js';

// ─── 1. Budget Summary (latest available data) ───

export async function getBudgetSummary(year?: number) {
  // Get the latest year/month with data
  const latestResult = await sql<{ year: number; month: number }>`
    SELECT year, month FROM public.dgo_expenditure_functional
    ${year ? sql`WHERE year = ${year}` : sql``}
    ORDER BY year DESC, month DESC
    LIMIT 1
  `.execute(db);

  if (latestResult.rows.length === 0) return null;

  const { year: latestYear, month: latestMonth } = latestResult.rows[0];

  // Get totals for the latest month (accumulated = YTD)
  const [expFunc, expEcon, rev] = await Promise.all([
    sql<{ total: number }>`
      SELECT COALESCE(SUM(accumulated_value), 0)::float AS total
      FROM public.dgo_expenditure_functional
      WHERE year = ${latestYear} AND month = ${latestMonth}
        AND classification_level = 1
        AND classification_code != '99'
    `.execute(db),
    sql<{ total: number }>`
      SELECT COALESCE(SUM(accumulated_value), 0)::float AS total
      FROM public.dgo_expenditure_economic
      WHERE year = ${latestYear} AND month = ${latestMonth}
        AND classification_level = 1
        AND classification_code != '99'
    `.execute(db),
    sql<{ total: number }>`
      SELECT COALESCE(SUM(accumulated_value), 0)::float AS total
      FROM public.dgo_revenue_economic
      WHERE year = ${latestYear} AND month = ${latestMonth}
        AND classification_level = 1
        AND classification_code != '99'
    `.execute(db),
  ]);

  const totalExpenditure = expEcon.rows[0]?.total ?? 0;
  const totalRevenue = rev.rows[0]?.total ?? 0;

  // Get previous year same month for YoY comparison
  const prevExpResult = await sql<{ total: number }>`
    SELECT COALESCE(SUM(accumulated_value), 0)::float AS total
    FROM public.dgo_expenditure_economic
    WHERE year = ${latestYear - 1} AND month = ${latestMonth}
      AND classification_level = 1
      AND classification_code != '99'
  `.execute(db);

  const prevExpenditure = prevExpResult.rows[0]?.total ?? 0;
  const yoyExpChange = prevExpenditure > 0
    ? Math.round(((totalExpenditure - prevExpenditure) / prevExpenditure) * 1000) / 10
    : 0;

  return {
    latest_year: latestYear,
    latest_month: latestMonth,
    total_expenditure: totalExpenditure,
    total_expenditure_functional: expFunc.rows[0]?.total ?? 0,
    total_revenue: totalRevenue,
    balance: totalRevenue - totalExpenditure,
    yoy_expenditure_change: yoyExpChange,
  };
}

// ─── 2. Expenditure by Function (COFOG) ───

export async function getExpenditureByFunction(year?: number, month?: number) {
  // Default to latest
  const latest = await getLatestPeriod('dgo_expenditure_functional', year);
  const targetYear = year ?? latest.year;
  const targetMonth = month ?? latest.month;

  const result = await sql<{
    classification_code: string;
    classification_desc: string;
    accumulated_value: number;
    monthly_value: number;
  }>`
    SELECT
      classification_code,
      classification_desc,
      accumulated_value::float,
      COALESCE(monthly_value, 0)::float AS monthly_value
    FROM public.dgo_expenditure_functional
    WHERE year = ${targetYear} AND month = ${targetMonth}
      AND classification_code != '99'
    ORDER BY accumulated_value DESC
  `.execute(db);

  const total = result.rows.reduce((s, r) => s + r.accumulated_value, 0);

  return result.rows.map((r) => ({
    ...r,
    pct_of_total: total > 0 ? Math.round((r.accumulated_value / total) * 1000) / 10 : 0,
  }));
}

// ─── 3. Expenditure by Economic Classification ───

export async function getExpenditureByEconomic(year?: number, month?: number) {
  const latest = await getLatestPeriod('dgo_expenditure_economic', year);
  const targetYear = year ?? latest.year;
  const targetMonth = month ?? latest.month;

  const result = await sql<{
    classification_code: string;
    classification_desc: string;
    accumulated_value: number;
    monthly_value: number;
  }>`
    SELECT
      classification_code,
      classification_desc,
      accumulated_value::float,
      COALESCE(monthly_value, 0)::float AS monthly_value
    FROM public.dgo_expenditure_economic
    WHERE year = ${targetYear} AND month = ${targetMonth}
      AND classification_code != '99'
    ORDER BY accumulated_value DESC
  `.execute(db);

  const total = result.rows.reduce((s, r) => s + r.accumulated_value, 0);

  return result.rows.map((r) => ({
    ...r,
    pct_of_total: total > 0 ? Math.round((r.accumulated_value / total) * 1000) / 10 : 0,
  }));
}

// ─── 4. Revenue by Economic Classification ───

export async function getRevenueByEconomic(year?: number, month?: number) {
  const latest = await getLatestPeriod('dgo_revenue_economic', year);
  const targetYear = year ?? latest.year;
  const targetMonth = month ?? latest.month;

  const result = await sql<{
    classification_code: string;
    classification_desc: string;
    accumulated_value: number;
    monthly_value: number;
  }>`
    SELECT
      classification_code,
      classification_desc,
      accumulated_value::float,
      COALESCE(monthly_value, 0)::float AS monthly_value
    FROM public.dgo_revenue_economic
    WHERE year = ${targetYear} AND month = ${targetMonth}
      AND classification_code != '99'
    ORDER BY accumulated_value DESC
  `.execute(db);

  const total = result.rows.reduce((s, r) => s + r.accumulated_value, 0);

  return result.rows.map((r) => ({
    ...r,
    pct_of_total: total > 0 ? Math.round((r.accumulated_value / total) * 1000) / 10 : 0,
  }));
}

// ─── 5. Budget Timeseries (monthly expenditure vs revenue) ───

export async function getBudgetTimeseries(startYear?: number, endYear?: number) {
  const sy = startYear ?? 2021;
  const ey = endYear ?? new Date().getFullYear();

  const result = await sql<{
    year: number;
    month: number;
    total_expenditure: number;
    total_revenue: number;
  }>`
    SELECT
      e.year, e.month,
      e.total_exp::float AS total_expenditure,
      COALESCE(r.total_rev, 0)::float AS total_revenue
    FROM (
      SELECT year, month, SUM(monthly_value)::float AS total_exp
      FROM public.dgo_expenditure_economic
      WHERE year >= ${sy} AND year <= ${ey}
        AND classification_level = 1
        AND classification_code != '99'
        AND monthly_value IS NOT NULL
      GROUP BY year, month
    ) e
    LEFT JOIN (
      SELECT year, month, SUM(monthly_value)::float AS total_rev
      FROM public.dgo_revenue_economic
      WHERE year >= ${sy} AND year <= ${ey}
        AND classification_level = 1
        AND classification_code != '99'
        AND monthly_value IS NOT NULL
      GROUP BY year, month
    ) r ON r.year = e.year AND r.month = e.month
    ORDER BY e.year, e.month
  `.execute(db);

  return result.rows.map((r) => ({
    ...r,
    balance: r.total_revenue - r.total_expenditure,
    label: `${r.year}-${String(r.month).padStart(2, '0')}`,
  }));
}

// ─── 6. Available Filters (years) ───

export async function getBudgetFilters() {
  const result = await sql<{ year: number; max_month: number }>`
    SELECT year, MAX(month)::int AS max_month
    FROM public.dgo_expenditure_functional
    GROUP BY year
    ORDER BY year DESC
  `.execute(db);

  return { years: result.rows };
}

// ─── 7. Consolidated Balance (Eurostat) ───

export async function getConsolidatedBalance() {
  const result = await sql<{
    year: number;
    sector: string;
    unit: string;
    value: number;
  }>`
    SELECT year, sector, unit, value::float
    FROM public.eurostat_gov_balance
    ORDER BY year DESC, sector, unit
  `.execute(db);

  if (result.rows.length === 0) return null;

  // Group by year
  const byYear = new Map<number, {
    total: number;
    total_pct_gdp: number;
    central: number | null;
    local: number | null;
    social_security: number | null;
  }>();

  for (const row of result.rows) {
    if (!byYear.has(row.year)) {
      byYear.set(row.year, {
        total: 0,
        total_pct_gdp: 0,
        central: null,
        local: null,
        social_security: null,
      });
    }
    const entry = byYear.get(row.year)!;

    if (row.unit === 'MIO_EUR') {
      if (row.sector === 'S13') entry.total = row.value;
      else if (row.sector === 'S1311') entry.central = row.value;
      else if (row.sector === 'S1313') entry.local = row.value;
      else if (row.sector === 'S1314') entry.social_security = row.value;
    } else if (row.unit === 'PC_GDP' && row.sector === 'S13') {
      entry.total_pct_gdp = row.value;
    }
  }

  const history = Array.from(byYear.entries())
    .map(([year, data]) => ({ year, ...data }))
    .sort((a, b) => b.year - a.year);

  const latest = history[0];
  if (!latest) return null;

  return {
    latest_year: latest.year,
    balance_mio_eur: latest.total,
    balance_pct_gdp: latest.total_pct_gdp,
    subsectors: {
      central: latest.central,
      local: latest.local,
      social_security: latest.social_security,
    },
    history,
  };
}

// ─── 8. Revenue Detail (SEO Anexo VI) ───

export async function getRevenueDetail(year?: number, month?: number) {
  // Default to latest available period
  const latestResult = await sql<{ year: number; month: number }>`
    SELECT year, month FROM public.dgo_revenue_detail
    ${year ? sql`WHERE year = ${year}` : sql``}
    ORDER BY year DESC, month DESC
    LIMIT 1
  `.execute(db);

  if (latestResult.rows.length === 0) return null;

  const targetYear = year ?? latestResult.rows[0].year;
  const targetMonth = month ?? latestResult.rows[0].month;

  const result = await sql<{
    parent_code: string;
    parent_desc: string;
    item_code: string;
    item_desc: string;
    accumulated_value: number;
    initial_forecast: number | null;
    execution_rate: number | null;
    yoy_change: number | null;
  }>`
    SELECT
      parent_code,
      parent_desc,
      item_code,
      item_desc,
      accumulated_value::float,
      initial_forecast::float,
      execution_rate::float,
      yoy_change::float
    FROM public.dgo_revenue_detail
    WHERE year = ${targetYear} AND month = ${targetMonth}
    ORDER BY parent_code, accumulated_value DESC
  `.execute(db);

  const total = result.rows.reduce((s, r) => s + r.accumulated_value, 0);

  return {
    year: targetYear,
    month: targetMonth,
    total,
    items: result.rows.map((r) => ({
      ...r,
      pct_of_total: total > 0 ? Math.round((r.accumulated_value / total) * 1000) / 10 : 0,
    })),
  };
}

// ─── Helper: Get latest period for a table ───

async function getLatestPeriod(
  tableName: string,
  year?: number,
): Promise<{ year: number; month: number }> {
  const result = await sql<{ year: number; month: number }>`
    SELECT year, month FROM ${sql.table(`public.${tableName}`)}
    ${year ? sql`WHERE year = ${year}` : sql``}
    ORDER BY year DESC, month DESC
    LIMIT 1
  `.execute(db);

  if (result.rows.length === 0) {
    return { year: new Date().getFullYear(), month: 1 };
  }
  return result.rows[0];
}
