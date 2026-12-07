import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatMoney } from './money.ts';
import {
  attemptsMade,
  awbFor,
  chargeableKg,
  checkPin,
  deliveryBy,
  placeFor,
  scansAt,
  shipmentStatus,
  standardRate,
  zoneFor,
  type Shipment,
} from './shipping.ts';

const place = (pin: string) => placeFor(pin)!;

test('formatMoney uses Indian digit grouping', () => {
  assert.equal(formatMoney(40), '₹40');
  assert.equal(formatMoney(1240.5), '₹1,240.50');
  assert.equal(formatMoney(123456), '₹1,23,456');
  assert.equal(formatMoney(12345678), '₹1,23,45,678');
});

test('checkPin tells incomplete, unknown, unserviceable and ok apart', () => {
  assert.equal(checkPin('5600').status, 'incomplete');
  assert.equal(checkPin('123456').status, 'unknown');
  assert.equal(checkPin('744101').status, 'unserviceable');
  const ok = checkPin(' 400 001 ');
  assert.equal(ok.status, 'ok');
  assert.equal(ok.status === 'ok' && ok.place.city, 'Mumbai');
});

test('zones follow city, region, metro and north-east rules', () => {
  assert.equal(zoneFor(place('560034'), place('560102')), 'A');
  assert.equal(zoneFor(place('560034'), place('600001')), 'B');
  assert.equal(zoneFor(place('560034'), place('400001')), 'C');
  assert.equal(zoneFor(place('560034'), place('302001')), 'D');
  assert.equal(zoneFor(place('110001'), place('781001')), 'E');
});

test('chargeable weight uses volumetric weight and 500 g slabs', () => {
  assert.equal(chargeableKg(0.2), 0.5);
  assert.equal(chargeableKg(1.2), 1.5);
  assert.equal(chargeableKg(1, { l: 40, b: 30, h: 20 }), 5);
});

test('standard rate adds slabs, COD fee and GST', () => {
  assert.deepEqual(standardRate(0.5, 'A'), { freight: 40, codFee: 0, gst: 7, total: 47 });
  // 2 kg metro to metro: 60 + 3 x 50 = 210 freight.
  assert.deepEqual(standardRate(2, 'C', 1500), { freight: 210, codFee: 40, gst: 45, total: 295 });
  assert.equal(standardRate(1, 'D', 5000).codFee, 100);
});

test('delivery date skips Sundays', () => {
  const saturday = new Date(2026, 11, 5, 10).getTime();
  // Zone A promises 1 day: Saturday plus a skipped Sunday lands on Monday.
  assert.equal(new Date(deliveryBy('A', saturday)).getDay(), 1);
});

test('AWB numbers are 13 digits and stable per order', () => {
  assert.match(awbFor('HP-4824'), /^\d{13}$/);
  assert.equal(awbFor('HP-4824'), awbFor('HP-4824'));
  assert.notEqual(awbFor('HP-4824'), awbFor('HP-4825'));
});

const shipment = (events: Shipment['events'] = []): Shipment => ({
  awb: '1490000000001',
  fromPin: '560034',
  toPin: '400001',
  weightKg: 1,
  zone: 'C',
  journeyMs: 1000,
  events,
  price: 100,
  consignee: 'Test',
});

test('scans appear as the journey moves through hubs', () => {
  assert.equal(shipmentStatus(scansAt(shipment(), 0, 0)), 'Booked');
  assert.equal(shipmentStatus(scansAt(shipment(), 0, 500)), 'In transit');
  const scans = scansAt(shipment(), 0, 1000);
  assert.equal(shipmentStatus(scans), 'Out for delivery');
  assert.deepEqual(
    scans.map((s) => s.kind),
    ['out-for-delivery', 'destination-hub', 'in-transit', 'origin-hub', 'picked-up', 'booked'],
  );
});

test('local shipments skip the long-distance hubs', () => {
  const local = { ...shipment(), toPin: '560102', zone: 'A' as const };
  assert.deepEqual(
    scansAt(local, 0, 1000).map((s) => s.kind),
    ['out-for-delivery', 'origin-hub', 'picked-up', 'booked'],
  );
});

test('driver outcomes and returns update the status', () => {
  const attempted = shipment([{ kind: 'attempted', title: 'Customer not available', place: 'Fort', at: 1100 }]);
  assert.equal(shipmentStatus(scansAt(attempted, 0, 1200)), 'Delivery attempted');
  assert.equal(attemptsMade(attempted), 1);
  const rto = shipment([{ kind: 'rto', title: 'Returning to seller', place: 'Fort', at: 1100 }]);
  assert.equal(shipmentStatus(scansAt(rto, 0, 1200)), 'Returning to seller');
  assert.equal(shipmentStatus(scansAt(rto, 0, 2100)), 'Returned');
});

test('outside the agent area, a simulated agent delivers after going out for delivery', () => {
  const far = { ...shipment(), autoDeliver: true };
  assert.equal(shipmentStatus(scansAt(far, 0, 1100)), 'Out for delivery');
  assert.equal(shipmentStatus(scansAt(far, 0, 1200)), 'Delivered');
  // In the agent's own area the parcel waits for the in-app delivery route.
  assert.equal(shipmentStatus(scansAt(shipment(), 0, 9999)), 'Out for delivery');
});

test('a just-booked shipment shows its booked scan even if the clock lags behind', () => {
  const scans = scansAt(shipment(), 1_000, 900);
  assert.equal(scans.length, 1);
  assert.equal(scans[0].kind, 'booked');
});
