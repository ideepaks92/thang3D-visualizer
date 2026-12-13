import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { categoriesInOrder, indexMechanisms, queryCatalog, toggleCategory } from "./catalog.ts";
import { formatDateLong, formatDuration, formatViews, formatYearSpan } from "./format.ts";
import { resolveMediaSrc } from "./media.ts";
import type { CatalogState, Mechanism } from "../types.ts";
import { INITIAL_CATALOG_STATE, parseCatalogState, serializeCatalogState } from "./url.ts";

function mechanism(overrides: Partial<Mechanism> & Pick<Mechanism, "id" | "title">): Mechanism {
  return {
    url: `https://www.youtube.com/watch?v=${overrides.id}`,
    thumbnail: `https://i.ytimg.com/vi/${overrides.id}/hqdefault.jpg`,
    upload_date: "2020-01-01",
    duration_s: 20,
    views: 1000,
    category: "Cam",
    is_short: false,
    playlists: [],
    ...overrides,
  };
}

function state(overrides: Partial<CatalogState> = {}): CatalogState {
  return { ...INITIAL_CATALOG_STATE, ...overrides };
}

describe("format", () => {
  it("formats duration, views, and dates", () => {
    assert.equal(formatDuration(17), "0:17");
    assert.equal(formatDuration(177), "2:57");
    assert.equal(formatDuration(3661), "1:01:01");
    assert.equal(formatViews(999), "999");
    assert.equal(formatViews(1017), "1k");
    assert.equal(formatViews(1500), "1.5k");
    assert.equal(formatViews(4960), "5k");
    assert.equal(formatViews(80286), "80k");
    assert.equal(formatViews(340035), "340k");
    assert.equal(formatViews(7253137), "7.3M");
    assert.equal(formatDateLong("2013-09-28"), "28 Sep 2013");
    assert.equal(formatDateLong("not-a-date"), "not-a-date");
    assert.equal(formatYearSpan("2010-10-07", "2026-12-10"), "2010–2026");
  });
});

describe("media paths", () => {
  it("joins site-relative gif paths and leaves absolute URLs alone", () => {
    assert.equal(resolveMediaSrc("https://cdn.example/a.gif", "./"), "https://cdn.example/a.gif");
    assert.equal(resolveMediaSrc("gifs/a.gif", "./"), "./gifs/a.gif");
    assert.equal(resolveMediaSrc("/gifs/a.gif", "/thang3D-visualizer/"), "/thang3D-visualizer/gifs/a.gif");
    assert.equal(resolveMediaSrc("  ", "./"), undefined);
    assert.equal(resolveMediaSrc(undefined, "./"), undefined);
  });
});

describe("index and query", () => {
  const items = indexMechanisms([
    mechanism({ id: "a", title: "Geneva wheel", category: "Geneva / intermittent / indexing", upload_date: "2024-05-01", views: 50, is_short: true, playlists: ["Walking mechanisms"] }),
    mechanism({ id: "b", title: "Alpha crank", category: "Crank-slider / Scotch yoke", upload_date: "2020-01-01", views: 10, is_short: false }),
    mechanism({ id: "c", title: "Bravo crank", category: "Crank-slider / Scotch yoke", upload_date: "2020-01-01", views: 80, is_short: false }),
    mechanism({ id: "d", title: "External gear", category: "Gear / rack / worm", upload_date: "2011-02-02", views: 5, is_short: false, uses: "Used in scissor lifts", gif: " gifs/d.gif " }),
    mechanism({ id: "e", title: "Blank extras", category: "Other", upload_date: "2019-03-03", views: 1, is_short: true, uses: "  ", gif: "" }),
  ]);

  it("keeps phase-2 fields and drops blanks", () => {
    const gear = items.find((item) => item.id === "d");
    const blank = items.find((item) => item.id === "e");
    assert.equal(gear?.gif, "gifs/d.gif");
    assert.equal(gear?.uses, "Used in scissor lifts");
    assert.equal(blank?.gif, undefined);
    assert.equal(blank?.uses, undefined);
  });

  it("matches every token across title, category, playlist, and uses", () => {
    assert.deepEqual(
      queryCatalog(items, state({ q: "geneva wheel" })).matched.map((item) => item.id),
      ["a"],
    );
    assert.deepEqual(
      queryCatalog(items, state({ q: "crank slider" })).matched.map((item) => item.id),
      ["b", "c"],
    );
    assert.deepEqual(
      queryCatalog(items, state({ q: "walking" })).matched.map((item) => item.id),
      ["a"],
    );
    assert.deepEqual(
      queryCatalog(items, state({ q: "scissor" })).matched.map((item) => item.id),
      ["d"],
    );
    assert.equal(queryCatalog(items, state({ q: "geneva gear" })).matched.length, 0);
  });

  it("combines category and format filters", () => {
    const result = queryCatalog(items, state({ categories: ["Crank-slider / Scotch yoke"], format: "video" }));
    assert.deepEqual(result.matched.map((item) => item.id), ["b", "c"]);
    assert.equal(result.categoryCounts.get("Crank-slider / Scotch yoke"), 2);
    assert.equal(result.categoryCounts.get("Gear / rack / worm"), 1);
    assert.equal(result.categoryCounts.get("Geneva / intermittent / indexing"), undefined);
    assert.equal(result.shortCount, 0);
    assert.equal(result.videoCount, 2);
  });

  it("sorts newest first and breaks date ties by title", () => {
    const dates = queryCatalog(items, state({ sort: "date", dir: "desc" })).matched.map((item) => item.id);
    assert.equal(dates[0], "a");
    const tied = queryCatalog(items, state({ categories: ["Crank-slider / Scotch yoke"], sort: "date", dir: "desc" })).matched.map((item) => item.id);
    assert.deepEqual(tied, ["b", "c"]);
    const titles = queryCatalog(items, state({ sort: "title", dir: "asc" })).matched.map((item) => item.title);
    assert.deepEqual(titles, [...titles].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
  });

  it("pins Other last in the category order", () => {
    const order = categoriesInOrder(items);
    assert.equal(order.at(-1), "Other");
    assert.notEqual(order[0], "Other");
  });

  it("toggles categories in catalog order", () => {
    const order = categoriesInOrder(items);
    assert.deepEqual(toggleCategory([], "Other", order), ["Other"]);
    assert.deepEqual(toggleCategory(["Other"], "Gear / rack / worm", order), ["Gear / rack / worm", "Other"]);
    assert.deepEqual(toggleCategory(["Gear / rack / worm", "Other"], "Gear / rack / worm", order), ["Other"]);
  });
});

describe("url state", () => {
  it("omits defaults and round-trips an active catalog link", () => {
    assert.equal(serializeCatalogState(INITIAL_CATALOG_STATE), "");
    assert.deepEqual(parseCatalogState(""), INITIAL_CATALOG_STATE);
    assert.deepEqual(parseCatalogState("?format=nope&sort=sideways"), INITIAL_CATALOG_STATE);

    const active: CatalogState = {
      q: "geneva wheel",
      categories: ["Gear / rack / worm", "Cam"],
      format: "short",
      sort: "views",
      dir: "asc",
      view: "grid",
      open: "DkmLCIVo-1Y",
    };
    const parsed = parseCatalogState(serializeCatalogState(active));
    assert.deepEqual(parsed, active);
    assert.equal(parseCatalogState("?cat=Cam&cat=Cam").categories.length, 1);
  });
});
