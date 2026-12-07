// Scripted support chatbot. It matches a message to a topic and answers from
// the user's orders; replace `respond` with a server call to go live.

import { BRAND } from '../config/brand.ts';
import { formatMoney } from './money.ts';
import { emptyDraft, interpret, type Draft, type Vehicle } from './assistant.ts';
import { orderProgress } from './orders.ts';
import { distanceKm, quote } from './pricing.ts';
import { etaMinutes, stageAt, stageTitle } from './tracking.ts';

export type ChatOrder = Pick<Draft, 'item' | 'pickup' | 'dropoff' | 'vehicle'> & {
  id: string;
  driver: string;
  bookedAt: number;
  tripMs: number;
  tripMinutes: number;
  manualProgress?: number;
};

export type ChatAction =
  | { label: string; kind: 'track' | 'package'; orderId: string }
  | { label: string; kind: 'review' | 'form'; draft: Draft };

export type ChatReply = { text: string; actions: ChatAction[]; suggestions: string[] };

export const SUGGESTIONS = ['Where is my parcel?', 'How much does it cost?', 'Send my documents to the office', "What can't I send?"];

const VEHICLES: Vehicle[] = ['bike', 'car', 'truck'];
const PROHIBITED = 'explosives and fireworks, guns and ammunition, fuel such as gasoline, and anything illegal';

const topics = {
  prohibited: /\b(can'?t|cannot|not allowed|prohibited|banned|restricted|forbidden)\b.*\b(send|ship|carry|deliver|items?)\b/,
  orderNumber: /\b(?:hp-?)?(\d{4})\b/,
  price: /\b(price|prices|cost|costs|how much|fee|fees|rate|rates|charge)\b/,
  driver: /\b(driver|courier|rider)\b/,
  track: /\b(where|track|tracking|status|eta|arrive|arriving|late|when will)\b/,
  cancel: /\b(cancel|refund)\b/,
  human: /\b(human|person|agent|someone|support|call|phone)\b/,
  send: /\b(send|ship|deliver|move|book)\s+(?:my\s+|the\s+)?(.+?)(?:\s+(?:to|from|on|by)\b.*)?[.?!]*$/,
  greeting: /^(hi|hello|hey|yo|good (morning|afternoon|evening))\b/,
  thanks: /\b(thanks|thank you|thx|cheers)\b/,
};

const money = formatMoney;
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const reply = (text: string, actions: ChatAction[] = []): ChatReply => ({ text, actions, suggestions: SUGGESTIONS });

function statusOf(order: ChatOrder, now: number): ChatReply {
  const progress = orderProgress(order, now);
  const stage = stageAt(progress);
  const name = `${order.id}, ${order.item} to ${order.dropoff}`;
  if (stage === 'delivered') {
    return reply(`${name}, was delivered.`, [{ label: 'See details', kind: 'package', orderId: order.id }]);
  }
  const eta = etaMinutes(progress, order.tripMinutes);
  const who = stage === 'finding' ? 'We are matching you with a driver.' : `${order.driver} should get there in about ${eta} min.`;
  return reply(`${name}: ${stageTitle(stage)}. ${who}`, [{ label: 'Open live map', kind: 'track', orderId: order.id }]);
}

export function respond(message: string, orders: ChatOrder[], now: number): ChatReply {
  const text = message.trim().toLowerCase();
  const active = orders.find((o) => orderProgress(o, now) < 1);
  const understood = interpret(text);

  if (!text) return help();
  if (understood.kind === 'blocked') return reply(`Sorry, ${understood.reason.charAt(0).toLowerCase()}${understood.reason.slice(1)}`);
  if (topics.prohibited.test(text)) return reply(`We can't carry ${PROHIBITED}. Everything else up to 150 kg is fine.`);

  const number = text.match(topics.orderNumber);
  if (number) {
    const order = orders.find((o) => o.id === `HP-${number[1]}`);
    return order ? statusOf(order, now) : reply(`I can't find HP-${number[1]}. Check the number on your receipt.`);
  }

  if (topics.price.test(text)) {
    if (understood.kind === 'draft' && understood.draft.dropoff) {
      const { draft } = understood;
      const km = distanceKm(draft.pickup, draft.dropoff);
      return reply(
        `${capitalize(draft.item)} from ${draft.pickup} to ${draft.dropoff} by ${draft.vehicle} is about ${formatMoney(quote(draft.vehicle, km))} (${km} km).`,
        [{ label: 'Book it', kind: 'review', draft }],
      );
    }
    const rates = VEHICLES.map((v) => `${capitalize(v)}: ${money(quote(v, 0))} + ${money(quote(v, 1) - quote(v, 0))}/km`);
    return reply(`Prices depend on the vehicle and distance.\n${rates.join('\n')}`);
  }

  if (topics.driver.test(text)) {
    return active
      ? reply(`${active.driver} is bringing ${active.id}.`, [{ label: 'Open live map', kind: 'track', orderId: active.id }])
      : reply('You have no delivery on the way right now, so no driver is assigned.');
  }

  if (topics.track.test(text)) {
    const order = active ?? orders[0];
    return order ? statusOf(order, now) : reply("You haven't sent anything yet.");
  }

  if (topics.cancel.test(text)) {
    return reply('You can cancel for free until a driver picks the parcel up. In this demo there is nothing to charge, so no refund is needed.');
  }
  if (topics.human.test(text)) {
    return reply('Our support team answers 8 AM to 10 PM. This is a demo, so no one is on the line, but I can help with tracking, prices and bookings.');
  }

  if (understood.kind === 'draft') {
    const { draft } = understood;
    const where = draft.dropoff ? ` to ${draft.dropoff}` : '';
    return reply(`I drafted it: ${draft.item.toLowerCase()} from ${draft.pickup}${where} by ${draft.vehicle}, ${draft.deadline.toLowerCase()}. Check it before booking.`, [
      { label: 'Review delivery', kind: 'review', draft },
    ]);
  }
  const send = text.match(topics.send);
  if (send) {
    const item = send[2];
    return reply(`I don't know the details for ${item} yet. Fill them in and I'll price it.`, [
      { label: 'Fill in the form', kind: 'form', draft: { ...emptyDraft, item } },
    ]);
  }

  if (topics.greeting.test(text)) return reply(`Hi, I’m the ${BRAND.assistantName}. Ask me where a parcel is, what it costs, or what to send.`);
  if (topics.thanks.test(text)) return reply("You're welcome.");
  return help();
}

function help(): ChatReply {
  return reply("I can help with tracking, prices, bookings and what we can't carry. Try one of these:");
}
