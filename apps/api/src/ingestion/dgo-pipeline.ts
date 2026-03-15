import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { sql } from 'kysely';
import { workerDb } from '../config/database.js';
import { logger } from '../shared/logger.js';
import { readXlsxFile } from './file-reader.js';
import { resolveDadosGovResources } from './url-resolver.js';
import {
  parseDgoBudgetRow,
  computeMonthlyDeltas,
  type DgoRawRow,
  type ParsedDgoBudgetRowWithDelta,
} from './sources/dgo-budget.parser.js';
import type { DgoDatasetConfig } from '../config/sources.js';
import { env } from '../config/env.js';

const BATCH_SIZE = 500;

interface DgoIngestionResult {
  runId: string;
  resourcesProcessed: number;
  totalRowsInserted: number;
  skipped: number;
}

/**
 * Ingest a single DGO dataset (all available resources).
 * Downloads all XLS files from dados.gov.pt, parses, and upserts.
 */
export async function ingestDgoDataset(config: DgoDatasetConfig): Promise<DgoIngestionResult> {
  const log = logger.child({ source: config.tableName });
  log.info({ slug: config.datasetSlug }, 'Starting DGO ingestion');

  // ── Create ingestion run ──
  const [run] = await workerDb
    .insertInto('meta.ingestion_runs')
    .values({
      source_name: config.tableName,
      status: 'downloading',
      started_at: new Date().toISOString(),
    })
    .returning('id')
    .execute();

  const runId = run.id;
  let resourcesProcessed = 0;
  let totalRowsInserted = 0;
  let skipped = 0;

  try {
    // ── Resolve resource URLs ──
    const resources = await resolveDadosGovResources(config.datasetSlug);
    log.info({ resourceCount: resources.length }, 'Resources resolved');

    // ── Process each resource (one per month) ──
    for (const resource of resources) {
      try {
        const result = await processResource(resource.url, config, runId, log);
        if (result.skipped) {
          skipped++;
        } else {
          totalRowsInserted += result.inserted;
        }
        resourcesProcessed++;
      } catch (err) {
        log.error({ url: resource.url, err }, 'Failed to process resource, continuing');
      }
    }

    await updateRun(runId, {
      status: 'completed',
      rows_inserted: totalRowsInserted,
      rows_downloaded: resourcesProcessed,
      completed_at: new Date().toISOString(),
    });

    log.info({ resourcesProcessed, totalRowsInserted, skipped }, 'DGO ingestion completed');
    return { runId, resourcesProcessed, totalRowsInserted, skipped };
  } catch (error) {
    log.error(error, 'DGO ingestion failed');
    await updateRun(runId, {
      status: 'failed',
      error_message: error instanceof Error ? error.message : String(error),
      completed_at: new Date().toISOString(),
    });
    throw error;
  }
}

async function processResource(
  url: string,
  config: DgoDatasetConfig,
  runId: string,
  log: ReturnType<typeof logger.child>,
): Promise<{ inserted: number; skipped: boolean }> {
  // ── Download ──
  const dateDir = new Date().toISOString().slice(0, 10);
  const dir = path.join(env.DATA_DIR, config.tableName, dateDir);
  await fsp.mkdir(dir, { recursive: true });

  const filename = path.basename(new URL(url).pathname);
  const filePath = path.join(dir, filename);

  log.info({ url, dest: filePath }, 'Downloading DGO resource');

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} for ${url}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const checksum = createHash('sha256').update(buffer).digest('hex');

  // Check if already processed
  const existing = await workerDb
    .selectFrom('meta.source_files')
    .where('source_name', '=', config.tableName)
    .where('file_checksum', '=', checksum)
    .select('id')
    .executeTakeFirst();

  if (existing) {
    log.info({ checksum, url }, 'Resource unchanged (same checksum), skipping');
    return { inserted: 0, skipped: true };
  }

  await fsp.writeFile(filePath, buffer);

  // Register file
  await workerDb
    .insertInto('meta.source_files')
    .values({
      source_name: config.tableName,
      file_url: url,
      file_checksum: checksum,
      file_date: dateDir,
      file_path: filePath,
    })
    .onConflict((oc) => oc.columns(['source_name', 'file_checksum']).doNothing())
    .execute();

  // ── Parse ──
  const rawRows = await readXlsxFile<DgoRawRow>(filePath, config.sheetName);
  log.info({ rows: rawRows.length, sheet: config.sheetName }, 'Parsed XLS');

  const parsed = rawRows
    .map(parseDgoBudgetRow)
    .filter((r): r is NonNullable<typeof r> => r !== null);

  if (parsed.length === 0) {
    log.warn({ url }, 'No valid rows after parsing');
    return { inserted: 0, skipped: false };
  }

  // Note: monthly deltas need data across months.
  // For single-file ingestion, delta = accumulated (treated as January-like).
  // Full delta computation happens in computeAllDeltas after all files are loaded.
  const withDeltas = computeMonthlyDeltas(parsed);

  // ── Load ──
  const inserted = await loadDgoBatch(withDeltas, config.tableName, runId);
  log.info({ inserted, url }, 'Loaded DGO batch');

  return { inserted, skipped: false };
}

async function loadDgoBatch(
  rows: ParsedDgoBudgetRowWithDelta[],
  tableName: string,
  runId: string,
): Promise<number> {
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);

    await workerDb.transaction().execute(async (trx) => {
      for (const row of batch) {
        await sql`
          INSERT INTO ${sql.table(`public.${tableName}`)} (
            year, month, classification_code, classification_desc,
            classification_level, accumulated_value, monthly_value,
            source_checksum, ingestion_run_id
          ) VALUES (
            ${row.year}, ${row.month}, ${row.classification_code},
            ${row.classification_desc}, ${row.classification_level},
            ${row.accumulated_value}, ${row.monthly_value},
            ${row.source_checksum}, ${runId}
          )
          ON CONFLICT (year, month, classification_code)
          DO UPDATE SET
            classification_desc = EXCLUDED.classification_desc,
            accumulated_value = EXCLUDED.accumulated_value,
            monthly_value = EXCLUDED.monthly_value,
            source_checksum = EXCLUDED.source_checksum,
            ingestion_run_id = EXCLUDED.ingestion_run_id
        `.execute(trx);

        inserted++;
      }
    });
  }

  return inserted;
}

/**
 * After all resources are loaded, recompute monthly deltas across
 * all months for a given table by using the accumulated values.
 */
export async function recomputeMonthlyDeltas(tableName: string): Promise<void> {
  const log = logger.child({ source: tableName });
  log.info('Recomputing monthly deltas from accumulated values');

  await sql`
    UPDATE ${sql.table(`public.${tableName}`)} AS t
    SET monthly_value = CASE
      WHEN t.month = 1 THEN t.accumulated_value
      ELSE t.accumulated_value - COALESCE(
        (SELECT prev.accumulated_value
         FROM ${sql.table(`public.${tableName}`)} prev
         WHERE prev.year = t.year
           AND prev.month = t.month - 1
           AND prev.classification_code = t.classification_code),
        0
      )
    END
  `.execute(workerDb);

  log.info('Monthly deltas recomputed');
}

async function updateRun(runId: string, updates: Record<string, unknown>) {
  await workerDb
    .updateTable('meta.ingestion_runs')
    .set(updates)
    .where('id', '=', runId)
    .execute();
}
