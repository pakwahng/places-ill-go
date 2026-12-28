"""Rebuilds the state outlines: assets/australia.js (the state picker) and data/<state>/outline.js (each state's map).

Victoria's own outline is in assets/geo.js. Usage: pip install shapely, download
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
then: python3 tools/build-outlines.py ne_10m_admin_1_states_provinces.geojson
"""
import json, sys
from pathlib import Path
from shapely.geometry import shape

ROOT = Path(__file__).resolve().parent.parent
STATES = {"New South Wales": "nsw", "Victoria": "vic", "Queensland": "qld", "South Australia": "sa", "Western Australia": "wa",
          "Tasmania": "tas", "Northern Territory": "nt", "Australian Capital Territory": "act"}


def rings(outline, tolerance, smallest, digits):
    parts = getattr(outline, "geoms", [outline])
    kept = [p.simplify(tolerance) for p in parts if p.area >= smallest]
    return [[[round(x, digits), round(y, digits)] for x, y in p.exterior.coords] for p in sorted(kept, key=lambda p: -p.area)]


def main():
    found = {f["properties"]["name"]: shape(f["geometry"]) for f in json.load(open(sys.argv[1]))["features"] if f["properties"]["admin"] == "Australia"}
    coarse = {}
    for name, state in STATES.items():
        coarse[state] = rings(found[name], .01 if state == "act" else .09, 0 if state == "act" else .06, 2)
        if state == "vic": continue
        west, south, east, north = found[name].bounds
        folder = ROOT / "data" / state
        folder.mkdir(exist_ok=True)
        size = min(east - west, 15)
        fine = rings(found[name], size / 900, size * size / 40000, 3 if state == "act" else 2)
        (folder / "outline.js").write_text("// Built by tools/build-outlines.py from Natural Earth.\nwindow.OUTLINE=" + json.dumps(fine, separators=(",", ":")) + ";\n")
    (ROOT / "assets/australia.js").write_text("// The states and territories, simplified. Built by tools/build-outlines.py from Natural Earth.\nwindow.AUSTRALIA="
                                              + json.dumps(coarse, separators=(",", ":")) + ";\n")


main()
