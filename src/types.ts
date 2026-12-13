export type FormatFilter = "all" | "video" | "short";

export type SortKey = "date" | "views" | "title";

export type SortDir = "asc" | "desc";

export type ViewMode = "table" | "grid";

/** One mechanism animation. `gif` and `uses` are optional phase-2 fields. */
export type Mechanism = {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  upload_date: string;
  duration_s: number;
  views: number;
  category: string;
  is_short: boolean;
  playlists: string[];
  /** Site-relative path (for example `gifs/abc.gif`) or absolute URL of a 3D study. */
  gif?: string;
  /** Short note on where the mechanism is used. */
  uses?: string;
};

export type IndexedMechanism = Mechanism & {
  haystack: string;
};

export type CatalogState = {
  q: string;
  categories: string[];
  format: FormatFilter;
  sort: SortKey;
  dir: SortDir;
  view: ViewMode;
  open: string | null;
};

export type CatalogStats = {
  total: number;
  videos: number;
  shorts: number;
  from: string;
  to: string;
};

export type CatalogQuery = {
  matched: IndexedMechanism[];
  categoryCounts: Map<string, number>;
  videoCount: number;
  shortCount: number;
};
