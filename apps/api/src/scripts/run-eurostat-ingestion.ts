import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../../../.env') });

import { ingestEurostatGovBalance } from '../ingestion/eurostat-pipeline.js';
import { logger } from '../shared/logger.js';
import { apiPool, workerPool } from '../config/database.js';

async function main() {
  logger.info('Starting Eurostat government balance ingestion');

  const result = await ingestEurostatGovBalance();
  logger.info(result, 'Eurostat ingestion complete');

  await apiPool.end();
  await workerPool.end();
  process.exit(0);
}

main().catch((error) => {
  logger.fatal(error, 'Fatal error');
  process.exit(1);
});
