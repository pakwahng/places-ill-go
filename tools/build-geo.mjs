// Rebuilds assets/geo.js (the coast under the Victoria map), assets/world.js (the overseas map) and assets/d3-geo.js (map projections).
// Only needed if home moves to another country. Usage:
//   npm install --no-save d3-geo topojson-client topojson-server topojson-simplify world-atlas esbuild
//   node tools/build-geo.mjs 036      (036 = Australia, ISO 3166-1 numeric)
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { feature } from "topojson-client";
import { topology } from "topojson-server";
import { presimplify, simplify, sphericalTriangleArea } from "topojson-simplify";

const require = createRequire(import.meta.url);
const atlas = (name) => JSON.parse(readFileSync(require.resolve(`world-atlas/${name}.json`)));
const countryId = process.argv[2] ?? "036";
const out = new URL("../assets/", import.meta.url).pathname;

// Smaller minimum area keeps more coastline detail (steradians).
function outline(geojson, minArea, decimals) {
  const topo = simplify(presimplify(topology({ land: geojson }), sphericalTriangleArea), minArea);
  const round = (c) => (typeof c[0] === "number" ? c.map((n) => +n.toFixed(decimals)) : c.map(round));
  const polygons = [];
  for (const f of feature(topo, topo.objects.land).features ?? [feature(topo, topo.objects.land)]) {
    const g = f.geometry;
    if (!g) continue;
    for (const p of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
      // Drop islets that simplified down to nothing.
      if (new Set(p[0].map(String)).size > 3) polygons.push(round(p));
    }
  }
  return { type: "MultiPolygon", coordinates: polygons };
}

const world = atlas("land-50m");
const detail = atlas("countries-10m");
const country = detail.objects.countries.geometries.find((g) => g.id === countryId);
if (!country) throw new Error(`No country with id ${countryId}`);

// Keeps only the part of an outline inside a box, one side at a time.
const COAST_BOX = [136, -45, 154, -30]; // west, south, east, north
function clip(ring) {
  const [w, s, e, n] = COAST_BOX;
  for (const [axis, limit, keep] of [[0, w, 1], [0, e, -1], [1, s, 1], [1, n, -1]]) {
    const inside = (p) => (p[axis] - limit) * keep >= 0;
    ring = ring.flatMap((p, i) => {
      const before = ring.at(i - 1);
      if (inside(p) === inside(before)) return inside(p) ? [p] : [];
      const t = (limit - before[axis]) / (p[axis] - before[axis]);
      const edge = before.map((v, k) => +(v + (p[k] - v) * t).toFixed(3));
      return inside(p) ? [edge, p] : [edge];
    });
  }
  return ring;
}
const coast = outline(feature(detail, country), 2e-9, 3);
coast.coordinates = coast.coordinates.map((polygon) => polygon.map(clip).filter((r) => r.length > 2)).filter((p) => p.length);

const save = (file, name, shape) => writeFileSync(`${out}${file}`, `// Natural Earth outlines (public domain). Built by tools/build-geo.mjs.\nwindow.${name}=${JSON.stringify(shape)};\n`);
save("world.js", "WORLD", outline(feature(world, world.objects.land), 3e-6, 2));
save("geo.js", "COAST", coast);

await build({
  stdin: {
    contents: 'export { geoNaturalEarth1, geoMercator, geoPath, geoDistance, geoGraticule10 } from "d3-geo";',
    resolveDir: process.cwd(),
  },
  bundle: true, minify: true, format: "iife", globalName: "d3geo",
  banner: { js: "/* d3-geo, copyright 2010-2026 Mike Bostock, ISC licence. Built by tools/build-geo.mjs. */" },
  outfile: `${out}d3-geo.js`,
});
