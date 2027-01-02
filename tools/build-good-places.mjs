// Writes data/good-places.js: a short line on every Australian place, so good-today.html can suggest them without loading all the guides.
// Run it after adding, moving or rewriting a place: node tools/build-good-places.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const read = (...files) => {
  const context = { window: {}, URLSearchParams, location: { search: "" } };
  for (const file of files) vm.runInNewContext(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8"), context);
  return context.window;
};
const { STATES, POPULAR } = read("states.js", "popular.js");
const rows = Object.entries(STATES).filter(([, s]) => !s.abroad).flatMap(([state]) => {
  const folder = state === "vic" ? "" : `${state}/`;
  return read(`${folder}places.js`).SITE.dayTrips.map((t) => ({
    id: t.id, name: t.name, area: t.area, state, lat: t.lat, lon: t.lon, tags: t.tags, see: t.summary, wet: t.wetDay, hot: t.hotDay,
    top: POPULAR[state]?.includes(t.id) || undefined, off: t.offSeason?.months, boat: t.byBoat || t.byAir || undefined, know: t.headsUp,
    photo: t.photo && { alt: t.photo.alt, rendered: t.photo.rendered },
  }));
});
writeFileSync(new URL("../data/good-places.js", import.meta.url), `// Every Australian place in short, for good-today.html. Made by tools/build-good-places.mjs, so don't edit it by hand.
// wet and hot: what the guide says to do on such a day. top: one of the best known. off: months to skip. boat: a ferry or flight away. know: closures and warnings.
window.GOOD_PLACES = [
${rows.map((row) => `  ${JSON.stringify(row)},\n`).join("")}];
`);
console.log(rows.length, "places");
