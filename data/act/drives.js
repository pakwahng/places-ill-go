// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["war-memorial", "lake-burley-griffin", "arboretum", "tidbinbilla", "namadgi", "black-mountain", "parliament-house", "murrumbateman", "gold-creek", "national-zoo", "bungendore"],
  minutes: [
    [],
    [10],
    [15,15],
    [45,45,45],
    [35,35,35,25],
    [10,10,15,45,35],
    [10,10,15,40,35,10],
    [40,40,40,70,60,40,40],
    [25,25,25,55,45,25,25,30],
    [15,15,10,40,30,10,10,40,25],
    [40,40,45,65,55,40,40,55,45,45],
  ],
  byFerry: [],
};
