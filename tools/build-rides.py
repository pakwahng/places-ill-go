#!/usr/bin/env python3
"""Draws the route lines for rides.html: data/ride-lines.js

  pip install osmium pyarrow shapely pillow
  python3 tools/build-rides.py [cache folder]      (about 10 minutes and 1.5 GB the first time)

1. relations: the cycling routes in the newest OpenStreetMap planet file, read in parts from Amazon's open data.
2. segments:  the shapes of Australia's roads and paths, from Overture Maps (built from OpenStreetMap).
3. lines:     joins the two for each ride in data/rides.js, using the list below, and thins the lines out.
4. heights:   the ups and downs of one way rides, from the open Terrain Tiles (about 30 m detail).

Each step keeps its result in the cache folder, so a new ride only repeats steps 3 and 4.
Map data (c) OpenStreetMap contributors, ODbL.
"""
import sys, os, re, json, math, heapq, pickle, struct, zlib, io, collections, subprocess, urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = sys.argv[1] if len(sys.argv) > 1 else "/tmp/osm"
os.makedirs(TMP, exist_ok=True)

# ride id -> OpenStreetMap relation ids (numbers) and path names (text)
S = {
"murray-to-mountains":[1016856,13334294,13334293,11149811,13334295,13334292],"lilydale-warburton":["Warburton Rail Trail","Lilydale-Warburton Rail Trail","Lilydale to Warburton Rail Trail"],
"great-victorian":[1043265],"high-country":[452640],"great-southern":[1020828],"bass-coast":[398711],"gippsland-plains":[1337690],"east-gippsland":[1141513],"gippsland-lakes":[1307475],"grand-ridge":[1019919],
"bellarine":["Bellarine Rail Trail","Bellarine Peninsula Rail Trail"],"ballarat-skipton":[446118],"camperdown-timboon":[1337784,11142281],"old-beechy":[1043249],"port-fairy":[1141511],"okeefe":[964797],"castlemaine-maldon":[7743589],"red-hill":[1949932],"hamilton-coleraine":[2628458],
"anniversary":["Anniversary Trail","Outer Circle Trail","Anniversary Outer Circle Trail"],"walhalla-thomson":[2205756],"capital-city":[446124],"main-yarra":["Main Yarra Trail","Main Yarra Trail Capital City Trail"],"bay-trail":["Bay Trail","Bayside Trail"],
"peninsula-bay":[14930754],"phillip-island":[2071666],"oshannassy":[1474297],"goldfields-track":[2253449,2254256],
"northern-rivers-tweed":[15590949],"northern-rivers-casino":[13302726],"tumbarumba":[12568572],"fernleigh":[2269030],"wolgan":[3020548],"greenway":[942425],"bay-run":[2140521],"parramatta-valley":[972064],"cooks-river":["Cooks River Cycleway","Cooks River Shared Path"],
"centennial-park":[8392846],"narrabeen":["The Graham Jones Track","Narrabeen Lagoon Trail"],"lady-carrington":[3489689],"oaks":[2530668],"narrow-neck":[2522352],"old-great-north":[3487690],"wollongong":[2271723],"lake-illawarra":[13272884],"tuggerah":[1026771],"bathers-way":[18146603],
"coffs-creek":["Coffs Creek Walk- and Cycleway"],"ballina":["The Kerry Saxby Walkway","Coastal Recreational Path"],"wagirra":[1178004],"wiradjuri":[13695500],"tracker-riley":[4125216],"bowral":[20393341],"thredbo-valley":[5860679],
"lake-burley-griffin":[2752394,2754158,2752375],"lake-tuggeranong":[2765631],"centenary-trail":[3299248],
"brisbane-valley":[2205845],"kilkivan-kingaroy":[10143248],"boyne-burnett":[14343717],"atherton-rail":[20173603],"mary-to-bay":[3547900],"brisbane-river":[18768157],"moreton-bay":[319768],"sunshine-coast":[5834358,"Coastal Pathway"],"gold-coast":["Oceanway","Gold Coast Oceanway","The Oceanway"],"bluewater":[11250964,2638297],"ewen-maddock":[12885663],"first-turkey":[16087999],"atherton-mtb":[20173730],
"riesling":[1174988,2713167],"coast-to-vines":[2256884],"encounter":[3809184],"barossa":[1413378],"amy-gillett":[3089479],"torrens":[3572722],"coast-park":["Coast Park Path","Coast Park","Coast Park Trail","Captain McKenna Pathway"],"southern-flinders":[3048195],"coonawarra":[14774966],"copper-coast":[19969482,19969490],"mawson":[153983],
"rottnest":["Parker Point Loop","Pinjar Bidi","Defence Road","Aitken Way","Wadjemup Road","Parakeet Road","Strue Road","Kingsway","Bovell Way","Digby Drive","Parker Point Road","West End Road","Karlak Boodjar Road","Brand Way"],"swan-river":["Kwinana Freeway PSP","Kwinana Freeway Shared Path","South Perth Foreshore PSP","Riverside Drive PSP","Riverside Drive Foreshore Trail","Mounts Bay Road PSP","Boorloo Bridge Shared Path","Causeway Link","Burswood"],"railway-reserves":[2178158],"kep":["Kep Track"],"wadandi":["Wadandi Track"],"busselton":[4455005],"collie-darkan":[3089475],"denmark":[10143204],"esperance":[16703615],"munda-biddi":[5810814],
"north-east-rail":[2928218],"coastal-pathway":[8308031],"hobart-cycleway":[2373110],"clarence":[2374145],"pipeline":[7896454],"montezuma":[2928245],
"darwin-rail":[2929247],"katherine":[2929265],"east-point":[20235978],"simpsons-gap":["Simpsons Gap Bicycle Path","Simpsons Gap Bike Path"],"uluru":["Base Walk","Uluru Base Walk","Lungkata Walk","Liru Walk","Base Walk South"],
}
# mountain bike areas: every named path and bike track within this many km of the start
RADIUS = {"warburton-mtb":6,"mystic":4,"mount-buller":8,"falls-creek":5,"big-hill":5,"omeo":7,"forrest":5,"creswick-mtb":7,"lysterfield":4,"you-yangs":6,"thredbo-park":3,"mogo":8,"gravity-eden":7,"narooma-mtb":6,"tathra":4,"glenrock":3,"manly-dam":2.5,"stromlo":4,"mount-coot-tha":5,"tewantin":5,"smithfield":4,"finch-hatton":6,"first-turkey":4,"atherton-mtb":5,"melrose":7,"eagle":3,"fox-creek":4,"dwellingup-mtb":5,"collie-mtb":8,"margaret-river-mtb":4,"kalamunda":5,"pemberton":4,"blue-derby":6,"st-helens":6,"maydena":4,"george-town":5,"alice-mtb":5}

S["st-helens"]=[18420150]; S["blue-derby"]=[18420151]
# only keep the part inside these boxes: south, north, west, east
BOX = {"northern-rivers-casino":[(-29,-28.5,152.9,153.285)],"wollongong":[(-34.425,-34.31,150.8,151)],"swan-river":[(-31.985,-31.945,115.842,115.9)],"boyne-burnett":[(-24.72,-24.3,151.285,151.6),(-25.7,-25.5,151.2,151.5)],"rottnest":[(-32.04,-31.97,115.4,115.6)]}
# words that mark a trail as one for walkers
WALKS = re.compile(r"\b(walk|walking|heysen|bibbulmun|larapinta|nature|alps|steps|stairs|lookout track|boardwalk|summit track)\b", re.I)


def relations():
    U="https://osm-planet-us-west-2.s3.dualstack.us-west-2.amazonaws.com/planet/pbf/2026/planet-261228.osm.pbf"
    def get(a,b):
        for k in range(6):
            try: return urllib.request.urlopen(urllib.request.Request(U,headers={"Range":f"bytes={a}-{b-1}"}),timeout=120).read()
            except Exception as e: err=e
        raise err
    size=int(urllib.request.urlopen(urllib.request.Request(U,method="HEAD")).headers["Content-Length"]);print("size",size)
    def vi(b,i):
        r=s=0
        while True:
            c=b[i];i+=1;r|=(c&127)<<s;s+=7
            if c<128:return r,i
    def fields(b):
        i=0
        while i<len(b):
            k,i=vi(b,i)
            if k&7==2: n,i=vi(b,i); yield k>>3,b[i:i+n]; i+=n
            elif k&7==0: v,i=vi(b,i); yield k>>3,v
            else: raise ValueError
    def hdr(b,p): # p at length prefix
        n=struct.unpack(">I",b[p:p+4])[0]; d=dict(fields(b[p+4:p+4+n])); return d[1],d[3],p+4+n
    def probe(off):
        b=get(off,min(size,off+4_000_000));q=0
        while True:
            q=b.find(b"\x0a\x07OSMData",q)
            if q<0: return None
            try:
                t,ds,st=hdr(b,q-4); blob=dict(fields(b[st:st+ds])); raw=zlib.decompress(blob[3]); break
            except Exception: q+=1
        for f,v in fields(raw):
            if f==2:
                for g,w in fields(v): return off+q-4,{1:"n",2:"n",3:"w",4:"r"}[g]
    lo,hi=0,size-3_000_000
    while hi-lo>2_000_000:
        m=(lo+hi)//2; r=probe(m)
        if r and r[1]=="r": hi=m;best=r[0]
        else: lo=m
    print("relations start",best,(size-best)/1e9,"GB")
    h=get(0,200000); t,ds,st=hdr(h,0); head=h[:st+ds]
    C=32<<20
    with open(f"{TMP}/rel.osm.pbf","wb") as f, ThreadPoolExecutor(8) as ex:
        f.write(head)
        for c in ex.map(lambda a:get(a,min(size,a+C)),range(best,size,C)): f.write(c)
    print(os.path.getsize(f"{TMP}/rel.osm.pbf"))


def routes():
    """Every cycling route on earth: {id: [tags, [[member type, id], ...]]}"""
    import osmium
    out = {}
    class H(osmium.SimpleHandler):
        def relation(self, r):
            if r.tags.get("route") in ("bicycle", "mtb"):
                out[r.id] = [dict(r.tags), [[m.type, m.ref] for m in r.members if m.type in "wr"]]
    H().apply_file(f"{TMP}/rel.osm.pbf")
    json.dump(out, open(f"{TMP}/routes.json", "w"))


def segments():
    import pyarrow.fs as fs, pyarrow.parquet as pq, pyarrow.compute as pc
    store=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=os.environ.get("HTTPS_PROXY"))
    W,E,S,N=112.5,154.2,-44,-10
    R="overturemaps-us-west-2/release/2026-12-16.0/theme=transportation/type=segment/"
    inf=[i.path for i in store.get_file_info(fs.FileSelector(R))]
    def meta(p):
        f=pq.ParquetFile(p,filesystem=store);md=f.metadata
        c={md.schema.column(i).path:i for i in range(md.num_columns)};o=[]
        for g in range(md.num_row_groups):
            st=lambda n:md.row_group(g).column(c["bbox."+n]).statistics
            if st("xmin").min>E or st("xmax").max<W or st("ymin").min>N or st("ymax").max<S:continue
            o.append(g)
        return p,o
    with ThreadPoolExecutor(24) as ex: jobs=[(p,g) for p,o in ex.map(meta,inf) for g in o]
    print(len(inf),len(jobs),flush=True)
    os.makedirs(f"{TMP}/seg",exist_ok=True)
    def one(a):
        k,(p,g)=a
        f=pq.ParquetFile(p,filesystem=store)
        t=f.read_row_group(g,columns=["names","class","subtype","sources","bbox","geometry","road_surface"])
        b=t["bbox"].combine_chunks()
        x,y=pc.struct_field(b,"xmin"),pc.struct_field(b,"ymin")
        t=t.filter(pc.and_(pc.and_(pc.greater(x,W),pc.less(x,E)),pc.and_(pc.greater(y,S),pc.less(y,N))))
        if t.num_rows: pq.write_table(t,f"{TMP}/seg/{k}.parquet")
        return t.num_rows
    with ThreadPoolExecutor(6) as ex: print(sum(ex.map(one,enumerate(jobs))))


def index():
    """Shapes by way id (for the routes) and by name (for everything you can't drive on)."""
    import pyarrow.dataset as ds, shapely
    R = json.load(open(f"{TMP}/routes.json"))
    want = {r for t, m in R.values() for k, r in m if k == "w"}
    ways, named = collections.defaultdict(list), collections.defaultdict(list)
    soft = ("cycleway", "path", "track", "footway", "bridleway", "pedestrian", "living_street", "unclassified", "service")
    for b in ds.dataset(f"{TMP}/seg").to_batches(columns=["names", "class", "sources", "geometry"]):
        for r in b.to_pylist():
            ids = [int(x) for s in (r["sources"] or []) for x in re.findall(r"^w(\d+)", s.get("record_id") or "")]
            n = (r["names"] or {}).get("primary")
            hit = [i for i in ids if i in want]
            if hit or (n and r["class"] in soft):
                c = [(round(x, 6), round(y, 6)) for x, y in shapely.from_wkb(r["geometry"]).coords]
                rec = (c, r["class"], None, ids[0] if ids else 0)
                for i in hit: ways[i].append(rec)
                if n and r["class"] in soft: named[n].append(rec)
    pickle.dump((dict(ways), dict(named)), open(f"{TMP}/idx.pkl", "wb"))


def dist(a, b): return 111.2 * math.hypot((a[0] - b[0]) * math.cos(math.radians(a[1])), a[1] - b[1])
def length(c): return sum(dist(a, b) for a, b in zip(c, c[1:]))


def pick(r, W, N, R):
    """All the pieces that make up one ride."""
    here = (r["lon"], r["lat"]); o = []
    def rel(i, seen):
        i = str(i)
        if i in seen or i not in R: return []
        seen.add(i)
        return [q for k, m in R[i][1] for q in (W.get(m, []) if k == "w" else rel(m, seen))]
    for s in S.get(r["id"], []):
        o += rel(s, set()) if isinstance(s, int) else [q for q in N.get(s, []) if dist(q[0][0], here) < max(60, r["km"])]
    if r["id"] in RADIUS:
        for n, rs in N.items():
            if not WALKS.search(n):
                o += [q for q in rs if q[1] in ("path", "cycleway") and dist(q[0][0], here) < RADIUS[r["id"]]]
    if r["id"] in BOX:
        o = [q for q in o if any(a <= q[0][0][1] <= b and w <= q[0][0][0] <= e for a, b, w, e in BOX[r["id"]])]
    return list({(q[3], q[0][0], q[0][-1]): q[0] for q in o}.values())


def spine(parts, gap=.4):
    """The longest sensible way through the pieces, end to end, hopping small gaps."""
    nodes = sorted({p for c in parts for p in (c[0], c[-1])}); G = collections.defaultdict(list)
    for k, c in enumerate(parts):
        l = length(c); G[c[0]].append((c[-1], l, c)); G[c[-1]].append((c[0], l, c[::-1]))
    for i, a in enumerate(nodes):
        for b in nodes[i + 1:]:
            if b[0] - a[0] > gap / 75: break
            g = dist(a, b)
            if g < gap: G[a].append((b, g * 3, [a, b])); G[b].append((a, g * 3, [b, a]))
    def far(s):
        D = {s: 0}; P = {}; h = [(0, s)]
        while h:
            x, n = heapq.heappop(h)
            if x > D[n]: continue
            for m, l, c in G[n]:
                if x + l < D.get(m, 1e9): D[m] = x + l; P[m] = (n, c); heapq.heappush(h, (x + l, m))
        return max(D, key=D.get), P, len(D)
    best = []
    left = set(nodes)
    while left:
        a, _, _ = far(next(iter(left))); b, P, _ = far(a)
        left -= set(P) | {a}
        o = [b]; n = b
        while n != a: n, c = P[n]; o = c[:-1] + o
        if length(o) > length(best): best = o
    return best


def enc(c):
    """Google's encoded polyline, five decimals."""
    o = []; p = [0, 0]
    for x, y in c:
        for i, v in enumerate((round(y * 1e5), round(x * 1e5))):
            d = v - p[i]; p[i] = v; d = ~(d << 1) if d < 0 else d << 1
            while d >= 32: o.append(chr((32 | d & 31) + 63)); d >>= 5
            o.append(chr(d + 63))
    return "".join(o)


TILES = {}
def height(p, z=12):
    from PIL import Image
    n = 2 ** z; x = (p[0] + 180) / 360 * n; y = (1 - math.asinh(math.tan(math.radians(p[1]))) / math.pi) / 2 * n
    k = (int(x), int(y))
    if k not in TILES:
        f = f"{TMP}/h-{z}-{k[0]}-{k[1]}.png"
        if not os.path.exists(f):
            for again in range(5):
                try: b = urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{k[0]}/{k[1]}.png", timeout=60).read(); break
                except OSError:
                    if again == 4: raise
            open(f, "wb").write(b)
        TILES[k] = Image.open(f).convert("RGB").load()
    r, g, b = TILES[k][int((x % 1) * 256), int((y % 1) * 256)]
    return r * 256 + g + b / 256 - 32768


def profile(c, n=60):
    """Heights at n even steps, each the middle value of its neighbours, so cuttings and tunnels don't spike."""
    step = length(c) / (n * 5); pts = [c[0]]; t = 0
    for a, b in zip(c, c[1:]):
        l = dist(a, b)
        while l and t + l >= step * len(pts):
            f = (step * len(pts) - t) / l; pts.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
        t += l
    h = [height(p) for p in pts]
    return [max(0, round(sorted(h[max(0, i - 4):i + 5])[len(h[max(0, i - 4):i + 5]) // 2])) for i in range(0, len(h), 5)]


def lines():
    import shapely
    from shapely.ops import linemerge
    rides = json.loads(subprocess.check_output(["node", "-e", "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.RIDES))", f"{HERE}/data/rides.js"]))
    W, N = pickle.load(open(f"{TMP}/idx.pkl", "rb")); R = json.load(open(f"{TMP}/routes.json"))
    out = {}
    for r in rides:
        parts = pick(r, W, N, R)
        if not parts: print("no line:", r["id"]); continue
        km = sum(map(length, parts)); tol = 6e-4 if km > 500 else 2e-4 if km > 120 else 1e-4
        m = linemerge([shapely.LineString(c) for c in parts]); m = list(getattr(m, "geoms", [m]))
        o = {"l": [enc(g.simplify(tol).coords) for g in m if length(list(g.coords)) > .03]}
        if r["way"] in ("one way", "return") and r["kind"] != "mtb" and r["km"] >= 5 or r["id"] in ("oaks", "thredbo-valley"):
            s = spine(parts); want = r["km"] / (2 if r["way"] == "return" else 1)
            if .78 < length(s) / want < 1.25:
                if dist(s[-1], (r["lon"], r["lat"])) < dist(s[0], (r["lon"], r["lat"])): s = s[::-1]
                o["h"] = profile(s); o["k"] = round(length(s), 1)
                o["e"] = [[round(s[i][1], 4), round(s[i][0], 4)] for i in (0, -1)]
        # a route that is only partly mapped says so on the page
        if r["way"] != "network" and not r.get("noKm") and km < .8 * r["km"] / (2 if r["way"] == "return" else 1): o["part"] = 1
        out[r["id"]] = o
        print(f'{r["id"]:24}{r["km"]:6}{km:8.1f}', o.get("k", ""), (min(o["h"]), max(o["h"])) if "h" in o else "", "part" if "part" in o else "")
    with open(f"{HERE}/data/ride-lines.js", "w") as f:
        f.write("// Made by tools/build-rides.py. Map data (c) OpenStreetMap contributors, ODbL.\nwindow.RIDE_LINES = " + json.dumps(out, separators=(",", ":")) + ";\n")
    print(len(out), "rides,", os.path.getsize(f"{HERE}/data/ride-lines.js") // 1024, "KB")


if __name__ == "__main__":
  for name, step in (("rel.osm.pbf", relations), ("routes.json", routes), ("seg", segments), ("idx.pkl", index)):
    if not os.path.exists(f"{TMP}/{name}"): print("step:", step.__name__, flush=True); step()
  lines()
