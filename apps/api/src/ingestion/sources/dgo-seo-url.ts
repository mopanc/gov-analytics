/**
 * URL builder for DGO "Síntese de Execução Orçamental" (SEO) PDFs.
 *
 * Pattern: https://www.dgo.gov.pt/execucaoorcamental/SintesedaExecucaoOrcamentalMensal/{pubYear}/{pubMonthName}/{MMYY}-SinteseExecucaoOrcamental_{dataMonthName}{dataYear}.pdf
 *
 * The report for month M of year Y is published in month M+1.
 */

const PT_MONTHS = [
  'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const PT_MONTHS_ACCENTED = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Build the primary SEO PDF URL for a given data month/year.
 */
export function buildSeoUrl(dataYear: number, dataMonth: number): string {
  // Published in the following month
  const pubMonth = dataMonth === 12 ? 1 : dataMonth + 1;
  const pubYear = dataMonth === 12 ? dataYear + 1 : dataYear;
  const pubMonthName = PT_MONTHS[pubMonth - 1];

  const mmyy = `${pad2(pubMonth)}${String(pubYear).slice(-2)}`;
  const dataMonthName = PT_MONTHS[dataMonth - 1];

  return `https://www.dgo.gov.pt/execucaoorcamental/SintesedaExecucaoOrcamentalMensal/${pubYear}/${pubMonthName}/${mmyy}-SinteseExecucaoOrcamental_${dataMonthName}${dataYear}.pdf`;
}

/**
 * Return an array of URL variants to try (primary + fallbacks).
 */
export function buildSeoUrlVariants(dataYear: number, dataMonth: number): string[] {
  const urls: string[] = [];

  // Primary pattern (no accents in path)
  urls.push(buildSeoUrl(dataYear, dataMonth));

  // Variant with accented month name in path
  const pubMonth = dataMonth === 12 ? 1 : dataMonth + 1;
  const pubYear = dataMonth === 12 ? dataYear + 1 : dataYear;
  const pubMonthAccented = PT_MONTHS_ACCENTED[pubMonth - 1];
  const dataMonthAccented = PT_MONTHS_ACCENTED[dataMonth - 1];
  const mmyy = `${pad2(pubMonth)}${String(pubYear).slice(-2)}`;

  if (pubMonthAccented !== PT_MONTHS[pubMonth - 1] || dataMonthAccented !== PT_MONTHS[dataMonth - 1]) {
    urls.push(
      `https://www.dgo.gov.pt/execucaoorcamental/SintesedaExecucaoOrcamentalMensal/${pubYear}/${pubMonthAccented}/${mmyy}-SinteseExecucaoOrcamental_${dataMonthAccented}${dataYear}.pdf`
    );
  }

  // Alternative pattern (seen for some months, e.g. Oct 2025)
  const dataMonthName = PT_MONTHS_ACCENTED[dataMonth - 1];
  urls.push(
    `https://www.dgo.gov.pt/execucaoorcamental/SintesedaExecucaoOrcamentalMensal/${pubYear}/${pubMonthAccented}/${pad2(dataMonth)}_${dataYear}_${dataMonthName}_Sintese_Execução_Orcamental.pdf`
  );

  // eo.gov.pt domain variant (newer domain)
  urls.push(
    `https://www.eo.gov.pt/execucaoorcamental/SintesedaExecucaoOrcamentalMensal/${pubYear}/${PT_MONTHS[pubMonth - 1]}/${mmyy}-SinteseExecucaoOrcamental_${PT_MONTHS[dataMonth - 1]}${dataYear}.pdf`
  );

  return urls;
}
