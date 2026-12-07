# Make Hoplo yours

Hoplo is built to be changed, by you or by an AI coding agent (Claude Code, Codex, Cursor, Copilot and others). Most changes are edits to four data files in `src/config/`. Agents read `AGENTS.md` (and `CLAUDE.md`, which points to it) to learn the project's layout and rules.

## The four config files

| File | What's in it |
| --- | --- |
| `src/config/brand.ts` | App name, business and assistant names, the demo customer, driver and seller |
| `src/config/market.ts` | Country, currency, postal codes, the places you deliver to, your home city and hub |
| `src/config/rates.ts` | Same-day prices, zone prices and days, cash on delivery fee, tax, driver pay, delivery rules |
| `src/config/samples.ts` | The made-up orders, saved places, route drops and bulk sheet the app starts with |

Colours and fonts are in `src/theme.ts`. The app icon and splash images are in `assets/images/`.

After changing anything, run:

```bash
npm run check
```

It runs the tests, the typecheck and the linter. One of the tests checks that your config still fits together, and its messages tell you what to fix.

## Prompts you can give your agent

Copy one, fill in the brackets, and paste it to your coding agent from the project folder.

**Rebrand**
> Rebrand this app as "[Name]". Use [main colour, e.g. #0A7CFF] as the accent colour, with a matching soft and dark shade. Follow AGENTS.md: update src/config/brand.ts, src/theme.ts and app.json, and tell me which images in assets/images I need to replace. Run npm run check.

**Move to my city**
> Make this app work in [city, country]. The home city is [city], and its hub is in [area]. Add about 15 real postal codes across the country, with areas, cities, states, regions and whether each is a metro. Replace the sample addresses and names in src/config/samples.ts with realistic local ones, and bump SAMPLE_DATA_VERSION. Follow AGENTS.md and run npm run check.

**Change country and currency**
> Switch the app to [country]. Use [currency symbol] with [western/indian] digit grouping, [ZIP code/postcode/pincode] postal codes of [n] digits, and [tax name] at [rate]%. Set no deliveries on [days]. Rename the shipping zones to fit the country. Update the tests that check exact prices. Follow AGENTS.md and run npm run check.

**Set my prices**
> Set same-day prices to: bike [base] + [per km], car [base] + [per km], truck [base] + [per km]. Drivers keep [x]%. Standard zones: [your table]. The cash on delivery fee is [min] or [x]%, whichever is higher. Update src/config/rates.ts and the price tests, then run npm run check.

**Remove a feature**
> Remove [the seller side / same-day Express / the chat assistant] from the app completely: its screens, links, state and tests. Keep everything else working. Follow AGENTS.md and run npm run check.

**Connect a real backend**
> Replace on-device storage with my API at [URL / description]. Keep the Order and Shipment types. Start with listing and creating orders, behind a small client in src/utils/api.ts. See "Going from demo to a real product" in AGENTS.md.

**Use a real AI model for booking**
> Replace the scripted interpret() in src/utils/assistant.ts with a call to [provider/model] through my server endpoint [URL]. It should return the same Draft shape. Keep the scripted version as a fallback when offline.

## Things to know

- **Old data on your phone.** The app saves orders on the device. After you change `samples.ts`, bump `SAMPLE_DATA_VERSION` in the same file, or tap **Reset demo data** in the app.
- **Expo Go is enough** for everything in this repo. You only need a development build if you add a library with its own native code.
- **The demo isn't a product yet.** Sign-in, payments, maps and the assistant are simulated. See `AGENTS.md` for where to plug in real services.
- **Credit.** The visual style follows a courier app concept by another designer (see Credits in `README.md`). If you publish a fork, consider giving it your own look.
