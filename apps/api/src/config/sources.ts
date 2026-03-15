export interface DataSourceFile {
  url: string;
  year: number;
  format: 'json-zip' | 'xlsx' | 'json' | 'csv';
}

export interface DgoDatasetConfig {
  datasetSlug: string;
  sheetName: string;
  tableName: string;
}

export interface DataSource {
  name: string;
  description: string;
  files: DataSourceFile[];
  schedule: string; // cron expression
  dgo?: DgoDatasetConfig; // For DGO sources resolved via API
}

// dados.gov.pt — Contratos Públicos Portal BASE IMPIC
// https://dados.gov.pt/pt/datasets/contratos-publicos-portal-base-impic-contratos-de-2012-a-2026/
const BASE_CONTRACTS_PREFIX =
  'https://dados.gov.pt/s/resources/contratos-publicos-portal-base-impic-contratos-de-2012-a-2026';

export const dgoSources: Record<string, DataSource> = {
  dgo_expenditure_functional: {
    name: 'dgo_expenditure_functional',
    description: 'DGO — Despesa por classificação funcional (COFOG)',
    files: [], // Resolved dynamically via API
    schedule: '0 5 3 * *', // Day 3 of each month at 05:00
    dgo: {
      datasetSlug: 'execucao-orcamental-despesa-por-classificacao-funcional',
      sheetName: 'FUNCIONAL',
      tableName: 'dgo_expenditure_functional',
    },
  },
  dgo_expenditure_economic: {
    name: 'dgo_expenditure_economic',
    description: 'DGO — Despesa por classificação económica',
    files: [],
    schedule: '0 5 3 * *',
    dgo: {
      datasetSlug: 'execucao-orcamental-despesa-por-classificacao-economica',
      sheetName: 'ECONOMICA',
      tableName: 'dgo_expenditure_economic',
    },
  },
  dgo_revenue_economic: {
    name: 'dgo_revenue_economic',
    description: 'DGO — Receita por classificação económica',
    files: [],
    schedule: '0 5 3 * *',
    dgo: {
      datasetSlug: 'execucao-orcamental-receita-por-classificacao-economica',
      sheetName: 'ECONOMICA',
      tableName: 'dgo_revenue_economic',
    },
  },
};

export const eurostatSources: Record<string, DataSource> = {
  eurostat_gov_balance: {
    name: 'eurostat_gov_balance',
    description: 'Eurostat — Défice/Excedente das Administrações Públicas por subsector (GOV_10DD_EDPT1)',
    files: [], // Fetched directly via Eurostat SDMX API
    schedule: '0 6 15 * *', // Day 15 of each month at 06:00
  },
};

export const seoPdfSources: Record<string, DataSource> = {
  dgo_revenue_detail: {
    name: 'dgo_revenue_detail',
    description: 'DGO — Receita detalhada por imposto (SEO Anexo VI, PDF mensal)',
    files: [], // Downloaded directly from DGO website
    schedule: '0 6 5 * *', // Day 5 of each month at 06:00
  },
};

export const dataSources: Record<string, DataSource> = {
  base_contracts: {
    name: 'base_contracts',
    description: 'Contratos públicos - Portal BASE (IMPIC) via dados.gov.pt',
    schedule: '0 3 * * 1', // Segundas às 03:00
    files: [
      // All as ZIP (contain JSON inside) — smaller downloads, faster parsing than XLSX
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100655/contratos2026.zip`, year: 2026, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100705/contratos2025.zip`, year: 2025, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100714/contratos2024.zip`, year: 2024, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100722/contratos2023.zip`, year: 2023, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100729/contratos2022.zip`, year: 2022, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100736/contratos2021.zip`, year: 2021, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100742/contratos2020.zip`, year: 2020, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100747/contratos2019.zip`, year: 2019, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100752/contratos2018.zip`, year: 2018, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100756/contratos2017.zip`, year: 2017, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100800/contratos2016.zip`, year: 2016, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100804/contratos2015.zip`, year: 2015, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100807/contratos2014.zip`, year: 2014, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100810/contratos2013.zip`, year: 2013, format: 'json-zip' },
      { url: `${BASE_CONTRACTS_PREFIX}/20260301-100813/contratos2012.zip`, year: 2012, format: 'json-zip' },
    ],
  },
};
