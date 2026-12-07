import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { BRAND } from '@/config/brand';
import { DEMO_JOURNEY_MS } from '@/config/rates';
import { DEMO_DRIVERS, SAMPLE_DATA_VERSION, SAMPLE_ORDERS } from '@/config/samples';
import { CUSTOMER_NAME, SELLER_NAME } from '@/components/roles';
import { emptyDraft, type Draft } from '@/utils/assistant';
import { nextOrderId, stampStages, type StageTimes } from '@/utils/orders';
import { awbFor, inAgentArea, placeFor, standardRate, zoneFor, type Scan, type Shipment } from '@/utils/shipping';
import { load, save } from '@/utils/storage';

const ORDERS_KEY = `hoplo.orders.v${SAMPLE_DATA_VERSION}`;

/** Demo bookings are sped up: a 24-minute trip plays in 24 seconds. */
const DEMO_TRIP_MS = 24000;
export { DEMO_JOURNEY_MS };
const MINUTE = 60_000;
const HOUR = 3_600_000;

export type Order = Draft & {
  id: string;
  bookedAt: number;
  driver: string;
  tripMs: number;
  tripMinutes: number;
  /** Set while the in-app driver controls this order (0 = waiting for them to accept). */
  manualProgress?: number;
  /** When each stage was reached, for driver-controlled orders. */
  stageTimes?: StageTimes;
  /** Photo the driver took at drop-off. */
  proofPhoto?: string;
  /** Present on Standard orders, which travel between cities through hubs. */
  ship?: Shipment;
};

export type ShipmentInput = {
  item: string;
  fromPin: string;
  toPin: string;
  weightKg: number;
  consignee: string;
  address?: string;
  cod?: number;
  seller?: boolean;
  returnOf?: string;
};

export { emptyDraft };

function sizeFor(kg: number) {
  return kg <= 2 ? 'Small' : kg <= 10 ? 'Medium' : 'Large';
}

function makeShipment(input: ShipmentInput, id: string, bookedAt: number, journeyMs = DEMO_JOURNEY_MS, events: Scan[] = []): Order {
  const from = placeFor(input.fromPin);
  const to = placeFor(input.toPin);
  if (!from || !to) throw new Error(`Unknown pincode ${input.fromPin} or ${input.toPin}`);
  const zone = zoneFor(from, to);
  const ship: Shipment = {
    awb: awbFor(id),
    fromPin: from.pin,
    toPin: to.pin,
    weightKg: input.weightKg,
    zone,
    journeyMs,
    events,
    price: standardRate(input.weightKg, zone, input.cod).total,
    consignee: input.consignee,
    address: input.address?.trim() || `${to.area}, ${to.city} ${to.pin}`,
    ...(input.cod ? { cod: input.cod } : {}),
    ...(input.seller ? { seller: true } : {}),
    ...(input.returnOf ? { returnOf: input.returnOf } : {}),
    ...(inAgentArea(to.pin) ? {} : { autoDeliver: true }),
  };
  return {
    ...emptyDraft,
    id,
    item: input.item,
    size: sizeFor(input.weightKg),
    vehicle: 'truck',
    pickup: `${from.area}, ${from.city}`,
    dropoff: to.city,
    deadline: '',
    bookedAt,
    driver: `${BRAND.name} network`,
    tripMs: journeyMs,
    tripMinutes: Math.round(journeyMs / MINUTE),
    ship,
  };
}

/** The starting orders (src/config/samples.ts), with times relative to now. */
function sampleOrders(now: number): Order[] {
  return SAMPLE_ORDERS.map((sample) => {
    if (sample.type === 'express') {
      const { type, bookedMinutesAgo, tripMinutes, handling = [], ...rest } = sample;
      return { ...emptyDraft, ...rest, handling: [...handling], bookedAt: now - bookedMinutesAgo * MINUTE, tripMs: tripMinutes * MINUTE, tripMinutes };
    }
    const { type, id, bookedHoursAgo, journeyHours, events = [], ...input } = sample;
    const bookedAt = now - bookedHoursAgo * HOUR;
    const scans = events.map(({ atHours, ...scan }) => ({ ...scan, at: bookedAt + atHours * HOUR }));
    return makeShipment(input, id, bookedAt, journeyHours * HOUR, scans);
  });
}

const DRIVERS = DEMO_DRIVERS;

type Booking = {
  draft: Draft;
  setDraft: (draft: Draft) => void;
  orders: Order[];
  book: (draft: Draft, options?: { waitForDriver?: boolean }) => string;
  /** Book Standard shipments; returns their ids in order. */
  bookShipments: (inputs: ShipmentInput[]) => string[];
  updateOrder: (id: string, patch: Partial<Order>) => void;
  /** Record a scan on a Standard shipment, such as a delivery outcome. */
  addScan: (id: string, scan: Scan) => void;
  /** Book a reverse pickup that brings a delivered shipment back to its sender. */
  requestReturn: (id: string) => string | undefined;
  /** Move a driver-controlled order and stamp the stages it reaches. */
  setManualProgress: (id: string, progress: number, patch?: Partial<Order>) => void;
  resetOrders: () => void;
};

const BookingContext = createContext<Booking | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [orders, setOrders] = useState<Order[]>(() => load(ORDERS_KEY, null) ?? sampleOrders(Date.now()));

  useEffect(() => save(ORDERS_KEY, orders), [orders]);

  const book: Booking['book'] = (next, options) => {
    const id = nextOrderId(orders);
    const order: Order = { ...next, id, bookedAt: Date.now(), tripMs: DEMO_TRIP_MS, tripMinutes: 24, driver: DRIVERS[orders.length % DRIVERS.length] };
    if (options?.waitForDriver) {
      order.manualProgress = 0;
      order.stageTimes = { finding: order.bookedAt };
    }
    setOrders([order, ...orders]);
    return id;
  };

  const bookShipments: Booking['bookShipments'] = (inputs) => {
    const now = Date.now();
    const made: Order[] = [];
    for (const input of inputs) made.unshift(makeShipment(input, nextOrderId([...made, ...orders]), now));
    setOrders([...made, ...orders]);
    return made.map((o) => o.id).reverse();
  };

  const updateOrder: Booking['updateOrder'] = (id, patch) => {
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const addScan: Booking['addScan'] = (id, scan) => {
    setOrders((list) => list.map((o) => (o.id === id && o.ship ? { ...o, ship: { ...o.ship, events: [...o.ship.events, scan] } } : o)));
  };

  const requestReturn: Booking['requestReturn'] = (id) => {
    const original = orders.find((o) => o.id === id)?.ship;
    if (!original) return undefined;
    const sender = original.seller ? SELLER_NAME : CUSTOMER_NAME;
    return bookShipments([
      { item: `Return: ${orders.find((o) => o.id === id)?.item}`, fromPin: original.toPin, toPin: original.fromPin, weightKg: original.weightKg, consignee: sender, seller: original.seller, returnOf: id },
    ])[0];
  };

  const setManualProgress: Booking['setManualProgress'] = (id, progress, patch) => {
    const now = Date.now();
    setOrders((list) =>
      list.map((o) => (o.id === id ? { ...o, ...patch, manualProgress: progress, stageTimes: stampStages(o.stageTimes ?? {}, progress, now) } : o)),
    );
  };

  const resetOrders = () => setOrders(sampleOrders(Date.now()));

  return (
    <BookingContext value={{ draft, setDraft, orders, book, bookShipments, updateOrder, addScan, requestReturn, setManualProgress, resetOrders }}>{children}</BookingContext>
  );
}

export function useBooking() {
  const value = use(BookingContext);
  if (!value) throw new Error('useBooking needs BookingProvider');
  return value;
}

/** Current time, refreshed every second, for screens that show trip progress. */
export function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
