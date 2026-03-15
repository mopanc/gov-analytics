import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../../../.env') });

import { dgoSources } from '../config/sources.js';
import { ingestDgoDataset, recomputeMonthlyDeltas } from '../ingestion/dgo-pipeline.js';
import { logger } from '../shared/logger.js';
import { apiPool, workerPool } from '../config/database.js';

async function main() {
  const args = process.argv.slice(2);
  const sourceFilter = args[0]; // Optional: 'functional', 'economic', 'revenue'

  const sources = Object.values(dgoSources).filter((s) => {
    if (!sourceFilter) return true;
    return s.name.includes(sourceFilter);
  });

  if (sources.length === 0) {
    logger.error({ sourceFilter }, 'No DGO sources matched');
    process.exit(1);
  }

  logger.info(
    { sources: sources.map((s) => s.name), count: sources.length },
    'Starting DGO ingestion',
  );

  for (const source of sources) {
    const dgoConfig = source.dgo!;

    try {
      const result = await ingestDgoDataset(dgoConfig);
      logger.info(
        { source: source.name, ...result },
        'Dataset ingested',
      );

      // Recompute deltas after all months are loaded
      await recomputeMonthlyDeltas(dgoConfig.tableName);
    } catch (error) {
      logger.error({ source: source.name, error }, 'Failed to ingest DGO dataset');
    }
  }

  logger.info('DGO ingestion complete');

  await apiPool.end();
  await workerPool.end();
  process.exit(0);
}

main().catch((error) => {
  logger.fatal(error, 'Fatal error');
  process.exit(1);
});
