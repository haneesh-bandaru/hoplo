import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addressFor, checkCode, deliveryCode, jobFrom, mapsUrl, nextStep, openJobs, payoutFor, sampleRound, STEP_PROGRESS, totals, type Job } from './jobs.ts';
import { orderProgress } from './orders.ts';

const job = (id: string, payout = 10, km = 5): Job => ({ id, item: 'Box', pickup: 'Home', dropoff: 'Office', vehicle: 'bike', handling: [], customer: 'Ann', km, payout });

test('steps run in order and stop at done', () => {
  assert.equal(nextStep('to-pickup'), 'at-pickup');
  assert.equal(nextStep('at-pickup'), 'to-dropoff');
  assert.equal(nextStep('to-dropoff'), 'at-dropoff');
  assert.equal(nextStep('at-dropoff'), 'done');
  assert.equal(nextStep('done'), 'done');
});

test('each step moves the customer further along, ending delivered', () => {
  const values = (['to-pickup', 'at-pickup', 'to-dropoff', 'at-dropoff', 'done'] as const).map((s) => STEP_PROGRESS[s]);
  assert.deepEqual([...values].sort((a, b) => a - b), values);
  assert.equal(STEP_PROGRESS.done, 1);
  assert.ok(STEP_PROGRESS['to-pickup'] >= 0.15);
});

test('the driver earns 80% of the price', () => {
  assert.equal(payoutFor('bike', 7), 88);
  assert.equal(payoutFor('car', 3), 107);
});

test('a job from an order carries its route, distance and payout', () => {
  const j = jobFrom({ id: 'HP-4824', item: 'Documents', pickup: 'Home', dropoff: 'Office', vehicle: 'bike', handling: ['Keep dry'] }, 'Alex Rivera');
  assert.equal(j.km, 7);
  assert.equal(j.payout, 88);
  assert.equal(j.customer, 'Alex Rivera');
  assert.deepEqual(j.handling, ['Keep dry']);
});

test('delivery codes are four digits, stable per order and checked loosely', () => {
  const code = deliveryCode('HP-4824');
  assert.match(code, /^\d{4}$/);
  assert.equal(deliveryCode('HP-4824'), code);
  assert.notEqual(deliveryCode('HP-4825'), code);
  assert.ok(checkCode('HP-4824', ` ${code} `));
  assert.ok(!checkCode('HP-4824', '0000') || code === '0000');
});

test('open jobs put waiting customer orders first and leave out skipped ones', () => {
  const list = openJobs([job('HP-4824')], [job('HP-5101'), job('HP-5102')], ['HP-5101']);
  assert.deepEqual(list.map((j) => j.id), ['HP-4824', 'HP-5102']);
});

test('totals add up earnings, jobs and distance', () => {
  assert.deepEqual(totals([job('a', 8.5, 3), job('b', 12, 4)]), { earned: 20.5, jobs: 2, km: 7 });
  assert.deepEqual(totals([]), { earned: 0, jobs: 0, km: 0 });
});

test('orders a driver controls use their set progress instead of the clock', () => {
  assert.equal(orderProgress({ bookedAt: 0, tripMs: 100, manualProgress: 0.35 }, 99), 0.35);
  assert.equal(orderProgress({ bookedAt: 0, tripMs: 100 }, 50), 0.5);
});

test('each round of sample requests gets fresh order numbers', () => {
  assert.deepEqual(sampleRound([job('HP-5101'), job('HP-5102')], 0).map((j) => j.id), ['HP-5101', 'HP-5102']);
  assert.deepEqual(sampleRound([job('HP-5101'), job('HP-5102')], 2).map((j) => j.id), ['HP-5121', 'HP-5122']);
});

test('saved places have a street address and unknown ones fall back to their name', () => {
  assert.match(addressFor('Office'), /Bengaluru \d{6}$/);
  assert.equal(addressFor('Somewhere new'), 'Somewhere new');
});

test('map links open Apple Maps on iOS and Google Maps elsewhere', () => {
  assert.match(mapsUrl('Office', 'ios'), /^https:\/\/maps\.apple\.com\/\?daddr=/);
  assert.match(mapsUrl('Office', 'android'), /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
  assert.ok(!mapsUrl("Mom's house", 'ios').includes(' '));
});
