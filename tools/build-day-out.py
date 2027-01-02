"""Writes data/day-out.js: a swim, a lunch stop and a lookout near each bushwalk and bike ride, for "Make a day of it".

Swims are only beaches and ocean pools on beaches.html that are usually patrolled, or rated 4 or less for hazards. Lunch is the
closest guide that says where to eat. Lookouts are named ones in OpenStreetMap. Each must be a real drive from the start, with a
road within a short walk of it, so nothing is across the water or a day's hike away. Run it after adding a walk, ride, beach or place:
  pip install numpy pyarrow scipy shapely
  python3 tools/build-day-out.py infrastructure.pkl seg
infrastructure.pkl is the pickle of OpenStreetMap features that build-beach-facts.py uses, and seg the folder of road shapes that
build-rides.py downloads.
"""
import json, math, pathlib, pickle, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import pyarrow.dataset as ds
import shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra

ROOT = pathlib.Path(__file__).resolve().parent.parent
SWIM, LUNCH, LOOKOUT = 40, 35, 20  # km by road, from the start
ROADS = ["motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street", "service"]  # not 4WD tracks
OVER = 1.6  # a lookout this close (km) is on the walk itself, or as good as

LOAD = """
const vm = require("vm"), fs = require("fs"), root = process.argv[1];
const read = (...files) => { const c = { window: {}, URLSearchParams, location: { search: "" } }; for (const f of files) vm.runInNewContext(fs.readFileSync(`${root}/data/${f}`, "utf8"), c); return c.window; };
const { STATES, BEACHES, WALKS, RIDES } = read("states.js", "beaches.js", "walks.js", "rides.js");
const places = Object.keys(STATES).flatMap((state) => read(`${state === "vic" ? "" : `${state}/`}places.js`).SITE.dayTrips.filter((p) => p.eat).map((p) => ({ id: p.id, name: p.name, lat: p.lat, lon: p.lon, eat: p.eat, state })));
console.log(JSON.stringify({ beaches: BEACHES.list, walks: WALKS, rides: RIDES, places }));
"""


def km(a, b):
    return math.hypot(a["lat"] - b["lat"], (a["lon"] - b["lon"]) * math.cos(math.radians(a["lat"]))) * 111.195


class Drive:
    """Kilometres by road from one start to anything near it. One way streets and gates are ignored."""
    def __init__(self, item):
        self.item, y, x = item, 0.4, 0.4 / math.cos(math.radians(item["lat"]))
        f = lambda name: ds.field("bbox", name)
        near = (f("xmin") < item["lon"] + x) & (f("xmax") > item["lon"] - x) & (f("ymin") < item["lat"] + y) & (f("ymax") > item["lat"] - y)
        lines = shapely.from_wkb(ds.dataset(sys.argv[2]).to_table(columns=["geometry"], filter=near & ds.field("class").isin(ROADS))["geometry"].to_numpy(zero_copy_only=False))
        self.km = None
        if not len(lines): return
        xy, line = shapely.get_coordinates(lines, return_index=True)
        self.xy, at = np.unique(np.round(xy, 6), axis=0, return_inverse=True)
        at = at.ravel()
        step = line[1:] == line[:-1]
        a, b = at[:-1][step], at[1:][step]
        self.scale = np.array([math.cos(math.radians(item["lat"])), 1]) * 111.195
        # a hair over zero, because a zero means "no road" to scipy. Roads listed twice count once.
        long = np.maximum(np.hypot(*((self.xy[a] - self.xy[b]) * self.scale).T), 1e-6)
        pairs, first = np.unique(np.stack([np.minimum(a, b), np.maximum(a, b)]), axis=1, return_index=True)
        graph = coo_matrix((long[first], pairs), shape=(len(self.xy),) * 2).tocsr()
        _, part = connected_components(graph, directed=False)
        self.joined = np.bincount(part)[part] > 150  # leaves out stray driveways and jetties
        start = self.road(item, 3)
        if start is not None: self.km = dijkstra(graph, directed=False, indices=start, limit=45)

    def road(self, place, most):
        """The closest bit of road, if it's within so many km."""
        away = np.hypot(*((self.xy - [place["lon"], place["lat"]]) * self.scale).T)
        away[~self.joined] = np.inf
        i = int(away.argmin())
        return i if away[i] <= most else None

    def nearest(self, things, most, least=0, walk=1):
        """The thing with the shortest drive: (km, thing). walk: how far it can be from a road."""
        if self.km is None: return None
        best = None
        for d, t in sorted(((km(self.item, t), t) for t in things if abs(t["lat"] - self.item["lat"]) < 0.4), key=lambda x: x[0]):
            if d > (best[0] if best else most): break
            if d < least or (i := self.road(t, walk)) is None: continue
            if max(d, self.km[i]) <= (best[0] if best else most): best = (float(max(d, self.km[i])), t)
        return best


def day(job):
    kind, item, swims, places, views = job
    near, out = Drive(item), {}
    if s := near.nearest(swims, SWIM): out["swim"] = [s[1]["id"], s[1]["name"], round(s[0]), s[1]["state"], 1 if s[1].get("stingers") else 0]
    if p := near.nearest([p for p in places if p["id"] == item.get("guide")], LUNCH, walk=5) or near.nearest(places, LUNCH, walk=5): out["lunch"] = [p[1]["id"], p[1]["state"], p[1]["name"], p[1]["eat"], round(p[0])]
    words = f'{item["name"]} {item.get("see", "")}'.lower()
    if v := near.nearest([v for v in views if v["name"].lower() not in words], LOOKOUT, OVER if kind == "walk" else 0, 0.4):
        out["lookout"] = [v[1]["name"], v[1]["lat"], v[1]["lon"], round(v[0])]
    return f"{kind}-{item['id']}", out


def main():
    data = json.loads(subprocess.check_output(["node", "-e", LOAD, str(ROOT)]))
    swims = [b for b in data["beaches"] if not b.get("noSwim") and (b.get("pool") or b.get("usual") or (b.get("hazard") or 9) <= 4)]
    views = [{"lat": lat, "lon": lon, "name": re.sub(r"\blookout\b", "Lookout", name.replace("MIne", "Mine"), flags=re.I).strip()} for lat, lon, kind, _, name, tags in pickle.load(open(sys.argv[1], "rb"))
             if kind == "viewpoint" and name and re.search(r"lookout|viewpoint", name, re.I) and len(name) < 45
             and name.strip().lower() not in ("lookout", "viewpoint", "the lookout", "scenic lookout", "lookout point") and (tags or {}).get("access") not in ("private", "no")]
    jobs = [(kind, item, swims, data["places"], views) for kind, items in (("walk", data["walks"]), ("ride", data["rides"])) for item in items]
    with ProcessPoolExecutor(4) as pool: found = [x for x in pool.map(day, jobs, chunksize=4) if x[1]]
    rows = [f"  {json.dumps(i)}: {json.dumps(d, ensure_ascii=False)},\n" for i, d in found]
    count = {part: sum(part in d for _, d in found) for part in ("swim", "lunch", "lookout")}
    (ROOT / "data/day-out.js").write_text("// What's near each walk and ride. Made by tools/build-day-out.py, so don't edit it by hand. Lookouts (c) OpenStreetMap contributors, ODbL.\n"
        "// swim: [beach, name, km, state, 1 for stingers]. lunch: [guide, state, name, where to eat, km]. lookout: [name, lat, lon, km]. km is by road from the start.\nwindow.DAY_OUT = {\n" + "".join(rows) + "};\n")
    print(len(rows), "of", len(data["walks"]) + len(data["rides"]), count)


if __name__ == "__main__":
    main()
