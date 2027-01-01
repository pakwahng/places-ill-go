"""Rebuilds starts.js for every state: estimated driving minutes from each starting town to each place.

Run from the repository folder after adding a place or a starting town (needs about 8 GB of memory and 10 minutes):
    pip install pyarrow numpy scipy shapely
    python3 tools/build-starts.py [roads.parquet]

The roads are downloaded once and kept in the file named, if there is one. It uses main roads, and the short distance
from the last one to the place itself is allowed for. Times are light traffic estimates, like tools/build-drives.py.
A state's own default start keeps the drive times written in places.js.
"""
import importlib.util, json, os, subprocess, sys
import numpy as np
import pyarrow.parquet as pq
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.spatial import cKDTree

spec = importlib.util.spec_from_file_location("drives", os.path.join(os.path.dirname(__file__), "build-drives.py"))
sys.argv, argv = sys.argv[:1], sys.argv
drives = importlib.util.module_from_spec(spec)
spec.loader.exec_module(drives)

AUSTRALIA = (112.5, -44, 154, -10)
MAIN_ROADS = ("motorway", "trunk", "primary", "secondary", "tertiary")
NEAR = 180  # minutes. A place this close over a border is worth showing
MOST_OVER = 8
FIT = (.7, 1.25)  # how far a place can be adjusted to agree with places.js
ACCESS_KMH = 32  # from the last main road, measured in a straight line
# Day plans that begin or end well away from the place itself: (first stop, last stop).
HEALESVILLE = (-37.654, 145.517)
PLAN_ENDS = {"organ-pipes": (None, (-37.331, 144.595)), "mount-donna-buang": (None, (-37.753, 145.690)), "marysville": (HEALESVILLE, HEALESVILLE),
             "noojee": (None, (-38.017, 145.955)), "toolangi": (None, HEALESVILLE), "ada-tree": (None, (-37.781, 145.613)),
             "upper-yarra": ((-37.753, 145.690), None), "lake-mountain": (None, (-37.509, 145.749)), "blue-mountains": ((-33.709, 150.376), None),
             "kiama": ((-34.254, 150.974), None), "pinnacles": ((-31.010, 115.330), None), "port-arthur": ((-43.033, 147.947), None),
             "launceston": (None, (-41.320, 147.010)), "west-macdonnell": ((-23.680, 133.718), None)}


def read_site():
    script = """global.window = {}; global.location = { search: "" };
      require("./data/states.js"); require("./data/start-towns.js");
      const out = { towns: window.START_TOWNS, places: {} };
      for (const id of Object.keys(window.STATES)) {
        require(id === "vic" ? "./data/places.js" : `./data/${id}/places.js`);
        const { dayTrips, regions } = window.SITE;
        out.places[id] = dayTrips.map((t) => ({ id: t.id, name: t.name, number: t.number, area: t.area, lat: t.lat, lon: t.lon, drive: t.driveMinutes, photo: Boolean(t.photo && !t.photo.rendered), gateway: t.from ?? regions[t.region].from ?? null }));
      }
      console.log(JSON.stringify(out));"""
    return json.loads(subprocess.run(["node", "-e", script], capture_output=True, text=True, check=True).stdout)


def load_roads(path):
    if path and os.path.exists(path): return "saved", pq.read_table(path)
    for kind in set(drives.SPEEDS) - set(MAIN_ROADS): del drives.SPEEDS[kind]
    release, roads = drives.download_roads(AUSTRALIA)
    if path: pq.write_table(roads, path)
    return release, roads


def five(minutes): return max(5, int(round(minutes / 5) * 5))


def main():
    site = read_site()
    towns = [dict(t, state=s) for s, list_ in site["towns"].items() for t in list_]
    places = [dict(p, state=s) for s, list_ in site["places"].items() for p in list_]
    assert len({t["id"] for t in towns}) == len(towns), "two starting towns share an id"
    _, roads = load_roads(argv[1] if len(argv) > 1 else None)
    points, src, dst, minutes = drives.build_graph(roads)
    for *banks, wait in drives.CAR_FERRIES.values():
        near, far = (int(np.argmin(((points - b) ** 2).sum(1))) for b in np.array(banks))
        src += [near, far]; dst += [far, near]; minutes += [wait] * 2
    graph = drives.to_matrix(len(points), src, dst, minutes)
    _, part = connected_components(graph, connection="strong")
    on_ball = lambda ps: (lambda r: np.c_[np.cos(r[:, 0]) * np.cos(r[:, 1]), np.cos(r[:, 0]) * np.sin(r[:, 1]), np.sin(r[:, 0])] * 6371)(np.radians(np.array(ps, float)))
    big = np.flatnonzero(np.isin(part, np.flatnonzero(np.bincount(part) > 3000)))  # the mainland and Tasmania
    tree = cKDTree(on_ball(points[big]))

    def snap(spots):
        km, i = tree.query(on_ball(spots))
        return big[i], km / ACCESS_KMH * 60

    stop = lambda p: drives.ISLANDS.get(p["id"], drives.CAR_STOPS.get(p["id"], (p["lat"], p["lon"])))[:2]
    boat = np.array([drives.ISLANDS.get(p["id"], (0, 0, 0))[2] for p in places])
    ends = [(p["id"], which, spot) for p in places for which, spot in enumerate(PLAN_ENDS.get(p["id"], ())) if spot]
    town_at, town_access = snap([(t["lat"], t["lon"]) for t in towns])
    goal_at, access = snap([stop(p) for p in places] + [spot for *_, spot in ends])
    for p, a in zip(places, access):
        if a > 15: print(f"check {p['id']}: {a:.0f} min from the nearest main road")
    there = dijkstra(graph, indices=town_at)[:, goal_at]
    back = dijkstra(graph.T.tocsr(), indices=town_at)[:, goal_at]
    times = (there + back) / 2 + access + np.minimum(town_access, 5)[:, None] + drives.TOWN_MINUTES
    times[:, :len(places)] += boat

    # The times in places.js were checked by hand, so each place's other times are moved to agree with them.
    row_of = {t["id"]: i for i, t in enumerate(towns)}
    for i, p in enumerate(places):
        if p["drive"] < 30: continue  # too short to say much about longer drives
        row = row_of[site["towns"][p["state"]][0]["id"]]
        if p["gateway"]:
            apart = [np.hypot(t["lat"] - p["gateway"]["lat"], t["lon"] - p["gateway"]["lon"]) for t in towns]
            row = int(np.argmin(apart))
            if apart[row] > .2: continue
        known = times[row, i]
        gap = np.clip(p["drive"], FIT[0] * known, FIT[1] * known) - known
        times[:, i] += gap * np.minimum(times[:, i] / known, 1)

    for state, own in site["places"].items():
        column = {p["id"]: i for i, p in enumerate(places) if p["state"] == state}
        table, plan_ends, over = {}, {}, {}
        for row, town in enumerate(towns):
            mine = [times[row, column[p["id"]]] for p in own]
            if town["state"] != state and min(mine) > NEAR: continue
            default = town["id"] == site["towns"][state][0]["id"]
            table[town["id"]] = [p["drive"] if default and not p["gateway"] else five(m) if np.isfinite(m) else None for p, m in zip(own, mine)]
            for i, (place, which, _) in enumerate(ends):
                if place in column: plan_ends.setdefault(place, {}).setdefault(town["id"], [None, None])[which] = five(times[row, len(places) + i])
            if town["state"] == state:
                near = sorted((float(times[row, i]), i) for i, p in enumerate(places) if p["state"] != state and times[row, i] <= NEAR)
                if near: over[town["id"]] = [{**{k: places[i][k] for k in ("state", "id", "name", "number", "area", "photo")}, "minutes": five(m)} for m, i in near[:MOST_OVER]]
        folder = "data" if state == "vic" else f"data/{state}"
        line = lambda d: "{\n" + "".join(f"    {json.dumps(k)}: {json.dumps(v, separators=(',', ':'))},\n" for k, v in d.items()) + "  }"
        with open(f"{folder}/starts.js", "w") as f:
            f.write("// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.\n"
                    "// Roads: Overture Maps and OpenStreetMap contributors (ODbL).\n"
                    f"window.STARTS = {{\n  places: {json.dumps([p['id'] for p in own])},\n"
                    f"  minutes: {line(table)},\n"
                    "  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.\n"
                    f"  ends: {line(plan_ends)},\n"
                    f"  // The closest places in other states, within {NEAR} minutes.\n  over: {line(over)},\n}};\n")


if __name__ == "__main__":
    main()
