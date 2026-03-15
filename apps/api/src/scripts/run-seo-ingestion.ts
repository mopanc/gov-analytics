import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../../../.env') });

import { ingestSeoPdf, ingestSeoYear } from '../ingestion/seo-pdf-pipeline.js';
import { logger } from '../shared/logger.js';
import { apiPool, workerPool } from '../config/database.js';

async function main() {
  const args = process.argv.slice(2);
  const year = args[0] ? parseInt(args[0], 10) : undefined;
  const month = args[1] ? parseInt(args[1], 10) : undefined;

  if (!year) {
    console.error('Usage: tsx src/scripts/run-seo-ingestion.ts <year> [month]');
    console.error('  year only  → ingest all months of that year');
    console.error('  year month → ingest a single month');
    process.exit(1);
  }

  if (month) {
    logger.info({ year, month }, 'Starting SEO PDF ingestion (single month)');
    const result = await ingestSeoPdf(year, month);
    logger.info(result, 'SEO PDF ingestion complete');
  } else {
    logger.info({ year }, 'Starting SEO PDF ingestion (full year)');
    await ingestSeoYear(year);
    logger.info('SEO PDF year ingestion complete');
  }

  await apiPool.end();
  await workerPool.end();
  process.exit(0);
}

main().catch((error) => {
  logger.fatal(error, 'Fatal error');
  process.exit(1);
});
