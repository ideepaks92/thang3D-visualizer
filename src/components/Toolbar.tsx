import type { RefObject } from "react";
import { formatCount } from "../lib/format";
import type { CatalogState, FormatFilter, SortDir, SortKey, ViewMode } from "../types";
import { IconGrid, IconSearch, IconTable } from "./Icons";

type ToolbarProps = {
  state: CatalogState;
  videoCount: number;
  shortCount: number;
  countsReady: boolean;
  searchRef: RefObject<HTMLInputElement | null>;
  onQuery: (query: string) => void;
  onFormat: (format: FormatFilter) => void;
  onSort: (sort: SortKey, dir: SortDir) => void;
  onView: (view: ViewMode) => void;
};

const SORTS: { sort: SortKey; dir: SortDir; label: string }[] = [
  { sort: "date", dir: "desc", label: "Newest" },
  { sort: "date", dir: "asc", label: "Oldest" },
  { sort: "views", dir: "desc", label: "Most viewed" },
  { sort: "views", dir: "asc", label: "Least viewed" },
  { sort: "title", dir: "asc", label: "Title A–Z" },
  { sort: "title", dir: "desc", label: "Title Z–A" },
];

function sortValue(sort: SortKey, dir: SortDir): string {
  return `${sort}:${dir}`;
}

export function Toolbar({
  state,
  videoCount,
  shortCount,
  countsReady,
  searchRef,
  onQuery,
  onFormat,
  onSort,
  onView,
}: ToolbarProps) {
  const allCount = videoCount + shortCount;
  return (
    <div className="toolbar">
      <div className="search" role="search">
        <IconSearch />
        <input
          ref={searchRef}
          id="search"
          type="search"
          value={state.q}
          placeholder="Search titles, categories, playlists"
          aria-label="Search mechanisms"
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => onQuery(event.target.value)}
        />
        {state.q ? (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => onQuery("")}>
            Clear
          </button>
        ) : (
          <kbd className="kbd">/</kbd>
        )}
      </div>
      <label className="sort">
        <span className="sr">Sort</span>
        <select
          value={sortValue(state.sort, state.dir)}
          aria-label="Sort"
          onChange={(event) => {
            const [sort, dir] = event.target.value.split(":");
            if ((sort === "date" || sort === "views" || sort === "title") && (dir === "asc" || dir === "desc")) {
              onSort(sort, dir);
            }
          }}
        >
          {SORTS.map((option) => (
            <option key={sortValue(option.sort, option.dir)} value={sortValue(option.sort, option.dir)}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className="segment" role="group" aria-label="Layout">
        <button type="button" aria-pressed={state.view === "table"} aria-label="Table view" onClick={() => onView("table")}>
          <IconTable />
        </button>
        <button type="button" aria-pressed={state.view === "grid"} aria-label="Grid view" onClick={() => onView("grid")}>
          <IconGrid />
        </button>
      </div>
      <div className="segment" role="group" aria-label="Video or Short">
        <button type="button" aria-pressed={state.format === "all"} onClick={() => onFormat("all")}>
          All
          {countsReady ? <span className="seg-n">{formatCount(allCount)}</span> : null}
        </button>
        <button type="button" aria-pressed={state.format === "video"} onClick={() => onFormat("video")}>
          Video
          {countsReady ? <span className="seg-n">{formatCount(videoCount)}</span> : null}
        </button>
        <button type="button" aria-pressed={state.format === "short"} onClick={() => onFormat("short")}>
          Short
          {countsReady ? <span className="seg-n">{formatCount(shortCount)}</span> : null}
        </button>
      </div>
    </div>
  );
}
