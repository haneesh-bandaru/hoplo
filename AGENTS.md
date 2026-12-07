# Hoplo: guide for AI coding agents

Hoplo is an open-source parcel delivery app template (Expo, React Native, TypeScript). One app holds three roles: a **customer** who books and tracks parcels, a **seller** who ships orders in bulk, and a **delivery partner** who delivers them. Everything runs on the device with made-up data. There is no server.

People fork this and ask you to make it theirs: their brand, their city or country, their prices, their features. This file tells you where things are and how to change them safely.

## First: where to make common changes

Most customization is editing data in `src/config/`, not code.

| The person wants to… | Edit | Then |
| --- | --- | --- |
| Rename the app | `BRAND` in `src/config/brand.ts` | Set `name`, `slug`, `scheme` and the photo/camera permission text in `app.json`. Replace the images in `assets/images/`. |
| Rename the demo customer, driver or seller | `PEOPLE` in `src/config/brand.ts` | Nothing else. |
| Change colours or font | `src/theme.ts` | Change the Android icon background and splash colour in `app.json` to match. A new Google font needs `npx expo install @expo-google-fonts/<font>` and new names in `fonts` and in `src/app/_layout.tsx`. |
| Move to another city | `HOME_CITY` and `PLACES` in `src/config/market.ts` | Update the addresses and postal codes in `src/config/samples.ts` and bump `SAMPLE_DATA_VERSION`. |
| Move to another country | `COUNTRY`, `CURRENCY`, `POSTAL_CODE`, `PLACES`, `Region`, `REMOTE_REGIONS` in `market.ts` | Set `ZONES` labels, `TAX` and `NO_DELIVERY_DAYS` in `rates.ts`, then the city steps above. |
| Change prices, fees, tax or pay | `src/config/rates.ts` | Update the expected numbers in `src/utils/*.test.ts`. |
| Change the demo orders, drops or bulk sheet | `src/config/samples.ts` | Bump `SAMPLE_DATA_VERSION`. |

After any edit, run `npm run check`. `src/config/config.test.ts` catches config that no longer fits together, such as an unknown postal code, a missing saved place, or an `app.json` name that doesn't match the brand. Each failure message says what to fix.

## Commands

```bash
npm install
npx expo start          # dev server; press i (iOS), a (Android) or w (web)
npm run check           # tests + typecheck + lint; run before saying a task is done
npm test                # unit tests only (Node's built-in runner, no extra packages)
npx expo export -p web  # static web build in dist/
```

Add packages with `npx expo install <package>`, never `npm install <package>`. It picks versions that match the Expo SDK.

## Project map

```
src/
  config/          Everything a fork usually changes. Plain TypeScript data, no React.
    brand.ts       App name, business and assistant names, demo people
    market.ts      Country, currency, postal codes, places, home city
    rates.ts       Express and Standard prices, zones, COD fee, tax, pay, delivery rules
    samples.ts     Made-up starting data: saved places, orders, route drops, bulk sheet
    config.test.ts Checks the config is consistent
  app/             Screens (Expo Router; each file is a route)
    index.tsx      Intro animation
    login.tsx      Simulated sign-in, and links to driver and business mode
    home.tsx       Customer home: search, actions, nearest delivery, history
    booking.tsx    Book Express (same day) or Standard (across the country)
    assistant.tsx  "Ask AI" booking in plain words (scripted)
    chat.tsx       Chat assistant (scripted)
    package/[id]   Shipment details and tracking
    track/[id]     Live map for Express
    driver/        Delivery partner: index (on-demand + route tabs), job, stop/[id], earnings
    business/      Seller: index (dashboard), bulk (bulk upload)
  components/      Shared UI and app state
    booking-context.tsx  All orders and shipments (customer + seller), saved on device
    driver-context.tsx   Driver state: online, current job, route outcomes
    roles.ts             switchTo() between customer, driver and business; demo names
    ui.tsx               Button, Chip, Field, Press, Icon, StatusPill, Avatar, card
    text.tsx             Text that maps fontWeight to the right font file
    art.tsx              Illustrations (SVG)
    motion.tsx           Shared motion: listItem, riseIn, NumericText, SuccessMark, celebrate() and its HUD
    standard-form.tsx, shipment-detail.tsx, route-tab.tsx, route-map.tsx
  utils/           Pure logic with tests next to it (*.test.ts)
    shipping.ts    Postal code check, zones, Standard rates, delivery dates, hub scans, status
    pricing.ts     Express quotes and distances
    jobs.ts        Express job steps, driver pay, delivery codes, maps links
    route.ts       Route drops, failure reasons, outcomes, summary
    bulk.ts        Bulk sheet parsing and totals
    orders.ts      Order ids, progress, status for both delivery types
    tracking.ts    Express tracking stages and map positions
    assistant.ts   Scripted "AI" that turns a sentence into a booking draft
    chat.ts        Scripted chat replies
    money.ts       formatMoney() in the configured currency
    storage.ts     Save on device (expo-sqlite); storage.web.ts uses localStorage
  theme.ts         Colours, fonts, corner radii
```

## How it works

- **Two delivery types.** An `Order` (in `booking-context.tsx`) is Express when `order.ship` is undefined, and Standard when `order.ship` holds a `Shipment`. Use `orderStatus()` in `utils/orders.ts` to get a label for either.
- **Express** orders move along a timeline driven by `bookedAt` and `tripMs`. If you accept the job in driver mode, your steps drive the timeline instead.
- **Standard** shipments are pure data: `scansAt(shipment, bookedAt, now)` works out the hub scans so far from the planned journey, plus `events` that people added (delivered, attempted, rescheduled, returning to seller). Nothing runs in the background. Every screen recomputes from the time `useNow()` gives it.
- **Delivery route.** Shipments going to `HOME_CITY` that are out for delivery become drops on the driver's route (`useRouteStops()` in `driver-context.tsx`), placed after the first `APP_DROPS_AFTER` of `SAMPLE_STOPS`. A simulated local agent delivers parcels going anywhere else.
- **Live map.** `track/[id]` shows Express orders with `RouteMap` and Standard parcels on today's route with `DropTracking`: `dropProgress()` in `utils/route.ts` gives the stops before yours and the arrival time (`MINUTES_PER_DROP` in `rates.ts`).
- **Roles.** `switchTo('/home' | '/driver' | '/business')` swaps the whole screen stack. All roles share the same state, so what one does shows up for the others.
- **Saving.** Both contexts save to the device under keys that include `SAMPLE_DATA_VERSION`. **Reset demo data** on each home screen restores the samples.

## Rules for changing code

- Keep `src/utils/` and `src/config/` pure TypeScript: no React, React Native or Expo imports. The tests run them in plain Node.
- Inside `src/utils/` and `src/config/`, import each other with relative paths ending in `.ts` (`'./shipping.ts'`, `'../config/rates.ts'`). Screens and components import with the `@/` alias and no extension (`'@/utils/shipping'`).
- Put new logic in `src/utils/` with a test next to it, and keep screens thin. Write the test first when you can.
- Don't hard-code a brand name, city, currency symbol, postal code or price in a screen. Read it from `src/config/`. To check, run `grep -rnE "Hoplo|Bengaluru|₹" src/app src/components`. It should find nothing.
- Don't call `Date.now()` while rendering: the lint rule `react-hooks/purity` fails. Use `useNow()` from `booking-context.tsx`, or `useState(Date.now)` for a fixed time.
- The React Compiler is on, so don't add `useMemo` or `useCallback` for performance.
- On iOS, `fontVariant: ['tabular-nums']` can clip the last character of custom-font text in rows that shrink. Leave it off text that can wrap.
- Typed routes: after you add a screen, the dev server regenerates the route types. Run `npx expo start` once if `tsc` complains about a new route.
- Every interactive element needs an accessibility label. `Press` and `Button` take a `label`.
- Never edit `ios/` or `android/`. They are generated. Configure native behaviour in `app.json`.

## Motion

All motion lives in `src/components/motion.tsx` and uses Reanimated, so it runs on the UI thread. Reuse those pieces instead of writing new animations:

| For | Use |
| --- | --- |
| A list whose rows are added or removed | `<Animated.View key={id} {...listItem}>` per row, the list wrapped in `<LayoutAnimationConfig skipEntering>`, and `layout={listItem.layout}` on anything directly below the list |
| A price, total or count that changes | `<NumericText value={formatMoney(x)} />` |
| Content that appears after an action | `entering={riseIn(delay)}` |
| A finished action (booked, delivered) | `celebrate('Shipment booked')` in the same tap: haptic, screen reader announcement and the check overlay |

- Animate only `transform` and `opacity`. The one exception is a fill with no children, such as a progress bar.
- Don't add entrance animations to screens people open many times a day (home, the tabs, the route list).
- Every animation must respect Reduce Motion: check `useReducedMotion()` and drop movement, keeping fades.
- Reanimated CSS transitions and animations take `CSS_EASE_OUT` (made with `cubicBezier()`). A `"cubic-bezier(...)"` string crashes at runtime.
- To leave a form for the screen it created, push the new screen first and remove the form afterwards, as `useFinishBooking()` in `app/booking.tsx` does. Removing the form first (`dismissTo` + `push`) flashes a blank screen on Android.
- Judge smoothness on a release build on a real phone, not in Expo Go or a simulator.

## Going from demo to a real product

These parts are simulated, and each has one place to swap in a real version:

| Simulated | Where | Replace with |
| --- | --- | --- |
| Sign-in | `src/app/login.tsx` | Your auth provider |
| Orders saved only on the phone | `booking-context.tsx`, `driver-context.tsx`, `utils/storage.ts` | Your API. Keep the `Order` and `Shipment` shapes. |
| "Ask AI" booking parser | `interpret()` in `utils/assistant.ts` | A call to a language model that returns a `Draft` |
| Chat replies | `respond()` in `utils/chat.ts` | A language model with the order list as context |
| Hub scans over time | `scansAt()` in `utils/shipping.ts` | Scan events from your hubs |
| Places and postal codes | `PLACES` in `config/market.ts` | Your serviceability data or API |
| Drawn map | `components/route-map.tsx` | A maps SDK |
| Payments | none: prices are shown only | A payment provider |

## Before you finish

1. `npm run check` passes.
2. If you changed what people see, run the app and look at the screens you touched.
3. If you changed config, the config test passes and `SAMPLE_DATA_VERSION` is bumped when samples changed.
4. Update `README.md` if features or setup changed.

---

## Expo has changed: do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt, an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Navigation and routing

- Use **Expo Router** for all navigation. Routes live in `src/app/`: every file there is a screen, and `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`); no local Xcode or Android Studio is required. Run EAS CLI as `npx eas-cli@latest <command>`.
Docs: https://docs.expo.dev/eas/index.md

## Native code

- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries. Docs: https://docs.expo.dev/versions/latest/index.md
