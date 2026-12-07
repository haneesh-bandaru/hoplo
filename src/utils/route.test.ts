import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseSheet, SAMPLE_SHEET, sheetTotals } from './bulk.ts';
import { buildRoute, dropProgress, MINUTES_PER_DROP, nextStop, outcomeFor, PAY_PER_DROP, routeSummary, SAMPLE_STOPS, type Stop } from './route.ts';
import { placeFor } from './shipping.ts';

const bengaluru = placeFor('560034')!;

test('sample sheet: one row is skipped for an unserviceable pincode', () => {
  const rows = parseSheet(SAMPLE_SHEET, bengaluru);
  assert.equal(rows.length, 6);
  const lamp = rows.find((r) => r.item === 'Table lamp')!;
  assert.match(lamp.error!, /Port Blair/);
  const kurta = rows.find((r) => r.item === 'Cotton kurta')!;
  assert.equal(kurta.error, undefined);
  assert.equal(kurta.zone, 'C');
  const totals = sheetTotals(rows);
  assert.equal(totals.ready, 5);
  assert.equal(totals.skipped, 1);
  assert.equal(totals.cod, 1299 + 2199 + 899);
});

test('sheet rows report what is wrong', () => {
  const rows = parseSheet('Asha, 12345, Bag, 1, 0\nRaj, 400001, , 1, 0\nMia, 400001, Rug, 45, 0\nOm, 400001', bengaluru);
  assert.deepEqual(
    rows.map((r) => r.error),
    ['Pincode must be 6 digits', 'Item is missing', 'Weight must be 0.1 to 30 kg', 'Needs name, pincode, item, weight_kg, cod'],
  );
});

test('failed drops: retry, reschedule, or return after the last attempt', () => {
  assert.equal(outcomeFor('not-home', 0), 'attempted');
  assert.equal(outcomeFor('not-home', 1), 'rto');
  assert.equal(outcomeFor('later', 1), 'rescheduled');
  assert.equal(outcomeFor('refused', 0), 'rto');
});

test('route summary counts drops, cash and pay', () => {
  const stops = SAMPLE_STOPS.map((s, i) => ({ ...s, status: i === 0 ? ('delivered' as const) : i === 1 ? ('attempted' as const) : s.status }));
  const summary = routeSummary(stops);
  assert.equal(summary.done, 2);
  assert.equal(summary.delivered, 1);
  assert.equal(summary.failed, 1);
  assert.equal(summary.cash, 2499);
  assert.equal(summary.pay, PAY_PER_DROP);
  assert.equal(nextStop(stops)?.id, 'R-03');
});

const stop = (id: string, status: Stop['status'] = 'pending'): Stop => ({ id, awb: id, consignee: id, address: id, item: id, status });

test('route: the app\'s own parcels come after the first sample drops', () => {
  const route = buildRoute([stop('HP-1')], [stop('R-01'), stop('R-02'), stop('R-03')], 2);
  assert.deepEqual(route.map((s) => s.id), ['R-01', 'R-02', 'HP-1', 'R-03']);
  assert.deepEqual(buildRoute([stop('HP-1')], [stop('R-01')], 5).map((s) => s.id), ['R-01', 'HP-1']);
});

test('live drop tracking: stops before yours, legs done and arrival time', () => {
  const route = [stop('R-01', 'delivered'), stop('R-02'), stop('R-03', 'attempted'), stop('HP-1'), stop('R-04')];
  assert.deepEqual(dropProgress(route, 'HP-1'), { before: 1, legs: 4, legsDone: 2, status: 'pending', etaMinutes: 2 * MINUTES_PER_DROP });
});

test('live drop tracking: next stop, finished, and not on the route', () => {
  assert.equal(dropProgress([stop('HP-1')], 'HP-1')?.before, 0);
  assert.equal(dropProgress([stop('HP-1')], 'HP-1')?.etaMinutes, MINUTES_PER_DROP);
  const done = dropProgress([stop('R-01'), stop('HP-1', 'delivered')], 'HP-1')!;
  assert.equal(done.status, 'delivered');
  assert.equal(done.etaMinutes, 0);
  assert.equal(dropProgress([stop('R-01')], 'HP-9'), undefined);
});
