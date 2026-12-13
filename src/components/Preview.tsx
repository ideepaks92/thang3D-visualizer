import { useEffect, useRef, useState } from "react";
import { CHANNEL_NAME } from "../constants";
import { mediaSrc } from "../lib/assets";
import { formatDateLong, formatDuration, formatFullViews } from "../lib/format";
import type { IndexedMechanism } from "../types";
import { IconClose, IconExternal } from "./Icons";

export type PreviewModel =
  | { phase: "loading" }
  | { phase: "missing" }
  | { phase: "ready"; mechanism: IndexedMechanism };

type PreviewProps = {
  model: PreviewModel;
  onClose: () => void;
};

export function Preview({ model, onClose }: PreviewProps) {
  const [copied, setCopied] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const mechanismId = model.phase === "ready" ? model.mechanism.id : null;

  useEffect(() => {
    setCopied(false);
    bodyRef.current?.scrollTo(0, 0);
  }, [mechanismId]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const title = previewTitle(model);

  return (
    <aside className="preview" role="dialog" aria-modal="false" aria-labelledby="preview-title">
      <div className="preview-bar">
        <p className="kicker">Preview</p>
        <div className="preview-actions">
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              void navigator.clipboard.writeText(window.location.href).then(
                () => setCopied(true),
                () => setCopied(false),
              );
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
          <button type="button" className="icon-btn" aria-label="Close preview" autoFocus onClick={onClose}>
            <IconClose />
          </button>
        </div>
      </div>
      <div className="preview-body" ref={bodyRef}>
        <PreviewContent model={model} title={title} />
      </div>
    </aside>
  );
}

function previewTitle(model: PreviewModel): string {
  switch (model.phase) {
    case "loading":
      return "Loading preview";
    case "missing":
      return "Not in this catalog";
    case "ready":
      return model.mechanism.title;
    default: {
      const exhaustive: never = model;
      return exhaustive;
    }
  }
}

function PreviewContent({ model, title }: { model: PreviewModel; title: string }) {
  switch (model.phase) {
    case "loading":
      return (
        <>
          <div className="player player-loading" />
          <h2 id="preview-title">{title}</h2>
        </>
      );
    case "missing":
      return (
        <>
          <h2 id="preview-title">{title}</h2>
          <p className="missing">This link does not match a mechanism in the index.</p>
        </>
      );
    case "ready":
      return <ReadyPreview mechanism={model.mechanism} title={title} />;
    default: {
      const exhaustive: never = model;
      return exhaustive;
    }
  }
}

function ReadyPreview({ mechanism, title }: { mechanism: IndexedMechanism; title: string }) {
  const gif = mediaSrc(mechanism.gif);
  return (
    <>
      <div className={mechanism.is_short ? "player player-short" : "player"}>
        <iframe
          key={mechanism.id}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(mechanism.id)}?rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      <h2 id="preview-title">{title}</h2>
      <a className="watch" href={mechanism.url} target="_blank" rel="noreferrer">
        Watch on YouTube
        <IconExternal />
      </a>
      <dl className="facts">
        <dt>Category</dt>
        <dd>{mechanism.category}</dd>
        <dt>Uploaded</dt>
        <dd>{formatDateLong(mechanism.upload_date)}</dd>
        <dt>Length</dt>
        <dd>{formatDuration(mechanism.duration_s)}</dd>
        <dt>Views</dt>
        <dd>{formatFullViews(mechanism.views)}</dd>
        <dt>Kind</dt>
        <dd>{mechanism.is_short ? "Short" : "Video"}</dd>
        {mechanism.playlists.length > 0 ? (
          <>
            <dt>Playlist</dt>
            <dd>{mechanism.playlists.join(", ")}</dd>
          </>
        ) : null}
      </dl>
      <section>
        <h3 className="section-label">3D visualization</h3>
        {gif ? (
          <img className="gif" src={gif} alt={`3D visualization of ${mechanism.title}`} />
        ) : (
          <div className="placeholder">
            <p>3D visualization not yet added.</p>
          </div>
        )}
      </section>
      <section>
        <h3 className="section-label">Where it&apos;s used</h3>
        {mechanism.uses ? (
          <p className="uses">{mechanism.uses}</p>
        ) : (
          <p className="placeholder placeholder-text">Where it&apos;s used is not yet written.</p>
        )}
      </section>
      <p className="preview-note">Animation by {CHANNEL_NAME}. Playback is embedded from YouTube.</p>
    </>
  );
}
