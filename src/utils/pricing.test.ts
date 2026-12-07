import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceKm, quote } from './pricing.ts';

test('price is base plus distance, per vehicle', () => {
  assert.equal(quote('bike', 4), 80);
  assert.equal(quote('car', 4), 152);
  assert.equal(quote('truck', 4), 540);
});
test('price is rounded to whole currency units', () => assert.equal(quote('bike', 1.333), 53));
test('distance is the same in both directions', () => {
  assert.equal(distanceKm('Home', 'Office'), distanceKm('Office', 'Home'));
});
test('an address off the demo map uses the sample distance', () => {
  assert.equal(distanceKm('Home', '12 Unknown St'), 5);
});
