import { readFile } from "node:fs/promises";

const path = new URL("../data/mechanisms.json", import.meta.url);
const raw = await readFile(path, "utf8");
const data = JSON.parse(raw);

if (!Array.isArray(data)) {
  console.error("data/mechanisms.json must be an array");
  process.exit(1);
}

const problems = [];
const ids = new Set();

function validDate(iso) {
  if (typeof iso !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

for (let index = 0; index < data.length; index += 1) {
  const item = data[index];
  const where = `row ${index + 1} (${item && item.id ? item.id : "no id"})`;
  const fail = (message) => problems.push(`${where}: ${message}`);
  if (!item || typeof item !== "object") {
    fail("not an object");
    continue;
  }
  if (typeof item.id !== "string" || item.id.length === 0) fail("id must be a non-empty string");
  else if (ids.has(item.id)) fail("duplicate id");
  else ids.add(item.id);
  if (typeof item.title !== "string" || item.title.trim().length === 0) fail("title must be a non-empty string");
  if (typeof item.url !== "string" || !item.url.includes(item.id ?? "")) fail("url must include the YouTube id");
  if (typeof item.thumbnail !== "string" || !item.thumbnail.startsWith("https://i.ytimg.com/vi/")) {
    fail("thumbnail must be an i.ytimg.com URL");
  }
  if (!validDate(item.upload_date)) fail("upload_date must be YYYY-MM-DD");
  if (typeof item.duration_s !== "number" || !Number.isFinite(item.duration_s) || item.duration_s < 0) {
    fail("duration_s must be a non-negative number");
  }
  if (typeof item.views !== "number" || !Number.isFinite(item.views) || item.views < 0) {
    fail("views must be a non-negative number");
  }
  if (typeof item.category !== "string" || item.category.trim().length === 0) fail("category must be a non-empty string");
  if (typeof item.is_short !== "boolean") fail("is_short must be a boolean");
  if (!Array.isArray(item.playlists) || item.playlists.some((entry) => typeof entry !== "string")) {
    fail("playlists must be an array of strings");
  }
  if (item.gif !== undefined && (typeof item.gif !== "string" || item.gif.trim().length === 0)) {
    fail("gif, when present, must be a non-empty string");
  }
  if (item.uses !== undefined && (typeof item.uses !== "string" || item.uses.trim().length === 0)) {
    fail("uses, when present, must be a non-empty string");
  }
}

if (problems.length > 0) {
  console.error(`Catalog validation failed with ${problems.length} problem(s):`);
  for (const problem of problems.slice(0, 30)) console.error(`- ${problem}`);
  process.exit(1);
}

let shorts = 0;
const categories = new Set();
for (const item of data) {
  if (item.is_short) shorts += 1;
  categories.add(item.category);
}

console.log(
  `OK ${data.length} mechanisms (${data.length - shorts} videos, ${shorts} shorts, ${categories.size} categories)`,
);
