// Writes outdoors.js for each state: its beaches, bushwalks and bike rides as stops for the trip planner.
// Run it after adding, moving or renaming any of them: node tools/build-outdoors.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const read = (...files) => {
  const context = { window: {}, URLSearchParams, location: { search: "" } };
  for (const file of files) vm.runInNewContext(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"), context);
  return context.window;
};
const { STATES, BEACHES, WALKS, RIDES } = read("data/states.js", "data/beaches.js", "data/walks.js", "data/rides.js");

const tidy = (minutes) => Math.min(480, Math.max(30, Math.round(minutes / 30) * 30));
// "2 to 3 hours" counts as 3, as the planner's times are for an easy day. Days on a track become nights.
function walkTime({ time }) {
  const most = Math.max(...time.match(/[\d.]+/g)?.map(Number) ?? [4]);
  if (/days/.test(time)) return [480, Math.min(3, Math.max(1, most - 1))];
  return [tidy(/minute/.test(time) ? most : /day/.test(time) ? 240 : most * 60), 0];
}
// A gentle 12 km/h with stops, and no more than half a day, as most people ride part of a long trail.
const rideTime = (r) => [r.noKm || r.way === "network" ? 150 : tidy(Math.max(60, Math.min(240, r.km * 5))), 0];

const items = [
  ...BEACHES.list.map((b) => ["beach", b, b.area, [150, 0], ""]),
  ...WALKS.map((w) => ["walk", w, w.park, walkTime(w), w.start]),
  ...RIDES.map((r) => ["ride", r, r.place, rideTime(r), r.start]),
];
const far = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180));
for (const state of Object.keys(STATES)) {
  const folder = `data/${state === "vic" ? "" : `${state}/`}`;
  const { SITE, DRIVES } = read(`${folder}places.js`, `${folder}drives.js`);
  const places = SITE.dayTrips.filter((t) => DRIVES.places.includes(t.id));
  const rows = items.filter(([, item]) => item.state === state).map(([kind, item, area, [stay, nights], start]) => {
    const [near] = [...places].sort((a, b) => far(item, a) - far(item, b));
    return [`${kind}-${item.id}`, item.name, area, item.lat, item.lon, stay, nights, near.id, start, item.closedUntil ?? ""];
  });
  writeFileSync(new URL(`../${folder}outdoors.js`, import.meta.url), `// Beaches, bushwalks and bike rides as trip stops. Made by tools/build-outdoors.mjs, so don't edit it by hand.
// Each row: id, name, area, lat, lon, minutes to spend, nights, the closest place, where to drive to, closed until.
window.OUTDOOR_STOPS = [
${rows.map((row) => `  ${JSON.stringify(row)},\n`).join("")}];
`);
  console.log(state, rows.length);
}
