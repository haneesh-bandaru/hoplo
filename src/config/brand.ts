// Brand and demo people. Change these to rebrand the app.
// Also change "name", "slug" and "scheme" in app.json and the images in assets/images
// (src/config/config.test.ts checks that app.json matches BRAND.name).
// Colours and fonts live in src/theme.ts.

export const BRAND = {
  /** App name shown on the intro, login, chat and share messages. */
  name: 'Hoplo',
  /** Name of the seller side of the app. */
  businessName: 'Hoplo for business',
  /** Name of the chat assistant. */
  assistantName: 'Hoplo assistant',
};

/** The demo people. The customer and driver are the "you" of each side of the app. */
export const PEOPLE = {
  /** The signed-in customer on the customer side. */
  customer: 'Alex Rivera',
  /** The delivery partner you play in driver mode. */
  driver: 'Sam Carter',
  /** The demo seller on the business side. */
  seller: 'Leaf & Loom',
};
