# Hoplo

A parcel delivery app prototype for India with three roles on one device: a **customer** who books and tracks parcels, a **seller** who ships orders to their buyers, and a **delivery partner** who picks up and delivers them. What one role does shows up for the others straight away.

It offers two kinds of delivery:

- **Express**: same-day, door to door within Bengaluru. A rider picks up the parcel and takes it straight there.
- **Standard**: 1–8 days to anywhere in India. The parcel gets an airway bill (AWB) number and moves through hubs, and each hub scans it.

Built with Expo (SDK 58), Expo Router, React Native, Reanimated and react-native-svg. Runs on iOS, Android and the web.

> Hoplo is a free, open-source template (MIT license). Sign-in, agents, prices, pincodes and the assistant are simulated on the device. Nothing is sent to a server and no payment is taken.

## Make it yours

Fork it and change the brand, city, country, currency and prices by editing four data files in `src/config/`. No other code changes are needed. It is set up for AI coding agents:

- [`AGENTS.md`](AGENTS.md) gives agents (Claude Code, Codex, Cursor, Copilot and others) the project map, a "where to change what" table, coding rules and where to plug in real services. `CLAUDE.md` points to it.
- [`CUSTOMIZING.md`](CUSTOMIZING.md) has ready-to-paste prompts: rebrand, move to your city, change country and currency, set your prices, remove a feature, connect a backend.
- `npm run check` runs the tests, typecheck and linter. One test checks that your config still fits together and says what to fix.

## What's in it

**Customer**
- **Ship** across India: check the delivery pincode, pick a weight and see the price with freight, COD fee and 18% GST, plus the expected delivery date (Sundays skipped).
- **Send** same-day within Bengaluru, or book in plain words with **Ask AI** ("send my laptop from home to the office"). A scripted parser handles this, not a language model.
- Standard tracking: AWB number, a milestone bar and every hub scan (picked up, origin hub, in transit, destination hub, out for delivery). Includes the delivery OTP and, for cash on delivery, the amount to keep ready.
- Live map when a parcel is out for delivery in the city: the delivery partner's route, the stops before yours and an arrival time. It moves as drops are completed in driver mode.
- Express tracking: live map, timeline stamped with real times, delivery code and proof-of-delivery photo.
- **Request a return** on a delivered parcel creates a reverse shipment.
- **Chat** assistant for tracking, prices, cancelling and "what can't I send?" questions. It knows the Express flow only.

**Seller (Hoplo for business)**
- Dashboard with counts of shipments, parcels on the way, cash on delivery still to come and returns.
- Filters for in transit, out for delivery, delivered, returns and cash on delivery.
- **New shipment** with prepaid or cash on delivery.
- **Bulk upload**: paste one order per line (`name, pincode, item, weight_kg, cod`). Every row is checked, rows the app can't deliver to are flagged and skipped, and all the rest are booked in one go.
- Failed deliveries go back to the seller (return to origin, RTO) after 2 attempts, or at once if the customer refuses the parcel.

**Delivery partner**
- **Delivery route** tab: today's drops in order, with delivered and failed counts, cash collected and pay so far. When the route is done, the app reminds you to deposit the cash at the hub.
- Each drop has Navigate, an OTP check, a "cash collected" tick for cash on delivery, and **Couldn't deliver** with reasons: not home, address not found, refused, or another day. Each reason shows what happens next.
- **On-demand** tab for Express jobs: accept within 15 seconds, then pickup checklist, drop-off, photo and code.
- Earnings screen with a 7-day chart. Past days are sample figures.

**Everywhere**
- Prices are in rupees with Indian digit grouping (₹1,23,456).
- Everything is saved on the device (expo-sqlite key-value store, or localStorage on the web). **Reset demo data** restores the starting state.
- Motion that explains what happened: a check that draws itself when you book or deliver, prices and totals that roll to their new value, milestone bars that fill in, and list rows that slide into place. It runs on the UI thread, at 120 fps on ProMotion iPhones, and respects Reduce Motion.

## How the sample pricing works

| Zone | Example | Days | First 500 g | Each extra 500 g |
| --- | --- | --- | --- | --- |
| A, within city | Bengaluru to Bengaluru | 1 | ₹40 | ₹30 |
| B, within region | Bengaluru to Chennai | 2–3 | ₹50 | ₹40 |
| C, metro to metro | Bengaluru to Mumbai | 2–4 | ₹60 | ₹50 |
| D, rest of India | Bengaluru to Jaipur | 4–6 | ₹70 | ₹60 |
| E, north-east and islands | Bengaluru to Guwahati | 6–8 | ₹95 | ₹80 |

The COD fee is ₹40 or 2% of the cash amount, whichever is higher. GST is 18%. Chargeable weight is the higher of actual weight and volumetric weight (L × B × H ÷ 5000). The demo knows 15 pincodes and lists them when you type one it doesn't know. 744101 (Port Blair) shows how the app handles a pincode it can't deliver to.

## Try it

**Deliver a cash-on-delivery parcel**
1. Log in. On home, open **HP-4820** (Books, out for delivery, ₹649 COD) and note the OTP.
2. Tap **Track it live on the map** to see the delivery partner's route, with the stops before yours and an arrival time.
3. Tap **Deliver it in driver mode**. Deliver the first drops to watch the van move on the customer's map, then open **Alex Rivera** (third on the route), enter the OTP and tick that you collected ₹649.
4. Mark it delivered, then switch back to **Customer**: the history now shows who collected the cash.

**Run a seller's day**
1. On the login screen tap **I sell online**, or use the **Selling online?** card on home.
2. Tap **Bulk upload** and book the sample sheet. The Port Blair row is skipped.
3. Parcels within Bengaluru later show up on the delivery route. A simulated local agent delivers the ones going to other cities.

**Express loop**
1. Tap **Driver** and switch **online**, then go back to **Customer** and book with **Send**.
2. On the tracking screen, tap **Accept it in driver mode** and work through the steps.
3. At the door, take a photo and enter the code from the customer's package screen. For the first new booking, HP-4824, the code is 9497.

To keep the demo moving, a new Standard shipment covers its whole journey in about a minute instead of days.

## Run it

```bash
npm install
```

```bash
npx expo start
```

Then open it in Expo Go, an iOS simulator, an Android emulator or the browser.

```bash
npm test
```

```bash
npm run check
```

`npm run check` runs the tests, then the typecheck and the linter. The config test (`src/config/config.test.ts`) checks that brand, places, samples and prices fit together. The unit tests in `src/utils/*.test.ts` cover the booking parser, prices, pincodes and zones, rates, hub scans, delivery outcomes and RTO, bulk upload, the delivery route, chat replies and driver job logic.

### Web build

```bash
npx expo export -p web
```

This writes a single-page app to `dist/`. When hosting it, rewrite every path to `index.html` so links like `/home` load the app.

## Project layout

- `src/config/` brand, market, rates and sample data: the files a fork edits
- `src/app/` screens (Expo Router); `business/` is the seller side, `driver/` the delivery partner
- `src/components/` shared UI, the booking and driver state, the Standard form, shipment detail, route tab and map
- `src/utils/` pure logic with tests (`shipping.ts`, `bulk.ts`, `route.ts`, `pricing.ts`, `money.ts` and more)
- `src/theme.ts` colours, Karla font and radii

## License

MIT. See [LICENSE](LICENSE). Use it, change it, ship it, including commercially. Just keep the copyright notice.

## Credits

The visual style (Karla type, near-black, light grey and yellow palette, illustrated couriers and parcels) follows a courier app concept shared on Instagram by another designer. All code and illustrations here were made fresh for this prototype. Credit for the original look goes to that concept's designer.
