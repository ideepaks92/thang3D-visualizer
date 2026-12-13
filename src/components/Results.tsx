import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { formatDuration, formatFullViews, formatViews } from "../lib/format";
import type { IndexedMechanism, SortDir, SortKey, ViewMode } from "../types";
import { IconExternal } from "./Icons";
import { Thumb } from "./Thumb";

type ResultsProps = {
  matched: readonly IndexedMechanism[];
  loading: boolean;
  view: ViewMode;
  sort: SortKey;
  dir: SortDir;
  openId: string | null;
  resetKey: string;
  onOpen: (id: string) => void;
  onSort: (sort: SortKey, dir: SortDir) => void;
  onClear: () => void;
};

function columnCount(width: number): number {
  if (width < 560) return 1;
  if (width < 840) return 2;
  if (width < 1120) return 3;
  return 4;
}

function nextDirection(current: SortKey, currentDir: SortDir, sort: SortKey): SortDir {
  if (current !== sort) {
    switch (sort) {
      case "title":
        return "asc";
      case "date":
      case "views":
        return "desc";
      default: {
        const exhaustive: never = sort;
        return exhaustive;
      }
    }
  }
  return currentDir === "asc" ? "desc" : "asc";
}

function previewLabel(mechanism: IndexedMechanism): string {
  const kind = mechanism.is_short ? "Short" : "Video";
  return `Preview ${mechanism.title}. ${mechanism.category}. ${kind}. ${mechanism.upload_date}. ${formatFullViews(mechanism.views)} views.`;
}

export function Results({ matched, loading, view, sort, dir, openId, resetKey, onOpen, onSort, onClear }: ResultsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(scrollRef);
  const columns = columnCount(width);
  const cardWidth = Math.max(160, (Math.max(width, 320) - 32 - 12 * (columns - 1)) / columns);
  const estimate = view === "table" ? 80 : Math.round((cardWidth * 9) / 16 + 108);
  const count = view === "grid" ? Math.ceil(matched.length / columns) : matched.length;

  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => estimate,
    overscan: 8,
    gap: view === "grid" ? 12 : 0,
    paddingStart: view === "grid" ? 12 : 0,
    paddingEnd: 12,
    getItemKey: (index) => {
      if (view === "table") return matched[index]?.id ?? index;
      return matched[index * columns]?.id ?? `row-${index}`;
    },
    measureElement: (element) => element.getBoundingClientRect().height,
  });

  useLayoutEffect(() => {
    virtualizer.measure();
  }, [virtualizer, estimate, view, columns, matched.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [resetKey]);

  return (
    <div className="results-pane" aria-busy={loading}>
      {view === "table" ? (
        <div className="thead">
          <div className="cols">
            <span />
            <SortHeader label="Mechanism" sortKey="title" sort={sort} dir={dir} colOpt={false} onSort={onSort} />
            <span className="col-opt">Category</span>
            <SortHeader label="Uploaded" sortKey="date" sort={sort} dir={dir} align="end" onSort={onSort} />
            <span className="col-opt num">Length</span>
            <SortHeader label="Views" sortKey="views" sort={sort} dir={dir} align="end" onSort={onSort} />
            <span className="col-opt">Kind</span>
            <span />
          </div>
        </div>
      ) : null}
      <div className="scroller" ref={scrollRef} role="list" aria-label="Mechanisms">
        {loading ? <Skeleton /> : null}
        {!loading && matched.length === 0 ? (
          <div className="empty">
            <p>No mechanisms match these filters.</p>
            <button type="button" className="solid-btn" onClick={onClear}>
              Clear filters
            </button>
          </div>
        ) : null}
        {!loading && matched.length > 0 ? (
          <div className="virtual-space" style={{ height: virtualizer.getTotalSize() }}>
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const style = {
                transform: `translateY(${virtualRow.start}px)`,
              };
              switch (view) {
                case "table": {
                  const mechanism = matched[virtualRow.index];
                  if (!mechanism) return null;
                  return (
                    <div
                      key={virtualRow.key}
                      data-index={virtualRow.index}
                      ref={virtualizer.measureElement}
                      className="virtual-row"
                      style={style}
                    >
                      <TableRow mechanism={mechanism} open={openId === mechanism.id} onOpen={onOpen} />
                    </div>
                  );
                }
                case "grid": {
                  const start = virtualRow.index * columns;
                  const slice = matched.slice(start, start + columns);
                  return (
                    <div
                      key={virtualRow.key}
                      data-index={virtualRow.index}
                      ref={virtualizer.measureElement}
                      className="virtual-row grid-row"
                      style={{ ...style, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
                    >
                      {slice.map((mechanism) => (
                        <GridCard key={mechanism.id} mechanism={mechanism} open={openId === mechanism.id} onOpen={onOpen} />
                      ))}
                    </div>
                  );
                }
                default: {
                  const exhaustive: never = view;
                  return exhaustive;
                }
              }
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function useElementWidth(ref: RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(() => (typeof window === "undefined" ? 1200 : Math.min(window.innerWidth - 48, 1400)));
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const publish = () => {
      const next = element.clientWidth;
      const gutter = element.offsetWidth - element.clientWidth;
      element.parentElement?.style.setProperty("--gutter", `${gutter}px`);
      setWidth((current) => (current === next ? current : next));
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

function SortHeader({
  label,
  sortKey,
  sort,
  dir,
  align,
  colOpt = true,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  sort: SortKey;
  dir: SortDir;
  align?: "end";
  colOpt?: boolean;
  onSort: (sort: SortKey, dir: SortDir) => void;
}) {
  const active = sort === sortKey;
  const ariaSort = active ? (dir === "asc" ? "ascending" : "descending") : "none";
  const className = [colOpt ? "col-opt" : "", align === "end" ? "num" : ""].filter(Boolean).join(" ");
  return (
    <span className={className || undefined} aria-sort={ariaSort}>
      <button
        type="button"
        className={["sort-h", align === "end" ? "align-end" : "", active ? "is-active" : ""].filter(Boolean).join(" ")}
        onClick={() => onSort(sortKey, nextDirection(sort, dir, sortKey))}
      >
        {label}
        <span className="sort-ind" aria-hidden="true">
          {active ? (dir === "asc" ? "↑" : "↓") : ""}
        </span>
      </button>
    </span>
  );
}

function TableRow({
  mechanism,
  open,
  onOpen,
}: {
  mechanism: IndexedMechanism;
  open: boolean;
  onOpen: (id: string) => void;
}) {
  return (
    <div className={open ? "row is-open" : "row"} role="listitem" data-id={mechanism.id}>
      <button type="button" className="row-hit" aria-pressed={open} aria-label={previewLabel(mechanism)} onClick={() => onOpen(mechanism.id)} />
      <div className="cols">
        <Thumb mechanism={mechanism} />
        <div className="title-block">
          <span className="title">{mechanism.title}</span>
          {mechanism.uses ? <span className="uses-row">{mechanism.uses}</span> : null}
          <span className="meta-compact">
            <span className="meta-cat">{mechanism.category}</span>
            <span>{mechanism.upload_date}</span>
            <span>{formatDuration(mechanism.duration_s)}</span>
            <span>{formatViews(mechanism.views)}</span>
            <span className={mechanism.is_short ? "kind-short" : "kind-video"}>{mechanism.is_short ? "Short" : "Video"}</span>
          </span>
        </div>
        <span className="cat col-opt">{mechanism.category}</span>
        <span className="num col-opt">{mechanism.upload_date}</span>
        <span className="num col-opt">{formatDuration(mechanism.duration_s)}</span>
        <span className="num col-opt" title={`${formatFullViews(mechanism.views)} views`}>
          {formatViews(mechanism.views)}
        </span>
        <span className={mechanism.is_short ? "kind kind-short col-opt" : "kind kind-video col-opt"}>
          {mechanism.is_short ? "Short" : "Video"}
        </span>
        <a
          className="yt"
          href={mechanism.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Watch ${mechanism.title} on YouTube`}
        >
          <IconExternal />
        </a>
      </div>
    </div>
  );
}

function GridCard({
  mechanism,
  open,
  onOpen,
}: {
  mechanism: IndexedMechanism;
  open: boolean;
  onOpen: (id: string) => void;
}) {
  return (
    <article className={open ? "card is-open" : "card"} role="listitem" data-id={mechanism.id}>
      <button type="button" className="card-hit" aria-pressed={open} aria-label={previewLabel(mechanism)} onClick={() => onOpen(mechanism.id)} />
      <div className="card-face">
        <div className="card-media">
          <Thumb mechanism={mechanism} />
        </div>
        <div className="card-body">
          <p className="card-title">{mechanism.title}</p>
          {mechanism.uses ? <span className="uses-row">{mechanism.uses}</span> : null}
          <p className="cat">{mechanism.category}</p>
          <p className="card-meta">
            <span className={mechanism.is_short ? "kind-short" : "kind-video"}>{mechanism.is_short ? "Short" : "Video"}</span>
            <span>{mechanism.upload_date}</span>
            <span>{formatDuration(mechanism.duration_s)}</span>
            <span title={`${formatFullViews(mechanism.views)} views`}>{formatViews(mechanism.views)}</span>
          </p>
        </div>
      </div>
      <a className="yt card-yt" href={mechanism.url} target="_blank" rel="noreferrer" aria-label={`Watch ${mechanism.title} on YouTube`}>
        <IconExternal />
      </a>
    </article>
  );
}

function Skeleton() {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="skeleton-row" />
      ))}
    </div>
  );
}
