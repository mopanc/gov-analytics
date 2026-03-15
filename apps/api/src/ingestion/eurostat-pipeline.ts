import { sql } from 'kysely';
import { workerDb } from '../config/database.js';
import { logger } from '../shared/logger.js';
import { parseEurostatCsv } from './sources/eurostat-gov-balance.parser.js';

const EUROSTAT_URL =
  'https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/GOV_10DD_EDPT1/A.PC_GDP+MIO_EUR.S13+S1311+S1313+S1314.B9.PT?format=SDMX-CSV';

interface EurostatIngestionResult {
  runId: string;
  rowsInserted: number;
}

/**
 * Ingest Eurostat Government Balance data (GOV_10DD_EDPT1).
 * Annual deficit/surplus by subsector for Portugal.
 */
export async function ingestEurostatGovBalance(): Promise<EurostatIngestionResult> {
  const log = logger.child({ source: 'eurostat_gov_balance' });
  log.info('Starting Eurostat government balance ingestion');

  // Create ingestion run
  const [run] = await workerDb
    .insertInto('meta.ingestion_runs')
    .values({
      source_name: 'eurostat_gov_balance',
      status: 'downloading',
      started_at: new Date().toISOString(),
    })
    .returning('id')
    .execute();

  const runId = run.id;

  try {
    // Fetch CSV from Eurostat
    log.info({ url: EUROSTAT_URL }, 'Fetching Eurostat data');
    const response = await fetch(EUROSTAT_URL);
    if (!response.ok) {
      throw new Error(`Eurostat fetch failed: ${response.status}`);
    }

    const csv = await response.text();
    const rows = parseEurostatCsv(csv);
    log.info({ rowCount: rows.length }, 'Parsed Eurostat CSV');

    if (rows.length === 0) {
      throw new Error('No valid rows parsed from Eurostat response');
    }

    // Upsert rows
    let inserted = 0;
    for (const row of rows) {
      await sql`
        INSERT INTO public.eurostat_gov_balance (
          year, sector, sector_label, unit, value,
          source_updated_at, ingestion_run_id
        ) VALUES (
          ${row.year}, ${row.sector}, ${row.sector_label}, ${row.unit},
          ${row.value}, ${row.source_updated_at}, ${runId}
        )
        ON CONFLICT (year, sector, unit)
        DO UPDATE SET
          sector_label = EXCLUDED.sector_label,
          value = EXCLUDED.value,
          source_updated_at = EXCLUDED.source_updated_at,
          ingestion_run_id = EXCLUDED.ingestion_run_id
      `.execute(workerDb);
      inserted++;
    }

    await workerDb
      .updateTable('meta.ingestion_runs')
      .set({
        status: 'completed',
        rows_inserted: inserted,
        rows_downloaded: rows.length,
        completed_at: new Date().toISOString(),
      })
      .where('id', '=', runId)
      .execute();

    log.info({ inserted }, 'Eurostat ingestion completed');
    return { runId, rowsInserted: inserted };
  } catch (error) {
    log.error(error, 'Eurostat ingestion failed');
    await workerDb
      .updateTable('meta.ingestion_runs')
      .set({
        status: 'failed',
        error_message: error instanceof Error ? error.message : String(error),
        completed_at: new Date().toISOString(),
      })
      .where('id', '=', runId)
      .execute();
    throw error;
  }
}
