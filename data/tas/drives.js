// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["hobart", "kunanyi", "mount-field", "port-arthur", "bruny-island", "freycinet", "bay-of-fires", "launceston", "cradle-mountain", "strahan"],
  minutes: [
    [],
    [35],
    [70,100],
    [80,105,140],
    [95,115,160,165],
    [160,185,205,185,245],
    [200,225,230,235,290,110],
    [140,170,170,185,230,140,135],
    [245,270,255,290,330,240,240,120],
    [235,260,200,300,320,325,325,205,130],
  ],
  byFerry: [],
};
