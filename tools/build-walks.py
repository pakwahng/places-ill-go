#!/usr/bin/env python3
"""Draws the route lines for walks.html: data/walk-lines.js

  pip install osmium pyarrow shapely pillow
  python3 tools/build-walks.py [cache folder]      (about 10 minutes and 3 GB the first time)

It shares its downloads with build-rides.py: walking routes from the OpenStreetMap planet file, and the shapes of paths,
peaks, falls and lookouts from Overture Maps. Each walk in data/walks.js has a line in SPEC saying how to follow it.
Look at the length it prints beside the park's own before trusting a new one.
Map data (c) OpenStreetMap contributors, ODbL.

SPEC is the walk's id, then steps with | between them:
  rel 123        the whole of an OpenStreetMap walking route
  =A;B           every piece of the paths with these names
  ^...           where to start: lat,lon or @Feature, or the nearest (<) or farthest (>) point of a named path
  %A             walk the length of the path named A
  >A             go to the far end of the path named A
  @A             go to the peak, falls, lookout or other feature named A
  lat,lon        go to that point
  cut 2.5        stop after this many km
Between steps it takes the shortest way on foot, and loops come back to the start by another way where there is one.
"""
import bisect, collections, heapq, importlib.util, json, math, os, pickle, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ = importlib.util.spec_from_file_location("rides", f"{HERE}/tools/build-rides.py")
rides = importlib.util.module_from_spec(_); _.loader.exec_module(rides)
TMP, dist, length = rides.TMP, rides.dist, rides.length
RELEASE = "overturemaps-us-west-2/release/2026-12-16.0/theme=base/type="

SPEC = """
grand-canyon|%Grand Canyon Track
wentworth-pass|%Grand Stairway|%Wentworth Pass|%Undercliff Track
overcliff|=Undercliff Track;Overcliff Track;Den Fenella Track
prince-henry|rel 6174955
ruined-castle|^<Golden Stairs|@Ruined Castle
glow-worm|^-33.24789,150.22338|>Glow Worm Tunnel Walking Track
curra-moors|rel 6154544
coast-track|rel 4609482
palm-jungle|^@Garrawarra Farm Carpark|%Burgh Ridge Track|@Werrong Lookout|@Bulgo Hill
karloo|@Karloo Pool|@Uloola Falls
berowra|%Lyrebird Gully Track|-33.6236,151.1527
resolute|%Resolute Track
manly|rel 12317119
piles-creek|%Piles Creek Loop
patonga|@Warrah Lookout|>Pearl Beach Patonga Firetrail
bouddi|rel 6355382
tomaree|@Tomaree Head
sublime-point|>Sublime Point Track
didthul|>Pigeon House Walking Track
kosciuszko|^<Kosciuszko Walk|%Kosciuszko Walk|-36.4559,148.2636
main-range|rel 3838571
wonga|rel 6265960
cape-byron|%Cape Byron Walking Track|%Lighthouse Walk
minyon|%Minyon Falls Walking Track
breadknife|^<Pincham Camp Track|%Grand High Tops Track
yulludunida|>Yulludunida Walking Track
gloucester-tops|^<Gloucester Falls Track|%Gloucester Falls Track|%River Walk|%Beech Forest Walk
warrandyte|^-37.7388,145.2002|-37.73734,145.19886|-37.73167,145.20053|-37.73098,145.20811|-37.7326,145.2095
kokoda|%1000 Steps / Kokoda Track Memorial Walk|@One Tree Hill
sherbrooke|^>Sherbrooke Track|@Sherbrooke Falls
masons-falls|%Running Creek Track|%Mount Sugarloaf Ridge Track
cathedral|@Sugarloaf Peak|%Razorback Track|%Jawbone Creek Track
steavenson|^-37.52946,145.77219|-37.53283,145.77399
ada-tree|^<Ada Tree Walk|>Ada Tree Walk
toorongo|@Toorongo Falls|@Amphitheatre Falls
werribee-gorge|%Werribee Gorge Circuit Walk
lerderderg|^<Lerderderg Gorge Track|@Grahams Dam
flinders-peak|^<Flinders Peak Walk|>Flinders Peak Walk
bushrangers|>Bushrangers Bay Walking Track|cut 2.75
two-bays|rel 3069607
woolamai|@The Pinnacles
george-bass|rel 17751917
oberon|^<Telegraph Track|@Mount Oberon
sealers|^<Telegraph Track|@Sealers Cove
tongue-point|^<Tongue Point Track|>Tongue Point Track
tarra-bulga|@Cyathea Falls
den-of-nargun|-37.7038,147.36398|-37.70165,147.3634|-37.7013,147.36096
pinnacle|^<Wonderland Car Park to Pinnacle|-37.16015,142.51569
stapylton|%Mount Stapylton Loop Walk
signal-peak|^<Mt Abrupt Walking Track|@Signal Peak
peaks-trail|rel 11370594
surf-coast|@Bells Beach
great-ocean-walk|rel 1951913
razorback|%Razorback Track|@Mount Feathertop
bungalow-spur|%Bungalow Spur Track|@Mount Feathertop
bogong|%The Staircase|@Mount Bogong
wallace-hut|^<Wallaces Track|%Wallaces Track|%Cope Hut Track
falls-hotham|rel 11618886
craigs-hut|^<Craigs Hut Walking Track|>Craigs Hut Walking Track
tennent|@Mount Tennent
booroomba|^<Booroomba Rocks Road|@Booroomba Rocks|cut 1.3
yankee-hat|^<Yankee Hat Walking Track|>Yankee Hat Walking Track
square-rock|^<Square Rock Track|>Square Rock Track
gibraltar-peak|^>Gibraltar Peak Walking Trail|@Gibraltar Peak
ainslie|>Mt Ainslie Summit Trail
toolona|%Toolona Creek Circuit
morans|^>Morans Falls Track|@Morans Falls Lookout
python-rock|^>Morans Falls Track|>Python Rock Track
coomera|%Coomera Circuit
border-track|>Border Track|-28.2310,153.1355
warrie|%Warrie Circuit
twin-falls|^@Tallanbana Car Park|%Twin Falls Circuit
cordeaux|>Mount Cordeaux Track
queen-mary|%Queen Mary Falls Circuit
lower-portals|^<Lower Portals|>Lower Portals
ngungun|rel 11601491
tibrogargan|%Tibrogargan Circuit
coolum|^<Mount Coolum Summit Walk|>Mount Coolum Summit Walk
noosa-coastal|^-26.3806,153.1005|@Hells Gates
greenes-falls|@Greenes Falls
kondalilla|rel 11601492 11601493
cooloola|rel 9931878
the-pyramid|>Pyramid Track
carnarvon|>Main Gorge Walk
andrews-point|>Andrews Point Track
forts|^<The Forts Walking Track|>The Forts Walking Track
thorsborne|rel 19347052
walshs|^-17.10698,145.79288|-17.12945,145.80056
windin|^<Windin Falls Track|>Windin Falls Track
kgari-walk|rel 9919461
waterfall-gully|^<Waterfall Gully Trail|%Waterfall Gully Trail|@Mount Lofty
three-falls|@First Falls|@Second Falls|@Third Falls
belair-waterfall|=Waterfall Hike
onkaparinga|%Sundews Ridge Hike
deep-creek|^@Tapanappa Lookout|@Deep Creek Waterfall
waitpinga|@Kings Beach|-35.617,138.555
alligator-gorge|rel 6610360
st-mary-peak|%Outside Trail|@Saint Mary Peak|%Inside Trail
wangara|>Wangara Lookout Hike
ki-trail|rel 7700629
bells-rapids|^<Bells Rapids River Walk|%Bells Rapids River Walk|%Bells Rapids Goat Walk
eagles-view|rel 3000494
kittys-gorge|rel 6902790
cape-to-cape|rel 401769
granite-skywalk|>Castle Rock Trail
bluff-knoll|^>Bluff Knoll Trail|@Bluff Knoll
bald-head|^>Bald Head Trail|@Bald Head
the-loop|rel 17711993
dales-gorge|%Dales Gorge Trail
mandu-mandu|^<Mandu Mandu Gorge Track|%Mandu Mandu Gorge Track
cathedral-gorge|>Cathedral Gorge
organ-pipes-tas|>Organ Pipes Track
three-falls-tas|=Russell Falls Nature Walk;Horseshoe Falls Track;Tall Trees Link Track;Lady Barron Falls Track;Russell Falls Creek Track
tarn-shelf|%Tarn Shelf Track|@Twilight Tarn|@Lake Webster
cape-hauy|^>Cape Hauy Track|@Cape Hauy
cape-raoul|^<Cape Raoul Track|>Cape Raoul Track
three-capes|rel 5693084
wineglass-lookout|^<Wineglass Bay Lookout Track (Up track)|@Wineglass Bay Lookout
hazards|^@Wineglass Bay Carpark|%Wineglass Bay Beach Track|%Isthmus Track|%Hazards Beach Track
bishop-clerk|>Bishop and Clerk Track
dove-lake|%Dove Lake Circuit
cradle-summit|@Cradle Mountain
overland|rel 1673569
shadow-lake|%Shadow Lake Circuit
montezuma|>Montezuma Falls Track
liffey|^<Liffey Falls track from lower picnic area|-41.69838,146.76453
south-cape-bay|rel 2712082|cut 7.7
hartz-peak|^>Hartz Peak Track|@Hartz Peak
fluted-cape|^>Fluted Cape Track|-43.36044,147.37527|@Grass Point
uluru-base|rel 13434620
valley-winds|rel 13437392
kings-canyon|rel 13434586
ormiston-pound|%Ormiston Pound Walk|%Pound Walk
mount-sonder|>Larapinta Trail Section 12
larapinta|rel 3066363
trephina|^<Trephina Gorge Walk|%Trephina Gorge Walk
leliyn|%Leliyn Trail
jatbula|rel 14531438
tabletop|=Tabletop Track
"""
# lines that leave out some of the walk, which the page says
PART = {"three-capes", "ki-trail", "kgari-walk", "belair-waterfall", "glow-worm"}
ON_FOOT = {"path": 1, "track": 1.1, "footway": 1, "steps": 1, "cycleway": 1.2, "pedestrian": 1.1, "bridleway": 1}  # roads cost 2.5
WALKS = json.loads(subprocess.check_output(["node", "-e", "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.WALKS))", f"{HERE}/data/walks.js"]))


def foot():
    """Every walking route on earth: {id: [tags, [[member type, id], ...]]}"""
    import osmium
    out = {}
    class H(osmium.SimpleHandler):
        def relation(self, r):
            if r.tags.get("route") in ("hiking", "foot", "walking"):
                out[r.id] = [dict(r.tags), [[m.type, m.ref] for m in r.members if m.type in "wr"]]
    H().apply_file(f"{TMP}/rel.osm.pbf")
    json.dump(out, open(f"{TMP}/foot.json", "w"))


def features():
    """Named peaks, falls, beaches and lookouts: [(lat, lon, class, subtype, name)]"""
    import pyarrow.fs as fs, pyarrow.parquet as pq
    store = fs.S3FileSystem(anonymous=True, region="us-west-2", proxy_options=os.environ.get("HTTPS_PROXY"))
    W, E, S, N = 112.5, 154.2, -44, -10
    def groups(path):
        md = pq.ParquetFile(path, filesystem=store).metadata
        col = {md.schema.column(i).path: i for i in range(md.num_columns)}
        for g in range(md.num_row_groups):
            s = lambda n: md.row_group(g).column(col["bbox." + n]).statistics
            if s("xmin").min <= E and s("xmax").max >= W and s("ymin").min <= N and s("ymax").max >= S: yield path, g
    def read(job):
        out = []
        for r in pq.ParquetFile(job[0], filesystem=store).read_row_group(job[1], columns=["names", "class", "subtype", "bbox"]).to_pylist():
            b, name = r["bbox"], (r["names"] or {}).get("primary")
            y, x = (b["ymin"] + b["ymax"]) / 2, (b["xmin"] + b["xmax"]) / 2
            if name and W <= x <= E and S <= y <= N: out.append((round(y, 5), round(x, 5), r["class"], r["subtype"], name))
        return out
    with ThreadPoolExecutor(8) as ex:
        files = [i.path for t in ("infrastructure", "land", "water") for i in store.get_file_info(fs.FileSelector(RELEASE + t + "/"))]
        jobs = [j for js in ex.map(lambda p: list(groups(p)), files) for j in js]
        pickle.dump([r for rs in ex.map(read, jobs) for r in rs], open(f"{TMP}/features.pkl", "wb"))


def index():
    """Shapes of the walking routes by way id, and of everything you can walk on near each walk."""
    import pyarrow.dataset as ds, shapely
    routes = json.load(open(f"{TMP}/foot.json"))
    want = {r for _, m in routes.values() for k, r in m if k == "w"}
    classes = set(ON_FOOT) | {"unclassified", "service", "residential", "living_street", "tertiary", "secondary", "unknown"}
    reach = {w["id"]: min(18, max(5, w["km"] * .8)) / 111 if w["km"] < 60 else .05 for w in WALKS}
    ways, near = collections.defaultdict(list), collections.defaultdict(list)
    for b in ds.dataset(f"{TMP}/seg").to_batches(columns=["names", "class", "sources", "geometry", "bbox"]):
        for r in b.to_pylist():
            kind = r["class"] or "unknown"
            hit = [i for s in (r["sources"] or []) for i in map(int, re.findall(r"^w(\d+)", s.get("record_id") or "")) if i in want]
            x, y = r["bbox"]["xmin"], r["bbox"]["ymin"]
            by = [w["id"] for w in WALKS if abs(w["lat"] - y) < reach[w["id"]] and abs(w["lon"] - x) < reach[w["id"]] * 1.2] if kind in classes else []
            if not hit and not by: continue
            rec = ([(round(p[0], 6), round(p[1], 6)) for p in shapely.from_wkb(r["geometry"]).coords], kind, (r["names"] or {}).get("primary"))
            for i in hit: ways[i].append(rec)
            for i in by: near[i].append(rec)
    here = {k: v for k, v in routes.items() if any(t == "w" and m in ways for t, m in v[1])}
    here |= {k: v for k, v in routes.items() if any(t == "r" and str(m) in here for t, m in v[1])}
    pickle.dump((dict(ways), dict(near), here), open(f"{TMP}/walks.pkl", "wb"))


def once(parts): return list({(min(c[0], c[-1]), max(c[0], c[-1]), len(c), round(length(c), 3)): c for c in parts}.values())


def graph(parts):
    """parts: [(line, cost per km)]. Every point is a place to turn, and loose ends hop gaps of up to 25 m."""
    G = collections.defaultdict(dict)
    def join(a, b, cost):
        if cost < G[a].get(b, 9e9): G[a][b] = G[b][a] = cost
    for c, k in parts:
        for a, b in zip(c, c[1:]): join(a, b, dist(a, b) * k)
    points = sorted(G)
    for a in [n for n in points if len(G[n]) == 1]:
        for b in points[bisect.bisect_left(points, (a[0] - .0003, -99)):bisect.bisect_left(points, (a[0] + .0003, -99))]:
            if b != a and b not in G[a] and dist(a, b) < .025: join(a, b, dist(a, b) * 4)
    return G


def path(G, a, b, used):
    """The cheapest way from a to b. Going back the way you came counts three times."""
    cost, back, queue = {a: 0}, {}, [(0, a)]
    while queue:
        x, n = heapq.heappop(queue)
        if n == b: break
        if x > cost[n]: continue
        for m, l in G[n].items():
            y = x + l * (3 if (n, m) in used else 1)
            if y < cost.get(m, 9e9): cost[m] = y; back[m] = n; heapq.heappush(queue, (y, m))
    if b not in cost: return None
    line = [b]
    while line[-1] != a: line.append(back[line[-1]])
    return line[::-1], cost[b]


def through(G, start, stops):
    """One line from the start through each stop. A stop is a list of ways to do it, each a list of points."""
    line, used = [start], set()
    for ways in stops:
        best = None
        for points in ways:
            part, cost, seen = [line[-1]], 0, set(used)
            for p in points:
                leg = path(G, part[-1], p, seen)
                if not leg: cost = 9e9; break
                part += leg[0][1:]; cost += leg[1]
                for a, b in zip(leg[0], leg[0][1:]): seen |= {(a, b), (b, a)}
            if best is None or cost < best[0]: best = cost, part, seen
        if best[0] >= 9e9: raise ValueError("no way to a stop")
        line += best[1][1:]; used = best[2]
    return line


def shorten(line, km):
    out, t = [line[0]], 0
    for a, b in zip(line, line[1:]):
        t += dist(a, b)
        if t > km: break
        out.append(b)
    return out


def follow(w, steps, near, ways, routes, features):
    """(pieces to draw, one line in walking order or None)"""
    import shapely
    from shapely.ops import linemerge
    here = (w["lon"], w["lat"]); steps = list(steps)
    cut = float(steps.pop()[3:]) if steps[-1].startswith("cut") else None
    def rel(i, seen):
        if str(i) in seen or str(i) not in routes: return []
        seen.add(str(i))
        return [q for t, m in routes[str(i)][1] for q in (ways.get(m, []) if t == "w" else rel(m, seen))]
    def merged(parts):
        m = linemerge([shapely.LineString(c) for c in parts if len(c) > 1])
        return sorted([list(g.coords) for g in getattr(m, "geoms", [m])], key=length, reverse=True)
    def named(n):
        found = once([c for c, _, name in near if name == n])
        if not found: raise ValueError(f"no path called {n}")
        return found
    def feature(n):
        plain = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("mount ", "mt "))
        hits = [f for f in features if plain(n) in plain(f[4]) and dist((f[1], f[0]), here) < 15]
        if not hits: raise ValueError(f"no feature called {n}")
        best = min(hits, key=lambda f: (plain(f[4]) != plain(n), dist((f[1], f[0]), here)))
        return best[1], best[0]
    def point(t): a, b = t.split(","); return float(b), float(a)

    if steps[0].startswith("rel") or steps[0][0] == "=":
        parts = once([q[0] for i in steps[0].split()[1:] for q in rel(i, set())]) if steps[0][0] == "r" else [c for n in steps[0][1:].split(";") for c in named(n)]
        if not cut and w["type"] != "loop":
            s = rides.spine(parts, .25)
            whole = length(s) > .85 * w["km"] / (2 if w["type"] == "return" else 1)
            return parts, (s if dist(s[0], here) < dist(s[-1], here) else s[::-1]) if whole else None
        if cut:
            s = merged(parts)[0]
            s = shorten(s if dist(s[0], here) < dist(s[-1], here) else s[::-1], cut)
            return [s], s
        G = graph([(c, 1) for c in parts]); s = min([n for n in G if len(G[n]) == 1 and dist(n, here) < .6] or G, key=lambda n: dist(n, here))  # a stem off the loop is the way in
        try: return parts, through(G, s, [[[max(G, key=lambda n: dist(n, s))]], [[s]]])
        except ValueError: return parts, None

    far = None
    if steps[0][0] == "^":
        t = steps.pop(0)[1:]
        if t[0] == "<": here = min((p for c in named(t[1:]) for p in c), key=lambda p: dist(p, here))
        elif t[0] == ">": far = [p for c in named(t[1:]) for p in c]
        else: here = feature(t[1:]) if t[0] == "@" else point(t)
    wanted = {t[1:] for t in steps if t[0] in "%>"}
    G = graph([(c, ON_FOOT.get(kind, 2.5) * (.5 if name in wanted else 1)) for c, kind, name in near])
    snap = lambda p: min(G, key=lambda n: dist(n, p))
    start, stops = snap(here), []
    for t in steps:
        if t[0] == "@": stops.append([[snap(feature(t[1:]))]])
        elif t[0] == ">": stops.append([[max((p for c in named(t[1:]) for p in c), key=lambda p: dist(p, start))]])
        elif t[0] == "%":
            c = merged(named(t[1:]))[0]; c = [c[round((len(c) - 1) * x)] for x in (.02, .2, .4, .6, .8, .98)]
            stops.append([c, c[::-1]])
        else: stops.append([[snap(point(t))]])
    first = stops[0][0][-1]; joined, queue = {first}, [first]  # the part of the network the first stop is on
    while queue:
        for m in G[queue.pop()]:
            if m not in joined: joined.add(m); queue.append(m)
    if far: start = max((p for p in far if p in joined), key=lambda p: dist(p, first))
    elif start not in joined: start = min(joined, key=lambda p: dist(p, here))
    line = through(G, start, stops + ([[[start]]] if w["type"] == "loop" else []))
    if cut: line = shorten(line, cut)
    return [line], line


def climb(line):
    """Metres gone up in all, leaving out ripples under 10 m."""
    h = rides.profile(line, max(60, round(length(line) * 8)))
    up, at = 0, h[0]
    for v in h:
        if abs(v - at) >= 10: up += max(0, v - at); at = v
    return up


def lines():
    import shapely
    ways, near, routes = pickle.load(open(f"{TMP}/walks.pkl", "rb")); features_ = pickle.load(open(f"{TMP}/features.pkl", "rb"))
    spec = {s[0]: s[1:] for s in (l.split("|") for l in SPEC.strip().splitlines())}
    out = {}
    for w in WALKS:
        if w["id"] not in spec: print("no line:", w["id"]); continue
        try: parts, line = follow(w, spec[w["id"]], near.get(w["id"], []), ways, routes, features_)
        except ValueError as e: print("no line:", w["id"], e); continue
        km = length(line) if line else sum(map(length, parts)); want = w["km"] / (2 if w["type"] == "return" else 1)
        tol = 3e-4 if km > 80 else 1e-4 if km > 25 else 4e-5
        merged = shapely.ops.linemerge([shapely.LineString(c) for c in parts if len(c) > 1])
        o = {"l": [rides.enc(g.simplify(tol).coords) for g in ([shapely.LineString(line)] if line and len(parts) == 1 else getattr(merged, "geoms", [merged])) if length(list(g.coords)) > .02]}
        if line:
            o |= {"h": rides.profile(line), "k": round(length(line), 1), "u": climb(line), "e": [[round(line[i][1], 5), round(line[i][0], 5)] for i in (0, -1)]}
        if w["id"] in PART: o["part"] = 1
        out[w["id"]] = o
        print(f'{"  " if .7 < km / want < 1.35 else "? "}{w["id"]:20}{w["type"]:8}{want:7.1f}{km:7.1f}', (min(o["h"]), max(o["h"]), o["u"]) if line else "", "part" if "part" in o else "")
    with open(f"{HERE}/data/walk-lines.js", "w") as f:
        f.write("// Made by tools/build-walks.py. Map data (c) OpenStreetMap contributors, ODbL.\nwindow.WALK_LINES = " + json.dumps(out, separators=(",", ":")) + ";\n")
    print(len(out), "walks,", os.path.getsize(f"{HERE}/data/walk-lines.js") // 1024, "KB")


if __name__ == "__main__":
    for name, step in (("rel.osm.pbf", rides.relations), ("foot.json", foot), ("seg", rides.segments), ("features.pkl", features), ("walks.pkl", index)):
        if not os.path.exists(f"{TMP}/{name}"): print("step:", step.__name__, flush=True); step()
    lines()
