"""Rebuilds drives.js for one state: estimated driving minutes between every pair of places.

Run from the repository folder after adding a place (needs about 2 GB of memory and a minute):
    pip install pyarrow numpy scipy shapely
    python3 tools/build-drives.py        for Victoria
    python3 tools/build-drives.py tas    for another state

Roads come from Overture Maps (built from OpenStreetMap, ODbL). Speeds are posted limits, slowed for bends, towns and
gravel, then checked against published driving times. They are light traffic estimates.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import pyarrow as pa, pyarrow.compute as pc, pyarrow.fs as fs, pyarrow.parquet as pq
import shapely
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.spatial import cKDTree

BUCKET = "overturemaps-us-west-2/release/"
STATE = sys.argv[1] if len(sys.argv) > 1 else "vic"
FOLDER = "data" if STATE == "vic" else f"data/{STATE}"
# Posted or typical limit in km/h, then the share of it a car averages.
SPEEDS = {"motorway": (100, .95), "trunk": (90, .88), "primary": (80, .84), "secondary": (80, .80),
          "tertiary": (70, .76), "unclassified": (60, .62), "residential": (50, .55), "service": (20, .6)}
GRAVEL = .7
# Places reached on foot or by boat are measured from where the car stops.
CAR_STOPS = {"french-island": (-38.374, 145.222),  # Stony Point ferry
             "cathedral-range": (-37.3734, 145.7221),  # the sealed side of the range
             "whitsundays": (-20.2680, 148.7180), "bondi-coogee": (-33.8915, 151.2740),
             "tiwi-islands": (-12.4520, 130.8210)}  # the ferry from Cullen Bay
# Islands with a ferry: where the boat leaves from, and minutes from there to the middle of the visit.
ISLANDS = {"rottnest": (-32.0560, 115.7400, 45), "minjerribah": (-27.5290, 153.2850, 80), "kgari": (-25.4210, 152.9140, 75),
           "kangaroo-island": (-35.6050, 138.0960, 135), "bruny-island": (-43.1260, 147.2460, 60),
           "moreton-island": (-27.4270, 153.1440, 90), "magnetic-island": (-19.2520, 146.8220, 40), "penguin-island": (-32.3060, 115.6960, 15),
           "maria-island": (-42.5080, 147.9140, 50),
           "cockatoo-island": (-33.8610, 151.2020, 20), "fitzroy-island": (-16.9190, 145.7780, 50), "great-keppel": (-23.1610, 150.7900, 40),
           "outer-reef": (-16.9190, 145.7780, 90), "hamilton-island": (-20.2672, 148.7089, 60),
           "lord-howe": (-33.9361, 151.1660, 150),  # by plane from Sydney Airport
           "lady-elliot": (-25.3190, 152.8800, 100),  # by plane from Hervey Bay Airport
           "flinders-island": (-41.5450, 147.2110, 150)}  # by plane from Launceston Airport
CAR_FERRIES = {"qld": ((-16.2606, 145.3920), (-16.2583, 145.4000), 15)}  # the only way over the Daintree River
TOWN_MINUTES = 4  # lights, turns and parking on every leg
FERRY = ((-38.3405, 144.7437), (-38.2656, 144.6692), 65)  # Sorrento to Queenscliff: 40 minutes at sea, plus loading


def download_roads(bounds):
    WEST, SOUTH, EAST, NORTH = bounds
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", proxy_options=os.environ.get("HTTPS_PROXY"))
    release = sorted(f.path for f in s3.get_file_info(fs.FileSelector(BUCKET)))[-1]
    files = [f.path for f in s3.get_file_info(fs.FileSelector(f"{release}/theme=transportation/type=segment/"))]

    def nearby(path):
        meta = pq.ParquetFile(path, filesystem=s3).metadata
        col = {meta.schema.column(i).path: i for i in range(meta.num_columns)}
        stat = lambda g, c: meta.row_group(g).column(col[f"bbox.{c}"]).statistics
        return [(path, g) for g in range(meta.num_row_groups)
                if stat(g, "xmin").min <= EAST and stat(g, "xmax").max >= WEST and stat(g, "ymin").min <= NORTH and stat(g, "ymax").max >= SOUTH]

    def read(item):
        table = pq.ParquetFile(item[0], filesystem=s3).read_row_group(item[1], columns=["geometry", "class", "connectors", "speed_limits", "access_restrictions", "road_surface", "bbox"])
        box = table["bbox"].combine_chunks()
        inside = pc.and_(pc.and_(pc.less_equal(box.field("xmin"), EAST), pc.greater_equal(box.field("xmax"), WEST)),
                         pc.and_(pc.less_equal(box.field("ymin"), NORTH), pc.greater_equal(box.field("ymax"), SOUTH)))
        return table.filter(pc.and_(inside, pc.is_in(table["class"], pa.array(list(SPEEDS))))).drop(["bbox"])

    with ThreadPoolExecutor(8) as pool:
        wanted = [g for groups in pool.map(nearby, files) for g in groups]
        return release.split("/")[-1], pa.concat_tables(list(pool.map(read, wanted)))


def directions(rules):
    """Which ways a car may go: (forwards, backwards)."""
    ways = [True, True]
    for rule in rules or []:
        when = rule["when"] or {}
        if rule["access_type"] != "denied" or when.get("mode") or when.get("using") or when.get("recognized") or when.get("vehicle") or when.get("during"):
            continue
        if when.get("heading") != "backward": ways[0] = False
        if when.get("heading") != "forward": ways[1] = False
    return ways


def lengths(lines):
    """Kilometres along each line."""
    points, line = shapely.get_coordinates(lines, return_index=True)
    across, up = np.diff(points, axis=0).T
    across = across * 111.32 * np.cos(np.radians(points[1:, 1]))
    same = line[1:] == line[:-1]
    return np.bincount(line[1:][same], np.hypot(across, up * 110.95)[same], len(lines))


def build_graph(roads):
    ids, points, src, dst, minutes = {}, [], [], [], []
    lines = shapely.from_wkb(roads["geometry"].to_numpy(zero_copy_only=False))
    km = lengths(lines)
    columns = [roads[c].to_pylist() for c in ("class", "connectors", "speed_limits", "access_restrictions", "road_surface")]
    for line, length, kind, joins, limits, rules, surface in zip(lines, km, *columns):
        forward, back = directions(rules)
        if not (forward or back) or not joins or len(joins) < 2: continue
        typical, share = SPEEDS[kind]
        posted = [l["max_speed"]["value"] for l in limits or [] if l["max_speed"] and not l["when"]]
        speed = (sum(posted) / len(posted) if posted else typical) * share
        if any(s["value"] in ("unpaved", "gravel", "dirt") for s in surface or []): speed *= GRAVEL
        joins = sorted(joins, key=lambda j: j["at"])
        nodes = []
        for j in joins:
            if j["connector_id"] not in ids:
                ids[j["connector_id"]] = len(points)
                p = line.interpolate(j["at"], normalized=True)
                points.append((p.y, p.x))
            nodes.append(ids[j["connector_id"]])
        for a, b, m, n in zip(joins, joins[1:], nodes, nodes[1:]):
            t = max((b["at"] - a["at"]) * length / speed * 60, 1e-4)
            if forward: src.append(m); dst.append(n); minutes.append(t)
            if back: src.append(n); dst.append(m); minutes.append(t)
    return np.array(points), src, dst, minutes


def to_matrix(size, src, dst, minutes):
    order = np.argsort(minutes)[::-1]  # where two roads join the same corners, the quicker one is written last
    best = {}
    for i in order: best[(src[i], dst[i])] = minutes[i]
    keys = np.array(list(best))
    return csr_matrix((list(best.values()), (keys[:, 0], keys[:, 1])), shape=(size, size))


def main():
    site = json.loads(subprocess.run(["node", "-e", f"global.window={{}};require('./{FOLDER}/places.js');console.log(JSON.stringify(window.SITE.dayTrips.map(({{id,lat,lon,driveMinutes}})=>({{id,lat,lon,driveMinutes}}))))"],
                                     capture_output=True, text=True, check=True).stdout)
    stop = lambda t: ISLANDS.get(t["id"], CAR_STOPS.get(t["id"], (t["lat"], t["lon"])))[:2]
    lats, lons = zip(*map(stop, site))
    middle = sum(lats) / len(lats)
    release, roads = download_roads((min(lons) - 1, min(lats) - 1, max(lons) + 1, max(lats) + 1))
    print(len(roads), "road segments", release)
    points, src, dst, minutes = build_graph(roads)
    scale = np.array([110.95, 111.32 * np.cos(np.radians(middle))])
    if STATE in CAR_FERRIES:
        *banks, wait = CAR_FERRIES[STATE]
        _, (near, far) = cKDTree(points * scale).query(np.array(banks) * scale)
        src += [near, far]; dst += [far, near]; minutes += [wait] * 2
    graph = to_matrix(len(points), src, dst, minutes)
    _, part = connected_components(graph, connection="strong")
    main_part = np.flatnonzero(part == np.bincount(part).argmax())
    tree = cKDTree(points[main_part] * scale)
    snap = lambda spots: (lambda d, i: (d, main_part[i]))(*tree.query(np.array(spots) * scale))

    off, stops = snap([stop(t) for t in site])
    for t, d in zip(site, off):
        if d > 1: print(f"check {t['id']}: nearest road is {d:.1f} km away")
    by_road = dijkstra(graph, indices=stops)[:, stops]
    with_ferry = by_road
    if STATE == "vic":
        _, (east, west) = snap(FERRY[:2])
        sail = to_matrix(len(points), src + [east, west], dst + [west, east], minutes + [FERRY[2]] * 2)
        with_ferry = dijkstra(sail, indices=stops)[:, stops]

    n = len(site)
    boat = np.array([ISLANDS.get(t["id"], (0, 0, 0))[2] for t in site])
    crossing = boat[:, None] + boat[None, :]
    both = lambda m: (m + m.T) / 2
    by_road, with_ferry = both(by_road) + crossing, both(with_ferry) + crossing
    if np.isinf(with_ferry).any(): sys.exit("Some places have no road between them")
    rows, ferries = [], []
    for i in range(n):
        rows.append([int(round((with_ferry[i, j] + TOWN_MINUTES) / 5) * 5) for j in range(i)])
        ferries += [f"{site[j]['id']} {site[i]['id']}" for j in range(i) if with_ferry[i, j] < by_road[i, j] - 5]
    with open(f"{FOLDER}/drives.js", "w") as f:
        f.write("// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.\n"
                f"// Roads: Overture Maps {release} and OpenStreetMap contributors (ODbL).\n"
                "// Row n holds the minutes from place n to each place before it.\n"
                f"window.DRIVES = {{\n  places: {json.dumps([t['id'] for t in site])},\n"
                "  minutes: [\n" + "".join(f"    {json.dumps(r, separators=(',', ':'))},\n" for r in rows) + "  ],\n"
                + ("  // Quicker on the Sorrento to Queenscliff car ferry than by road.\n" if STATE == "vic" else "") + f"  byFerry: {json.dumps(ferries)},\n}};\n")
    return site, points, graph, snap


if __name__ == "__main__":
    main()
