import { useState } from "react";
import { IconPlay } from "./Icons";
import type { IndexedMechanism } from "../types";

type ThumbProps = {
  mechanism: IndexedMechanism;
};

export function Thumb({ mechanism }: ThumbProps) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="thumb">
      {failed ? (
        <span className="thumb-fallback" />
      ) : (
        <img
          src={mechanism.thumbnail}
          alt=""
          loading="lazy"
          decoding="async"
          width={480}
          height={360}
          onError={() => setFailed(true)}
        />
      )}
      <span className="play-glyph">
        <IconPlay />
      </span>
      {mechanism.gif ? <span className="badge-3d">3D</span> : null}
    </span>
  );
}
