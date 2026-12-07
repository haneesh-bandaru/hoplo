import assert from 'node:assert/strict';
import { test } from 'node:test';
import { etaText, nearestOrder, orderStatus, nextOrderId, progressAt, stageTime, stampStages, statusLabel, weightFor } from './orders.ts';

test('progress is the share of the trip that has passed', () => {
  assert.equal(progressAt(1000, 1000, 2000), 0);
  assert.equal(progressAt(1000, 2000, 2000), 0.5);
});
test('progress stays between 0 and 1', () => {
  assert.equal(progressAt(1000, 500, 2000), 0);
  assert.equal(progressAt(1000, 99999, 2000), 1);
});
test('order ids count up from the highest one', () => {
  assert.equal(nextOrderId([]), 'HP-4821');
  assert.equal(nextOrderId([{ id: 'HP-4821' }, { id: 'HP-4830' }, { id: 'HP-4822' }]), 'HP-4831');
});
test('weight label follows the size', () => {
  assert.equal(weightFor('Small'), 'Up to 2 kg');
  assert.equal(weightFor('Medium'), 'Up to 10 kg');
  assert.equal(weightFor('Large'), 'Up to 150 kg');
  assert.equal(weightFor('Huge'), 'Not set');
});

const MIN = 60_000;
const timed = { id: 'HP-1', bookedAt: 0, tripMs: 30 * MIN, tripMinutes: 30 };

test('status label says finding, on the way or delivered', () => {
  assert.equal(statusLabel({ ...timed, manualProgress: 0 }, 0), 'Finding driver');
  assert.equal(statusLabel(timed, 10 * MIN), 'On the way');
  assert.equal(statusLabel(timed, 31 * MIN), 'Delivered');
});

test('nearest order is the first one still moving, else the newest', () => {
  const done = { ...timed, id: 'A', bookedAt: -100 * MIN };
  const moving = { ...timed, id: 'B' };
  assert.equal(nearestOrder([done, moving], MIN).id, 'B');
  assert.equal(nearestOrder([done], MIN).id, 'A');
});

test('stamping records the time each newly reached stage started, once', () => {
  const first = stampStages({ finding: 0 }, 0.2, 500);
  assert.deepEqual(first, { finding: 0, 'to-pickup': 500 });
  const second = stampStages(first, 0.6, 900);
  assert.deepEqual(second, { finding: 0, 'to-pickup': 500, 'picked-up': 900, 'on-the-way': 900 });
  assert.equal(stampStages(second, 1, 1200).delivered, 1200);
});

test('stage times come from stamps for driver orders and from the clock otherwise', () => {
  assert.equal(stageTime(timed, 'on-the-way'), 15 * MIN);
  assert.equal(stageTime({ ...timed, stageTimes: { 'to-pickup': 42 } }, 'to-pickup'), 42);
  assert.equal(stageTime({ ...timed, stageTimes: {} }, 'delivered'), undefined);
});

test('eta text follows the driver for driver orders', () => {
  assert.equal(etaText({ ...timed, manualProgress: 0.95 }, 0.95), 'At the door');
  assert.equal(etaText(timed, 0.5), '15 min');
  assert.equal(etaText(timed, 1), 'Done');
});

test('standard shipments count as active until delivered or returned', () => {
  const ship = { awb: '1', fromPin: '560034', toPin: '400001', weightKg: 1, zone: 'C' as const, journeyMs: 1000, events: [], price: 1, consignee: 'X' };
  const shipping = { id: 'S', bookedAt: 0, tripMs: 1000, ship };
  // Hub scans run out at "Out for delivery": the shipment waits for a delivery agent.
  assert.deepEqual(orderStatus(shipping, 5000), { label: 'Out for delivery', finished: false });
  const delivered = { ...shipping, id: 'D', ship: { ...ship, events: [{ kind: 'delivered' as const, title: 'Delivered', place: 'Fort', at: 1500 }] } };
  assert.deepEqual(orderStatus(delivered, 5000), { label: 'Delivered', finished: true });
  assert.equal(nearestOrder([delivered, shipping], 5000).id, 'S');
});
