// Made-up demo data the app starts with. Every name, address and postal code here is fictional.
// Rules (src/config/config.test.ts checks them):
// - Postal codes must be in PLACES or UNSERVICEABLE (market.ts).
// - Place names (pickup, dropoff) must be keys of SAVED_PLACES.
// - Order ids must be unique. New bookings continue from the highest HP- number.

import type { ScanKind } from '../utils/shipping.ts';
import type { Stop } from '../utils/route.ts';
import { PEOPLE } from './brand.ts';

/**
 * Bump this after editing anything in this file. Saved data is stored per version,
 * so phones that already ran the app start fresh with the new samples.
 */
export const SAMPLE_DATA_VERSION = 2;

type Vehicle = 'bike' | 'car' | 'truck';

/**
 * The customer's saved places for Express (same-day) deliveries.
 * `address` is what the driver sees and what Navigate opens.
 * `map` is the position on the drawn demo map, in km; prices use the distance between them.
 */
export const SAVED_PLACES: Record<string, { address: string; map: [number, number] }> = {
  Home: { address: '14, 5th Cross, HSR Layout, Bengaluru 560102', map: [1, 1] },
  Office: { address: '80 Feet Road, Koramangala, Bengaluru 560034', map: [4, 5] },
  'MG Road Bakery': { address: '21 MG Road, Bengaluru 560001', map: [2, 4] },
  "Mom's house": { address: '7, 2nd Main, Jayanagar, Bengaluru 560041', map: [6, 1] },
  'New flat': { address: '402, Lake View Apts, Bellandur, Bengaluru 560103', map: [7, 6] },
};

/** The saved place new Express bookings pick up from. */
export const DEFAULT_PICKUP = 'Home';

/** Drivers who take the customer's Express bookings when you are not playing the driver. */
export const DEMO_DRIVERS = ['Priya Nair', 'Marco Silva', 'Dana Kim', 'Tom Okafor'];

export type SampleOrder =
  | {
      type: 'express';
      id: string;
      item: string;
      size: 'Small' | 'Medium' | 'Large';
      vehicle: Vehicle;
      dropoff: string;
      handling?: string[];
      bookedMinutesAgo: number;
      tripMinutes: number;
      driver: string;
    }
  | {
      type: 'standard';
      id: string;
      item: string;
      fromPin: string;
      toPin: string;
      weightKg: number;
      consignee: string;
      /** Street address for the driver; only needed for parcels in HOME_CITY. */
      address?: string;
      cod?: number;
      /** True for the demo seller's shipments (business side); false for the customer's. */
      seller?: boolean;
      bookedHoursAgo: number;
      /** Hours from booking to "Out for delivery". */
      journeyHours: number;
      /** Things that happened at the door, in hours after booking. */
      events?: { kind: ScanKind; title: string; place: string; atHours: number }[];
    };

/** Orders on the customer's and the seller's lists when the app starts or is reset. */
export const SAMPLE_ORDERS: SampleOrder[] = [
  { type: 'express', id: 'HP-4823', item: 'Documents', size: 'Small', vehicle: 'bike', dropoff: 'Office', bookedMinutesAgo: 16, tripMinutes: 30, driver: 'Priya Nair' },
  { type: 'standard', id: 'HP-4820', item: 'Books (2)', fromPin: '400001', toPin: '560102', weightKg: 1.2, consignee: PEOPLE.customer, address: SAVED_PLACES.Home.address, cod: 649, bookedHoursAgo: 62.4, journeyHours: 60 },
  { type: 'standard', id: 'HP-4819', item: 'Laptop sleeve', fromPin: '560102', toPin: '400001', weightKg: 1, consignee: 'Rahul Nair', bookedHoursAgo: 28.8, journeyHours: 72 },
  { type: 'express', id: 'HP-4822', item: 'Gift box', size: 'Medium', vehicle: 'car', dropoff: "Mom's house", handling: ['Fragile'], bookedMinutesAgo: 8 * 24 * 60, tripMinutes: 30, driver: 'Marco Silva' },
  { type: 'express', id: 'HP-4821', item: 'Bookshelf', size: 'Large', vehicle: 'truck', dropoff: 'New flat', bookedMinutesAgo: 23 * 24 * 60, tripMinutes: 90, driver: 'Dana Kim' },
  // The demo seller ships from its warehouse (HOME_CITY.warehousePin).
  { type: 'standard', id: 'HP-4818', item: 'Bamboo planter', fromPin: '560034', toPin: '560102', weightKg: 1, consignee: 'Meera Iyer', seller: true, bookedHoursAgo: 4, journeyHours: 24 },
  { type: 'standard', id: 'HP-4817', item: 'Ceramic mugs set', fromPin: '560034', toPin: '110001', weightKg: 2, consignee: 'Arjun Rao', seller: true, bookedHoursAgo: 24, journeyHours: 72 },
  {
    type: 'standard',
    id: 'HP-4816',
    item: 'Cotton kurta',
    fromPin: '560034',
    toPin: '400001',
    weightKg: 0.5,
    consignee: 'Neha Sharma',
    cod: 1299,
    seller: true,
    bookedHoursAgo: 120,
    journeyHours: 72,
    events: [{ kind: 'delivered', title: 'Delivered, cash collected', place: 'Fort, Mumbai', atHours: 77 }],
  },
  {
    type: 'standard',
    id: 'HP-4815',
    item: 'Linen bedsheet',
    fromPin: '560034',
    toPin: '700001',
    weightKg: 1.5,
    consignee: 'Fatima Khan',
    cod: 2199,
    seller: true,
    bookedHoursAgo: 144,
    journeyHours: 72,
    events: [
      { kind: 'attempted', title: 'Delivery attempted: customer not available', place: 'BBD Bagh, Kolkata', atHours: 75 },
      { kind: 'attempted', title: 'Delivery attempted: customer not available', place: 'BBD Bagh, Kolkata', atHours: 99 },
      { kind: 'rto', title: 'Returning to seller after 2 attempts', place: 'Kolkata hub', atHours: 101 },
    ],
  },
];

export type SampleJob = { id: string; item: string; pickup: string; dropoff: string; vehicle: Vehicle; handling: string[]; customer: string };

/** Express requests from other customers, so driver mode always has work. They repeat with new ids. */
export const SAMPLE_REQUESTS: SampleJob[] = [
  { id: 'HP-5101', item: 'Flowers', pickup: 'MG Road Bakery', dropoff: 'New flat', vehicle: 'bike', handling: ['Keep upright'], customer: 'Jordan Lee' },
  { id: 'HP-5102', item: 'Laptop', pickup: 'Office', dropoff: 'Home', vehicle: 'car', handling: ['Fragile'], customer: 'Mina Park' },
  { id: 'HP-5103', item: 'Moving boxes', pickup: 'Home', dropoff: 'New flat', vehicle: 'truck', handling: ['Two-person lift'], customer: 'Chris Doyle' },
];

/** Express jobs the driver already finished today, so the earnings card isn't empty. */
export const EARLIER_TODAY: SampleJob[] = [
  { id: 'HP-5098', item: 'Groceries', pickup: 'MG Road Bakery', dropoff: "Mom's house", vehicle: 'car', handling: [], customer: 'Ravi Shah' },
  { id: 'HP-5095', item: 'Keys', pickup: 'Office', dropoff: 'Home', vehicle: 'bike', handling: [], customer: 'Lena Fox' },
];

/**
 * How many sample drops come before the app's own parcels on today's route,
 * so the customer's live map shows a few stops before theirs.
 */
export const APP_DROPS_AFTER = 2;

/** Today's route drops from other customers in HOME_CITY, so the route always has work. */
export const SAMPLE_STOPS: Stop[] = [
  { id: 'R-01', awb: '1490112233401', consignee: 'Ananya Gupta', address: '12, 4th Cross, Koramangala 5th Block, Bengaluru 560095', item: 'Running shoes', cod: 2499, status: 'pending' },
  { id: 'R-02', awb: '1490112233402', consignee: 'Vikram Shetty', address: '88, 1st Main, Indiranagar, Bengaluru 560038', item: 'Phone case', status: 'pending' },
  { id: 'R-03', awb: '1490112233403', consignee: 'Lakshmi Menon', address: 'B-204, Palm Grove Apts, HSR Layout, Bengaluru 560102', item: 'Saree', cod: 3150, status: 'pending' },
  { id: 'R-04', awb: '1490112233404', consignee: 'Imran Qureshi', address: '5, 18th Main, BTM Layout, Bengaluru 560076', item: 'Headphones', status: 'pending' },
  { id: 'R-05', awb: '1490112233405', consignee: 'Pooja Reddy', address: '301, Lake View Apts, Bellandur, Bengaluru 560103', item: 'Kitchen scale', cod: 899, status: 'pending' },
  { id: 'R-06', awb: '1490112233406', consignee: 'Siddharth Jain', address: '22, 9th Cross, Jayanagar 4th Block, Bengaluru 560041', item: 'Books (3)', cod: 1240, status: 'pending' },
];

/** Rows prefilled on the bulk upload screen: name, postal code, item, weight in kg, cash on delivery (0 = prepaid). */
export const SAMPLE_SHEET_ROWS = [
  'Neha Sharma, 400001, Cotton kurta, 0.5, 1299',
  'Arjun Rao, 110001, Ceramic mugs set, 2, 0',
  'Fatima Khan, 700001, Linen bedsheet, 1.5, 2199',
  'Rohit Verma, 744101, Table lamp, 3, 1800',
  'Meera Iyer, 560102, Bamboo planter, 1, 0',
  'Kabir Singh, 302001, Wall hanging, 0.8, 899',
];
