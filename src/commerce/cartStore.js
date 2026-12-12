// ─── commerce/cartStore.js — one cart for the whole page ────────────────────
// A tiny store rather than React context, so the buttons on the cards and the
// cart itself can be loaded separately from the shop page. Shopify holds the
// cart; the browser keeps only its id, so it survives a reload. That id is
// stored data: the privacy policy must say so before a real shop goes live.

import { useSyncExternalStore } from "react";
import { STORE } from "./config";
import {
  storefront, CART_QUERY, CART_CREATE, CART_ADD, CART_UPDATE, CART_REMOVE,
} from "./storefront";

export const CART_KEY = `submitology:cart:${STORE.domain}`;

const EMPTY = { cart: null, open: false, busy: false, error: false };
let state = EMPTY;
const listeners = new Set();

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useCart = () => useSyncExternalStore(subscribe, () => state);

/* Storage can throw (Safari private mode, some webviews). The cart then
   lasts as long as the page does. */
function readId() {
  try { return window.localStorage.getItem(CART_KEY); } catch { return null; }
}
function writeId(id) {
  try {
    if (id) window.localStorage.setItem(CART_KEY, id);
    else window.localStorage.removeItem(CART_KEY);
  } catch { /* carry on in memory */ }
}

function keep(cart) {
  writeId(cart?.id);
  set({ cart });
}

/** Run one cart change at a time: two quick presses must not create two carts. */
async function change(work) {
  if (state.busy) return false;
  set({ busy: true, error: false });
  try {
    await work();
    return true;
  } catch {
    set({ error: true });
    return false;
  } finally {
    set({ busy: false });
  }
}

function result(payload) {
  if (payload.userErrors?.length) throw new Error(payload.userErrors[0].message);
  if (!payload.cart) throw new Error("No cart returned");
  return payload.cart;
}

/** Fetch the cart saved from an earlier visit. A cart Shopify no longer has
 *  comes back empty, and its id is forgotten. */
export function restoreCart() {
  const id = state.cart?.id || readId();
  if (!id) return Promise.resolve(false);
  return change(async () => {
    const data = await storefront(CART_QUERY, { id });
    keep(data.cart);
  });
}

export async function addToCart(variantId) {
  const added = await change(async () => {
    const lines = [{ merchandiseId: variantId, quantity: 1 }];
    let id = state.cart?.id || readId();
    if (id && !state.cart) {
      const data = await storefront(CART_QUERY, { id });
      if (!data.cart) id = null;
    }
    const cart = id
      ? result((await storefront(CART_ADD, { cartId: id, lines })).cartLinesAdd)
      : result((await storefront(CART_CREATE, { lines })).cartCreate);
    keep(cart);
  });
  // Opens on failure too, so the error is somewhere it can be read.
  set({ open: true });
  return added;
}

export function setQuantity(lineId, quantity) {
  return change(async () => {
    const cartId = state.cart.id;
    const cart = quantity > 0
      ? result((await storefront(CART_UPDATE, { cartId, lines: [{ id: lineId, quantity }] })).cartLinesUpdate)
      : result((await storefront(CART_REMOVE, { cartId, lineIds: [lineId] })).cartLinesRemove);
    keep(cart);
  });
}

export const openCart = () => set({ open: true });
export const closeCart = () => set({ open: false, error: false });

/** Tests only: start from nothing. */
export const resetCartStore = () => { state = EMPTY; listeners.forEach((l) => l()); };
