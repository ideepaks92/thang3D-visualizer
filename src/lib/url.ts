import type { CatalogState, FormatFilter, SortDir, SortKey, ViewMode } from "../types";

export const INITIAL_CATALOG_STATE: CatalogState = {
  q: "",
  categories: [],
  format: "all",
  sort: "date",
  dir: "desc",
  view: "table",
  open: null,
};

function parseFormat(value: string | null): FormatFilter {
  switch (value) {
    case "all":
    case "video":
    case "short":
      return value;
    default:
      return "all";
  }
}

function parseSort(value: string | null): SortKey {
  switch (value) {
    case "date":
    case "views":
    case "title":
      return value;
    default:
      return "date";
  }
}

function parseDir(value: string | null): SortDir {
  switch (value) {
    case "asc":
    case "desc":
      return value;
    default:
      return "desc";
  }
}

function parseView(value: string | null): ViewMode {
  switch (value) {
    case "table":
    case "grid":
      return value;
    default:
      return "table";
  }
}

export function parseCatalogState(search: string): CatalogState {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const categories: string[] = [];
  const seen = new Set<string>();
  for (const category of params.getAll("cat")) {
    if (!category || seen.has(category)) continue;
    seen.add(category);
    categories.push(category);
  }
  const open = params.get("open");
  return {
    q: params.get("q") ?? "",
    categories,
    format: parseFormat(params.get("format")),
    sort: parseSort(params.get("sort")),
    dir: parseDir(params.get("dir")),
    view: parseView(params.get("view")),
    open: open && open.length > 0 ? open : null,
  };
}

export function serializeCatalogState(state: CatalogState): string {
  const params = new URLSearchParams();
  if (state.q.trim()) params.set("q", state.q);
  for (const category of state.categories) params.append("cat", category);
  if (state.format !== "all") params.set("format", state.format);
  if (state.sort !== "date") params.set("sort", state.sort);
  if (state.dir !== "desc") params.set("dir", state.dir);
  if (state.view !== "table") params.set("view", state.view);
  if (state.open) params.set("open", state.open);
  const text = params.toString();
  return text ? `?${text}` : "";
}
