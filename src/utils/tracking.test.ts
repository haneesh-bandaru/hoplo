import assert from 'node:assert/strict';
import { test } from 'node:test';
import { etaMinutes, pointAt, stageAt, stageTitle } from './tracking.ts';

test('stages run in order', () => {
  assert.deepEqual([0, 0.2, 0.4, 0.7, 1].map(stageAt), ['finding', 'to-pickup', 'picked-up', 'on-the-way', 'delivered']);
});
test('not delivered until fully complete', () => assert.equal(stageAt(0.999), 'on-the-way'));
test('eta counts down and never hits zero before delivery', () => {
  assert.equal(etaMinutes(0, 24), 24);
  assert.equal(etaMinutes(0.999, 24), 1);
  assert.equal(etaMinutes(1, 24), 0);
});
const path = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 30 }];
test('position follows the path by length', () => {
  assert.deepEqual(pointAt(path, 0), { x: 0, y: 0 });
  assert.deepEqual(pointAt(path, 0.25), { x: 10, y: 0 });
  assert.deepEqual(pointAt(path, 0.5), { x: 10, y: 10 });
  assert.deepEqual(pointAt(path, 1), { x: 10, y: 30 });
});
test('position is clamped to the path ends', () => {
  assert.deepEqual(pointAt(path, -1), { x: 0, y: 0 });
  assert.deepEqual(pointAt(path, 2), { x: 10, y: 30 });
});

test('each stage has a readable title', () => {
  assert.equal(stageTitle('finding'), 'Finding a driver');
  assert.equal(stageTitle('delivered'), 'Delivered');
});
