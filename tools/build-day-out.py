"""Writes data/day-out.js: a swim, a lunch stop and a lookout near each bushwalk and bike ride, for "Make a day of it".

Swims are only beaches and ocean pools on beaches.html that are usually patrolled, or rated 4 or less for hazards. Lunch is the
closest guide that says where to eat. Lookouts are named ones in OpenStreetMap. Run it after adding a walk, ride, beach or place:
python3 tools/build-day-out.py infrastructure.pkl, with the same pickle of OpenStreetMap features as build-beach-facts.py.
"""
import json, math, pathlib, pickle, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SWIM, LUNCH, LOOKOUT = 30, 25, 12  # km in a straight line, from the start
ISLANDS = {"cockatoo-island", "rottnest", "magnetic-island", "kgari", "moreton-island", "french-island", "penguin-island", "bruny-island", "maria-island", "green-island", "fitzroy-island", "hamilton-island", "heron-island", "kangaroo-island", "tiwi-islands", "the-basin", "horseshoe-magnetic", "whitehaven"}  # a boat away, so only for walks and rides beside them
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


def nearest(item, things, most, least=0):
    near = sorted(((km(item, t), t) for t in things if abs(t["lat"] - item["lat"]) < 1 and (t.get("id") not in ISLANDS or t["id"] == item.get("guide") or km(item, t) < 2)), key=lambda x: x[0])
    return next(((d, t) for d, t in near if least <= d <= most), None)


def main():
    data = json.loads(subprocess.check_output(["node", "-e", LOAD, str(ROOT)]))
    swims = [b for b in data["beaches"] if not b.get("noSwim") and (b.get("pool") or b.get("usual") or (b.get("hazard") or 9) <= 4)]
    views = [{"lat": lat, "lon": lon, "name": re.sub(r"\blookout\b", "Lookout", name.replace("MIne", "Mine"), flags=re.I).strip()} for lat, lon, kind, _, name, tags in pickle.load(open(sys.argv[1], "rb"))
             if kind == "viewpoint" and name and re.search(r"lookout|viewpoint", name, re.I) and len(name) < 45
             and name.strip().lower() not in ("lookout", "viewpoint", "the lookout", "scenic lookout", "lookout point") and (tags or {}).get("access") not in ("private", "no")]
    rows, count = [], dict(swim=0, lunch=0, lookout=0)
    for kind, items in (("walk", data["walks"]), ("ride", data["rides"])):
        for item in items:
            day = {}
            if s := nearest(item, swims, SWIM): day["swim"] = [s[1]["id"], s[1]["name"], round(s[0]), s[1]["state"], 1 if s[1].get("stingers") else 0]
            if p := nearest(item, [p for p in data["places"] if p["id"] == item.get("guide")], LUNCH) or nearest(item, data["places"], LUNCH): day["lunch"] = [p[1]["id"], p[1]["state"], p[1]["name"], p[1]["eat"], round(p[0])]
            words = f'{item["name"]} {item.get("see", "")}'.lower()
            if v := nearest(item, [v for v in views if v["name"].lower() not in words], LOOKOUT, OVER if kind == "walk" else 0):
                day["lookout"] = [v[1]["name"], v[1]["lat"], v[1]["lon"], round(v[0])]
            for part in day: count[part] += 1
            if day: rows.append(f'  {json.dumps(kind + "-" + item["id"])}: {json.dumps(day, ensure_ascii=False)},\n')
    (ROOT / "data/day-out.js").write_text("// What's near each walk and ride. Made by tools/build-day-out.py, so don't edit it by hand. Lookouts (c) OpenStreetMap contributors, ODbL.\n"
        "// swim: [beach, name, km, state, 1 for stingers]. lunch: [guide, state, name, where to eat, km]. lookout: [name, lat, lon, km]. Distances are straight lines from the start.\nwindow.DAY_OUT = {\n" + "".join(rows) + "};\n")
    print(len(rows), "of", len(data["walks"]) + len(data["rides"]), count)


if __name__ == "__main__":
    main()
