// Copies each beach's patrol hours from its Beachsafe page into data/patrols.js.
// Beachsafe shows Monday to Sunday of the current week, so run it early in the week: node tools/update-patrols.mjs
// This is optional. Without it, the page uses the usual pattern in data/beaches.js.
// Needs curl, because Beachsafe sends its full page to curl and an empty app page to Node.
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";

const root = new URL("../", import.meta.url);
globalThis.window = globalThis;
new Function(await readFile(new URL("data/beaches.js", root), "utf8"))();

// Not people watching the swimmers on this beach: jet ski crews, the radio room, the ocean baths and the beaches next door.
const SKIP = /^RWC|SurfCom|Ocean Baths|Kewarra|Clifton/i;
const FEWEST = 20; // fewer beaches with patrols than this in summer means the pages have changed

const iso = (dayMonth) => {
  const now = Date.now();
  const year = new Date(now).getUTCFullYear();
  return [year - 1, year, year + 1].map((y) => new Date(`${dayMonth} ${y} UTC`))
    .sort((a, b) => Math.abs(a - now) - Math.abs(b - now))[0].toISOString().slice(0, 10);
};
const minutes = (time) => { const [h, m] = time.split(":").map(Number); return h * 60 + m; };

function read(html) {
  const start = html.indexOf("Change day");
  if (start < 0) {
    if (html.includes("no services provided by Surf Life Saving")) return {};
    throw new Error("no patrol table");
  }
  const part = html.slice(start, html.indexOf("Information", start));
  const dates = [...part.matchAll(/<b>(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat)<\/b><br>(\d+ [A-Z][a-z]+)/g)].map((m) => iso(m[1]));
  const days = {};
  if (dates.length && dates.length !== 7) throw new Error(`${dates.length} days in the table`);
  for (const row of part.split('<h5 class="pt-2">').slice(1)) {
    const name = row.slice(0, row.indexOf("</h5>")).replace(/\s+/g, " ").trim();
    if (SKIP.test(name)) continue;
    const cells = [...row.matchAll(/<b[^>]*>([^<]*)<\/b>/g)].slice(0, 7).map((m) => m[1].trim());
    if (cells.length !== 7) throw new Error(`${cells.length} days for ${name}`);
    cells.forEach((cell, i) => {
      const hours = cell.match(/^(\d\d:\d\d)\s*-\s*(\d\d:\d\d)$/);
      if (hours) (days[dates[i]] ??= []).push([hours[1], hours[2]]);
      else if (cell !== "-") throw new Error(`can't read "${cell}" for ${name}`);
    });
  }
  // Join shifts that overlap or meet, so 10 to 1 and 1 to 6 become 10 to 6.
  for (const date of Object.keys(days)) {
    const joined = [];
    for (const [from, to] of days[date].sort()) {
      const last = joined.at(-1);
      if (last && minutes(from) <= minutes(last[1])) { if (to > last[1]) last[1] = to; } else joined.push([from, to]);
    }
    days[date] = joined;
  }
  return { dates, days };
}

const hours = {};
let week;
for (const beach of window.BEACHES.list) {
  if (!beach.beachsafe) continue; // ocean pools and Bali
  const { stdout } = await promisify(execFile)("curl", ["-sSf", "--max-time", "30", beach.beachsafe], { maxBuffer: 1e7 });
  try {
    const { dates, days } = read(stdout);
    if (dates?.length) week = [...dates].sort();
    hours[beach.id] = Object.fromEntries(Object.entries(days ?? {}).sort());
  } catch (error) { throw new Error(`${beach.id}: ${error.message}`); }
  await new Promise((resolve) => setTimeout(resolve, 300));
}
const patrolled = Object.values(hours).filter((days) => Object.keys(days).length).length;
if (!week || patrolled < FEWEST) throw new Error(`Only ${patrolled} beaches have patrols, so data/patrols.js was left alone. If the season has ended, lower FEWEST.`);

const lines = Object.entries(hours).map(([id, days]) => `    ${JSON.stringify(id)}: ${JSON.stringify(days)},`);
await writeFile(new URL("data/patrols.js", root), `// Patrol hours from Beachsafe. Written by tools/update-patrols.mjs, so run that instead of editing this.
window.PATROLS = {
  from: "${week[0]}",
  to: "${week[6]}",
  beaches: {
${lines.join("\n")}
  },
};
`);
console.log(`${week[0]} to ${week[6]}: ${patrolled} of ${window.BEACHES.list.length} beaches have patrols.`);
