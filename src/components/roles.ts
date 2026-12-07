import { router } from 'expo-router';

import { PEOPLE } from '@/config/brand';

/** The in-app driver persona used by driver mode (set in src/config/brand.ts). */
export const DRIVER_NAME = PEOPLE.driver;

/** The demo customer. */
export const CUSTOMER_NAME = PEOPLE.customer;

/** Switch between the customer and driver sides, clearing the screens behind. */
export function switchTo(path: '/home' | '/driver' | '/business', params?: Record<string, string>) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(params ? { pathname: path, params } : path);
}

/** The demo seller, for business mode. */
export const SELLER_NAME = PEOPLE.seller;
