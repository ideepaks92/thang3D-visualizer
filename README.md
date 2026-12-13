# Mechanism Index

A fan-made, searchable index of the mechanism animations published by **Nguyen Duc Thang** on the YouTube channel [thang010146](https://www.youtube.com/@thang010146).

The site is a reference catalog: every row links to the original video and can open an inline YouTube preview. It does not copy or rehost the films. Thumbnails are loaded from `i.ytimg.com`.

Built by [Deepak](https://meche.ai) (meche.ai).

## Catalog

The committed file `data/mechanisms.json` currently holds:

- **4,106** mechanisms
- **2,227** regular videos and **1,879** Shorts
- **27** categories (keyword matches; `Other` means no keyword matched)
- Upload dates from **7 Oct 2010** through **10 Dec 2026**

The header on the site counts whatever is in that file, so the numbers above move when the data is updated.

## Run

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

```bash
npm test       # catalog logic tests and data validation
npm run build  # validate, typecheck, write dist/
npm run preview
```

The production build uses relative asset paths, so the same `dist/` folder works on GitHub Pages (`https://<user>.github.io/<repo>/`), Vercel, and Cloudflare Pages.

## Use the index

- Search is instant and matches every word across the title, category, playlist names, YouTube id, and (when present) the “where it’s used” note. Hyphens and slashes are treated as spaces, so `crank slider` finds `Crank-slider / Scotch yoke`.
- Category chips are multi-select. Counts follow the current search and Short/Video filter.
- Sort by date, views, or title from the menu or the table headers.
- Switch between table and grid. The choice is stored in the URL.
- Filters, sort, layout, and the open preview are written to the query string, so a link is shareable. Opening a preview pushes a history entry; other changes replace it.
- Press `/` to focus search and `Esc` to close the preview.
- The list is virtualized. Only the rows on screen mount thumbnails, which load with `loading="lazy"`.

## Update the data

Edit `data/mechanisms.json`. It is a JSON array. Required fields:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | YouTube video id. Unique. |
| `title` | string | |
| `url` | string | Watch URL. Must contain `id`. |
| `thumbnail` | string | `https://i.ytimg.com/vi/<id>/hqdefault.jpg` |
| `upload_date` | string | `YYYY-MM-DD` |
| `duration_s` | number | Seconds. |
| `views` | number | Snapshot at export time, not a live count. |
| `category` | string | Free text. Existing chips appear automatically. |
| `is_short` | boolean | `true` for Shorts. |
| `playlists` | string[] | Use `[]` when there are none. Names are searchable and shown in the preview. |

Optional phase-2 fields (omit them until you have the content):

| Field | Type | Notes |
| --- | --- | --- |
| `gif` | string | A looping 3D study. A path such as `gifs/<id>.gif` is resolved against the site root. Put the file in `public/gifs/`. Absolute `https://` URLs also work. |
| `uses` | string | A short note on where the mechanism shows up. |

Example with both optional fields:

```json
{
  "id": "DkmLCIVo-1Y",
  "title": "Checking coaxiality between two holes",
  "url": "https://www.youtube.com/watch?v=DkmLCIVo-1Y",
  "thumbnail": "https://i.ytimg.com/vi/DkmLCIVo-1Y/hqdefault.jpg",
  "upload_date": "2013-09-28",
  "duration_s": 17,
  "views": 80286,
  "category": "Balance / measuring / instruments",
  "is_short": true,
  "playlists": [],
  "gif": "gifs/DkmLCIVo-1Y.gif",
  "uses": "Shop-floor check of two bores on a common axis before assembly."
}
```

Check the file before building:

```bash
npm run validate
```

When `gif` is set, the row shows a small **3D** mark and the preview shows the image. When `uses` is set, the row shows one excerpt line and the preview shows the full note. If either field is absent, the preview keeps a quiet placeholder and the row stays unchanged.

## Phase 2

Not built yet, on purpose. The data model and the preview already have a place for each mechanism’s 3D visualization GIF and a short “where it’s used” explanation. Adding them is an edit to `data/mechanisms.json` plus files dropped in `public/gifs/`. No UI change is required for the first entries.

## Deploy

### GitHub Pages

The workflow in `.github/workflows/pages.yml` validates, tests, builds, and deploys `dist/` on every push to `main`.

After this lands on `main`, enable Pages once:

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. If the first deploy ran before that setting existed, open the **Actions** tab and re-run **Deploy GitHub Pages**.

The site will be at `https://ideepaks92.github.io/thang3D-visualizer/`. No secrets and no base-path edit are required. Relative URLs keep the build portable if the repository is renamed; GitHub Pages will then serve it at the new repository path.

### Vercel or Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Node 20 or newer

No framework adapter, redirect file, or environment variable is required. The app is one `index.html` plus query-string state.

## Stack

Vite, React, and TypeScript. `@tanstack/react-virtual` windows the list. Catalog search and URL state are plain functions covered by `npm test`.
