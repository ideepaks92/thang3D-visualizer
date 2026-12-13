import { CHANNEL_HANDLE, CHANNEL_NAME, CHANNEL_URL } from "../constants";
import { formatCount, formatYearSpan } from "../lib/format";
import type { CatalogStats } from "../types";
import { IconMark } from "./Icons";

type HeaderProps = {
  stats: CatalogStats | null;
};

export function Header({ stats }: HeaderProps) {
  return (
    <header className="hdr">
      <div className="hdr-main">
        <a className="mark" href={CHANNEL_URL} target="_blank" rel="noreferrer">
          <IconMark />
          <span className="sr">{CHANNEL_NAME} on YouTube</span>
        </a>
        <div>
          <p className="kicker">
            Fan index
            <span aria-hidden="true"> · </span>
            <a href={CHANNEL_URL} target="_blank" rel="noreferrer">
              @{CHANNEL_HANDLE}
            </a>
          </p>
          <h1>
            Mechanism <em>Index</em>
          </h1>
          <p className="lede">
            Every public mechanism animation by <a href={CHANNEL_URL} target="_blank" rel="noreferrer">{CHANNEL_NAME}</a>
            , indexed for reference. The films stay on YouTube.
          </p>
        </div>
      </div>
      <dl className="stats">
        <div>
          <dt>Mechanisms</dt>
          <dd>{stats ? formatCount(stats.total) : "–"}</dd>
        </div>
        <div>
          <dt>Videos</dt>
          <dd>{stats ? formatCount(stats.videos) : "–"}</dd>
        </div>
        <div>
          <dt>Shorts</dt>
          <dd>{stats ? formatCount(stats.shorts) : "–"}</dd>
        </div>
        <div>
          <dt>Years</dt>
          <dd>{stats ? formatYearSpan(stats.from, stats.to) : "–"}</dd>
        </div>
      </dl>
    </header>
  );
}
