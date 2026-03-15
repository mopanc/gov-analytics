/**
 * Eurostat Government Balance Parser
 *
 * Parses SDMX-CSV from Eurostat GOV_10DD_EDPT1 dataset.
 * Contains annual deficit/surplus data for Portugal by subsector.
 *
 * Sectors:
 * - S13:   Total Administrações Públicas (General Government)
 * - S1311: Administração Central (Central Government)
 * - S1313: Administração Local (Local Government)
 * - S1314: Segurança Social (Social Security Funds)
 *
 * Units:
 * - PC_GDP:  % do PIB
 * - MIO_EUR: Milhões de euros
 */

export interface EurostatGovBalanceRow {
  year: number;
  sector: string;
  sector_label: string;
  unit: string;
  value: number;
  source_updated_at: string;
}

const SECTOR_LABELS: Record<string, string> = {
  S13: 'Administrações Públicas',
  S1311: 'Administração Central',
  S1313: 'Administração Local e Regional',
  S1314: 'Segurança Social',
};

/**
 * Parse SDMX-CSV response from Eurostat.
 *
 * Expected columns:
 * DATAFLOW,LAST UPDATE,freq,unit,sector,na_item,geo,TIME_PERIOD,OBS_VALUE,OBS_FLAG,CONF_STATUS
 */
export function parseEurostatCsv(csv: string): EurostatGovBalanceRow[] {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];

  const header = lines[0].split(',');
  const colIdx = {
    unit: header.indexOf('unit'),
    sector: header.indexOf('sector'),
    timePeriod: header.indexOf('TIME_PERIOD'),
    obsValue: header.indexOf('OBS_VALUE'),
    lastUpdate: header.indexOf('LAST UPDATE'),
  };

  const rows: EurostatGovBalanceRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');

    const year = parseInt(cols[colIdx.timePeriod], 10);
    const valueStr = cols[colIdx.obsValue]?.trim();
    if (!year || !valueStr || valueStr === '') continue;

    const value = parseFloat(valueStr);
    if (isNaN(value)) continue;

    const sector = cols[colIdx.sector]?.trim();
    const unit = cols[colIdx.unit]?.trim();

    rows.push({
      year,
      sector,
      sector_label: SECTOR_LABELS[sector] ?? sector,
      unit,
      value: Math.round(value * 100) / 100,
      source_updated_at: cols[colIdx.lastUpdate]?.trim() ?? '',
    });
  }

  return rows;
}
