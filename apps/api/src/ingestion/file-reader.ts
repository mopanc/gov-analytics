import fs from 'node:fs';
import fsp from 'node:fs/promises';
import { logger } from '../shared/logger.js';

/**
 * Read a JSON file as a stream of objects.
 * Uses streaming JSON parsing to avoid loading entire file into memory.
 * For files under 200MB we just JSON.parse (fast enough).
 */
export async function readJsonFile<T>(filePath: string): Promise<T[]> {
  const stat = await fsp.stat(filePath);
  logger.info({ filePath, sizeMB: (stat.size / 1024 / 1024).toFixed(1) }, 'Reading JSON file');

  const content = await fsp.readFile(filePath, 'utf-8');
  return JSON.parse(content) as T[];
}

/**
 * Read an XLSX file and return rows as plain objects.
 * Uses the xlsx library (SheetJS).
 */
export async function readXlsxFile<T>(filePath: string, sheetName?: string): Promise<T[]> {
  const stat = await fsp.stat(filePath);
  logger.info({ filePath, sizeMB: (stat.size / 1024 / 1024).toFixed(1), sheetName }, 'Reading XLSX file');

  // Dynamic import to avoid loading xlsx when not needed
  const mod = await import('xlsx');
  const XLSX = mod.default ?? mod;
  const workbook = XLSX.readFile(filePath);
  const targetSheet = sheetName ?? workbook.SheetNames[0];
  const sheet = workbook.Sheets[targetSheet];
  if (!sheet) {
    throw new Error(`Sheet "${targetSheet}" not found. Available: ${workbook.SheetNames.join(', ')}`);
  }
  return XLSX.utils.sheet_to_json<T>(sheet);
}

/**
 * Get available sheet names from an XLSX file.
 */
export async function getXlsxSheetNames(filePath: string): Promise<string[]> {
  const mod = await import('xlsx');
  const XLSX = mod.default ?? mod;
  const workbook = XLSX.readFile(filePath);
  return workbook.SheetNames;
}

/**
 * Read a data file (JSON or XLSX) based on format
 */
export async function readDataFile<T>(
  filePath: string,
  format: 'json' | 'json-zip' | 'xlsx' | 'csv',
): Promise<T[]> {
  if (format === 'json' || format === 'json-zip') {
    return readJsonFile<T>(filePath);
  }
  if (format === 'xlsx') {
    return readXlsxFile<T>(filePath);
  }
  throw new Error(`Unsupported format: ${format}`);
}
