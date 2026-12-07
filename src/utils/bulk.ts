import { POSTAL_CODE } from '../config/market.ts';
import { SAMPLE_SHEET_ROWS } from '../config/samples.ts';
import { checkPin, standardRate, zoneFor, type Place, type Zone } from './shipping.ts';

// Sellers paste a sheet of orders (one per line) to book many shipments at once.

export type BulkRow = {
  line: number;
  consignee: string;
  pin: string;
  item: string;
  weightKg: number;
  cod: number;
  error?: string;
  place?: Place;
  zone?: Zone;
  rate?: number;
};

export const SHEET_COLUMNS = `name, ${POSTAL_CODE.label.replace(/\s+/g, '_')}, item, weight_kg, cod`;

export const SAMPLE_SHEET = [SHEET_COLUMNS, ...SAMPLE_SHEET_ROWS].join('\n');

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

function pinError(pin: string): string | undefined {
  const check = checkPin(pin);
  if (check.status === 'incomplete') return `${capitalize(POSTAL_CODE.label)} must be ${POSTAL_CODE.length} digits`;
  if (check.status === 'unknown') return `${capitalize(POSTAL_CODE.label)} ${pin} isn't in this demo`;
  if (check.status === 'unserviceable') return `We don't deliver to ${check.place.city} (${pin}) yet`;
  return undefined;
}

export function parseSheet(text: string, from: Place): BulkRow[] {
  const rows: BulkRow[] = [];
  text.split(/\r?\n/).forEach((raw, index) => {
    const cells = raw.split(',').map((c) => c.trim());
    if (!raw.trim() || cells[0].toLowerCase() === 'name') return;
    const [consignee = '', pin = '', item = '', weight = '', cod = '0'] = cells;
    const weightKg = Number(weight);
    const codAmount = Number(cod || 0);
    const row: BulkRow = { line: index + 1, consignee, pin, item, weightKg, cod: codAmount };
    if (cells.length < 4) row.error = `Needs ${SHEET_COLUMNS}`;
    else if (!consignee) row.error = 'Name is missing';
    else if (!item) row.error = 'Item is missing';
    else if (!(weightKg > 0 && weightKg <= 30)) row.error = 'Weight must be 0.1 to 30 kg';
    else if (!(codAmount >= 0)) row.error = 'COD must be a number';
    else row.error = pinError(pin);
    if (!row.error) {
      const check = checkPin(pin);
      if (check.status === 'ok') {
        row.place = check.place;
        row.zone = zoneFor(from, check.place);
        row.rate = standardRate(weightKg, row.zone, codAmount).total;
      }
    }
    rows.push(row);
  });
  return rows;
}

export function sheetTotals(rows: BulkRow[]): { ready: number; skipped: number; cost: number; cod: number } {
  const ready = rows.filter((r) => !r.error);
  return {
    ready: ready.length,
    skipped: rows.length - ready.length,
    cost: ready.reduce((sum, r) => sum + (r.rate ?? 0), 0),
    cod: ready.reduce((sum, r) => sum + r.cod, 0),
  };
}
