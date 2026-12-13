/** Resolve a phase-2 GIF path against the site base. Absolute URLs pass through. */
export function resolveMediaSrc(src: string | undefined, base: string): string | undefined {
  if (typeof src !== "string") return undefined;
  const trimmed = src.trim();
  if (!trimmed) return undefined;
  if (/^(?:[a-z]+:)?\/\//i.test(trimmed) || trimmed.startsWith("data:")) return trimmed;
  const path = trimmed.replace(/^\.\//, "").replace(/^\//, "");
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}${path}`;
}
