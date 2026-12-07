import { isFinished, scansAt, shipmentStatus, type Shipment } from './shipping.ts';
import { etaMinutes, STAGE_STARTS, STAGES, stageAt, type Stage } from './tracking.ts';

const FIRST_ID = 4821;

export function progressAt(bookedAt: number, now: number, tripMs: number): number {
  return Math.min(1, Math.max(0, (now - bookedAt) / tripMs));
}

export function nextOrderId(orders: { id: string }[]): string {
  const highest = orders.reduce((max, o) => Math.max(max, Number(o.id.replace(/\D/g, '')) || 0), FIRST_ID - 1);
  return `HP-${highest + 1}`;
}

const WEIGHTS: Record<string, string> = { Small: 'Up to 2 kg', Medium: 'Up to 10 kg', Large: 'Up to 150 kg' };

export function weightFor(size: string): string {
  return WEIGHTS[size] ?? 'Not set';
}

/** Trip progress for an order: set by the driver when one controls it, otherwise by the clock. */
export type StageTimes = Partial<Record<Stage, number>>;

type Timing = { bookedAt: number; tripMs: number; manualProgress?: number; stageTimes?: StageTimes };

export function orderProgress(order: Timing, now: number): number {
  return order.manualProgress ?? progressAt(order.bookedAt, now, order.tripMs);
}

export function statusLabel(order: Timing, now: number): 'Finding driver' | 'On the way' | 'Delivered' {
  if (order.manualProgress === 0) return 'Finding driver';
  return orderProgress(order, now) >= 1 ? 'Delivered' : 'On the way';
}

type AnyOrder = Timing & { ship?: Shipment };

/** Status for either kind of order: Express (driver, same day) or Standard (hubs, days). */
export function orderStatus(order: AnyOrder, now: number): { label: string; finished: boolean } {
  if (order.ship) {
    const label = shipmentStatus(scansAt(order.ship, order.bookedAt, now));
    return { label, finished: isFinished(label) };
  }
  const label = statusLabel(order, now);
  return { label, finished: label === 'Delivered' };
}

/** The order to feature on the home screen: the first still moving, otherwise the newest. */
export function nearestOrder<T extends AnyOrder>(orders: T[], now: number): T {
  return orders.find((o) => !orderStatus(o, now).finished) ?? orders[0];
}

/** Record when each stage was first reached, for orders moved step by step by a driver. */
export function stampStages(times: StageTimes, progress: number, now: number): StageTimes {
  const next = { ...times };
  for (const stage of STAGES) {
    if (STAGE_STARTS[stage] <= progress && next[stage] === undefined) next[stage] = now;
  }
  return next;
}

/** When a stage started: stamped for driver orders, worked out from the clock for the rest. */
export function stageTime(order: Timing, stage: Stage): number | undefined {
  if (order.stageTimes) return order.stageTimes[stage];
  return order.bookedAt + STAGE_STARTS[stage] * order.tripMs;
}

export function etaText(order: Timing & { tripMinutes: number }, progress: number): string {
  if (stageAt(progress) === 'delivered') return 'Done';
  if (order.manualProgress !== undefined && progress >= 0.95) return 'At the door';
  return `${etaMinutes(progress, order.tripMinutes)} min`;
}
