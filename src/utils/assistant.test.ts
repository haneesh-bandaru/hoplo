import assert from 'node:assert/strict';
import { test } from 'node:test';
import { interpret, missingFields } from './assistant.ts';

const draftFor = (text: string) => {
  const r = interpret(text);
  assert.equal(r.kind, 'draft');
  return (r as Extract<typeof r, { kind: 'draft' }>).draft;
};

test('a cake goes by car, kept flat, with the drop-off still to ask', () => {
  const d = draftFor('Pick up a cake from the bakery and get it to my mom by 5. Keep it flat.');
  assert.equal(d.vehicle, 'car');
  assert.ok(d.handling.includes('Keep flat'));
  assert.equal(d.deadline, 'Today, 5:00 PM');
  assert.deepEqual(missingFields(d), ['dropoff']);
});
test('papers go by bike with nothing missing', () => {
  const d = draftFor('Send my signed papers from home to the office');
  assert.equal(d.vehicle, 'bike');
  assert.deepEqual(missingFields(d), []);
});
test('a sofa needs a truck', () => assert.equal(draftFor('Move my SOFA on Saturday').vehicle, 'truck'));
test('prohibited items are blocked', () => assert.equal(interpret('Send some fireworks').kind, 'blocked'));
test('a prohibited item wins over a known one', () => assert.equal(interpret('a cake with fireworks').kind, 'blocked'));
test('keywords match whole words only', () => assert.equal(interpret('a pancake').kind, 'unknown'));
test('anything else, including blank text, is unknown', () => {
  assert.equal(interpret('send my hamster home').kind, 'unknown');
  assert.equal(interpret('   ').kind, 'unknown');
});
test('whitespace counts as missing', () => {
  assert.deepEqual(missingFields({ ...draftFor('cake'), item: ' ', dropoff: ' ' }), ['item', 'dropoff']);
});
test('each request gets its own draft', () => {
  draftFor('cake').handling.push('changed');
  assert.ok(!draftFor('cake').handling.includes('changed'));
});
