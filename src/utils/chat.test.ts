import assert from 'node:assert/strict';
import { test } from 'node:test';
import { respond, type ChatOrder } from './chat.ts';

const MIN = 60_000;
const NOW = 10_000_000;
const orders: ChatOrder[] = [
  { id: 'HP-4823', item: 'Documents', pickup: 'Home', dropoff: 'Office', vehicle: 'bike', driver: 'Priya Nair', bookedAt: NOW - 16 * MIN, tripMs: 30 * MIN, tripMinutes: 30 },
  { id: 'HP-4822', item: 'Gift box', pickup: 'Home', dropoff: "Mom's house", vehicle: 'car', driver: 'Marco Silva', bookedAt: NOW - 9000 * MIN, tripMs: 30 * MIN, tripMinutes: 30 },
];
const ask = (text: string, list = orders) => respond(text, list, NOW);

test('where is my parcel reports the active order with driver and eta', () => {
  const reply = ask('Where is my parcel?');
  assert.match(reply.text, /HP-4823/);
  assert.match(reply.text, /On the way/);
  assert.match(reply.text, /Priya Nair/);
  assert.match(reply.text, /14 min/);
  assert.deepEqual(reply.actions, [{ label: 'Open live map', kind: 'track', orderId: 'HP-4823' }]);
});

test('an order number gets that order, with or without the HP prefix', () => {
  assert.match(ask('status of 4822').text, /HP-4822.*delivered/i);
  assert.match(ask('hp-4822?').text, /Gift box/);
  assert.equal(ask('4822').actions[0].kind, 'package');
});

test('an unknown order number says so', () => {
  assert.match(ask('track HP-9999').text, /can't find HP-9999/);
});

test('tracking with no active order points at the last delivery', () => {
  const reply = ask('where is my order', orders.slice(1));
  assert.match(reply.text, /HP-4822/);
  assert.match(reply.text, /delivered/i);
});

test('the driver question names the active driver', () => {
  assert.match(ask('who is my driver?').text, /Priya Nair/);
});

test('price questions list the rates', () => {
  const reply = ask('How much does it cost?');
  assert.match(reply.text, /Bike/);
  assert.match(reply.text, /₹40/);
  assert.match(reply.text, /Truck/);
});

test('a price question about a known item quotes that trip', () => {
  assert.match(ask('how much to send my papers to the office').text, /₹110/);
});

test('a booking request drafts it and offers the review screen', () => {
  const reply = ask('Can you send my documents to the office?');
  assert.equal(reply.actions[0].kind, 'review');
  assert.equal(reply.actions[0].draft?.vehicle, 'bike');
});

test('a booking request it does not know offers the form', () => {
  const reply = ask('I want to send a lamp');
  assert.equal(reply.actions[0].kind, 'form');
  assert.equal(reply.actions[0].draft?.item, 'a lamp');
});

test('prohibited items are refused', () => {
  assert.match(ask('can I ship fireworks').text, /can't carry fireworks/);
  assert.equal(ask('can I ship fireworks').actions.length, 0);
});

test('the prohibited list is shared when asked', () => {
  assert.match(ask("What can't I send?").text, /explosives/i);
});

test('greetings, thanks, cancelling and people each get an answer', () => {
  assert.match(ask('hi').text, /Hoplo/);
  assert.match(ask('thanks!').text, /welcome/i);
  assert.match(ask('cancel my order').text, /cancel/i);
  assert.match(ask('can I talk to a human').text, /team/i);
});

test('anything else gets help and suggestions', () => {
  const reply = ask('what is the meaning of life');
  assert.match(reply.text, /help with/);
  assert.ok(reply.suggestions.length >= 3);
});

test('blank input is treated as a request for help', () => {
  assert.match(ask('   ').text, /help with/);
});
