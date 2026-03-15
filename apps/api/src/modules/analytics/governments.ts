import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface Government {
  number: number;
  pm: string;
  party: string;
  start: string;
  end: string | null;
  finance_minister: string;
}

const governments: Government[] = JSON.parse(
  readFileSync(path.resolve(__dirname, '../../data/governments.json'), 'utf-8'),
);

/**
 * Get the government in power at a given date
 */
export function getGovernmentAtDate(date: string): Government | null {
  for (const gov of governments) {
    if (date >= gov.start && (gov.end === null || date < gov.end)) {
      return gov;
    }
  }
  return null;
}

/**
 * Get all governments
 */
export function getAllGovernments(): Government[] {
  return governments;
}

/**
 * Get the government for a given year (uses Jan 1 as reference)
 */
export function getGovernmentForYear(year: number): Government | null {
  return getGovernmentAtDate(`${year}-06-01`);
}
