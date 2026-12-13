import type { Mechanism } from "./types";

export async function loadCatalog(): Promise<Mechanism[]> {
  const module = await import("../data/mechanisms.json");
  const data: unknown = module.default;
  if (!Array.isArray(data)) throw new Error("Catalog file is not a list");
  return data as Mechanism[];
}
