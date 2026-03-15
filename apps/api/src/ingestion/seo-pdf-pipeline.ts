/**
 * Pipeline for ingesting DGO SEO (Síntese de Execução Orçamental) PDFs.
 * Extracts detailed revenue data (Anexo VI) from monthly PDF reports.
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { sql } from 'kysely';
import { workerDb } from '../config/database.js';
import { logger } from '../shared/logger.js';
import { buildSeoUrlVariants } from './sources/dgo-seo-url.js';
import { parseSeoRevenueDetail } from './sources/dgo-seo-pdf.parser.js';

const DATA_DIR = path.resolve(process.cwd(), 'data/raw/dgo_revenue_detail');

interface SeoIngestionResult {
  runId: string;
  rowsInserted: number;
  url: string | null;
}

/**
 * Download a PDF from one of the URL variants.
 * Returns { buffer, url } on success, or null if all URLs return 404.
 */
async function downloadPdf(
  dataYear: number,
  dataMonth: number,
  log: typeof logger,
): Promise<{ buffer: Buffer; url: string } | null> {
  const urls = buildSeoUrlVariants(dataYear, dataMonth);

  for (const url of urls) {
    try {
      log.info({ url }, 'Trying PDF URL');
      const response = await fetch(url, {
        headers: { 'User-Agent': 'GOV.analytics/1.0 (open-data research)' },
      });

      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        log.info({ url, bytes: arrayBuffer.byteLength }, 'PDF downloaded');
        return { buffer: Buffer.from(arrayBuffer), url };
      }

      log.debug({ url, status: response.status }, 'URL not available');
    } catch (error) {
      log.debug({ url, error: (error as Error).message }, 'URL fetch error');
    }
  }

  return null;
}

/**
 * Ingest a single month's SEO PDF.
 */
export async function ingestSeoPdf(year: number, month: number): Promise<SeoIngestionResult> {
  const log = logger.child({ source: 'dgo_revenue_detail', year, month });
  log.info('Starting SEO PDF ingestion');

  // Create ingestion run
  const [run] = await workerDb
    .insertInto('meta.ingestion_runs')
    .values({
      source_name: 'dgo_revenue_detail',
      status: 'downloading',
      started_at: new Date().toISOString(),
    })
    .returning('id')
    .execute();

  const runId = run.id;

  try {
    // Download PDF
    const result = await downloadPdf(year, month, log);
    if (!result) {
      log.warn('No PDF found for this month (all URLs returned 404)');
      await workerDb
        .updateTable('meta.ingestion_runs')
        .set({
          status: 'skipped',
          error_message: 'PDF not available (404 on all URL variants)',
          completed_at: new Date().toISOString(),
        })
        .where('id', '=', runId)
        .execute();
      return { runId, rowsInserted: 0, url: null };
    }

    const { buffer, url } = result;

    // Check file checksum for deduplication
    const fileChecksum = createHash('sha256').update(buffer).digest('hex');

    const existing = await workerDb
      .selectFrom('meta.source_files')
      .select('id')
      .where('source_name', '=', 'dgo_revenue_detail')
      .where('file_checksum', '=', fileChecksum)
      .executeTakeFirst();

    if (existing) {
      log.info({ fileChecksum }, 'PDF already ingested (same checksum), skipping');
      await workerDb
        .updateTable('meta.ingestion_runs')
        .set({
          status: 'skipped',
          file_checksum: fileChecksum,
          error_message: 'Duplicate file (checksum match)',
          completed_at: new Date().toISOString(),
        })
        .where('id', '=', runId)
        .execute();
      return { runId, rowsInserted: 0, url };
    }

    // Save PDF to disk
    const dateDir = path.join(DATA_DIR, `${year}-${String(month).padStart(2, '0')}`);
    fs.mkdirSync(dateDir, { recursive: true });
    const filePath = path.join(dateDir, `seo_${year}_${String(month).padStart(2, '0')}.pdf`);
    fs.writeFileSync(filePath, buffer);
    log.info({ filePath }, 'PDF saved to disk');

    // Record source file
    await workerDb
      .insertInto('meta.source_files')
      .values({
        source_name: 'dgo_revenue_detail',
        file_url: url,
        file_checksum: fileChecksum,
        file_date: `${year}-${String(month).padStart(2, '0')}-01`,
        file_path: filePath,
      })
      .execute();

    // Parse PDF
    await workerDb
      .updateTable('meta.ingestion_runs')
      .set({ status: 'parsing', file_path: filePath, file_checksum: fileChecksum })
      .where('id', '=', runId)
      .execute();

    // Dynamic import for pdf-parse (ESM compat)
    // @ts-expect-error pdf-parse has no type declarations
    const pdfParse = (await import('pdf-parse')).default as (buffer: Buffer) => Promise<{ text: string; numpages: number }>;
    const pdfData = await pdfParse(buffer);
    const text = pdfData.text;

    log.info({ pages: pdfData.numpages, textLength: text.length }, 'PDF parsed');

    const items = parseSeoRevenueDetail(text, year, month);
    log.info({ itemCount: items.length }, 'Revenue items extracted');

    if (items.length === 0) {
      log.warn('No revenue items found in PDF — format may have changed');
      await workerDb
        .updateTable('meta.ingestion_runs')
        .set({
          status: 'completed',
          rows_downloaded: 0,
          rows_inserted: 0,
          error_message: 'No items parsed from PDF (format change?)',
          completed_at: new Date().toISOString(),
        })
        .where('id', '=', runId)
        .execute();
      return { runId, rowsInserted: 0, url };
    }

    // Upsert items
    let inserted = 0;
    for (const item of items) {
      await sql`
        INSERT INTO public.dgo_revenue_detail (
          year, month, parent_code, parent_desc, item_code, item_desc,
          initial_forecast, revised_forecast, accumulated_value,
          execution_rate, yoy_change, source_checksum, ingestion_run_id
        ) VALUES (
          ${year}, ${month}, ${item.parent_code}, ${item.parent_desc},
          ${item.item_code}, ${item.item_desc},
          ${item.initial_forecast}, ${item.revised_forecast}, ${item.accumulated_value},
          ${item.execution_rate}, ${item.yoy_change},
          ${item.source_checksum}, ${runId}
        )
        ON CONFLICT (year, month, item_code)
        DO UPDATE SET
          parent_code = EXCLUDED.parent_code,
          parent_desc = EXCLUDED.parent_desc,
          item_desc = EXCLUDED.item_desc,
          initial_forecast = EXCLUDED.initial_forecast,
          revised_forecast = EXCLUDED.revised_forecast,
          accumulated_value = EXCLUDED.accumulated_value,
          execution_rate = EXCLUDED.execution_rate,
          yoy_change = EXCLUDED.yoy_change,
          source_checksum = EXCLUDED.source_checksum,
          ingestion_run_id = EXCLUDED.ingestion_run_id
      `.execute(workerDb);
      inserted++;
    }

    await workerDb
      .updateTable('meta.ingestion_runs')
      .set({
        status: 'completed',
        rows_downloaded: items.length,
        rows_inserted: inserted,
        completed_at: new Date().toISOString(),
      })
      .where('id', '=', runId)
      .execute();

    log.info({ inserted }, 'SEO PDF ingestion completed');
    return { runId, rowsInserted: inserted, url };
  } catch (error) {
    log.error(error, 'SEO PDF ingestion failed');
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

/**
 * Ingest all months for a given year, skipping 404s.
 */
export async function ingestSeoYear(year: number): Promise<void> {
  const log = logger.child({ source: 'dgo_revenue_detail', year });
  log.info('Starting year ingestion');

  for (let month = 1; month <= 12; month++) {
    try {
      const result = await ingestSeoPdf(year, month);
      if (result.rowsInserted > 0) {
        log.info({ month, rows: result.rowsInserted }, 'Month ingested');
      } else {
        log.info({ month }, 'Month skipped (no data or duplicate)');
      }
    } catch (error) {
      log.error({ month, error: (error as Error).message }, 'Month ingestion failed, continuing');
    }
  }

  log.info('Year ingestion complete');
}
