import { resolveMediaSrc } from "./media";

export function mediaSrc(src: string | undefined): string | undefined {
  return resolveMediaSrc(src, import.meta.env.BASE_URL);
}
