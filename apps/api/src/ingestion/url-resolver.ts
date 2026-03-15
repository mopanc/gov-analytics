import { logger } from '../shared/logger.js';

export interface DadosGovResource {
  id: string;
  url: string;
  title: string;
  format: string;
  filesize: number;
  checksum?: { type: string; value: string };
  created_at: string;
}

/**
 * Resolve download URLs for a dados.gov.pt dataset.
 * The API returns all resources (individual XLS files) for the dataset.
 */
export async function resolveDadosGovResources(datasetSlug: string): Promise<DadosGovResource[]> {
  const apiUrl = `https://dados.gov.pt/api/1/datasets/${datasetSlug}/`;
  logger.info({ apiUrl }, 'Resolving dados.gov.pt dataset resources');

  const response = await fetch(apiUrl);
  if (!response.ok) {
    throw new Error(`dados.gov.pt API error: ${response.status} ${response.statusText} for ${apiUrl}`);
  }

  const data = await response.json() as { resources: DadosGovResource[] };

  const resources = data.resources
    .filter((r) => r.format === 'xls' || r.format === 'xlsx')
    .map((r) => ({
      id: r.id,
      url: r.url,
      title: r.title,
      format: r.format,
      filesize: r.filesize,
      checksum: r.checksum,
      created_at: r.created_at,
    }));

  logger.info({ slug: datasetSlug, resourceCount: resources.length }, 'Resolved dataset resources');
  return resources;
}

/**
 * Get the latest (most recent) resource from a dataset.
 */
export async function getLatestResource(datasetSlug: string): Promise<DadosGovResource> {
  const resources = await resolveDadosGovResources(datasetSlug);
  if (resources.length === 0) {
    throw new Error(`No XLS/XLSX resources found for dataset: ${datasetSlug}`);
  }

  // Sort by created_at descending, return most recent
  resources.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return resources[0];
}
