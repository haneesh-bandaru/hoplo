// Where the app operates: country, currency, postal codes, the places it knows,
// and the area the in-app delivery partner covers. Change these to move the app
// to another city or country. Sample orders and drops also use these postal codes
// (see "Sample data" in AGENTS.md); src/config/config.test.ts checks they still match.

export const COUNTRY = 'India';

export const CURRENCY = {
  symbol: '₹',
  /** 'indian' groups as 1,23,456; 'western' groups as 123,456. */
  grouping: 'indian' as 'indian' | 'western',
};

export const POSTAL_CODE = {
  /** What people call it, in lower case: "pincode", "ZIP code", "postcode". */
  label: 'pincode',
  /** Digits in a full code. Shorter input counts as still being typed. */
  length: 6,
};

/** Regions decide shipping zones: same region is cheaper, 'remote' regions cost the most. */
export type Region = 'south' | 'west' | 'north' | 'east' | 'northeast';

export type Place = { pin: string; area: string; city: string; state: string; region: Region; metro: boolean };

/** Every postal code the app can deliver to. Unknown codes get a "not in this demo" message. */
export const PLACES: Place[] = [
  { pin: '560034', area: 'Koramangala', city: 'Bengaluru', state: 'Karnataka', region: 'south', metro: true },
  { pin: '560102', area: 'HSR Layout', city: 'Bengaluru', state: 'Karnataka', region: 'south', metro: true },
  { pin: '560001', area: 'MG Road', city: 'Bengaluru', state: 'Karnataka', region: 'south', metro: true },
  { pin: '570001', area: 'Mysuru', city: 'Mysuru', state: 'Karnataka', region: 'south', metro: false },
  { pin: '600001', area: 'George Town', city: 'Chennai', state: 'Tamil Nadu', region: 'south', metro: true },
  { pin: '500001', area: 'Abids', city: 'Hyderabad', state: 'Telangana', region: 'south', metro: true },
  { pin: '682001', area: 'Fort Kochi', city: 'Kochi', state: 'Kerala', region: 'south', metro: false },
  { pin: '400001', area: 'Fort', city: 'Mumbai', state: 'Maharashtra', region: 'west', metro: true },
  { pin: '411001', area: 'Camp', city: 'Pune', state: 'Maharashtra', region: 'west', metro: false },
  { pin: '380001', area: 'Lal Darwaja', city: 'Ahmedabad', state: 'Gujarat', region: 'west', metro: false },
  { pin: '110001', area: 'Connaught Place', city: 'New Delhi', state: 'Delhi', region: 'north', metro: true },
  { pin: '302001', area: 'MI Road', city: 'Jaipur', state: 'Rajasthan', region: 'north', metro: false },
  { pin: '226001', area: 'Hazratganj', city: 'Lucknow', state: 'Uttar Pradesh', region: 'north', metro: false },
  { pin: '700001', area: 'BBD Bagh', city: 'Kolkata', state: 'West Bengal', region: 'east', metro: true },
  { pin: '781001', area: 'Pan Bazaar', city: 'Guwahati', state: 'Assam', region: 'northeast', metro: false },
];

/** Regions that always cost the most and take the longest (zone E). */
export const REMOTE_REGIONS: Region[] = ['northeast'];

/** Postal codes the app knows but does not deliver to, to show that message. */
export const UNSERVICEABLE: Place[] = [{ pin: '744101', area: 'Port Blair', city: 'Port Blair', state: 'Andaman and Nicobar', region: 'east', metro: false }];

/** Codes suggested when someone types one the app doesn't know. The first is the home city. */
export const SAMPLE_PINS = ['560034', '400001', '110001', '700001', '781001'];

/** The city of the in-app delivery partner. Express works only here. */
export const HOME_CITY = {
  name: 'Bengaluru',
  /** Postal codes starting with this are on the delivery partner's route. */
  pinPrefix: '560',
  /** The hub the delivery partner works from. */
  hub: 'Koramangala hub',
  /** Default pickup code for the seller's warehouse. */
  warehousePin: '560034',
  /** Default pickup code for the customer's home. */
  homePin: '560102',
};
