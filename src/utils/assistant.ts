// Scripted stand-in for the AI. It recognises a few sample requests and fills
// in sample details; replace `interpret` with a server call to go live.
// Place names must be keys of SAVED_PLACES in src/config/samples.ts.

import { DEFAULT_PICKUP } from '../config/samples.ts';

export type Vehicle = 'bike' | 'car' | 'truck';

export type Draft = {
  item: string;
  size: string;
  vehicle: Vehicle;
  pickup: string;
  dropoff: string;
  deadline: string;
  handling: string[];
};

export const emptyDraft: Draft = {
  item: '',
  size: 'Medium',
  vehicle: 'bike',
  pickup: DEFAULT_PICKUP,
  dropoff: '',
  deadline: 'As soon as possible',
  handling: [],
};

export type Reply =
  | { kind: 'draft'; draft: Draft }
  | { kind: 'blocked'; reason: string }
  | { kind: 'unknown' };

const BLOCKED = /\b(fireworks?|explosives?|guns?|ammo|ammunition|gasoline|petrol)\b/i;

const SCRIPTS: { match: RegExp; draft: Draft }[] = [
  {
    match: /\bcakes?\b/i,
    draft: {
      item: 'Cake',
      size: 'Medium',
      vehicle: 'car',
      pickup: 'MG Road Bakery',
      dropoff: '',
      deadline: 'Today, 5:00 PM',
      handling: ['Keep flat', 'Fragile'],
    },
  },
  {
    match: /\b(papers?|documents?)\b/i,
    draft: {
      item: 'Documents',
      size: 'Small',
      vehicle: 'bike',
      pickup: 'Home',
      dropoff: 'Office',
      deadline: 'As soon as possible',
      handling: ['Keep dry'],
    },
  },
  {
    match: /\b(sofa|couch)\b/i,
    draft: {
      item: 'Sofa',
      size: 'Large',
      vehicle: 'truck',
      pickup: 'Home',
      dropoff: '',
      deadline: 'Saturday, 10:00 AM',
      handling: ['Two-person lift'],
    },
  },
];

export function interpret(text: string): Reply {
  const blocked = text.match(BLOCKED);
  if (blocked) {
    return { kind: 'blocked', reason: `We can't carry ${blocked[0].toLowerCase()}. It's on the prohibited items list.` };
  }
  const script = SCRIPTS.find((s) => s.match.test(text));
  if (!script) return { kind: 'unknown' };
  return { kind: 'draft', draft: { ...script.draft, handling: [...script.draft.handling] } };
}

export function missingFields(draft: Draft): ('item' | 'pickup' | 'dropoff')[] {
  return (['item', 'pickup', 'dropoff'] as const).filter((field) => !draft[field].trim());
}
