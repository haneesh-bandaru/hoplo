import type { Vehicle } from './assistant';

import { EXPRESS_RATES } from '../config/rates.ts';
import { SAVED_PLACES } from '../config/samples.ts';

const RATES: Record<Vehicle, { base: number; perKm: number }> = EXPRESS_RATES;

const SAMPLE_KM = 5;

export function distanceKm(pickup: string, dropoff: string): number {
  const a = SAVED_PLACES[pickup.trim()]?.map;
  const b = SAVED_PLACES[dropoff.trim()]?.map;
  if (!a || !b) return SAMPLE_KM;
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

export function quote(vehicle: Vehicle, km: number): number {
  const { base, perKm } = RATES[vehicle];
  return Math.round(base + perKm * km);
}
