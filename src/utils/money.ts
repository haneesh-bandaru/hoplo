import { CURRENCY } from '../config/market.ts';

/**
 * Format an amount in the app's currency (src/config/market.ts).
 * Indian grouping: 123456.5 -> "₹1,23,456.50". Western grouping: "₹123,456.50".
 * Minor units (paise, cents) show only when they are not zero.
 */
export function formatMoney(amount: number, currency = CURRENCY): string {
  const sign = amount < 0 ? '-' : '';
  const minorTotal = Math.round(Math.abs(amount) * 100);
  const whole = String(Math.floor(minorTotal / 100));
  const minor = minorTotal % 100;
  let grouped: string;
  if (currency.grouping === 'indian') {
    const last3 = whole.slice(-3);
    const rest = whole.slice(0, -3);
    grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  } else {
    grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return `${sign}${currency.symbol}${grouped}${minor ? `.${String(minor).padStart(2, '0')}` : ''}`;
}
