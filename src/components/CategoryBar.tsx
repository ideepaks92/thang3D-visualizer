import { formatCount } from "../lib/format";

type CategoryBarProps = {
  categories: readonly string[];
  selected: readonly string[];
  counts: ReadonlyMap<string, number>;
  total: number;
  ready: boolean;
  onToggle: (category: string) => void;
  onClear: () => void;
};

export function CategoryBar({ categories, selected, counts, total, ready, onToggle, onClear }: CategoryBarProps) {
  const selectedSet = new Set(selected);
  return (
    <div className="chip-row">
      <div className="chips" role="group" aria-label="Categories">
        <button
          type="button"
          className="chip chip-all"
          aria-pressed={selected.length === 0}
          onClick={onClear}
        >
          All
          <span className="chip-n">{ready ? formatCount(total) : "–"}</span>
        </button>
        {ready
          ? categories.map((category) => {
              const count = counts.get(category) ?? 0;
              const pressed = selectedSet.has(category);
              if (count === 0 && !pressed) return null;
              return (
                <button
                  key={category}
                  type="button"
                  className="chip"
                  aria-pressed={pressed}
                  aria-label={`${category}, ${formatCount(count)}`}
                  onClick={() => onToggle(category)}
                >
                  {category}
                  <span className="chip-n">{formatCount(count)}</span>
                </button>
              );
            })
          : null}
      </div>
    </div>
  );
}
