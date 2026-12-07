import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { useBooking, useNow, type Order } from '@/components/booking-context';
import { CUSTOMER_NAME, DRIVER_NAME } from '@/components/roles';
import { EARLIER_TODAY as EARLIER_SEEDS, SAMPLE_DATA_VERSION, SAMPLE_REQUESTS as SAMPLE_JOB_SEEDS, type SampleJob } from '@/config/samples';
import { jobFrom, nextStep, openJobs, sampleRound, STEP_PROGRESS, type Job, type JobStep } from '@/utils/jobs';
import { formatMoney } from '@/utils/money';
import { APP_DROPS_AFTER, buildRoute, outcomeFor, SAMPLE_STOPS, type FailReason, type Stop, type StopStatus } from '@/utils/route';
import { attemptsMade, inAgentArea, placeFor, scansAt, type ScanKind } from '@/utils/shipping';
import { clear, load, save } from '@/utils/storage';

const toJob = ({ customer, ...job }: SampleJob) => jobFrom(job, customer);
/** Requests from other (made-up) customers, so driver mode always has work. */
const SAMPLE_REQUESTS: Job[] = SAMPLE_JOB_SEEDS.map(toJob);
/** Jobs already finished today, so the earnings card isn't empty. */
const EARLIER_TODAY: Job[] = EARLIER_SEEDS.map(toJob);

/** How long driver mode waits before new sample requests come in. */
const REFILL_MS = 5000;
const KEY = `hoplo.driver.v${SAMPLE_DATA_VERSION}`;

export type ActiveJob = Job & { step: JobStep; photo?: string };

/** Outcomes of today's sample drops (the customer's own shipments keep theirs as scans). */
type StopRecord = { status: StopStatus; attempts: number };

type Saved = { online: boolean; job: ActiveJob | null; done: Job[]; round: number; stops: Record<string, StopRecord> };
const FRESH: Saved = { online: false, job: null, done: EARLIER_TODAY, round: 0, stops: {} };

export type StopOutcome = { delivered: true } | { delivered: false; reason: FailReason };

type Driver = {
  online: boolean;
  setOnline: (online: boolean) => void;
  offers: Job[];
  job: ActiveJob | null;
  done: Job[];
  accept: (job: Job) => void;
  skip: (id: string) => void;
  advance: () => void;
  attachPhoto: (uri: string) => void;
  finish: () => void;
  /** Record what happened at a drop on the delivery route. */
  completeStop: (stop: Stop, outcome: StopOutcome) => StopStatus;
  stopRecords: Record<string, StopRecord>;
  /** Put both sides of the demo back to their starting data. */
  resetDemo: () => void;
};

const DriverContext = createContext<Driver | null>(null);

export function DriverProvider({ children }: { children: ReactNode }) {
  const { orders, updateOrder, setManualProgress, resetOrders, addScan } = useBooking();
  const [saved] = useState(() => load<Saved>(KEY, FRESH));
  const [online, setOnlineState] = useState(saved.online);
  const [job, setJob] = useState<ActiveJob | null>(saved.job);
  const [done, setDone] = useState<Job[]>(saved.done);
  const [round, setRound] = useState(saved.round);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [stopRecords, setStopRecords] = useState<Record<string, StopRecord>>(saved.stops ?? {});

  useEffect(() => save(KEY, { online, job, done, round, stops: stopRecords } satisfies Saved), [online, job, done, round, stopRecords]);

  const waiting = orders.filter((o) => o.manualProgress === 0);
  const isCustomerOrder = (id: string) => orders.some((o) => o.id === id);
  // Hand a waiting customer order back to the simulated drivers.
  const release = (id: string) => updateOrder(id, { manualProgress: undefined, stageTimes: undefined, bookedAt: Date.now() });

  const offers = job
    ? []
    : openJobs(waiting.map((o) => jobFrom(o, CUSTOMER_NAME)), sampleRound(SAMPLE_REQUESTS, round), [...skipped, ...done.map((j) => j.id)]);

  // When every request has been answered, send a fresh batch after a short wait.
  const empty = online && !job && offers.length === 0;
  useEffect(() => {
    if (!empty) return;
    const timer = setTimeout(() => setRound((r) => r + 1), REFILL_MS);
    return () => clearTimeout(timer);
  }, [empty]);

  const setOnline = (next: boolean) => {
    setOnlineState(next);
    if (next) setSkipped([]);
    else waiting.forEach((o) => release(o.id));
  };

  const accept = (next: Job) => {
    setJob({ ...next, step: 'to-pickup' });
    if (isCustomerOrder(next.id)) setManualProgress(next.id, STEP_PROGRESS['to-pickup'], { driver: DRIVER_NAME });
  };

  const skip = (id: string) => {
    setSkipped((list) => [...list, id]);
    if (isCustomerOrder(id)) release(id);
  };

  const advance = () => {
    if (!job) return;
    const step = nextStep(job.step);
    setJob({ ...job, step });
    if (isCustomerOrder(job.id)) setManualProgress(job.id, STEP_PROGRESS[step]);
    if (step === 'done') setDone((list) => [job, ...list]);
  };

  const attachPhoto = (uri: string) => {
    if (!job) return;
    setJob({ ...job, photo: uri });
    if (isCustomerOrder(job.id)) updateOrder(job.id, { proofPhoto: uri });
  };

  const finish = () => setJob(null);

  const completeStop: Driver['completeStop'] = (stop, outcome) => {
    const order = stop.orderId ? orders.find((o) => o.id === stop.orderId) : undefined;
    const attempts = order?.ship ? attemptsMade(order.ship) : (stopRecords[stop.id]?.attempts ?? 0);
    const status = outcome.delivered ? ('delivered' as const) : outcomeFor(outcome.reason.id, attempts);
    if (order?.ship) {
      const to = placeFor(order.ship.toPin);
      const reason = outcome.delivered ? '' : outcome.reason.label.toLowerCase();
      const titles: Record<Exclude<StopStatus, 'pending'>, string> = {
        delivered: order.ship.cod ? `Delivered, ${formatMoney(order.ship.cod)} cash collected by ${DRIVER_NAME}` : `Delivered by ${DRIVER_NAME}`,
        attempted: `Delivery attempted: ${reason}`,
        rescheduled: 'Rescheduled: customer asked for another day',
        rto: `Returning to seller: ${reason}`,
      };
      addScan(order.id, { kind: status, title: titles[status], place: to ? `${to.area}, ${to.city}` : order.ship.toPin, at: Date.now() });
    } else {
      setStopRecords((records) => ({ ...records, [stop.id]: { status, attempts: attempts + (status === 'attempted' ? 1 : 0) } }));
    }
    return status;
  };

  const resetDemo = () => {
    clear([KEY]);
    setOnlineState(FRESH.online);
    setJob(FRESH.job);
    setDone(FRESH.done);
    setRound(FRESH.round);
    setSkipped([]);
    setStopRecords({});
    resetOrders();
  };

  return (
    <DriverContext value={{ online, setOnline, offers, job, done, accept, skip, advance, attachPhoto, finish, completeStop, stopRecords, resetDemo }}>{children}</DriverContext>
  );
}

export function useDriver() {
  const value = use(DriverContext);
  if (!value) throw new Error('useDriver needs DriverProvider');
  return value;
}

const STOP_STATUS: Partial<Record<ScanKind, StopStatus>> = {
  'out-for-delivery': 'pending',
  delivered: 'delivered',
  attempted: 'attempted',
  rescheduled: 'rescheduled',
  rto: 'rto',
};

/** Shipments in the agent's area that went out for delivery, as drops on today's route. */
function linkedStops(orders: Order[], now: number): Stop[] {
  const startOfDay = new Date(now).setHours(0, 0, 0, 0);
  const stops: Stop[] = [];
  for (const order of orders) {
    const ship = order.ship;
    if (!ship || !inAgentArea(ship.toPin)) continue;
    const scans = scansAt(ship, order.bookedAt, now);
    const out = scans.find((s) => s.kind === 'out-for-delivery');
    if (!out) continue;
    const status = STOP_STATUS[scans[0].kind];
    // Leave out parcels not yet out for delivery, and ones finished on an earlier day.
    if (status === undefined || (status !== 'pending' && scans[0].at < startOfDay)) continue;
    stops.push({
      id: order.id,
      orderId: order.id,
      awb: ship.awb,
      consignee: ship.consignee,
      address: ship.address ?? ship.toPin,
      item: order.item,
      cod: ship.cod,
      status,
      attempts: attemptsMade(ship),
    });
  }
  return stops;
}

/** Today's delivery route: a few sample drops, then the app's own shipments, then the rest. */
export function useRouteStops(): Stop[] {
  const now = useNow();
  const { orders } = useBooking();
  const { stopRecords } = useDriver();
  const samples = SAMPLE_STOPS.map((s) => ({ ...s, status: stopRecords[s.id]?.status ?? s.status, attempts: stopRecords[s.id]?.attempts ?? 0 }));
  return buildRoute(linkedStops(orders, now), samples, APP_DROPS_AFTER);
}
