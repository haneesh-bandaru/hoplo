// Checks that the files in src/config still fit together after you edit them.
// Run with `npm test`. Each failure message says what to fix.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { interpret } from '../utils/assistant.ts';
import { parseSheet, SAMPLE_SHEET } from '../utils/bulk.ts';
import { BRAND } from './brand.ts';
import { HOME_CITY, PLACES, POSTAL_CODE, SAMPLE_PINS, UNSERVICEABLE } from './market.ts';
import { COD_FEE, DRIVER_SHARE, EXPRESS_RATES, TAX, ZONES } from './rates.ts';
import { DEFAULT_PICKUP, EARLIER_TODAY, SAMPLE_ORDERS, SAMPLE_REQUESTS, SAMPLE_STOPS, SAVED_PLACES } from './samples.ts';

const known = new Set(PLACES.map((p) => p.pin));
const anyKnown = new Set([...known, ...UNSERVICEABLE.map((p) => p.pin)]);

test('app.json uses the brand name', () => {
  const app = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8'));
  assert.equal(app.expo.name, BRAND.name, 'Set "name" in app.json to BRAND.name from src/config/brand.ts');
});

test('postal codes have the right length and are not repeated', () => {
  const all = [...PLACES, ...UNSERVICEABLE].map((p) => p.pin);
  for (const pin of all) {
    assert.match(pin, new RegExp(`^\\d{${POSTAL_CODE.length}}$`), `${pin} should be ${POSTAL_CODE.length} digits (POSTAL_CODE.length)`);
  }
  assert.equal(new Set(all).size, all.length, 'A postal code appears twice in PLACES or UNSERVICEABLE');
});

test('the home city settings point at known places', () => {
  for (const pin of [HOME_CITY.warehousePin, HOME_CITY.homePin]) {
    const place = PLACES.find((p) => p.pin === pin);
    assert.ok(place, `HOME_CITY uses ${pin}, which is not in PLACES`);
    assert.equal(place.city, HOME_CITY.name, `${pin} is in ${place.city}, not HOME_CITY.name`);
    assert.ok(pin.startsWith(HOME_CITY.pinPrefix), `${pin} does not start with HOME_CITY.pinPrefix`);
  }
  for (const pin of SAMPLE_PINS) assert.ok(known.has(pin), `SAMPLE_PINS has ${pin}, which is not in PLACES`);
});

test('sample orders use known places and unique ids', () => {
  const ids = SAMPLE_ORDERS.map((o) => o.id);
  assert.equal(new Set(ids).size, ids.length, 'Two sample orders share an id');
  for (const order of SAMPLE_ORDERS) {
    assert.match(order.id, /^HP-\d+$/, `${order.id} should look like HP-1234`);
    if (order.type === 'express') {
      assert.ok(SAVED_PLACES[order.dropoff], `${order.id} drops off at "${order.dropoff}", which is not in SAVED_PLACES`);
    } else {
      assert.ok(known.has(order.fromPin), `${order.id} starts at ${order.fromPin}, which is not in PLACES`);
      assert.ok(known.has(order.toPin), `${order.id} goes to ${order.toPin}, which is not in PLACES`);
    }
  }
});

test('Express jobs, the default pickup and the scripted assistant use saved places', () => {
  assert.ok(SAVED_PLACES[DEFAULT_PICKUP], `DEFAULT_PICKUP "${DEFAULT_PICKUP}" is not in SAVED_PLACES`);
  for (const job of [...SAMPLE_REQUESTS, ...EARLIER_TODAY]) {
    for (const place of [job.pickup, job.dropoff]) assert.ok(SAVED_PLACES[place], `${job.id} uses "${place}", which is not in SAVED_PLACES`);
  }
  for (const text of ['send a cake', 'send documents', 'move a sofa']) {
    const reply = interpret(text);
    assert.equal(reply.kind, 'draft');
    if (reply.kind !== 'draft') continue;
    for (const place of [reply.draft.pickup, reply.draft.dropoff].filter(Boolean)) {
      assert.ok(SAVED_PLACES[place], `The assistant script for "${text}" uses "${place}", which is not in SAVED_PLACES (src/utils/assistant.ts)`);
    }
  }
});

test('route drops have unique ids', () => {
  const ids = SAMPLE_STOPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'Two SAMPLE_STOPS share an id');
});

test('the sample bulk sheet uses known postal codes and has rows to book', () => {
  const warehouse = PLACES.find((p) => p.pin === HOME_CITY.warehousePin)!;
  const rows = parseSheet(SAMPLE_SHEET, warehouse);
  assert.ok(rows.some((r) => !r.error), 'No row in SAMPLE_SHEET_ROWS can be booked');
  for (const row of rows) assert.ok(anyKnown.has(row.pin), `Bulk sheet line ${row.line} uses ${row.pin}, which is not in PLACES or UNSERVICEABLE`);
});

test('prices and rules are sensible', () => {
  for (const [zone, z] of Object.entries(ZONES)) {
    assert.ok(z.first > 0 && z.extra >= 0, `Zone ${zone} needs positive prices`);
    assert.ok(z.days[0] >= 1 && z.days[0] <= z.days[1], `Zone ${zone} days should be [min, max] with min at least 1`);
  }
  for (const [vehicle, r] of Object.entries(EXPRESS_RATES)) assert.ok(r.base > 0 && r.perKm >= 0, `${vehicle} needs a positive base price`);
  assert.ok(DRIVER_SHARE > 0 && DRIVER_SHARE <= 1, 'DRIVER_SHARE is a share between 0 and 1');
  assert.ok(TAX.rate >= 0 && TAX.rate < 1, 'TAX.rate is a share, e.g. 0.18 for 18%');
  assert.ok(COD_FEE.share >= 0 && COD_FEE.share < 1, 'COD_FEE.share is a share, e.g. 0.02 for 2%');
});
