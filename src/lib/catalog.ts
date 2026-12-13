import type {
  CatalogQuery,
  CatalogState,
  CatalogStats,
  FormatFilter,
  IndexedMechanism,
  Mechanism,
  SortDir,
  SortKey,
} from "../types";

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[-/]+/g, " ")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanOptional(value: string | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function indexMechanisms(items: readonly Mechanism[]): IndexedMechanism[] {
  return items.map((item) => {
    const uses = cleanOptional(item.uses);
    const gif = cleanOptional(item.gif);
    const playlists = Array.isArray(item.playlists)
      ? item.playlists.filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)
      : [];
    const haystack = normalizeSearchText([item.title, item.category, ...playlists, item.id, uses ?? ""].join(" "));
    return {
      ...item,
      playlists,
      gif,
      uses,
      haystack,
    };
  });
}

function matchesFormat(isShort: boolean, format: FormatFilter): boolean {
  switch (format) {
    case "all":
      return true;
    case "short":
      return isShort;
    case "video":
      return !isShort;
    default: {
      const exhaustive: never = format;
      return exhaustive;
    }
  }
}

function compareMechanisms(a: IndexedMechanism, b: IndexedMechanism, sort: SortKey, dir: SortDir): number {
  let primary = 0;
  switch (sort) {
    case "date":
      primary = a.upload_date.localeCompare(b.upload_date);
      break;
    case "views":
      primary = a.views - b.views;
      break;
    case "title":
      primary = a.title.localeCompare(b.title, "en", { sensitivity: "base" });
      break;
    default: {
      const exhaustive: never = sort;
      return exhaustive;
    }
  }
  if (dir === "desc") primary = -primary;
  if (primary !== 0) return primary;
  const title = a.title.localeCompare(b.title, "en", { sensitivity: "base" });
  if (title !== 0) return title;
  return a.id.localeCompare(b.id);
}

function searchTokens(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized.split(" ");
}

export function queryCatalog(items: readonly IndexedMechanism[], state: CatalogState): CatalogQuery {
  const tokens = searchTokens(state.q);
  const selected = new Set(state.categories);
  const categoryCounts = new Map<string, number>();
  let videoCount = 0;
  let shortCount = 0;
  const matched: IndexedMechanism[] = [];

  for (const item of items) {
    if (tokens.some((token) => !item.haystack.includes(token))) continue;
    const categorySelected = selected.size === 0 || selected.has(item.category);
    const formatSelected = matchesFormat(item.is_short, state.format);
    if (formatSelected) {
      categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);
    }
    if (categorySelected) {
      if (item.is_short) shortCount += 1;
      else videoCount += 1;
    }
    if (formatSelected && categorySelected) matched.push(item);
  }

  matched.sort((a, b) => compareMechanisms(a, b, state.sort, state.dir));
  return { matched, categoryCounts, videoCount, shortCount };
}

export function categoriesInOrder(items: readonly IndexedMechanism[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => {
      if (a[0] === "Other") return 1;
      if (b[0] === "Other") return -1;
      return b[1] - a[1] || a[0].localeCompare(b[0]);
    })
    .map(([name]) => name);
}

export function toggleCategory(current: readonly string[], category: string, order: readonly string[]): string[] {
  const selected = new Set(current);
  if (selected.has(category)) selected.delete(category);
  else selected.add(category);
  const inOrder = order.filter((name) => selected.has(name));
  const extras = [...selected].filter((name) => !order.includes(name));
  return [...inOrder, ...extras];
}

export function catalogStats(items: readonly IndexedMechanism[]): CatalogStats {
  let videos = 0;
  let shorts = 0;
  let from = items[0]?.upload_date ?? "";
  let to = from;
  for (const item of items) {
    if (item.is_short) shorts += 1;
    else videos += 1;
    if (item.upload_date < from) from = item.upload_date;
    if (item.upload_date > to) to = item.upload_date;
  }
  return { total: items.length, videos, shorts, from, to };
}

export function filtersActive(state: CatalogState): boolean {
  return state.q.trim().length > 0 || state.categories.length > 0 || state.format !== "all";
}
