// ─── commerce/config.js — shop prototype settings (2026-11-27) ──────────────
// PROTOTYPE ONLY. The store is mock.shop, Shopify's public demo store: its
// products and prices are fictional and its checkout takes no payment.
//
// The address is written here rather than read from an environment variable on
// purpose. Setting a variable on the host must not be able to turn the public
// shop into one that sells: connecting a real store is a code change, made
// together with the privacy policy, terms, shop wording and What's New.

export const STORE = { domain: "mock.shop", endpoint: "https://mock.shop/api" };

/** Which shop card sells which Shopify product: our garment id (data/*.js) on
 *  the left, the product's Shopify handle on the right. A card not listed here
 *  gets no purchase controls. The demo store has no rashguard, so a demo
 *  t-shirt stands in for one. */
export const PRODUCT_HANDLES = {
  "rashguard-long": "men-t-shirt",
};
