// Standard shipping: parcels travel between cities through hubs over a few days.
// Places, rates and rules come from src/config (market.ts and rates.ts).

import { HOME_CITY, PLACES, POSTAL_CODE, REMOTE_REGIONS, UNSERVICEABLE, type Place } from '../config/market.ts';
import { COD_FEE, NO_DELIVERY_DAYS, TAX, WEIGHT, ZONES, type Zone } from '../config/rates.ts';

export type { Place, Region } from '../config/market.ts';
export type { Zone } from '../config/rates.ts';
export { MAX_ATTEMPTS, ZONES } from '../config/rates.ts';
export { SAMPLE_PINS } from '../config/market.ts';

export type PinCheck =
  | { status: 'incomplete' }
  | { status: 'unknown'; pin: string }
  | { status: 'unserviceable'; place: Place }
  | { status: 'ok'; place: Place };

export function checkPin(input: string): PinCheck {
  const pin = input.replace(/\D/g, '');
  if (pin.length !== POSTAL_CODE.length) return { status: 'incomplete' };
  const blocked = UNSERVICEABLE.find((p) => p.pin === pin);
  if (blocked) return { status: 'unserviceable', place: blocked };
  const place = PLACES.find((p) => p.pin === pin);
  return place ? { status: 'ok', place } : { status: 'unknown', pin };
}

export function placeFor(pin: string): Place | undefined {
  return PLACES.find((p) => p.pin === pin);
}

export function zoneFor(from: Place, to: Place): Zone {
  if (from.city === to.city) return 'A';
  if (REMOTE_REGIONS.includes(from.region) || REMOTE_REGIONS.includes(to.region)) return 'E';
  if (from.region === to.region) return 'B';
  if (from.metro && to.metro) return 'C';
  return 'D';
}

/** Weight charged: the larger of actual and volumetric weight, rounded up to a whole slab. */
export function chargeableKg(actualKg: number, dims?: { l: number; b: number; h: number }): number {
  const volumetric = dims ? (dims.l * dims.b * dims.h) / WEIGHT.volumetricDivisor : 0;
  const slabs = Math.max(1, Math.ceil(Math.max(actualKg, volumetric) / WEIGHT.slabKg - 1e-9));
  return slabs * WEIGHT.slabKg;
}

export type Rate = { freight: number; codFee: number; gst: number; total: number };

/** Freight by weight slab and zone, a cash-on-delivery fee, and tax. */
export function standardRate(kg: number, zone: Zone, codAmount = 0): Rate {
  const { first, extra } = ZONES[zone];
  const slabs = Math.round(chargeableKg(kg) / WEIGHT.slabKg);
  const freight = first + extra * (slabs - 1);
  const codFee = codAmount > 0 ? Math.max(COD_FEE.min, Math.round(codAmount * COD_FEE.share)) : 0;
  const gst = Math.round((freight + codFee) * TAX.rate);
  return { freight, codFee, gst, total: freight + codFee + gst };
}

const DAY = 86_400_000;

/** Latest promised delivery date, skipping days with no deliveries. */
export function deliveryBy(zone: Zone, bookedAt: number): number {
  let date = bookedAt;
  let left = ZONES[zone].days[1];
  while (left > 0) {
    date += DAY;
    if (!NO_DELIVERY_DAYS.includes(new Date(date).getDay())) left--;
  }
  return date;
}

/** A 13-digit airway bill (AWB) number, fixed for each order id. */
export function awbFor(orderId: string): string {
  const n = Number(orderId.replace(/\D/g, '')) || 0;
  return `1490${String((n * 7919 + 104729) % 1e9).padStart(9, '0')}`;
}

export type ScanKind =
  | 'booked'
  | 'picked-up'
  | 'origin-hub'
  | 'in-transit'
  | 'destination-hub'
  | 'out-for-delivery'
  | 'delivered'
  | 'attempted'
  | 'rescheduled'
  | 'rto'
  | 'returned';

export type Scan = { kind: ScanKind; title: string; place: string; at: number };

/** Scans recorded by people (driver outcomes, returns), on top of the planned hub scans. */
export type Shipment = {
  awb: string;
  fromPin: string;
  toPin: string;
  weightKg: number;
  zone: Zone;
  /** Time from booking to "Out for delivery". New demo bookings compress days into a minute. */
  journeyMs: number;
  events: Scan[];
  price: number;
  consignee: string;
  /** Delivery address line shown to the delivery agent. */
  address?: string;
  cod?: number;
  seller?: boolean;
  /** Set on a reverse pickup: the shipment being returned. */
  returnOf?: string;
  /**
   * Outside the in-app delivery agent's area (HOME_CITY), a simulated local agent
   * delivers the parcel a little after it goes out for delivery.
   */
  autoDeliver?: boolean;
};

/** Pincodes covered by the in-app delivery agent's route. */
export function inAgentArea(pin: string): boolean {
  return pin.startsWith(HOME_CITY.pinPrefix);
}

/** How long after "Out for delivery" (as a share of the journey) a simulated agent delivers. */
const AUTO_DELIVER_SHARE = 1.2;

/** The hub scans a shipment passes through, as shares of the journey to "Out for delivery". */
export function plannedScans(from: Place, to: Place): { kind: ScanKind; title: string; place: string; share: number }[] {
  const local = from.city === to.city;
  return [
    { kind: 'booked', title: 'Shipment booked', place: `${from.area}, ${from.city}`, share: 0 },
    { kind: 'picked-up', title: 'Picked up', place: `${from.area}, ${from.city}`, share: 0.1 },
    { kind: 'origin-hub', title: local ? 'Sorted at city hub' : 'Arrived at origin hub', place: `${from.city} hub`, share: local ? 0.45 : 0.2 },
    ...(local
      ? []
      : [
          { kind: 'in-transit' as const, title: 'In transit', place: `${from.city} to ${to.city}`, share: 0.45 },
          { kind: 'destination-hub' as const, title: 'Arrived at destination hub', place: `${to.city} hub`, share: 0.8 },
        ]),
    { kind: 'out-for-delivery', title: 'Out for delivery', place: `${to.area}, ${to.city}`, share: 1 },
  ];
}

/** Every scan up to now, newest first. */
export function scansAt(shipment: Shipment, bookedAt: number, now: number): Scan[] {
  const from = placeFor(shipment.fromPin);
  const to = placeFor(shipment.toPin);
  if (!from || !to) return [...shipment.events].sort((a, b) => b.at - a.at);
  const planned = plannedScans(from, to)
    .map(({ share, ...scan }) => ({ ...scan, at: bookedAt + share * shipment.journeyMs }))
    // The booked scan always shows, even if a screen's clock is a moment behind the booking.
    .filter((scan) => scan.kind === 'booked' || scan.at <= now);
  const rto = shipment.events.find((e) => e.kind === 'rto');
  const returned: Scan[] =
    rto && rto.at + shipment.journeyMs <= now ? [{ kind: 'returned', title: 'Returned to seller', place: `${from.area}, ${from.city}`, at: rto.at + shipment.journeyMs }] : [];
  const autoAt = bookedAt + AUTO_DELIVER_SHARE * shipment.journeyMs;
  const auto: Scan[] =
    shipment.autoDeliver && shipment.events.length === 0 && autoAt <= now ? [{ kind: 'delivered', title: 'Delivered', place: `${to.area}, ${to.city}`, at: autoAt }] : [];
  return [...planned, ...shipment.events, ...returned, ...auto].sort((a, b) => b.at - a.at);
}

export type ShipmentStatus = 'Booked' | 'Picked up' | 'In transit' | 'Out for delivery' | 'Delivered' | 'Delivery attempted' | 'Rescheduled' | 'Returning to seller' | 'Returned';

const STATUS: Record<ScanKind, ShipmentStatus> = {
  booked: 'Booked',
  'picked-up': 'Picked up',
  'origin-hub': 'In transit',
  'in-transit': 'In transit',
  'destination-hub': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  attempted: 'Delivery attempted',
  rescheduled: 'Rescheduled',
  rto: 'Returning to seller',
  returned: 'Returned',
};

export function shipmentStatus(scans: Scan[]): ShipmentStatus {
  return scans.length ? STATUS[scans[0].kind] : 'Booked';
}

/** Finished shipments: nothing more will happen to them. */
export function isFinished(status: ShipmentStatus): boolean {
  return status === 'Delivered' || status === 'Returned';
}

/** Failed attempts allowed before the parcel goes back to the seller (return to origin, RTO). */

export function attemptsMade(shipment: Shipment): number {
  return shipment.events.filter((e) => e.kind === 'attempted').length;
}
