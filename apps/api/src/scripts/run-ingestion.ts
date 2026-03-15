import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../../../.env') });

import { dataSources } from '../config/sources.js';
import { ingestFile, refreshMaterializedViews } from '../ingestion/pipeline.js';
import { logger } from '../shared/logger.js';
import { apiPool, workerPool } from '../config/database.js';

async function main() {
  const args = process.argv.slice(2);
  const yearFilter = args.length > 0 ? parseInt(args[0], 10) : null;

  const source = dataSources.base_contracts;
  if (!source) {
    logger.error('Source "base_contracts" not found');
    process.exit(1);
  }

  // Filter files by year if specified
  const files = yearFilter
    ? source.files.filter((f) => f.year === yearFilter)
    : source.files;

  if (files.length === 0) {
    logger.error({ yearFilter }, 'No files to ingest');
    process.exit(1);
  }

  logger.info(
    { source: source.name, totalFiles: files.length, years: files.map((f) => f.year) },
    'Starting ingestion',
  );

  let totalInserted = 0;
  let totalDuplicates = 0;

  for (const file of files) {
    try {
      const result = await ingestFile(source, file);
      if (!result.skipped) {
        totalInserted += result.rowsInserted ?? 0;
        totalDuplicates += result.rowsDuplicates ?? 0;
      }
    } catch (error) {
      logger.error({ year: file.year, error }, 'Failed to ingest file, continuing with next...');
    }
  }

  // Refresh materialized views after all files are loaded
  logger.info('All files processed. Refreshing materialized views...');
  try {
    await refreshMaterializedViews();
  } catch (error) {
    logger.error(error, 'Failed to refresh materialized views (data is still loaded)');
  }

  logger.info(
    { totalInserted, totalDuplicates },
    'Ingestion complete',
  );

  // Clean up connections
  await apiPool.end();
  await workerPool.end();
  process.exit(0);
}

main().catch((error) => {
  logger.fatal(error, 'Fatal error');
  process.exit(1);
});
