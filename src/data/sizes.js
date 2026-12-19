// ─── data/sizes.js — size charts ────────────────────────────────────────────
// One chart per garment that has one: the rashguard (one chart for both cuts,
// one for the men's fit and one for the women's),
// the two shorts, the t-shirt and the tank top. The gi and the belt have none
// yet — don't invent one, and don't let them borrow a chart from here.
//
// The numbers are our maker's size sheets, copied as supplied on 2026-10-05
// (the rashguard's were already here from 2026-10-02, in data/rashguards.js).
// Centimetres. The maker's own sheets are not shown: they carry the maker's
// name and other brands' artwork on the garments pictured, so the tables are
// retyped here and the measuring diagrams are redrawn as line drawings
// (components/SizeDiagram.jsx). Nothing in this file, or in the pictures, names
// the maker — keep it that way.
//
// Held as data rather than as pictures of tables so the charts can be read on
// a phone, translated, and printed in the reader's own number format (64.5 in
// English, 64,5 in French).
//
// A garment points at its chart with `sizeGuide: "<key>"` in its own data
// file, and Shop.jsx draws the "Size guide" button from that. A garment
// without the field gets no button.
//
// Two shapes of chart:
//   top     A = body length, B = half chest width
//   bottom  A = waist, B = length. `waistIn` is the maker's own inch figure,
//           given for the 2-in-1 shorts only — it is not computed here, and it
//           is not exactly cm ÷ 2.54, so don't "correct" it.

export const SIZE_GUIDES = {
  /** Long and short sleeve share this chart — the owner's word, 2026-10-05.
   *  `sharedNote` prints a line saying so, because someone who opens it from
   *  the short-sleeve card would otherwise wonder whether they got the right
   *  one. */
  rashguard: {
    type: "top",
    diagram: "long-sleeve",
    sharedNote: true,
    rows: [
      { size: "XS",  length: 64.5, halfChest: 40.5 },
      { size: "S",   length: 67,   halfChest: 43 },
      { size: "M",   length: 69.5, halfChest: 45.5 },
      { size: "L",   length: 72,   halfChest: 48 },
      { size: "XL",  length: 74.5, halfChest: 50.5 },
      { size: "2XL", length: 77,   halfChest: 53 },
      { size: "3XL", length: 79.5, halfChest: 55.5 },
      { size: "4XL", length: 82,   halfChest: 58 },
      { size: "5XL", length: 84.5, halfChest: 60.5 },
    ],
  },

  /** The women's cut — its own chart, from the maker's women's size sheet,
   *  copied as supplied on 2026-10-07: XS to 3XL, narrower in the chest than
   *  the men's at every size. The sheet is the long sleeve's; as with the
   *  men's, one chart stands for both cuts, so the short sleeve opens this
   *  too. Confirm with the maker if the short sleeve is cut differently. */
  "rashguard-women": {
    type: "top",
    diagram: "long-sleeve",
    sharedNote: true,
    rows: [
      { size: "XS",  length: 60.5, halfChest: 39 },
      { size: "S",   length: 63,   halfChest: 40.5 },
      { size: "M",   length: 65,   halfChest: 42 },
      { size: "L",   length: 67,   halfChest: 43 },
      { size: "XL",  length: 69.5, halfChest: 45 },
      { size: "2XL", length: 72,   halfChest: 47 },
      { size: "3XL", length: 74.5, halfChest: 49 },
    ],
  },

  /** Replaced 2026-12-19 with the size sheet for the first samples (the white
   *  and jet black t-shirts): S to 3XL, measured flat. The sheet's "Width" is
   *  the flat width across the chest, so it sits in `halfChest`. The earlier
   *  XS to 5XL chart is in git history; the tank top keeps its own chart. */
  tee: {
    type: "top",
    diagram: "short-sleeve",
    rows: [
      { size: "S",   length: 64, halfChest: 48 },
      { size: "M",   length: 68, halfChest: 52 },
      { size: "L",   length: 73, halfChest: 55 },
      { size: "XL",  length: 76, halfChest: 58 },
      { size: "2XL", length: 81, halfChest: 63 },
      { size: "3XL", length: 83, halfChest: 68 },
    ],
  },

  tank: {
    type: "top",
    diagram: "tank",
    rows: [
      { size: "XS",  length: 72, halfChest: 49 },
      { size: "S",   length: 74, halfChest: 51 },
      { size: "M",   length: 76, halfChest: 54 },
      { size: "L",   length: 78, halfChest: 57 },
      { size: "XL",  length: 80, halfChest: 60 },
      { size: "2XL", length: 82, halfChest: 63 },
      { size: "3XL", length: 84, halfChest: 66 },
      { size: "4XL", length: 86, halfChest: 69 },
      { size: "5XL", length: 88, halfChest: 71 },
    ],
  },

  "shorts-2in1": {
    type: "bottom",
    diagram: "shorts",
    rows: [
      { size: "XS",  waist: 70, waistIn: 27.5, length: 31.5 },
      { size: "S",   waist: 74, waistIn: 29,   length: 33 },
      { size: "M",   waist: 78, waistIn: 31,   length: 34.5 },
      { size: "L",   waist: 82, waistIn: 32,   length: 36 },
      { size: "XL",  waist: 86, waistIn: 34,   length: 37.5 },
      { size: "2XL", waist: 90, waistIn: 35,   length: 39 },
      { size: "3XL", waist: 94, waistIn: 37,   length: 40.5 },
    ],
  },

  /** Women's 2-in-1. Replaced 2026-11-13 with the maker's new women's sheet,
   *  copied as supplied: XS to 3XL, waist 60.3 to 90.8 cm, length 28.2 to
   *  34 cm. These run larger than the figures first supplied on 2026-10-12
   *  (M waist 64.4, length 24.1), which are no longer shown. No inch figures:
   *  the sheet gives none. The size guide dialog offers this chart next to
   *  the men's (`sizeGuideWomen` in data/shorts.js). */
  "shorts-2in1-women": {
    type: "bottom",
    diagram: "shorts",
    rows: [
      { size: "XS",  waist: 60.3, length: 28.2 },
      { size: "S",   waist: 65.4, length: 29.2 },
      { size: "M",   waist: 70.4, length: 30.1 },
      { size: "L",   waist: 75.5, length: 31.1 },
      { size: "XL",  waist: 80.6, length: 32 },
      { size: "2XL", waist: 85.7, length: 33 },
      { size: "3XL", waist: 90.8, length: 34 },
    ],
  },

  /** Men's compression shorts. Updated 2026-10-31: the waist is the range of
   *  BODY waist each size is meant for, in cm (`waist` to `waistMax`), not the
   *  maker's unstretched garment figure — the fabric stretches to about 1.3 to
   *  1.4 times the relaxed waistband. The owner set the ranges after the maker
   *  confirmed the old figures were unstretched and sent a fitting on a
   *  89.5 cm mannequin (an M). Length is unchanged. The maker's 2XL and 3XL
   *  rows are no longer listed: the new guideline runs XS to XL only. */
  "shorts-compression": {
    type: "bottom",
    diagram: "compression-shorts",
    rows: [
      { size: "XS",  waist: 72, waistMax: 77, length: 36.5 },
      { size: "S",   waist: 77, waistMax: 82, length: 38.25 },
      { size: "M",   waist: 82, waistMax: 87, length: 40 },
      { size: "L",   waist: 87, waistMax: 92, length: 41.75 },
      { size: "XL",  waist: 92, waistMax: 97, length: 43.5 },
    ],
  },
  /** Women's compression shorts, as supplied on 2026-10-12: XS to 2XL — the
   *  men's goes to 3XL, this sheet stops a size sooner. */
  "shorts-compression-women": {
    type: "bottom",
    diagram: "compression-shorts",
    rows: [
      { size: "XS",  waist: 55, length: 33 },
      { size: "S",   waist: 60, length: 34.5 },
      { size: "M",   waist: 65, length: 36 },
      { size: "L",   waist: 70, length: 37.5 },
      { size: "XL",  waist: 75, length: 39 },
      { size: "2XL", waist: 80, length: 40.5 },
    ],
  },
};
