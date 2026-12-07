// Prices, fees, pay and delivery rules. Amounts are in the currency set in market.ts.
// The tests in src/utils/*.test.ts check exact prices, so update them when you change these.

/** Express (same-day) price: base + per km, by vehicle. */
export const EXPRESS_RATES = {
  bike: { base: 40, perKm: 10 },
  car: { base: 80, perKm: 18 },
  truck: { base: 400, perKm: 35 },
};

/** Share of each Express price the driver keeps. */
export const DRIVER_SHARE = 0.8;

export type Zone = 'A' | 'B' | 'C' | 'D' | 'E';

/**
 * Standard shipping zones. `first` is the price of the first weight slab, `extra` of each slab after.
 * How a zone is picked: same city A, a remote region E, same region B, metro to metro C, else D.
 */
export const ZONES: Record<Zone, { label: string; days: [number, number]; first: number; extra: number }> = {
  A: { label: 'Within city', days: [1, 1], first: 40, extra: 30 },
  B: { label: 'Within region', days: [2, 3], first: 50, extra: 40 },
  C: { label: 'Metro to metro', days: [2, 4], first: 60, extra: 50 },
  D: { label: 'Rest of India', days: [4, 6], first: 70, extra: 60 },
  E: { label: 'North-east and islands', days: [6, 8], first: 95, extra: 80 },
};

export const WEIGHT = {
  /** Size of one weight slab, in kg. */
  slabKg: 0.5,
  /** Volumetric weight = L x B x H (cm) / this. */
  volumetricDivisor: 5000,
};

/** Cash on delivery fee: the larger of a minimum and a share of the cash amount. */
export const COD_FEE = { min: 40, share: 0.02 };

/** Tax added to freight and fees. Set rate to 0 to hide it. */
export const TAX = { label: 'GST', rate: 0.18 };

/** Days of the week with no deliveries (0 is Sunday). */
export const NO_DELIVERY_DAYS = [0];

/** Failed delivery attempts before a parcel goes back to the seller. */
export const MAX_ATTEMPTS = 2;

/** What the delivery partner earns for each delivered route drop. */
export const PAY_PER_DROP = 25;

/** Rough minutes a delivery partner spends per drop. The customer's live map uses it for the arrival time. */
export const MINUTES_PER_DROP = 12;

/** How long a new Standard shipment takes to reach "Out for delivery" in the demo. */
export const DEMO_JOURNEY_MS = 60_000;
