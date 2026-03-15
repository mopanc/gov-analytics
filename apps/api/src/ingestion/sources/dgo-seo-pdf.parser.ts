/**
 * Parser for DGO SEO (Síntese de Execução Orçamental) PDF — Anexo VI (Quadro 6).
 * Extracts detailed revenue items (IRS, IRC, IVA, ISP, etc.) from the PDF text.
 */

import { createHash } from 'node:crypto';

export interface SeoRevenueItem {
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
}

/**
 * Known revenue items mapped from PDF descriptions to stable codes.
 * Key: substring that appears in the PDF description (lowercase).
 * Value: { code, parent_code, parent_desc }.
 */
const ITEM_MAP: {
  match: string;
  code: string;
  parent_code: string;
  parent_desc: string;
}[] = [
  // Cap 01 — Impostos Directos
  { match: 'imposto sobre o rendimento das pessoas singulares', code: 'IRS', parent_code: '01', parent_desc: 'Impostos Directos' },
  { match: 'i.r.s.', code: 'IRS', parent_code: '01', parent_desc: 'Impostos Directos' },
  { match: 'irs', code: 'IRS', parent_code: '01', parent_desc: 'Impostos Directos' },
  { match: 'imposto sobre o rendimento das pessoas colectivas', code: 'IRC', parent_code: '01', parent_desc: 'Impostos Directos' },
  { match: 'imposto sobre o rendimento das pessoas coletivas', code: 'IRC', parent_code: '01', parent_desc: 'Impostos Directos' },
  { match: 'i.r.c.', code: 'IRC', parent_code: '01', parent_desc: 'Impostos Directos' },
  { match: 'irc', code: 'IRC', parent_code: '01', parent_desc: 'Impostos Directos' },

  // Cap 02 — Impostos Indirectos
  { match: 'imposto sobre o valor acrescentado', code: 'IVA', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.v.a.', code: 'IVA', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto sobre os produtos petrolíferos', code: 'ISP', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.s.p.', code: 'ISP', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto do tabaco', code: 'IT', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.t.', code: 'IT', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto sobre o álcool e as bebidas alcoólicas', code: 'IABA', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto sobre o alcool e as bebidas alcoolicas', code: 'IABA', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.a.b.a.', code: 'IABA', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto do selo', code: 'IS', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.s.', code: 'IS', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto único de circulação', code: 'IUC', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto unico de circulacao', code: 'IUC', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.u.c.', code: 'IUC', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto sobre veículos', code: 'ISV', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'imposto sobre veiculos', code: 'ISV', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'i.s.v.', code: 'ISV', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'contribuição sobre o sector bancário', code: 'CSB', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'contribuicao sobre o sector bancario', code: 'CSB', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'contribuição extraordinária sobre o sector energético', code: 'CESE', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'adicional ao imt', code: 'AIMT', parent_code: '02', parent_desc: 'Impostos Indirectos' },
  { match: 'derramas', code: 'DERRAMAS', parent_code: '02', parent_desc: 'Impostos Indirectos' },
];

/**
 * Parse a Portuguese number string: "18.584,3" → 18584.3
 */
export function parsePortugueseNumber(str: string): number | null {
  if (!str || str.trim() === '' || str.trim() === '-' || str.trim() === '—' || str.trim() === 'n.d.') {
    return null;
  }
  // Remove thousands separator (.), swap decimal comma for dot
  const cleaned = str.trim().replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

/**
 * Match a description line against known items.
 * Returns the item mapping or null if not a known revenue item.
 */
function matchItem(desc: string): typeof ITEM_MAP[number] | null {
  const lower = desc.toLowerCase().trim();
  // Try longest matches first to avoid false positives (e.g. "i.s." matching before "i.s.p.")
  const sorted = [...ITEM_MAP].sort((a, b) => b.match.length - a.match.length);
  for (const item of sorted) {
    if (lower.includes(item.match)) {
      return item;
    }
  }
  return null;
}

/**
 * Generate a checksum for a revenue detail record.
 */
function makeChecksum(year: number, month: number, itemCode: string, accumulatedValue: number): string {
  const data = `${year}|${month}|${itemCode}|${accumulatedValue}`;
  return createHash('sha256').update(data).digest('hex').slice(0, 16);
}

/**
 * Parse the extracted text from a SEO PDF and return revenue detail items.
 * Looks for Anexo VI / Quadro 6 section.
 *
 * @param text Full text extracted from PDF via pdf-parse
 * @param year Data year
 * @param month Data month
 * @returns Array of parsed revenue items (empty if section not found)
 */
export function parseSeoRevenueDetail(text: string, year: number, month: number): SeoRevenueItem[] {
  const items: SeoRevenueItem[] = [];
  const seen = new Set<string>();

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // Find the start of Anexo VI / Quadro 6
  let startIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    if (
      lower.includes('anexo vi') ||
      lower.includes('quadro 6') ||
      (lower.includes('receita') && lower.includes('fiscal') && lower.includes('estado'))
    ) {
      startIdx = i;
      break;
    }
  }

  if (startIdx === -1) {
    // Fallback: try to find specific tax items anywhere in the document
    startIdx = 0;
  }

  // Parse lines looking for known revenue items
  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i];
    const mapping = matchItem(line);

    if (!mapping) continue;
    if (seen.has(mapping.code)) continue; // skip duplicates

    // Try to extract numbers from this line and possibly the next few
    // The PDF table typically has: description | initial_forecast | revised_forecast | accumulated | exec_rate | yoy
    const numbers = extractNumbers(line, lines, i);

    if (numbers.accumulated === null) continue; // skip if no value found

    seen.add(mapping.code);
    items.push({
      parent_code: mapping.parent_code,
      parent_desc: mapping.parent_desc,
      item_code: mapping.code,
      item_desc: cleanDesc(line),
      initial_forecast: numbers.initial,
      revised_forecast: numbers.revised,
      accumulated_value: numbers.accumulated,
      execution_rate: numbers.execRate,
      yoy_change: numbers.yoy,
      source_checksum: makeChecksum(year, month, mapping.code, numbers.accumulated),
    });
  }

  return items;
}

/**
 * Extract numerical values from a line and surrounding context.
 * PDF tables often have numbers on the same line or adjacent lines.
 */
function extractNumbers(
  line: string,
  allLines: string[],
  lineIdx: number,
): {
  initial: number | null;
  revised: number | null;
  accumulated: number | null;
  execRate: number | null;
  yoy: number | null;
} {
  // Collect all number-like tokens from the line
  // Portuguese numbers: 18.584,3 or 1.234,5 or 98,7 or -3,2
  const numPattern = /-?[\d]+(?:\.[\d]{3})*(?:,\d+)?/g;
  const lineNums: number[] = [];

  // Also check next line if current line seems to be just text
  const textToScan = line + ' ' + (allLines[lineIdx + 1] || '');

  let match: RegExpExecArray | null;
  while ((match = numPattern.exec(textToScan)) !== null) {
    const num = parsePortugueseNumber(match[0]);
    if (num !== null) {
      lineNums.push(num);
    }
  }

  if (lineNums.length === 0) {
    return { initial: null, revised: null, accumulated: null, execRate: null, yoy: null };
  }

  // Heuristic: The largest absolute value that's >= 1 is likely the accumulated value
  // Percentage values (execution rate, yoy) are typically < 200
  // Forecast values are similar magnitude to accumulated

  // If we have 5+ numbers: [initial, revised, accumulated, execRate, yoy]
  if (lineNums.length >= 5) {
    return {
      initial: lineNums[0],
      revised: lineNums[1],
      accumulated: lineNums[2],
      execRate: lineNums[3],
      yoy: lineNums[4],
    };
  }

  if (lineNums.length >= 3) {
    // Try to identify: could be [initial, accumulated, execRate] or [accumulated, execRate, yoy]
    // The accumulated value is typically the largest monetary value
    const sortedByAbs = [...lineNums].sort((a, b) => Math.abs(b) - Math.abs(a));
    const accumulated = sortedByAbs[0];

    // Numbers < 200 in absolute value might be percentages
    const pcts = lineNums.filter(n => Math.abs(n) < 200 && n !== accumulated);
    const monetary = lineNums.filter(n => Math.abs(n) >= 200 || n === accumulated);

    return {
      initial: monetary.length >= 2 ? monetary.find(n => n !== accumulated) ?? null : null,
      revised: null,
      accumulated,
      execRate: pcts[0] ?? null,
      yoy: pcts[1] ?? null,
    };
  }

  // 1-2 numbers: assume first usable large number is accumulated
  return {
    initial: null,
    revised: null,
    accumulated: lineNums[0],
    execRate: lineNums[1] ?? null,
    yoy: null,
  };
}

/**
 * Clean a description line (remove numbers, extra whitespace).
 */
function cleanDesc(line: string): string {
  // Remove numbers and common separators, keep text
  return line
    .replace(/-?[\d]+(?:\.[\d]{3})*(?:,\d+)?/g, '')
    .replace(/[|]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
