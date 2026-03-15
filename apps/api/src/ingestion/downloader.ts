import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { createUnzip } from 'node:zlib';
import { logger } from '../shared/logger.js';
import { env } from '../config/env.js';
import type { DataSourceFile } from '../config/sources.js';

export interface DownloadResult {
  filePath: string;
  checksum: string;
  sizeBytes: number;
}

/**
 * Download a file from a URL to a local path with SHA-256 checksum.
 * Streams the file to disk — never loads entire file into memory.
 */
export async function downloadFile(
  source: DataSourceFile,
  sourceName: string,
): Promise<DownloadResult> {
  const dateDir = new Date().toISOString().slice(0, 10);
  const dir = path.join(env.DATA_DIR, sourceName, dateDir);
  await fsp.mkdir(dir, { recursive: true });

  const filename = path.basename(new URL(source.url).pathname);
  const filePath = path.join(dir, filename);

  logger.info({ url: source.url, dest: filePath }, 'Downloading file');

  const response = await fetch(source.url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText} for ${source.url}`);
  }
  if (!response.body) {
    throw new Error(`No response body for ${source.url}`);
  }

  const hash = createHash('sha256');
  let sizeBytes = 0;

  const fileStream = fs.createWriteStream(filePath);

  // Stream response body to file, computing checksum along the way
  const reader = response.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      hash.update(value);
      sizeBytes += value.length;
      fileStream.write(value);
    }
  } finally {
    fileStream.end();
    await new Promise<void>((resolve, reject) => {
      fileStream.on('finish', resolve);
      fileStream.on('error', reject);
    });
  }

  const checksum = hash.digest('hex');

  // If it's a ZIP, extract it
  if (source.format === 'json-zip') {
    const extractedPath = await extractZip(filePath, dir);
    return { filePath: extractedPath, checksum, sizeBytes };
  }

  return { filePath, checksum, sizeBytes };
}

/**
 * Extract a ZIP file and return path to the first JSON file found
 */
async function extractZip(zipPath: string, destDir: string): Promise<string> {
  const { execSync } = await import('node:child_process');
  execSync(`unzip -o "${zipPath}" -d "${destDir}"`, { stdio: 'pipe' });

  // Find the extracted JSON file
  const files = await fsp.readdir(destDir);
  const jsonFile = files.find((f) => f.endsWith('.json'));
  if (!jsonFile) {
    throw new Error(`No JSON file found in ZIP: ${zipPath}`);
  }
  return path.join(destDir, jsonFile);
}
