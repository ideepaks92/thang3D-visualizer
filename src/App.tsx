import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryBar } from "./components/CategoryBar";
import { Header } from "./components/Header";
import { Preview } from "./components/Preview";
import type { PreviewModel } from "./components/Preview";
import { Results } from "./components/Results";
import { Toolbar } from "./components/Toolbar";
import { CHANNEL_NAME, CHANNEL_URL, OWNER_NAME, OWNER_URL } from "./constants";
import { catalogStats, categoriesInOrder, filtersActive, indexMechanisms, queryCatalog, toggleCategory } from "./lib/catalog";
import { formatCount } from "./lib/format";
import { loadCatalog } from "./loadCatalog";
import type { CatalogState, FormatFilter, IndexedMechanism, Mechanism, SortDir, SortKey, ViewMode } from "./types";
import { useCatalogUrl } from "./useCatalogUrl";

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable;
}

export function App() {
  const [state, setState] = useCatalogUrl();
  const [raw, setRaw] = useState<Mechanism[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    loadCatalog()
      .then((items) => {
        if (!cancelled) setRaw(items);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : "The catalog file could not be read.");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const indexed = useMemo(() => (raw ? indexMechanisms(raw) : null), [raw]);
  const stats = useMemo(() => (indexed ? catalogStats(indexed) : null), [indexed]);
  const categoryOrder = useMemo(() => (indexed ? categoriesInOrder(indexed) : []), [indexed]);
  const result = useMemo(() => (indexed ? queryCatalog(indexed, state) : null), [indexed, state]);
  const byId = useMemo(() => new Map((indexed ?? []).map((item) => [item.id, item])), [indexed]);

  useEffect(() => {
    const count = stats ? formatCount(stats.total) : null;
    document.title = count ? `Mechanism Index — ${count} mechanisms` : "Mechanism Index — Nguyen Duc Thang";
  }, [stats]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !isEditable(event.target)) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
      if (event.key === "Escape") {
        setState((current) => {
          if (current.open) return { ...current, open: null };
          if (document.activeElement === searchRef.current && current.q) return { ...current, q: "" };
          return current;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setState]);

  useEffect(() => {
    if (state.open) return;
    const opener = openerRef.current;
    openerRef.current = null;
    opener?.focus();
  }, [state.open]);

  const patch = (partial: Partial<CatalogState>) => {
    setState((current) => ({ ...current, ...partial }));
  };

  const openMechanism = (id: string) => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setState((current) => ({ ...current, open: current.open === id ? null : id }));
  };

  const chipCategories = useMemo(() => {
    const extras = state.categories.filter((name) => !categoryOrder.includes(name));
    return [...categoryOrder, ...extras];
  }, [categoryOrder, state.categories]);

  const categoryTotal = useMemo(() => {
    if (!result) return 0;
    let total = 0;
    for (const count of result.categoryCounts.values()) total += count;
    return total;
  }, [result]);

  const preview = previewModel(state.open, indexed !== null, byId);
  const resetKey = `${state.q}\0${state.format}\0${state.sort}\0${state.dir}\0${state.view}\0${state.categories.join("\0")}`;
  const showFilters = filtersActive(state);

  return (
    <div className="sheet">
      <Header stats={stats} />
      <div className="catalog">
        <Toolbar
          state={state}
          videoCount={result?.videoCount ?? 0}
          shortCount={result?.shortCount ?? 0}
          countsReady={result !== null}
          searchRef={searchRef}
          onQuery={(q) => patch({ q })}
          onFormat={(format: FormatFilter) => patch({ format })}
          onSort={(sort: SortKey, dir: SortDir) => patch({ sort, dir })}
          onView={(view: ViewMode) => patch({ view })}
        />
        <CategoryBar
          categories={chipCategories}
          selected={state.categories}
          counts={result?.categoryCounts ?? new Map()}
          total={categoryTotal}
          ready={result !== null}
          onToggle={(category) => {
            setState((current) => ({
              ...current,
              categories: toggleCategory(current.categories, category, categoryOrder),
            }));
          }}
          onClear={() => patch({ categories: [] })}
        />
        <div className="meta-bar">
          <p className="status" aria-live="polite">
            {result ? (
              <>
                Showing <strong id="result-count">{formatCount(result.matched.length)}</strong> of {formatCount(stats?.total ?? result.matched.length)}
              </>
            ) : error ? (
              "Catalog unavailable"
            ) : (
              "Loading the catalog…"
            )}
          </p>
          {showFilters ? (
            <button type="button" className="text-btn" onClick={() => patch({ q: "", categories: [], format: "all" })}>
              Clear filters
            </button>
          ) : null}
        </div>
        <div className="workspace">
          {error ? (
            <div className="empty">
              <p>The catalog could not be loaded.</p>
              <p className="empty-detail">{error}</p>
              <button type="button" className="solid-btn" onClick={() => setAttempt((value) => value + 1)}>
                Try again
              </button>
            </div>
          ) : (
            <Results
              matched={result?.matched ?? []}
              loading={result === null}
              view={state.view}
              sort={state.sort}
              dir={state.dir}
              openId={state.open}
              resetKey={resetKey}
              onOpen={openMechanism}
              onSort={(sort, dir) => patch({ sort, dir })}
              onClear={() => patch({ q: "", categories: [], format: "all" })}
            />
          )}
          {state.open && preview ? (
            <>
              <button type="button" className="backdrop" aria-label="Close preview" onClick={() => patch({ open: null })} />
              <Preview model={preview} onClose={() => patch({ open: null })} />
            </>
          ) : null}
        </div>
      </div>
      <footer className="foot">
        <p>
          Fan-made index by <a href={OWNER_URL}>{OWNER_NAME}</a> ({OWNER_URL.replace("https://", "")}). Animations by{" "}
          <a href={CHANNEL_URL}>{CHANNEL_NAME}</a>. Videos play on YouTube; this site does not rehost them.
        </p>
      </footer>
    </div>
  );
}

function previewModel(openId: string | null, ready: boolean, byId: Map<string, IndexedMechanism>): PreviewModel | null {
  if (!openId) return null;
  if (!ready) return { phase: "loading" };
  const mechanism = byId.get(openId);
  if (!mechanism) return { phase: "missing" };
  return { phase: "ready", mechanism };
}
