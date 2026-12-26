import { useCallback, useEffect, useState } from "react";
import { T, t } from "../i18n";
import { RASHGUARDS, RASHGUARD_FITS, RASHGUARD_DESIGN, rashguardImage } from "../data/rashguards";
import { SHORTS, shortsImage } from "../data/shorts";
import { GI_COLOURWAYS, GI_DESIGN, giImage } from "../data/gis";
import { BELT_NAME, BELT_PRICE, BELT_BLURB, beltImage } from "../data/belt";
import { REVIEWS } from "../data/reviews";
import {
  DEFAULT_COLOURWAY,
  VISIBLE_TEE_COLOURWAYS,
  VISIBLE_TEE_DESIGNS,
  teeImage,
} from "../data/tshirts";
import SizeGuideDialog from "../components/SizeGuideDialog";
import { BUSINESS } from "../data/legal";

/** The "Size guide" button on a card. A garment gets one when its entry in
 *  the data file names a chart (`sizeGuide`), so adding a chart to another
 *  garment is a line of data and nothing here changes.
 *
 *  It is a button, not a link: it opens a dialog and goes nowhere. The visible
 *  words are the same on every card, so the accessible name adds the garment
 *  — six buttons all called "Size guide" are no use in a list of controls.
 *  The little ruler is decoration. */
function SizeGuideButton({ lang, name, onOpen }) {
  return (
    <button type="button" className="size-link" aria-haspopup="dialog"
            aria-label={`${t(T.merch.sizeGuide, lang)} — ${name}`} onClick={onOpen}>
      <svg className="size-link__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <path d="M2 7h16v6H2z M6 7v3 M10 7v4 M14 7v3" />
      </svg>
      {t(T.merch.sizeGuide, lang)}
    </button>
  );
}

/** The shop is entirely the first drop now — rashguards, shorts, the
 *  t-shirt and tank top, the gi, then the belt. Everything here has artwork, a price and a
 *  quarter (Q1 2027, except the gi — Q2 2027 since 2026-09-30); there is no
 *  more undated "rest of the range" grid
 *  underneath, which is why merch.js no longer exists.
 *
 *  Rashguards lead, 2026-08-23. They were in that undated grid until artwork
 *  arrived; once it did, they were deleted from merch.js in the same change
 *  — listed in both places, the two entries would have drifted.
 *
 *  Shorts, the gi and the belt followed the same way on 2026-08-30, once
 *  photography existed for all three. Order on the page follows what each
 *  garment is, not the order artwork arrived in: shorts sit under the
 *  rashguards (both are something worn to train in, not a shirt), then the
 *  t-shirt and tank top, then the gi, then the belt last — it's the one piece
 *  nobody buys without already training, so it closes the list rather than
 *  competing for attention at the top.
 *
 *  The tees moved above the gi on 2026-10-03 (they used to follow it). That
 *  puts everything dated Q1 2027 together and leaves the gi, the one Q2
 *  piece, after them instead of in the middle.
 *
 *  Size guides, 2026-10-05. The rashguards, both shorts, the t-shirt and the
 *  tank top each carry a "Size guide" button that opens that garment's chart
 *  in a dialog. The long-sleeve chart used to sit open on the page; with five
 *  charts that would have buried the garments, so none of them does now. */
export default function Shop({ lang }) {
  /* One colourway drives the whole rail: the point of the picker is to see the
     collection *as a collection* in white, then in dark blue, then in black.
     `overrides` is the escape hatch — the swatches on a card change only that
     card, for when someone wants to compare two designs side by side in
     different colours. Choosing from the top row clears them again. */
  const [colourway, setColourway] = useState(DEFAULT_COLOURWAY);
  const [overrides, setOverrides] = useState({});
  const colourOf = (designId) => overrides[designId] || colourway;

  const pickAll = (id) => { setColourway(id); setOverrides({}); };
  const pickOne = (designId, id) =>
    setOverrides((prev) => ({ ...prev, [designId]: id }));

  /* Warm the colourways that aren't on screen shortly after the page settles.
     Without this the first switch shows an empty plate on a slow connection,
     which reads as a broken control rather than a loading image. Deferred so
     it never competes with the images actually being looked at. */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const design of VISIBLE_TEE_DESIGNS) {
        for (const colour of VISIBLE_TEE_COLOURWAYS) {
          if (colour.id === DEFAULT_COLOURWAY) continue;
          const img = new Image();
          img.src = teeImage(design.id, colour.id);
        }
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const colourName = (id) => t(T.merch.colours[id], lang);

  /* The size guide that is open, if any: which chart, which drawing, and the
     garment's name for the heading. One dialog for the whole page rather than
     one per card. `closeSizeGuide` is stable so the dialog's focus trap is
     not torn down and rebuilt each time this page re-renders. */
  const [sizeGuide, setSizeGuide] = useState(null);
  const closeSizeGuide = useCallback(() => setSizeGuide(null), []);

  /* Which fit of the rashguard is showing. The page opens on the men's,
     which is where the trial samples are; the women's cut is one press away.
     Two cards at a time rather than four keeps the section the length it
     was, and the size guide a card opens is always the one for its fit. */
  const [rgFit, setRgFit] = useState("men");

  /* The 2-in-1 is one product with a picture per fit, so its switch sits on
     the card itself rather than over the whole section. */
  const [shortsFit, setShortsFit] = useState("men");

  return (
    <div>
      <div className="page-header">
        <div className="eyebrow eyebrow--accent">{t(T.merch.pageTag, lang)}</div>
        <h1 className="page-title">{t(T.merch.pageTitle, lang)}</h1>
        {/* Six short paragraphs rather than one standfirst — the brand copy
            reads as a short piece of writing (the Kintsugi philosophy, then
            the lineup, then the belt, then the line, then the date), not a
            single descriptive sentence. Stacked page-sub paragraphs with a
            little breathing room between them, same device TechniqueMap.jsx
            uses for its second header paragraph. */}
        <p className="page-sub">{t(T.merch.pageSubtitle, lang)}</p>
        <p className="page-sub" style={{ marginTop: "0.75rem" }}>{t(T.merch.pageIntroPhilosophy, lang)}</p>
        <p className="page-sub" style={{ marginTop: "0.75rem" }}>{t(T.merch.pageIntroLineup, lang)}</p>
        <p className="page-sub" style={{ marginTop: "0.75rem" }}>{t(T.merch.pageIntroBelt, lang)}</p>
        <p className="page-sub" style={{ marginTop: "0.75rem" }}>{t(T.merch.pageIntroTagline, lang)}</p>
        <p className="page-sub" style={{ marginTop: "0.75rem" }}>{t(T.merch.pageIntroDate, lang)}</p>
      </div>

      {/* ── Rashguards ───────────────────────────────────────────────────
          One design, two cuts, one colourway — so no picker and no swatches.
          The cards are otherwise the tee cards: same media ratio, same badge,
          same foot. Two grids that look like siblings read as one drop; two
          that look designed apart read as two shops. */}
      <section aria-labelledby="rg-heading">
        <h2 id="rg-heading" className="section-title" style={{ marginTop: 0 }}>
          {t(T.merch.rgSection, lang)}
        </h2>

        {/* Men / Women. A pair of toggle pills, not tabs: nothing here is a
            panel to switch to, it is the same two cards in another cut. The
            pressed one is announced with aria-pressed, as on the colour
            picker below. */}
        <div className="pill-row fit-toggle" role="group" aria-label={t(T.merch.fitGroup, lang)}>
          {RASHGUARD_FITS.map((f) => (
            <button key={f} type="button" className="pill"
                    aria-pressed={rgFit === f} onClick={() => setRgFit(f)}>
              {t(T.merch[f === "men" ? "fitMen" : "fitWomen"], lang)}
            </button>
          ))}
        </div>

        <div className="tee-grid">
          {RASHGUARDS.filter((rg) => rg.fit === rgFit).map((rg) => (
            <article className="card tee" key={rg.id}>
              <div className={rg.photo ? "tee__media tee__media--photo" : "tee__media"}>
                <img
                  className="tee__img"
                  src={rashguardImage(rg.id)}
                  alt={`${RASHGUARD_DESIGN} — ${t(T.merch[rg.cutKey], lang)}, ${t(T.merch[rg.fit === "men" ? "fitMen" : "fitWomen"], lang)} · ${t(T.merch.frontBack, lang)}`}
                  width={rg.photo ? "1344" : "1200"}
                  height={rg.photo ? "756" : "857"}
                  loading="lazy"
                  decoding="async"
                />
                <span className="tee__badge">{t(T.merch.comingSoon, lang)}</span>
              </div>

              <div className="tee__body">
                <h3 className="tee__name">
                  {RASHGUARD_DESIGN} — {t(T.merch[rg.cutKey], lang)}
                </h3>
                <p className="tee__blurb">{t(rg.blurb, lang)}</p>
                {/* Sampling status sits under the blurb, not in the corner
                    badge: the badge is the drop date, and this is a second,
                    separate fact — the garment exists, and still can't be
                    bought. */}
                {(rg.trial || rg.sampling || rg.samplingMenOnly || rg.preorderSampling) && (
                  <p className="tee__note">
                    <span className="dot" aria-hidden="true" />
                    {t(rg.trial ? T.merch.teeTrialNote : rg.sampling ? T.merch.rgSamplingNote : rg.preorderSampling ? T.merch.preorderSamplingNote : T.merch.rgSamplingMenOnly, lang)}
                  </p>
                )}
                <div className="tee__meta">
                  <p className="tee__caption">{t(T.merch.frontBack, lang)}</p>
                  {rg.sizeGuide && (
                    <SizeGuideButton
                      lang={lang}
                      name={`${RASHGUARD_DESIGN} — ${t(T.merch[rg.cutKey], lang)} · ${t(T.merch[rg.fit === "men" ? "fitMen" : "fitWomen"], lang)}`}
                      onOpen={() => setSizeGuide({
                        guide: rg.sizeGuide,
                        diagram: rg.sizeDiagram,
                        title: `${RASHGUARD_DESIGN} — ${t(T.merch[rg.cutKey], lang)} · ${t(T.merch[rg.fit === "men" ? "fitMen" : "fitWomen"], lang)}`,
                      })}
                    />
                  )}
                </div>

                <div className="tee__foot">
                  {/* "Target Price" rather than the cut, which the card's own
                      heading already says. The tee cards fill this slot with
                      swatches; here it carries the same label the gear grid
                      below uses, so the price never appears as a bare number
                      that could be read as a price you can pay. */}
                  <span className="tee__caption">{t(T.merch.priceLbl, lang)}</span>
                  <span className="tee__price">{rg.price} SGD</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* ── Spec strip ───────────────────────────────────────────────── */}
        <h2 className="section-title">{t(T.merch.rgSpecsTitle, lang)}</h2>
        <dl className="spec-strip">
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.fabricLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.rgFabricVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.buildLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.rgBuildVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.priceLbl, lang)}</dt>
            <dd className="spec-strip__val spec-strip__val--accent">{t(T.merch.rgPriceBoth, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.availLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.availVal, lang)}</dd>
          </div>
        </dl>

      </section>

      {/* ── Tester feedback ──────────────────────────────────────────────
          Sits right under the rashguards because they are what is being
          tested; if later garments go out for trial, their reviews land here
          too (each card names its product). Data-driven from reviews.js — an
          empty list shows one honest line rather than a hidden section, and
          there are deliberately no stars: see the header of reviews.js. */}
      <section aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" className="section-title">{t(T.merch.reviewsTitle, lang)}</h2>
        <p className="page-sub" style={{ marginBottom: "1.25rem" }}>{t(T.merch.reviewsIntro, lang)}</p>

        {/* Invitation to send feedback. A plain mailto: link, like the footer's:
            it opens the visitor's own mail app with a short template, and nothing
            passes through this site. Nothing is posted automatically — each
            message is read, and a comment goes into reviews.js only with the
            sender's yes and the name they chose. */}
        <div className="reviews__share">
          <a
            className="btn btn--ghost"
            href={`mailto:${BUSINESS.general}?subject=${encodeURIComponent(t(T.merch.reviewsMailSubject, lang))}&body=${encodeURIComponent(t(T.merch.reviewsMailBody, lang))}`}
          >
            {t(T.merch.reviewsShareBtn, lang)}
          </a>
          <p className="reviews__share-note">{t(T.merch.reviewsShareNote, lang)}</p>
        </div>

        {REVIEWS.length === 0 ? (
          <p className="reviews__empty">{t(T.merch.reviewsEmpty, lang)}</p>
        ) : (
          <div className="reviews-grid">
            {REVIEWS.map((r) => (
              <figure className="card review" key={r.id}>
                <p className="review__product">{r.product}</p>
                <blockquote className="review__quote" lang={r.lang}>
                  <p>{r.quote}</p>
                </blockquote>
                <figcaption className="review__who">
                  <span className="review__name">{r.name}</span>
                  {r.detail && <span className="review__detail">{r.detail}</span>}
                  <time className="review__detail" dateTime={r.date}>
                    {new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : lang, { dateStyle: "medium" }).format(new Date(r.date))}
                  </time>
                  {r.gifted && <span className="review__gifted">{t(T.merch.reviewsGifted, lang)}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* ── Shorts ───────────────────────────────────────────────────────
          Two products, not two variants of one — an outer 2-in-1 short with
          a compression liner built in, and the compression layer sold on its
          own. Different fabrics, so unlike the rashguard's shared spec line
          the two get their own fabric text, joined the way the rashguard's
          two prices already are. */}
      <section aria-labelledby="shorts-heading">
        <h2 id="shorts-heading" className="section-title">{t(T.merch.shortsSection, lang)}</h2>

        <div className="tee-grid">
          {SHORTS.map((s) => {
            const women = Boolean(s.imageWomen) && shortsFit === "women";
            const fitName = s.imageWomen ? `, ${t(T.merch[women ? "fitWomen" : "fitMen"], lang)}` : "";
            return (
            <article className="card tee" key={s.id}>
              <div className="tee__media tee__media--shorts">
                <img
                  className="tee__img"
                  src={shortsImage(women ? s.imageWomen : s.id)}
                  alt={`${s.name}${fitName} · ${t(T.merch.frontBack, lang)}`}
                  width={women ? "1536" : "1600"}
                  height={women ? "768" : "800"}
                  loading="lazy"
                  decoding="async"
                />
                <span className="tee__badge">{t(T.merch.comingSoon, lang)}</span>
              </div>

              <div className="tee__body">
                <h3 className="tee__name">{s.name}</h3>
                {s.imageWomen && (
                  <div className="pill-row fit-toggle" role="group" aria-label={`${t(T.merch.fitGroup, lang)} — ${s.name}`}>
                    {["men", "women"].map((f) => (
                      <button key={f} type="button" className="pill"
                              aria-pressed={shortsFit === f} onClick={() => setShortsFit(f)}>
                        {t(T.merch[f === "men" ? "fitMen" : "fitWomen"], lang)}
                      </button>
                    ))}
                  </div>
                )}
                <p className="tee__blurb">{t(s.blurb, lang)}</p>
                {(s.trial || s.sizeGuideReview) && (
                  <p className="tee__note">
                    <span className="dot" aria-hidden="true" />
                    {t(s.sizeGuideReview ? T.merch.compressionTrialCard : T.merch.teeTrialNote, lang)}
                  </p>
                )}
                <div className="tee__meta">
                  <p className="tee__caption">{t(T.merch.frontBack, lang)}</p>
                  {s.sizeGuide && (
                    <SizeGuideButton
                      lang={lang}
                      name={s.name}
                      onOpen={() => setSizeGuide({ guide: s.sizeGuide, guideWomen: s.sizeGuideWomen, review: s.sizeGuideReview, updated: s.sizeGuideUpdated, title: s.name, initialFit: women ? "women" : "men" })}
                    />
                  )}
                </div>

                <div className="tee__foot">
                  <span className="tee__caption">{t(T.merch.priceLbl, lang)}</span>
                  <span className="tee__price">{s.price} SGD</span>
                </div>
              </div>
            </article>
            );
          })}
        </div>

        {/* ── Spec strip ───────────────────────────────────────────────── */}
        <h2 className="section-title">{t(T.merch.shortsSpecsTitle, lang)}</h2>
        <dl className="spec-strip">
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.fabricLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.shortsFabricVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.buildLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.shortsBuildVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.priceLbl, lang)}</dt>
            <dd className="spec-strip__val spec-strip__val--accent">{t(T.merch.shortsPriceBoth, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.availLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.availVal, lang)}</dd>
          </div>
        </dl>
      </section>

      {/* ── T-shirts ─────────────────────────────────────────────────────
          The colour picker belongs to this grid alone: the rashguards come in
          one colourway, so a shared control at the top of the page would have
          been half-dead the moment it was pressed.

          One print on two garments since 2026-10-03 — the Team Crest t-shirt
          and tank top. Both are entries in TEE_DESIGNS, so the picker, the
          swatches and the preload treat the tank exactly like a tee. */}
      <section aria-labelledby="tees-heading">
        <h2 id="tees-heading" className="section-title">{t(T.merch.teesSection, lang)}</h2>
        <div className="tee-toolbar">
          <span className="field-label" id="colourway-label">
            {t(T.merch.colourLbl, lang)}
          </span>
          <div className="pill-row" role="group" aria-labelledby="colourway-label">
            {VISIBLE_TEE_COLOURWAYS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="pill tee-pill"
                aria-pressed={colourway === c.id}
                title={t(T.merch.colourAll, lang)}
                onClick={() => pickAll(c.id)}
              >
                <span className="tee-pill__dot" style={{ background: c.swatch }} aria-hidden="true" />
                {colourName(c.id)}
              </button>
            ))}
          </div>
        </div>

        <div className="tee-grid">
          {VISIBLE_TEE_DESIGNS.map((design) => {
            const active = colourOf(design.id);
            return (
              <article className="card tee" key={design.id}>
                <div className="tee__media tee__media--photo">
                  <img
                    className="tee__img"
                    src={teeImage(design.id, active)}
                    /* A middle dot rather than a full stop: the Japanese copy
                       ends its own sentences with 。 and a Latin period read
                       as a stray character between the two. */
                    alt={`${design.name} — ${colourName(active)} · ${t(T.merch.frontBack, lang)}`}
                    width="1280"
                    height="720"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="tee__badge">{t(T.merch.comingSoon, lang)}</span>
                </div>

                <div className="tee__body">
                  <h3 className="tee__name">{design.name}</h3>
                  <p className="tee__blurb">{t(design.blurb, lang)}</p>
                  {design.trial && (
                    <p className="tee__note">
                      <span className="dot" aria-hidden="true" />
                      {t(T.merch.teeTrialNote, lang)}
                    </p>
                  )}
                  <div className="tee__meta">
                    <p className="tee__caption">{t(T.merch.frontBack, lang)}</p>
                    {design.sizeGuide && (
                      <SizeGuideButton
                        lang={lang}
                        name={design.name}
                        onOpen={() => setSizeGuide({ guide: design.sizeGuide, title: design.name })}
                      />
                    )}
                  </div>

                  <div className="tee__foot">
                    {/* Each card's swatches are a radio group in behaviour, but
                        they're buttons: aria-pressed keeps the state audible
                        without the arrow-key semantics a radio group promises
                        and this row doesn't implement. */}
                    <div className="swatches" role="group"
                         aria-label={`${t(T.merch.colourLbl, lang)} — ${design.name}`}>
                      {VISIBLE_TEE_COLOURWAYS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className="swatch"
                          aria-pressed={active === c.id}
                          aria-label={colourName(c.id)}
                          title={colourName(c.id)}
                          onClick={() => pickOne(design.id, c.id)}
                        >
                          <span className="swatch__dot" style={{ background: c.swatch }} />
                        </button>
                      ))}
                    </div>
                    <span className="tee__price">{t(T.merch.teePrice, lang)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* ── Spec strip ───────────────────────────────────────────────── */}
        <h2 className="section-title">{t(T.merch.specsTitle, lang)}</h2>
        <dl className="spec-strip">
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.fabricLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.fabricVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.rangeLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.rangeVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.priceLbl, lang)}</dt>
            <dd className="spec-strip__val spec-strip__val--accent">{t(T.merch.teePrice, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.availLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.availVal, lang)}</dd>
          </div>
        </dl>

        {/* The maker's description of the fabric, added 2026-12-19 with the
            first samples. Plain list, no claims beyond what the maker states. */}
        <div className="tee-quality">
          <h3 className="tee-quality__title">{t(T.merch.teeQualityTitle, lang)}</h3>
          <p className="tee-quality__intro">{t(T.merch.teeQualityIntro, lang)}</p>
          <ul className="tee-quality__list">
            {T.merch.teeQualityList.map((item, i) => (
              <li key={i}>{t(item, lang)}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Gi ───────────────────────────────────────────────────────────
          One design, four colourways — all shown at once, same as the
          rashguards above and for the same reason: there's one design here,
          not several, so a picker would only hide three of the four
          photographs someone came to see.

          Its date is its own (giComingSoon / giAvailVal, Q2 2027) rather than
          the drop-wide Q1 strings every other section uses. */}
      <section aria-labelledby="gi-heading">
        <h2 id="gi-heading" className="section-title">{t(T.merch.giSection, lang)}</h2>

        <div className="tee-grid">
          {GI_COLOURWAYS.map((c) => (
            <article className="card tee" key={c.id}>
              <div className="tee__media tee__media--gi">
                <img
                  className="tee__img"
                  src={giImage(c.id)}
                  alt={`${GI_DESIGN} — ${t(T.merch.giColours[c.id], lang)} · ${t(T.merch.frontSideBack, lang)}`}
                  width="1402"
                  height="710"
                  loading="lazy"
                  decoding="async"
                />
                <span className="tee__badge">{t(T.merch.giComingSoon, lang)}</span>
              </div>

              <div className="tee__body">
                <h3 className="tee__name">
                  {GI_DESIGN} — {t(T.merch.giColours[c.id], lang)}
                </h3>
                <p className="tee__blurb">{t(T.merch.giBlurb, lang)}</p>
                {c.womensCut && <p className="tee__caption">{t(T.merch.giWomensCut, lang)}</p>}
                <p className="tee__caption">{t(T.merch.frontSideBack, lang)}</p>

                <div className="tee__foot">
                  {/* Same reasoning as the rashguard foot: "Target Price"
                      rather than a bare number, so it never reads as a price
                      you can actually pay. */}
                  <span className="tee__caption">{t(T.merch.priceLbl, lang)}</span>
                  <span className="tee__price">{t(T.merch.giPrice, lang)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* ── Spec strip ───────────────────────────────────────────────── */}
        <h2 className="section-title">{t(T.merch.giSpecsTitle, lang)}</h2>
        <dl className="spec-strip">
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.fabricLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.giFabricVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.buildLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.giBuildVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.priceLbl, lang)}</dt>
            <dd className="spec-strip__val spec-strip__val--accent">{t(T.merch.giPrice, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.availLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.giAvailVal, lang)}</dd>
          </div>
        </dl>
      </section>

      {/* ── Belt ─────────────────────────────────────────────────────────
          One product, one photograph — all five adult ranks shot together,
          so a single card rather than the gi's per-colourway grid. Last of
          the apparel sections on purpose: it's the one piece nobody buys
          without already training, so it closes the list rather than
          competing with the rashguards or the tees for the top of the page. */}
      <section aria-labelledby="belt-heading">
        <h2 id="belt-heading" className="section-title">{t(T.merch.beltSection, lang)}</h2>

        <div className="tee-grid">
          <article className="card tee">
            <div className="tee__media tee__media--belt">
              <img
                className="tee__img"
                src={beltImage()}
                alt={`${BELT_NAME} — ${t(T.merch.beltRanks, lang)}`}
                width="1536"
                height="1024"
                loading="lazy"
                decoding="async"
              />
              <span className="tee__badge">{t(T.merch.comingSoon, lang)}</span>
            </div>

            <div className="tee__body">
              <h3 className="tee__name">{BELT_NAME}</h3>
              <p className="tee__blurb">{t(BELT_BLURB, lang)}</p>
              <p className="tee__caption">{t(T.merch.beltRanks, lang)}</p>

              <div className="tee__foot">
                <span className="tee__caption">{t(T.merch.priceLbl, lang)}</span>
                <span className="tee__price">{BELT_PRICE} SGD</span>
              </div>
            </div>
          </article>
        </div>

        {/* ── Spec strip ───────────────────────────────────────────────── */}
        <h2 className="section-title">{t(T.merch.beltSpecsTitle, lang)}</h2>
        <dl className="spec-strip">
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.fabricLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.beltFabricVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.buildLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.beltBuildVal, lang)}</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.priceLbl, lang)}</dt>
            <dd className="spec-strip__val spec-strip__val--accent">{BELT_PRICE} SGD</dd>
          </div>
          <div className="spec-strip__cell">
            <dt className="merch__spec-lbl">{t(T.merch.availLbl, lang)}</dt>
            <dd className="spec-strip__val">{t(T.merch.availVal, lang)}</dd>
          </div>
        </dl>
      </section>

      {/* ── Why ────────────────────────────────────────────────────────── */}
      <h2 className="section-title">{t(T.merch.pillarsTitle, lang)}</h2>
      <div className="grid-cards">
        {T.merch.pillars.map((p, i) => (
          <article className="card" key={i}>
            <h3 className="concept__title">{t(p.title, lang)}</h3>
            <p className="concept__body">{t(p.body, lang)}</p>
          </article>
        ))}
      </div>

      {sizeGuide && (
        <SizeGuideDialog
          lang={lang}
          guide={sizeGuide.guide}
          guideWomen={sizeGuide.guideWomen}
          review={sizeGuide.review}
          updated={sizeGuide.updated}
          initialFit={sizeGuide.initialFit}
          diagram={sizeGuide.diagram}
          title={sizeGuide.title}
          onClose={closeSizeGuide}
        />
      )}
    </div>
  );
}
