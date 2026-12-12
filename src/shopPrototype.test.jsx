import { render, screen, fireEvent, within, cleanup } from "@testing-library/react";
import { S } from "./commerce/strings";

/* ═══ Shop prototype ══════════════════════════════════════════════════════
   Two promises: the ordinary build offers nothing to buy and contacts no one,
   and the prototype can pick a size, fill a cart and empty it again. The
   Storefront API is replaced by a small stand-in with the same shapes. */

const price = { amount: "40.0", currencyCode: "CAD" };
const variant = (size, availableForSale = true) => ({
  id: `variant-${size}`, availableForSale, price,
  selectedOptions: [{ name: "Size", value: size }, { name: "Color", value: "Green" }],
});
const product = {
  title: "Demo Tee",
  options: [
    { name: "Size", optionValues: [{ name: "Small" }, { name: "Large" }] },
    { name: "Color", optionValues: [{ name: "Green" }] },
  ],
  variants: { nodes: [variant("Small"), variant("Large", false)] },
};

let quantity;
let calls;
let broken;
const cart = () => ({
  id: "cart-1", checkoutUrl: "https://mock.shop/checkout/1", totalQuantity: quantity,
  cost: { subtotalAmount: { amount: String(40 * quantity), currencyCode: "CAD" } },
  lines: { nodes: quantity ? [{
    id: "line-1", quantity, cost: { totalAmount: { amount: String(40 * quantity), currencyCode: "CAD" } },
    merchandise: { id: "variant-Small", title: "Small / Green", product: { title: "Demo Tee" } },
  }] : [] },
});

function fakeFetch(url, { body }) {
  const { query, variables } = JSON.parse(body);
  const name = query.match(/(?:query|mutation) (\w+)/)[1];
  calls.push({ url, name, variables });
  if (broken) return Promise.reject(new Error("offline"));
  let data;
  if (name === "Product") data = { product };
  if (name === "Cart") data = { cart: cart() };
  if (name === "CartCreate") { quantity = 1; data = { cartCreate: { cart: cart(), userErrors: [] } }; }
  if (name === "CartAdd") { quantity += 1; data = { cartLinesAdd: { cart: cart(), userErrors: [] } }; }
  if (name === "CartUpdate") { quantity = variables.lines[0].quantity; data = { cartLinesUpdate: { cart: cart(), userErrors: [] } }; }
  if (name === "CartRemove") { quantity = 0; data = { cartLinesRemove: { cart: cart(), userErrors: [] } }; }
  return Promise.resolve({ ok: true, json: () => Promise.resolve({ data }) });
}

beforeEach(() => {
  quantity = 0; calls = []; broken = false;
  window.localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

/** The switch is read when Shop.jsx is first loaded, so load it afresh. */
async function loadShop(mode) {
  vi.resetModules();
  vi.stubEnv("VITE_SHOP_PROTOTYPE", mode);
  return (await import("./pages/Shop")).default;
}

test("without the switch the shop offers nothing to buy and calls nobody", async () => {
  const Shop = await loadShop("");
  render(<Shop lang="en" />);
  await new Promise((r) => setTimeout(r, 50));
  expect(screen.queryByRole("button", { name: /cart|add to|choose options/i })).toBeNull();
  expect(screen.queryByRole("note")).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

test("the prototype picks a size, fills the cart and empties it", async () => {
  const Shop = await loadShop("mock");
  render(<Shop lang="en" />);
  expect((await screen.findByRole("note")).textContent).toMatch(/nothing is for sale/i);

  // No size is chosen for the visitor, and a sold-out size cannot be.
  const add = await screen.findByRole("button", { name: S.choose.en });
  expect(add.disabled).toBe(true);
  expect(screen.getByRole("button", { name: "Large" }).disabled).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "Small" }));
  fireEvent.click(screen.getByRole("button", { name: S.add.en }));

  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("Demo Tee")).toBeTruthy();
  expect(calls.find((c) => c.name === "CartCreate").variables.lines)
    .toEqual([{ merchandiseId: "variant-Small", quantity: 1 }]);
  expect(window.localStorage.getItem("submitology:cart:mock.shop")).toBe("cart-1");

  fireEvent.click(within(dialog).getByRole("button", { name: /^One more/ }));
  await within(dialog).findByText("2");
  const checkout = within(dialog).getByRole("link", { name: S.checkout.en });
  expect(checkout.getAttribute("href")).toBe("https://mock.shop/checkout/1");

  await new Promise((r) => setTimeout(r, 0));
  fireEvent.click(within(dialog).getByRole("button", { name: /^Remove/ }));
  await within(dialog).findByText(S.empty.en);

  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(calls.every((c) => c.url === "https://mock.shop/api")).toBe(true);
});

test("only the listed garment gets purchase controls", async () => {
  const Shop = await loadShop("mock");
  render(<Shop lang="en" />);
  await screen.findByRole("button", { name: S.choose.en });
  expect(screen.getAllByRole("button", { name: S.choose.en })).toHaveLength(1);
});

test("an unreachable store says so and offers another try", async () => {
  broken = true;
  const Shop = await loadShop("mock");
  render(<Shop lang="en" />);
  expect((await screen.findByRole("alert")).textContent).toBe(S.loadFail.en);
  broken = false;
  fireEvent.click(screen.getByRole("button", { name: S.retry.en }));
  expect(await screen.findByRole("button", { name: S.choose.en })).toBeTruthy();
});

test("prototype strings exist in all five languages", () => {
  Object.values(S).forEach((entry) => {
    ["en", "fr", "ja", "pt", "ro"].forEach((lang) => expect(entry[lang]).toBeTruthy());
  });
});
