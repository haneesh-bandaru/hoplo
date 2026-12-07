import { MAX_ATTEMPTS, MINUTES_PER_DROP, PAY_PER_DROP } from '../config/rates.ts';

// Last-mile delivery route: a delivery agent's list of drops for the day.

export type StopStatus = 'pending' | 'delivered' | 'attempted' | 'rescheduled' | 'rto';

export type Stop = {
  id: string;
  awb: string;
  consignee: string;
  address: string;
  item: string;
  cod?: number;
  status: StopStatus;
  /** Set when the stop is one of the customer's or seller's own shipments in the app. */
  orderId?: string;
  attempts?: number;
};

export type FailReason = { id: 'not-home' | 'no-address' | 'refused' | 'later'; label: string };

export const FAIL_REASONS: FailReason[] = [
  { id: 'not-home', label: 'Customer not available' },
  { id: 'no-address', label: 'Address not found' },
  { id: 'refused', label: 'Customer refused the parcel' },
  { id: 'later', label: 'Customer asked for another day' },
];

/** What a failed drop turns into: another try, a new day, or a return to the seller. */
export function outcomeFor(reason: FailReason['id'], attemptsSoFar: number): Exclude<StopStatus, 'pending' | 'delivered'> {
  if (reason === 'later') return 'rescheduled';
  if (reason === 'refused') return 'rto';
  return attemptsSoFar + 1 >= MAX_ATTEMPTS ? 'rto' : 'attempted';
}

export const OUTCOME_COPY: Record<Exclude<StopStatus, 'pending'>, string> = {
  delivered: 'Delivered',
  attempted: 'Attempted, retry tomorrow',
  rescheduled: 'Rescheduled',
  rto: 'Returning to seller',
};

export { MINUTES_PER_DROP, PAY_PER_DROP } from '../config/rates.ts';

export function routeSummary(stops: Stop[]) {
  const delivered = stops.filter((s) => s.status === 'delivered');
  return {
    total: stops.length,
    done: stops.filter((s) => s.status !== 'pending').length,
    delivered: delivered.length,
    failed: stops.filter((s) => s.status !== 'pending' && s.status !== 'delivered').length,
    cash: delivered.reduce((sum, s) => sum + (s.cod ?? 0), 0),
    pay: delivered.length * PAY_PER_DROP,
  };
}

export function nextStop(stops: Stop[]): Stop | undefined {
  return stops.find((s) => s.status === 'pending');
}

/** Today's route in order: a few sample drops, then the app's own parcels, then the other samples. */
export function buildRoute(appStops: Stop[], samples: Stop[], appStopsAfter: number): Stop[] {
  return [...samples.slice(0, appStopsAfter), ...appStops, ...samples.slice(appStopsAfter)];
}

export type DropProgress = {
  /** Drops still to do before this one. */
  before: number;
  /** Legs from the hub to this drop (one per earlier drop, plus the last one to the door). */
  legs: number;
  /** Legs already driven: earlier drops that are finished. */
  legsDone: number;
  status: StopStatus;
  etaMinutes: number;
};

/** Where a parcel is on today's route, for the customer's live map. Undefined if it is not on the route. */
export function dropProgress(stops: Stop[], id: string): DropProgress | undefined {
  const index = stops.findIndex((s) => s.id === id);
  if (index < 0) return undefined;
  const ahead = stops.slice(0, index);
  const before = ahead.filter((s) => s.status === 'pending').length;
  const status = stops[index].status;
  return {
    before,
    legs: index + 1,
    legsDone: ahead.length - before,
    status,
    etaMinutes: status === 'pending' ? (before + 1) * MINUTES_PER_DROP : 0,
  };
}

export { SAMPLE_STOPS, APP_DROPS_AFTER } from '../config/samples.ts';
