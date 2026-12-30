// Rebuilds data/search.js, which lets the search box find places in every state and country, not only the open one.
// Run it after adding, renaming or moving a place: node tools/build-search.mjs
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
  const things = (t) => (t.things ?? STORIES[t.id]?.stops ?? []).map(([name]) => name).join(". ");
  const rank = (id) => { const i = (POPULAR[state] ?? []).indexOf(id); return i < 0 ? 99 : i; };
  // Best known first. Each row: id, name, area, summary, things to see, then 1 for a photo or the name of a drawing.
  const rows = [...dayTrips].sort((a, b) => rank(a.id) - rank(b.id))
    .map((t) => [t.id, t.name, t.area, t.summary, things(t), t.photo ? 1 : t.drawing ?? ""]);
  return `  ${state}: [\n${rows.map((row) => `    ${JSON.stringify(row)},`).join("\n")}\n  ],`;
});
writeFileSync(new URL("../data/search.js", import.meta.url), `// Made by tools/build-search.mjs, so don't edit it by hand.\nwindow.SEARCH = {\n${lines.join("\n")}\n};\n`);
