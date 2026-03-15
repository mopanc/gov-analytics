import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../../../.env') });

import cron from 'node-cron';
import { dataSources, dgoSources, eurostatSources, seoPdfSources } from '../config/sources.js';
import { ingestFile, refreshMaterializedViews } from '../ingestion/pipeline.js';
import { ingestDgoDataset, recomputeMonthlyDeltas } from '../ingestion/dgo-pipeline.js';
import { ingestEurostatGovBalance } from '../ingestion/eurostat-pipeline.js';
import { ingestSeoPdf } from '../ingestion/seo-pdf-pipeline.js';
import { logger } from '../shared/logger.js';

logger.info('Scheduler starting...');

// Schedule each data source
for (const [key, source] of Object.entries(dataSources)) {
  logger.info({ source: key, schedule: source.schedule }, 'Scheduling ingestion');

  cron.schedule(source.schedule, async () => {
    logger.info({ source: key }, 'Cron triggered: starting ingestion');

    for (const file of source.files) {
      try {
        await ingestFile(source, file);
      } catch (error) {
        logger.error({ source: key, year: file.year, error }, 'Ingestion failed');
      }
    }

    try {
      await refreshMaterializedViews();
    } catch (error) {
      logger.error(error, 'Failed to refresh materialized views');
    }

    logger.info({ source: key }, 'Cron ingestion complete');
  });
}

// Schedule DGO data sources (monthly)
for (const [key, source] of Object.entries(dgoSources)) {
  if (!source.dgo) continue;
  logger.info({ source: key, schedule: source.schedule }, 'Scheduling DGO ingestion');

  cron.schedule(source.schedule, async () => {
    logger.info({ source: key }, 'DGO cron triggered');
    try {
      await ingestDgoDataset(source.dgo!);
      await recomputeMonthlyDeltas(source.dgo!.tableName);
    } catch (error) {
      logger.error({ source: key, error }, 'DGO ingestion failed');
    }
  });
}

// Schedule Eurostat ingestion (monthly, day 15)
for (const [key, source] of Object.entries(eurostatSources)) {
  logger.info({ source: key, schedule: source.schedule }, 'Scheduling Eurostat ingestion');

  cron.schedule(source.schedule, async () => {
    logger.info({ source: key }, 'Eurostat cron triggered');
    try {
      await ingestEurostatGovBalance();
    } catch (error) {
      logger.error({ source: key, error }, 'Eurostat ingestion failed');
    }
  });
}

// Schedule SEO PDF ingestion (monthly, day 5 — previous month's report)
for (const [key, source] of Object.entries(seoPdfSources)) {
  logger.info({ source: key, schedule: source.schedule }, 'Scheduling SEO PDF ingestion');

  cron.schedule(source.schedule, async () => {
    logger.info({ source: key }, 'SEO PDF cron triggered');
    try {
      // Ingest previous month's report
      const now = new Date();
      const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth(); // getMonth() is 0-indexed
      const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      await ingestSeoPdf(prevYear, prevMonth);
    } catch (error) {
      logger.error({ source: key, error }, 'SEO PDF ingestion failed');
    }
  });
}

// Also refresh materialized views daily at 04:00
cron.schedule('0 4 * * *', async () => {
  logger.info('Daily materialized view refresh');
  try {
    await refreshMaterializedViews();
  } catch (error) {
    logger.error(error, 'Failed daily MV refresh');
  }
});

logger.info('Scheduler running. Press Ctrl+C to stop.');
