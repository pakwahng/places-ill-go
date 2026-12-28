"""Rebuilds toilets.js for one state: public toilets close to the places in its places.js.

They come from OpenStreetMap, through the Overture Maps release on public cloud storage.
Usage: pip install pyarrow, then: python3 tools/build-toilets.py 2026-12-16.0
Add a state for one other than Victoria: python3 tools/build-toilets.py 2026-12-16.0 tas
Release names are listed at https://docs.overturemaps.org/release/latest/
"""
import json, math, os, subprocess, sys
from pathlib import Path
import pyarrow.fs as fs
import pyarrow.parquet as pq

ROOT = Path(__file__).resolve().parent.parent
FOLDER = ROOT / "data" / (sys.argv[2] if len(sys.argv) > 2 else "")
NEAR_KM = 5
NOT_PUBLIC = {"private", "no", "customers", "permit", "students", "centralkey"}
# Shut when last checked: the Organ Pipes car park and The Nobbies. (lat, lon, km around it)
CLOSED = [(-37.668, 144.767, 0.6), (-38.517, 145.111, 0.6)]

km = lambda a, b: math.hypot((a[1] - b[1]) * 111.3 * math.cos(math.radians(a[0])), (a[0] - b[0]) * 111)


def places():
    code = "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.SITE.dayTrips.map(t=>[t.lat,t.lon])))"
    return json.loads(subprocess.check_output(["node", "-e", code, str(FOLDER / "places.js")]))


def rows(release, pins):
    south, north = min(p[0] for p in pins) - .1, max(p[0] for p in pins) + .1
    west, east = min(p[1] for p in pins) - .1, max(p[1] for p in pins) + .1
    store = fs.S3FileSystem(anonymous=True, region="us-west-2", proxy_options=os.environ.get("HTTPS_PROXY"))
    folder = f"overturemaps-us-west-2/release/{release}/theme=base/type=infrastructure/"
    for info in store.get_file_info(fs.FileSelector(folder)):
        file = pq.ParquetFile(info.path, filesystem=store)
        column = {file.metadata.schema.column(i).path: i for i in range(file.metadata.num_columns)}
        for g in range(file.metadata.num_row_groups):
            stat = lambda name: file.metadata.row_group(g).column(column[f"bbox.{name}"]).statistics
            if stat("xmin").min > east or stat("xmax").max < west or stat("ymin").min > north or stat("ymax").max < south:
                continue
            table = file.read_row_group(g, columns=["class", "source_tags", "bbox"])
            yield from (r for r in table.filter(pq.filters_to_expression([("class", "==", "toilets")])).to_pylist())


def main():
    pins, kept = places(), []
    for row in rows(sys.argv[1], pins):
        box, tags = row["bbox"], dict(row["source_tags"] or [])
        spot = (round((box["ymin"] + box["ymax"]) / 2, 5), round((box["xmin"] + box["xmax"]) / 2, 5))
        if any(word in tags.get("access", "") for word in NOT_PUBLIC): continue
        if not any(km(spot, pin) <= NEAR_KM for pin in pins): continue
        if any(km(spot, (lat, lon)) < size for lat, lon, size in CLOSED): continue
        kept.append([*spot, int(tags.get("wheelchair") == "yes")])
    # One building is often mapped as several toilets. Keep the accessible one.
    single = []
    for spot in sorted(kept, key=lambda s: (-s[2], s)):
        if all(km(spot, other) > 0.04 for other in single): single.append(spot)
    (FOLDER / "toilets.js").write_text(
        "// Public toilets near each place: latitude, longitude, 1 for wheelchair access.\n"
        "// OpenStreetMap contributors (ODbL), through Overture Maps. Built by tools/build-toilets.py.\n"
        f"window.TOILETS={json.dumps(sorted(single), separators=(',', ':'))};\n")
    print(len(single), "toilets")


if __name__ == "__main__":
    main()
