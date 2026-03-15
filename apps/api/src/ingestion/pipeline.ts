import { sql } from 'kysely';
import { workerDb } from '../config/database.js';
import { logger } from '../shared/logger.js';
import { downloadFile } from './downloader.js';
import { readDataFile } from './file-reader.js';
import {
  parseBaseContract,
  type BaseRawContract,
  type ParsedContract,
} from './sources/base-contracts.parser.js';
import type { DataSource, DataSourceFile } from '../config/sources.js';
import { getGovernmentAtDate } from '../modules/analytics/governments.js';

const BATCH_SIZE = 1000;

/**
 * Run the full ingestion pipeline for a single data source file.
 * Phases: Download → Parse → Transform → done
 * Aggregate is triggered separately after all files are processed.
 */
export async function ingestFile(source: DataSource, file: DataSourceFile) {
  const log = logger.child({ source: source.name, year: file.year });

  // ── Create ingestion run ──
  const [run] = await workerDb
    .insertInto('meta.ingestion_runs')
    .values({
      source_name: source.name,
      status: 'downloading',
      started_at: new Date().toISOString(),
    })
    .returning('id')
    .execute();

  const runId = run.id;
  log.info({ runId }, 'Ingestion run started');

  try {
    // ── Phase 1: Download ──
    log.info('Phase 1: Downloading...');
    const { filePath, checksum, sizeBytes } = await downloadFile(file, source.name);

    // Check if we already have this exact file
    const existing = await workerDb
      .selectFrom('meta.source_files')
      .where('source_name', '=', source.name)
      .where('file_checksum', '=', checksum)
      .select('id')
      .executeTakeFirst();

    if (existing) {
      log.info({ checksum }, 'File unchanged (same checksum), skipping');
      await updateRun(runId, { status: 'completed', completed_at: new Date().toISOString() });
      return { runId, skipped: true };
    }

    // Register the file
    await workerDb
      .insertInto('meta.source_files')
      .values({
        source_name: source.name,
        file_url: file.url,
        file_checksum: checksum,
        file_date: new Date().toISOString().slice(0, 10),
        file_path: filePath,
      })
      .onConflict((oc) => oc.columns(['source_name', 'file_checksum']).doNothing())
      .execute();

    await updateRun(runId, {
      status: 'parsing',
      file_path: filePath,
      file_checksum: checksum,
      file_size_bytes: sizeBytes,
    });

    // ── Phase 2: Parse ──
    log.info('Phase 2: Parsing file...');
    const rawRecords = await readDataFile<BaseRawContract>(filePath, file.format);
    const rowsDownloaded = rawRecords.length;
    log.info({ totalRecords: rowsDownloaded }, 'File parsed into raw records');

    await updateRun(runId, { status: 'transforming', rows_downloaded: rowsDownloaded });

    // ── Phase 3: Transform + Load in batches ──
    log.info('Phase 3: Transforming and loading...');
    let rowsInserted = 0;
    let rowsDuplicates = 0;
    let rowsFailed = 0;

    for (let i = 0; i < rawRecords.length; i += BATCH_SIZE) {
      const batch = rawRecords.slice(i, i + BATCH_SIZE);
      const parsed = batch
        .map(parseBaseContract)
        .filter((c): c is ParsedContract => c !== null);

      const result = await loadBatch(parsed, runId);
      rowsInserted += result.inserted;
      rowsDuplicates += result.duplicates;
      rowsFailed += batch.length - parsed.length;

      if ((i / BATCH_SIZE) % 10 === 0) {
        log.info(
          { progress: `${Math.min(i + BATCH_SIZE, rawRecords.length)}/${rawRecords.length}`, inserted: rowsInserted },
          'Batch progress',
        );
      }
    }

    await updateRun(runId, {
      status: 'completed',
      rows_parsed: rowsDownloaded - rowsFailed,
      rows_inserted: rowsInserted,
      rows_duplicates: rowsDuplicates,
      completed_at: new Date().toISOString(),
    });

    log.info(
      { rowsInserted, rowsDuplicates, rowsFailed, totalRaw: rowsDownloaded },
      'Ingestion completed',
    );

    return { runId, skipped: false, rowsInserted, rowsDuplicates };
  } catch (error) {
    log.error(error, 'Ingestion failed');
    await updateRun(runId, {
      status: 'failed',
      error_message: error instanceof Error ? error.message : String(error),
      completed_at: new Date().toISOString(),
    });
    throw error;
  }
}

/**
 * Load a batch of parsed contracts into the database.
 * Upserts entities, suppliers, contracts, and contract_suppliers.
 */
async function loadBatch(
  contracts: ParsedContract[],
  runId: string,
): Promise<{ inserted: number; duplicates: number }> {
  let inserted = 0;
  let duplicates = 0;

  await workerDb.transaction().execute(async (trx) => {
    for (const contract of contracts) {
      // Upsert entity
      const [entity] = await trx
        .insertInto('public.entities')
        .values({
          nif: contract.entity.nif,
          name: contract.entity.name,
        })
        .onConflict((oc) =>
          oc.column('nif').doUpdateSet({
            name: contract.entity.name,
            updated_at: new Date().toISOString(),
          }),
        )
        .returning('id')
        .execute();

      // Upsert suppliers
      const supplierIds: string[] = [];
      for (const sup of contract.suppliers) {
        const [supplier] = await trx
          .insertInto('public.suppliers')
          .values({
            nif: sup.nif,
            name: sup.name,
            country: 'PT',
          })
          .onConflict((oc) =>
            oc.column('nif').doUpdateSet({
              name: sup.name,
              updated_at: new Date().toISOString(),
            }),
          )
          .returning('id')
          .execute();
        supplierIds.push(supplier.id);
      }

      // Upsert contract
      try {
        const gov = contract.signing_date
          ? getGovernmentAtDate(contract.signing_date)
          : null;

        const [result] = await trx
          .insertInto('public.contracts')
          .values({
            source_id: contract.source_id,
            entity_id: entity.id,
            contract_type: contract.contract_type,
            procedure_type: contract.procedure_type,
            description: contract.description,
            signing_date: contract.signing_date,
            publication_date: contract.publication_date,
            execution_deadline: contract.execution_deadline,
            execution_place: contract.execution_place,
            district: contract.location.district,
            municipality: contract.location.municipality,
            cpv_code: contract.cpv_code,
            initial_price: contract.initial_price,
            contract_price: contract.contract_price,
            base_price: contract.base_price,
            effective_price: contract.effective_price,
            announcement_id: contract.announcement_id,
            contract_fundamentation: contract.contract_fundamentation,
            close_date: contract.close_date,
            is_centralized: contract.is_centralized,
            government_number: gov?.number ?? null,
            year: contract.year,
            source_checksum: contract.source_checksum,
            ingestion_run_id: runId,
          })
          .onConflict((oc) =>
            oc.columns(['source_id', 'year']).doUpdateSet({
              contract_price: contract.contract_price,
              description: contract.description,
              procedure_type: contract.procedure_type,
              district: contract.location.district,
              municipality: contract.location.municipality,
              effective_price: contract.effective_price,
              source_checksum: contract.source_checksum,
              updated_at: new Date().toISOString(),
            }),
          )
          .returning('id')
          .execute();

        // Insert contract_suppliers
        for (const supplierId of supplierIds) {
          await trx
            .insertInto('public.contract_suppliers')
            .values({
              contract_id: result.id,
              supplier_id: supplierId,
              role: 'winner',
            })
            .onConflict((oc) => oc.columns(['contract_id', 'supplier_id']).doNothing())
            .execute();
        }

        inserted++;
      } catch (error) {
        // Duplicate or constraint violation — count but continue
        duplicates++;
      }
    }
  });

  return { inserted, duplicates };
}

/**
 * Refresh all materialized views (Phase 4: Aggregate)
 */
export async function refreshMaterializedViews() {
  logger.info('Refreshing materialized views...');

  const views = [
    'analytics.top_suppliers_by_volume',
    'analytics.yearly_procedure_breakdown',
    'analytics.monthly_contract_timeseries',
    'analytics.entity_supplier_concentration',
    'analytics.spending_by_district',
    'analytics.spending_by_municipality',
  ];

  for (const view of views) {
    logger.info({ view }, 'Refreshing view');
    await sql`REFRESH MATERIALIZED VIEW CONCURRENTLY ${sql.raw(view)}`.execute(workerDb);
  }

  logger.info('All materialized views refreshed');
}

async function updateRun(runId: string, updates: Record<string, unknown>) {
  await workerDb
    .updateTable('meta.ingestion_runs')
    .set(updates)
    .where('id', '=', runId)
    .execute();
}
