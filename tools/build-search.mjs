// Rebuilds data/search.js, which lets the search box find places in every state and country, not only the open one,
// and the beaches, bushwalks, bike rides and Big Things. Run it after adding, renaming or moving any of them: node tools/build-search.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const read = (files) => {
  const context = { window: {}, URLSearchParams, location: { search: "" } };
  for (const file of files) vm.runInNewContext(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"), context);
  return context.window;
};
const { STATES, POPULAR } = read(["data/states.js", "data/popular.js"]);
const lines = Object.keys(STATES).map((state) => {
  const folder = `data/${state === "vic" ? "" : `${state}/`}`;
  const { SITE: { dayTrips }, STORIES } = read([`${folder}places.js`, `${folder}stories.js`]);
  const things = (t) => [...new Set([...(t.things ?? []), ...(STORIES[t.id]?.stops ?? []), ...(t.walks ?? [])].map(([name]) => name))].join(". ");
  const rank = (id) => { const i = (POPULAR[state] ?? []).indexOf(id); return i < 0 ? 99 : i; };
  // Best known first. Each row: id, name, area, summary, things to see, then 1 for a photo or the name of a drawing.
  const rows = [...dayTrips].sort((a, b) => rank(a.id) - rank(b.id))
    .map((t) => [t.id, t.name, t.area, t.summary, things(t), t.photo && !t.photo.rendered ? 1 : t.drawing ?? ""]);
  return `  ${state}: [\n${rows.map((row) => `    ${JSON.stringify(row)},`).join("\n")}\n  ],`;
});
// The beaches, bushwalks, bike rides and Big Things have pages of their own. Each row: id, name, where, state.
const { BEACHES, WALKS, RIDES, BIG_THINGS } = read(["data/beaches.js", "data/walks.js", "data/rides.js", "data/big-things.js"]);
const pages = { beaches: BEACHES.list.map((b) => [b.id, b.name, b.area, b.state]), walks: WALKS.map((w) => [w.id, w.name, w.park, w.state]), rides: RIDES.map((r) => [r.id, r.name, r.place, r.state]), "big-things": BIG_THINGS.map((b) => [b.id, b.name, b.town, b.state]) };
const extra = Object.entries(pages).map(([page, rows]) => `  "${page}": [\n${rows.map((row) => `    ${JSON.stringify(row)},`).join("\n")}\n  ],`);
writeFileSync(new URL("../data/search.js", import.meta.url), `// Made by tools/build-search.mjs, so don't edit it by hand.\nwindow.SEARCH = {\n${lines.join("\n")}\n};\nwindow.SEARCH_PAGES = {\n${extra.join("\n")}\n};\n`);
