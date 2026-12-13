import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { CatalogState } from "./types";
import { parseCatalogState, serializeCatalogState } from "./lib/url";

export function useCatalogUrl(): [CatalogState, Dispatch<SetStateAction<CatalogState>>] {
  const [state, setState] = useState(() => parseCatalogState(window.location.search));
  const skipWrite = useRef(false);
  const previousOpen = useRef(state.open);

  useEffect(() => {
    const onPop = () => {
      skipWrite.current = true;
      const next = parseCatalogState(window.location.search);
      previousOpen.current = next.open;
      setState(next);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (skipWrite.current) {
      skipWrite.current = false;
      return;
    }
    const search = serializeCatalogState(state);
    if (search === window.location.search) {
      previousOpen.current = state.open;
      return;
    }
    const url = `${window.location.pathname}${search}${window.location.hash}`;
    const openChanged = previousOpen.current !== state.open;
    if (openChanged) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
    previousOpen.current = state.open;
  }, [state]);

  return [state, setState];
}
