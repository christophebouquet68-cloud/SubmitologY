// ─── commerce/ShopPrototype.jsx — size picker and cart (prototype) ──────────
// Loaded only when the site is started with `npm run dev:shop` or built with
// `npm run build:shop`. See pages/Shop.jsx for the switch.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { T, t } from "../i18n";
import useFocusTrap from "../hooks/useFocusTrap";
import { PRODUCT_HANDLES } from "./config";
import { storefront, PRODUCT_QUERY } from "./storefront";
import { useCart, restoreCart, addToCart, setQuantity, openCart, closeCart } from "./cartStore";
import { S } from "./strings";
import "./commerce.css";

/** Prices come from Shopify and always carry the currency code, so a demo
 *  price in Canadian dollars cannot be mistaken for one in Singapore dollars. */
function money({ amount, currencyCode }, lang) {
  return new Intl.NumberFormat(lang === "pt" ? "pt-BR" : lang, {
    style: "currency", currency: currencyCode, currencyDisplay: "code",
  }).format(Number(amount));
}

export function Notice({ lang }) {
  return <p className="shop-notice" role="note">{t(S.notice, lang)}</p>;
}

/* ── On a card ───────────────────────────────────────────────────────────── */

const matches = (variant, chosen) =>
  variant.selectedOptions.every((o) => chosen[o.name] === undefined || chosen[o.name] === o.value);

export function BuyBox({ lang, garmentId, name }) {
  const handle = PRODUCT_HANDLES[garmentId];
  if (!handle) return null;
  return <Picker key={handle} lang={lang} handle={handle} name={name} />;
}

function Picker({ lang, handle, name }) {
  const [load, setLoad] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [chosen, setChosen] = useState({});
  const { busy } = useCart();

  useEffect(() => {
    let current = true;
    setLoad({ status: "loading" });
    storefront(PRODUCT_QUERY, { handle })
      .then(({ product }) => {
        if (!current) return;
        if (!product) throw new Error("No such product");
        setLoad({ status: "ready", product });
        // An option with a single value is not a choice. Sizes are never
        // picked for the visitor.
        setChosen(Object.fromEntries(product.options
          .filter((o) => o.optionValues.length === 1)
          .map((o) => [o.name, o.optionValues[0].name])));
      })
      .catch(() => current && setLoad({ status: "failed" }));
    return () => { current = false; };
  }, [handle, attempt]);

  if (load.status === "loading") return <p className="buy buy__note" role="status">{t(S.loading, lang)}</p>;
  if (load.status === "failed") {
    return (
      <div className="buy">
        <p className="buy__note" role="alert">{t(S.loadFail, lang)}</p>
        <button type="button" className="pill" onClick={() => setAttempt((n) => n + 1)}>{t(S.retry, lang)}</button>
      </div>
    );
  }

  const { product } = load;
  const variants = product.variants.nodes;
  const complete = product.options.every((o) => chosen[o.name] !== undefined);
  const variant = complete ? variants.find((v) => matches(v, chosen)) : null;
  const ready = Boolean(variant?.availableForSale);
  const label = !complete ? S.choose : !ready ? S.soldOut : busy ? S.adding : S.add;

  return (
    <div className="buy">
      <p className="buy__note">{t(S.demoItem, lang)}: <span lang="en">{product.title}</span></p>

      {product.options.map((option) => (
        <div className="buy__option" role="group" aria-label={`${option.name} — ${name}`} key={option.name}>
          <span className="buy__label" aria-hidden="true">{option.name}</span>
          <div className="pill-row">
            {option.optionValues.map(({ name: value }) => {
              // Offered if some in-stock variant has this value together
              // with everything chosen in the other options.
              const possible = variants.some((v) =>
                v.availableForSale && matches(v, { ...chosen, [option.name]: value }));
              const pressed = chosen[option.name] === value;
              return (
                <button key={value} type="button" className="pill buy__pill"
                        aria-pressed={pressed} disabled={!possible && !pressed}
                        onClick={() => setChosen((prev) => ({ ...prev, [option.name]: value }))}>
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <p className="buy__price" aria-live="polite">{money((variant || variants[0]).price, lang)}</p>
      {/* aria-disabled while a request is running, so the button keeps focus
          and the cart can hand it back when it closes. */}
      <button type="button" className="btn btn--primary buy__add" disabled={!ready}
              aria-disabled={busy || undefined}
              onClick={() => { if (!busy) addToCart(variant.id); }}>
        {t(label, lang)}
      </button>
    </div>
  );
}

/* ── The cart ────────────────────────────────────────────────────────────── */

export function CartDock({ lang }) {
  const { cart, open } = useCart();
  useEffect(() => { restoreCart(); }, []);
  // The cart belongs to the shop page: leaving it closes the dialog.
  useEffect(() => closeCart, []);

  return createPortal(
    <>
      <button type="button" className="cart-button" aria-haspopup="dialog" onClick={openCart}>
        {t(S.cart, lang)} <span className="cart-button__count">{cart?.totalQuantity || 0}</span>
      </button>
      {open && <CartDialog lang={lang} />}
    </>,
    document.body
  );
}

function CartDialog({ lang }) {
  const { cart, busy, error } = useCart();
  const panelRef = useRef(null);
  const onClose = useCallback(() => closeCart(), []);
  useFocusTrap(panelRef, { active: true, onClose });
  const lines = cart?.lines.nodes || [];

  const update = async (lineId, quantity) => {
    if (busy) return;
    const done = await setQuantity(lineId, quantity);
    // The pressed button leaves with its line; keep focus inside the dialog.
    if (done && quantity === 0) panelRef.current?.focus();
  };

  return (
    <div className="dialog-scrim dialog-scrim--guide"
         onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog cart" role="dialog" aria-modal="true" aria-labelledby="cart-title"
           ref={panelRef} tabIndex={-1}>
        <div className="size-guide__head">
          <h2 className="size-guide__title" id="cart-title">{t(S.cart, lang)}</h2>
          <button type="button" className="size-guide__close" onClick={onClose}
                  aria-label={t(T.ui.chrome.close, lang)}>✕</button>
        </div>

        <div className="cart__body">
          <p className="buy__note">{t(S.notice, lang)}</p>
          {error && <p className="cart__error" role="alert">{t(S.failed, lang)}</p>}
          {lines.length === 0 ? (
            <p className="cart__empty">{t(S.empty, lang)}</p>
          ) : (
            <ul className="cart__lines" aria-busy={busy}>
              {lines.map((line) => {
                const item = line.merchandise;
                const what = `${item.product.title}, ${item.title}`;
                return (
                  <li className="cart__line" key={line.id}>
                    <div lang="en">
                      <p className="cart__name">{item.product.title}</p>
                      <p className="buy__note">{item.title}</p>
                    </div>
                    <p className="cart__price">{money(line.cost.totalAmount, lang)}</p>
                    <div className="cart__qty">
                      <button type="button" className="cart__step" aria-label={`${t(S.less, lang)} — ${what}`}
                              aria-disabled={busy || undefined}
                              onClick={() => update(line.id, line.quantity - 1)}>−</button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button type="button" className="cart__step" aria-label={`${t(S.more, lang)} — ${what}`}
                              aria-disabled={busy || undefined}
                              onClick={() => update(line.id, line.quantity + 1)}>+</button>
                      <button type="button" className="cart__remove" aria-label={`${t(S.remove, lang)} — ${what}`}
                              aria-disabled={busy || undefined}
                              onClick={() => update(line.id, 0)}>{t(S.remove, lang)}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="cart__foot">
            <p className="cart__total">
              <span>{t(S.subtotal, lang)}</span>
              <strong>{money(cart.cost.subtotalAmount, lang)}</strong>
            </p>
            <a className="btn btn--primary" href={cart.checkoutUrl} target="_blank" rel="noopener noreferrer">
              {t(S.checkout, lang)}
            </a>
            <p className="buy__note">{t(S.checkoutNote, lang)}</p>
          </div>
        )}
      </div>
    </div>
  );
}
