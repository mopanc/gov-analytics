import { createHash } from 'node:crypto';

/**
 * Raw contract record as it comes from the BASE/IMPIC JSON/XLSX files.
 */
export interface BaseRawContract {
  idcontrato: string;
  nAnuncio: string;
  TipoAnuncio: string;
  idINCM: string;
  tipoContrato: string[];
  idprocedimento: string;
  tipoprocedimento: string;
  objectoContrato: string;
  descContrato: string;
  adjudicante: string[];       // ["NIF - Nome da Entidade"]
  adjudicatarios: string[];    // ["NIF - Nome do Fornecedor"]
  dataPublicacao: string;      // "DD/MM/YYYY"
  dataCelebracaoContrato: string;
  precoContratual: number;
  cpv: string[];               // ["XXXXXXXX-X - Descrição"]
  prazoExecucao: number;
  localExecucao: string[];
  fundamentacao: string;
  ProcedimentoCentralizado: string;
  precoBaseProcedimento: number;
  PrecoTotalEfetivo: number;
  dataFechoContrato: string;
  Ano: number;
  concorrentes: string[];
  fundamentAjusteDireto: string;
}

export interface ParsedEntity {
  nif: string;
  name: string;
}

export interface ParsedLocation {
  district: string | null;
  municipality: string | null;
  raw: string | null;
}

export interface ParsedContract {
  source_id: string;
  announcement_id: string | null;
  entity: ParsedEntity;
  suppliers: ParsedEntity[];
  contract_type: string;
  procedure_type: string;
  description: string;
  signing_date: string;        // YYYY-MM-DD
  publication_date: string | null;
  close_date: string | null;
  execution_deadline: number | null;
  execution_place: string | null;
  location: ParsedLocation;
  cpv_code: string | null;
  initial_price: number | null;
  contract_price: number;
  base_price: number | null;
  effective_price: number | null;
  contract_fundamentation: string | null;
  is_centralized: boolean;
  year: number;
  source_checksum: string;
}

/**
 * Parse "NIF - Name" or "NIF-Name" format used by BASE.
 * Examples:
 *   "504595067 - Escola Profissional Amar Terra Verde, L.da"
 *   "514181435-GROWSKILLS UNIPESSOAL, LDA"
 */
function parseNifName(raw: string): ParsedEntity | null {
  if (!raw || raw === 'NULL') return null;

  // Try "NIF - Name" (with spaces around dash)
  let match = raw.match(/^(\d{9})\s*-\s*(.+)$/);
  if (match) {
    return { nif: match[1], name: match[2].trim() };
  }

  // Try variants where NIF has different length or extra chars
  match = raw.match(/^(\d+)\s*-\s*(.+)$/);
  if (match) {
    return { nif: match[1], name: match[2].trim() };
  }

  return null;
}

/**
 * Parse date from "DD/MM/YYYY" to "YYYY-MM-DD"
 */
function parseDate(raw: string): string | null {
  if (!raw || raw === 'NULL') return null;
  const match = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/**
 * Extract CPV code from "XXXXXXXX-X - Description"
 */
function parseCpv(cpvList: string[]): string | null {
  if (!cpvList || cpvList.length === 0) return null;
  const match = cpvList[0].match(/^(\d{8}-\d)/);
  return match ? match[1] : null;
}

/**
 * Normalize procedure type to a consistent key
 */
function normalizeProcedureType(raw: string): string {
  const normalized = raw.toLowerCase().trim();

  // Exact matches first
  const exactMap: Record<string, string> = {
    'ajuste direto': 'direct_award',
    'ajuste directo': 'direct_award',
    'consulta prévia': 'prior_consultation',
    'concurso público': 'open_tender',
    'concurso público urgente': 'urgent_open_tender',
    'concurso limitado por prévia qualificação': 'restricted_tender',
    'procedimento de negociação': 'negotiated',
    'diálogo concorrencial': 'competitive_dialogue',
    'acordo-quadro': 'framework_agreement',
    'acordo quadro': 'framework_agreement',
    'ao abrigo de acordo-quadro': 'under_framework_agreement',
    'ao abrigo de acordo quadro': 'under_framework_agreement',
    'parceria para a inovação': 'innovation_partnership',
    'concurso de conceção': 'design_contest',
    'institucional': 'institutional',
  };

  if (exactMap[normalized]) return exactMap[normalized];

  // Prefix matches for variants (e.g. 'ajuste direto regime geral')
  const prefixMap: [string, string][] = [
    ['ajuste direto', 'direct_award'],
    ['ajuste directo', 'direct_award'],
    ['consulta prévia', 'prior_consultation'],
    ['concurso público', 'open_tender'],
    ['ao abrigo de acordo-quadro', 'under_framework_agreement'],
    ['ao abrigo de acordo quadro', 'under_framework_agreement'],
  ];

  for (const [prefix, value] of prefixMap) {
    if (normalized.startsWith(prefix)) return value;
  }

  return normalized.replace(/\s+/g, '_');
}

/**
 * Parse location from "Portugal, Distrito, Concelho" format
 */
function parseLocation(locations: string[]): ParsedLocation {
  if (!locations || locations.length === 0) {
    return { district: null, municipality: null, raw: null };
  }
  const raw = locations[0];
  const parts = raw.split(',').map((p) => p.trim());

  if (parts[0] !== 'Portugal') {
    return { district: null, municipality: null, raw };
  }

  return {
    district: parts[1] ?? null,
    municipality: parts[2] ?? null,
    raw,
  };
}

/**
 * Normalize contract type
 */
function normalizeContractType(types: string[]): string {
  if (!types || types.length === 0) return 'other';
  const first = types[0].toLowerCase().trim();
  if (first.includes('serviço')) return 'services';
  if (first.includes('bens')) return 'goods';
  if (first.includes('empreitada') || first.includes('obra')) return 'works';
  if (first.includes('concessão')) return 'concession';
  if (first.includes('sociedade')) return 'society';
  return 'other';
}

/**
 * Parse a raw BASE contract into our normalized model
 */
export function parseBaseContract(raw: BaseRawContract): ParsedContract | null {
  // Must have an entity and a contract price
  if (!raw.adjudicante || raw.adjudicante.length === 0) return null;
  if (raw.precoContratual == null || raw.precoContratual <= 0) return null;

  const entity = parseNifName(raw.adjudicante[0]);
  if (!entity) return null;

  const signingDate = parseDate(raw.dataCelebracaoContrato);
  if (!signingDate) return null;

  const suppliers = (raw.adjudicatarios ?? [])
    .map(parseNifName)
    .filter((s): s is ParsedEntity => s !== null);

  // Generate checksum from stable fields for dedup
  const checksumInput = `${raw.idcontrato}|${raw.precoContratual}|${raw.dataCelebracaoContrato}`;
  const source_checksum = createHash('sha256').update(checksumInput).digest('hex').slice(0, 16);

  const location = parseLocation(raw.localExecucao);

  return {
    source_id: raw.idcontrato,
    announcement_id: raw.nAnuncio || null,
    entity,
    suppliers,
    contract_type: normalizeContractType(raw.tipoContrato),
    procedure_type: normalizeProcedureType(raw.tipoprocedimento ?? ''),
    description: raw.objectoContrato || raw.descContrato || '',
    signing_date: signingDate,
    publication_date: parseDate(raw.dataPublicacao),
    close_date: parseDate(raw.dataFechoContrato ?? ''),
    execution_deadline: raw.prazoExecucao > 0 ? raw.prazoExecucao : null,
    execution_place: raw.localExecucao?.[0] ?? null,
    location,
    cpv_code: parseCpv(raw.cpv),
    initial_price: raw.precoBaseProcedimento > 0 ? raw.precoBaseProcedimento : null,
    contract_price: raw.precoContratual,
    base_price: raw.precoBaseProcedimento > 0 ? raw.precoBaseProcedimento : null,
    effective_price: raw.PrecoTotalEfetivo > 0 ? raw.PrecoTotalEfetivo : null,
    contract_fundamentation: raw.fundamentacao || null,
    is_centralized: raw.ProcedimentoCentralizado === 'Sim',
    year: raw.Ano || new Date(signingDate).getFullYear(),
    source_checksum,
  };
}
