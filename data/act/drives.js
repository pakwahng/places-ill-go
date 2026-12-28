// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["war-memorial", "lake-burley-griffin", "arboretum", "tidbinbilla", "namadgi"],
  minutes: [
    [],
    [10],
    [15,15],
    [40,40,35],
    [35,35,30,20],
  ],
  byFerry: [],
};
