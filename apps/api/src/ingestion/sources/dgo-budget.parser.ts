import { createHash } from 'node:crypto';

/**
 * DGO Budget Parser
 *
 * Parses XLS files from DGO (Direcção-Geral do Orçamento) datasets:
 * - Despesa por classificação funcional (COFOG)
 * - Despesa por classificação económica
 * - Receita por classificação económica
 *
 * All 3 datasets share the same 5-column schema.
 * Values are in millions of euros (accumulated YTD).
 * Each file = one month.
 */

// ─── Raw XLS row shape ───

export interface DgoRawRow {
  'Ano Sintese': number;
  'Mês Sintese': string;
  'Código': string;
  'Descrição': string;
  'Mês Atual': number;
}

// ─── Parsed row ───

export interface ParsedDgoBudgetRow {
  year: number;
  month: number;
  classification_code: string;
  classification_desc: string;
  classification_level: number;
  accumulated_value: number;  // millions of EUR, YTD
  source_checksum: string;
}

export interface ParsedDgoBudgetRowWithDelta extends ParsedDgoBudgetRow {
  monthly_value: number;
}

/**
 * Derive classification level from code format.
 * "01" = level 1 (division)
 * "01.1" = level 2 (group)
 * "01.1.1" = level 3 (class)
 */
function classificationLevel(code: string): number {
  const dots = (code.match(/\./g) || []).length;
  return dots + 1;
}

/**
 * Clean description by removing trailing year in parens: "SAÚDE (2025)" → "SAÚDE"
 */
function cleanDescription(desc: string): string {
  return desc.replace(/\s*\(\d{4}\)\s*$/, '').trim();
}

/**
 * Parse a single raw DGO row.
 * Returns null for invalid/empty rows.
 */
export function parseDgoBudgetRow(raw: DgoRawRow): ParsedDgoBudgetRow | null {
  const year = raw['Ano Sintese'];
  const monthStr = raw['Mês Sintese'];
  const code = raw['Código'];
  const desc = raw['Descrição'];
  const value = raw['Mês Atual'];

  // Validate required fields
  if (!year || !monthStr || !code || !desc || value === undefined || value === null) {
    return null;
  }

  const month = parseInt(String(monthStr), 10);
  if (isNaN(month) || month < 1 || month > 12) return null;

  const accValue = typeof value === 'number' ? value : parseFloat(String(value));
  if (isNaN(accValue)) return null;

  const checksum = createHash('sha256')
    .update(`${year}|${month}|${code}|${accValue}`)
    .digest('hex')
    .slice(0, 16);

  return {
    year,
    month,
    classification_code: code.trim(),
    classification_desc: cleanDescription(desc),
    classification_level: classificationLevel(code.trim()),
    accumulated_value: accValue,
    source_checksum: checksum,
  };
}

/**
 * Compute monthly deltas from accumulated YTD values.
 *
 * For January: monthly = accumulated (fresh start).
 * For other months: monthly = accumulated[M] - accumulated[M-1].
 *
 * Rows must come from multiple months of the same year.
 * If prior month data is missing, monthly_value = accumulated.
 */
export function computeMonthlyDeltas(rows: ParsedDgoBudgetRow[]): ParsedDgoBudgetRowWithDelta[] {
  // Group by (year, code) to find prior month
  const lookup = new Map<string, Map<number, number>>();
  for (const row of rows) {
    const key = `${row.year}|${row.classification_code}`;
    if (!lookup.has(key)) lookup.set(key, new Map());
    lookup.get(key)!.set(row.month, row.accumulated_value);
  }

  return rows.map((row) => {
    const key = `${row.year}|${row.classification_code}`;
    const monthMap = lookup.get(key)!;

    let monthly: number;
    if (row.month === 1) {
      monthly = row.accumulated_value;
    } else {
      const prev = monthMap.get(row.month - 1);
      monthly = prev !== undefined ? row.accumulated_value - prev : row.accumulated_value;
    }

    return { ...row, monthly_value: Math.round(monthly * 100) / 100 };
  });
}
