import { render, screen, fireEvent, within } from "@testing-library/react";
import Shop from "./pages/Shop";
import { SIZE_GUIDES } from "./data/sizes";
import { DIAGRAM_KINDS } from "./components/SizeDiagram";
import { RASHGUARDS } from "./data/rashguards";
import { SHORTS } from "./data/shorts";
import { TEE_DESIGNS } from "./data/tshirts";
import { T } from "./i18n";

/* ═══ Size guides ═════════════════════════════════════════════════════════
   The charts are data (data/sizes.js) and a garment points at one by key.
   These tests hold the two ends together, and hold the dialog to the same
   keyboard behaviour as the rest of the site. */

const GARMENTS = [...RASHGUARDS, ...SHORTS, ...TEE_DESIGNS];

test("every garment that names a size chart names one that exists", () => {
  const named = GARMENTS.filter((g) => g.sizeGuide);
  // Four rashguards (two cuts, men's and women's), two shorts, the t-shirt
  // and the tank top.
  expect(named.length).toBe(8);
  named.forEach((g) => {
    expect(SIZE_GUIDES[g.sizeGuide]).toBeDefined();
    if (g.sizeDiagram) expect(DIAGRAM_KINDS).toContain(g.sizeDiagram);
  });
});

test("every chart has a drawing, and sizes that only ever get bigger", () => {
  Object.values(SIZE_GUIDES).forEach((chart) => {
    expect(DIAGRAM_KINDS).toContain(chart.diagram);
    expect(["top", "bottom"]).toContain(chart.type);
    const cols = chart.type === "top" ? ["length", "halfChest"] : ["waist", "length"];
    cols.forEach((col) => {
      chart.rows.forEach((row, i) => {
        expect(typeof row[col]).toBe("number");
        // A typo in a retyped table shows up as a size smaller than the last.
        if (i > 0) expect(row[col]).toBeGreaterThan(chart.rows[i - 1][col]);
      });
    });
  });
});

test("the size guide strings exist in all five languages", () => {
  ["sizeGuide", "sizeTitle", "sizeCol", "sizeLength", "sizeChest", "sizeWaist",
   "sizeShortsLength", "sizeHowA", "sizeHowB", "sizeHowWaist",
   "sizeHowShortsLength", "sizeNote", "sizeBothCuts"].forEach((key) => {
    ["en", "fr", "ja", "pt", "ro"].forEach((lang) => {
      expect(T.merch[key][lang]).toBeTruthy();
    });
  });
});

test("no chart is open on the page until a Size guide button is pressed", () => {
  render(<Shop lang="en" />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("table")).toBeNull();
  // One button per garment with a chart that is on show; the gi and the belt
  // have none, and the rashguard section shows one fit (two cards) at a time.
  // The tank top is hidden for now (hidden: true in data/tshirts.js).
  expect(screen.getAllByRole("button", { name: /^Size guide — / }).length).toBe(5);
});

test("a Size guide button opens that garment's chart, and Escape closes it", () => {
  render(<Shop lang="en" />);
  const button = screen.getByRole("button", { name: "Size guide — Team Crest T-Shirt" });
  button.focus();
  fireEvent.click(button);

  const dialog = screen.getByRole("dialog");
  expect(dialog.getAttribute("aria-modal")).toBe("true");
  expect(within(dialog).getByRole("heading", { name: "Team Crest T-Shirt" })).toBeTruthy();
  // Header row plus the t-shirt's six sizes, S to 3XL.
  expect(within(dialog).getAllByRole("row").length).toBe(7);
  expect(within(dialog).getByRole("row", { name: /^3XL 83 68$/ })).toBeTruthy();
  // Focus has moved into the dialog.
  expect(dialog.contains(document.activeElement)).toBe(true);

  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  // …and comes back to the button that opened it.
  expect(document.activeElement).toBe(button);
});

test("the two rashguard cuts open the same chart, and it says so", () => {
  render(<Shop lang="en" />);
  ["Long sleeve", "Short sleeve"].forEach((cut) => {
    fireEvent.click(screen.getByRole("button", { name: `Size guide — Kintsugi Fighter — ${cut} · Men` }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("The long sleeve and the short sleeve share this chart.")).toBeTruthy();
    expect(within(dialog).getByRole("row", { name: /^M 69.5 45.5$/ })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

test("the 2-in-1 shorts show the maker's inch figure beside the waist; the compression shorts have none", () => {
  render(<Shop lang="en" />);
  fireEvent.click(screen.getByRole("button", { name: "Size guide — Kintsugi NoGi Shorts" }));
  // " ?·": newer jsdom drops the space before the inch figure when it works
  // out a row's accessible name; browsers keep it. The markup is unchanged.
  expect(within(screen.getByRole("dialog")).getByRole("row", { name: /^XS 70 ?· 27.5 in 31.5$/ })).toBeTruthy();
  fireEvent.keyDown(document, { key: "Escape" });

  fireEvent.click(screen.getByRole("button", { name: "Size guide — Kintsugi NoGi Compression Shorts" }));
  expect(within(screen.getByRole("dialog")).getByRole("row", { name: /^S 77–82 38.25$/ })).toBeTruthy();
});

test("numbers are printed the way the reader's language writes them", () => {
  render(<Shop lang="fr" />);
  fireEvent.click(screen.getByRole("button", { name: /^Guide des tailles — Kintsugi Fighter — Manches longues · Hommes$/ }));
  // 64.5 in English is 64,5 in French.
  expect(within(screen.getByRole("dialog")).getByText("64,5")).toBeTruthy();
});

// The rashguard section's switch; the 2-in-1 card has its own.
const rgToggle = (name) =>
  within(screen.getByRole("group", { name: T.merch.fitGroup.en })).getByRole("button", { name });

test("the rashguards open on the men's cut, and the toggle swaps in the women's", () => {
  render(<Shop lang="en" />);
  const men = rgToggle("Men");
  const women = rgToggle("Women");
  expect(men.getAttribute("aria-pressed")).toBe("true");
  expect(women.getAttribute("aria-pressed")).toBe("false");
  expect(screen.queryByRole("button", { name: /Kintsugi Fighter — Long sleeve · Women$/ })).toBeNull();
  // The trial-sample note belongs to the men's long sleeve.
  expect(screen.getAllByText(/available for sampling/).length).toBe(1);

  fireEvent.click(women);
  expect(women.getAttribute("aria-pressed")).toBe("true");
  expect(screen.queryByRole("button", { name: /Kintsugi Fighter — Long sleeve · Men$/ })).toBeNull();
  expect(screen.queryAllByText(/available for sampling/).length).toBe(0);
  expect(screen.getByText(/women's long sleeve is not out for testing yet/)).toBeTruthy();
  expect(screen.getAllByRole("img", { name: /Kintsugi Fighter — (Long|Short) sleeve, Women/ }).length).toBe(2);
});

test("the women's cuts open the women's chart, which both sleeve lengths share", () => {
  render(<Shop lang="en" />);
  fireEvent.click(rgToggle("Women"));
  ["Long sleeve", "Short sleeve"].forEach((cut) => {
    fireEvent.click(screen.getByRole("button", { name: `Size guide — Kintsugi Fighter — ${cut} · Women` }));
    const dialog = screen.getByRole("dialog");
    // Header row plus XS to 3XL.
    expect(within(dialog).getAllByRole("row").length).toBe(8);
    expect(within(dialog).getByRole("row", { name: /^M 65 42$/ })).toBeTruthy();
    expect(within(dialog).getByRole("row", { name: /^3XL 74.5 49$/ })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
  });
});

test("the fit toggle strings exist in all five languages", () => {
  ["fitMen", "fitWomen", "fitGroup", "rgSamplingMenOnly"].forEach((key) => {
    ["en", "fr", "ja", "pt", "ro"].forEach((lang) => {
      expect(T.merch[key][lang]).toBeTruthy();
    });
  });
});

test("each shorts' size guide has a Men / Women switch that opens on the men's chart", () => {
  render(<Shop lang="en" />);

  fireEvent.click(screen.getByRole("button", { name: "Size guide — Kintsugi NoGi Shorts" }));
  let dialog = screen.getByRole("dialog");
  expect(within(dialog).getByRole("button", { name: "Men" }).getAttribute("aria-pressed")).toBe("true");
  expect(within(dialog).getByRole("row", { name: /^M 78 ?· 31 in 34.5$/ })).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "Women" }));
  // Women's 2-in-1: XS to 3XL, no inch figures on the maker's sheet.
  expect(within(dialog).getAllByRole("row").length).toBe(8);
  expect(within(dialog).getByRole("row", { name: /^M 70.4 30.1$/ })).toBeTruthy();
  expect(within(dialog).getByRole("row", { name: /^3XL 90.8 34$/ })).toBeTruthy();
  fireEvent.keyDown(document, { key: "Escape" });

  fireEvent.click(screen.getByRole("button", { name: "Size guide — Kintsugi NoGi Compression Shorts" }));
  dialog = screen.getByRole("dialog");
  // Reopened: back on the men's chart, not the last choice.
  expect(within(dialog).getByRole("button", { name: "Men" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(within(dialog).getByRole("button", { name: "Women" }));
  // Women's compression shorts stop at 2XL.
  expect(within(dialog).getAllByRole("row").length).toBe(7);
  expect(within(dialog).getByRole("row", { name: /^2XL 80 40.5$/ })).toBeTruthy();
});

test("garments with their own card per fit, or one chart only, show no switch in the dialog", () => {
  render(<Shop lang="en" />);
  fireEvent.click(screen.getByRole("button", { name: "Size guide — Team Crest T-Shirt" }));
  expect(within(screen.getByRole("dialog")).queryByRole("button", { name: "Women" })).toBeNull();
});

test("the men's compression chart gives body-waist ranges from XS to XL and says it was updated; the women's still says it is under review", () => {
  render(<Shop lang="en" />);
  fireEvent.click(screen.getByRole("button", { name: "Size guide — Kintsugi NoGi Compression Shorts" }));
  let dialog = screen.getByRole("dialog");
  // Header row plus XS to XL.
  expect(within(dialog).getAllByRole("row").length).toBe(6);
  expect(within(dialog).getByRole("row", { name: /^XS 72–77 36.5$/ })).toBeTruthy();
  expect(within(dialog).getByRole("row", { name: /^XL 92–97 43.5$/ })).toBeTruthy();
  expect(within(dialog).queryByRole("row", { name: /^2XL/ })).toBeNull();
  expect(within(dialog).getByText("New sizing updated")).toBeTruthy();
  expect(within(dialog).queryByText(/under review with the supplier/)).toBeNull();
  fireEvent.click(within(dialog).getByRole("button", { name: "Women" }));
  expect(within(dialog).queryByText("New sizing updated")).toBeNull();
  expect(within(dialog).getByText(/under review with the supplier/)).toBeTruthy();
});

test("the 2-in-1 card swaps between the men's and women's pictures, and its size guide follows", () => {
  render(<Shop lang="en" />);
  const group = screen.getByRole("group", { name: `${T.merch.fitGroup.en} — Kintsugi NoGi Shorts` });
  const picture = () => screen.getByRole("img", { name: /^Kintsugi NoGi Shorts,/ });
  expect(picture().getAttribute("src")).toMatch(/shorts-2in1\.jpg$/);
  fireEvent.click(within(group).getByRole("button", { name: "Women" }));
  expect(picture().getAttribute("src")).toMatch(/shorts-2in1-women\.jpg$/);
  fireEvent.click(screen.getByRole("button", { name: "Size guide — Kintsugi NoGi Shorts" }));
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).getByRole("button", { name: "Women" }).getAttribute("aria-pressed")).toBe("true");
});
