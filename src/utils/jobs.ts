// Driver-side job logic: steps of a delivery, pay and the hand-over code.

import type { Draft, Vehicle } from './assistant.ts';
import { distanceKm, quote } from './pricing.ts';
import { DRIVER_SHARE } from '../config/rates.ts';
import { SAVED_PLACES } from '../config/samples.ts';

export type JobStep = 'to-pickup' | 'at-pickup' | 'to-dropoff' | 'at-dropoff' | 'done';

export type Job = Pick<Draft, 'item' | 'pickup' | 'dropoff' | 'vehicle' | 'handling'> & {
  id: string;
  customer: string;
  km: number;
  payout: number;
};

const ORDER: JobStep[] = ['to-pickup', 'at-pickup', 'to-dropoff', 'at-dropoff', 'done'];

/** Where the customer's tracking sits at each step (see stageAt). */
export const STEP_PROGRESS: Record<JobStep, number> = {
  'to-pickup': 0.2,
  'at-pickup': 0.3,
  'to-dropoff': 0.6,
  'at-dropoff': 0.95,
  done: 1,
};

export const STEP_COPY: Record<Exclude<JobStep, 'done'>, { title: string; action: string }> = {
  'to-pickup': { title: 'Head to pickup', action: 'I’ve arrived' },
  'at-pickup': { title: 'Collect the parcel', action: 'Confirm pickup' },
  'to-dropoff': { title: 'Drive to drop-off', action: 'I’ve arrived' },
  'at-dropoff': { title: 'Hand it over', action: 'Confirm delivery' },
};

export const stepNumber = (step: JobStep) => ORDER.indexOf(step) + 1;

export function nextStep(step: JobStep): JobStep {
  return ORDER[Math.min(ORDER.indexOf(step) + 1, ORDER.length - 1)];
}


export function payoutFor(vehicle: Vehicle, km: number): number {
  return Math.round(quote(vehicle, km) * DRIVER_SHARE);
}

export function jobFrom(order: Pick<Job, 'id' | 'item' | 'pickup' | 'dropoff' | 'vehicle' | 'handling'>, customer: string): Job {
  const km = distanceKm(order.pickup, order.dropoff);
  return { ...order, handling: [...order.handling], customer, km, payout: payoutFor(order.vehicle, km) };
}

/** The 4-digit code the customer gives the driver at hand-over. */
export function deliveryCode(orderId: string): string {
  const digits = Number(orderId.replace(/\D/g, '')) || 0;
  return String((digits * 37 + 1009) % 10000).padStart(4, '0');
}

export function checkCode(orderId: string, input: string): boolean {
  return input.trim() === deliveryCode(orderId);
}

export function openJobs(waiting: Job[], samples: Job[], skip: string[]): Job[] {
  return [...waiting, ...samples].filter((j) => !skip.includes(j.id));
}

export function totals(done: Job[]) {
  const sum = (pick: (j: Job) => number) => Math.round(done.reduce((acc, j) => acc + pick(j), 0) * 100) / 100;
  return { earned: sum((j) => j.payout), jobs: done.length, km: sum((j) => j.km) };
}

/** Re-number the sample requests for each new round, so they can come back. */
export function sampleRound(samples: Job[], round: number): Job[] {
  return samples.map((j) => ({ ...j, id: `HP-${Number(j.id.replace(/\D/g, '')) + round * 10}` }));
}

export function addressFor(place: string): string {
  return SAVED_PLACES[place]?.address ?? place;
}

/** Turn-by-turn directions in the phone's own maps app. */
export function mapsUrl(place: string, os: string | undefined): string {
  const destination = encodeURIComponent(addressFor(place));
  return os === 'ios' ? `https://maps.apple.com/?daddr=${destination}` : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}
