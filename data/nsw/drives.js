// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["sydney-harbour", "bondi-coogee", "royal-national-park", "blue-mountains", "hunter-valley", "jervis-bay", "port-stephens", "byron-bay", "kiama", "thredbo"],
  minutes: [
    [],
    [15],
    [55,60],
    [90,95,120],
    [125,130,165,180],
    [145,150,125,195,255],
    [145,155,190,205,85,280],
    [465,475,510,520,405,595,390],
    [95,100,80,150,205,55,230,545],
    [345,350,355,385,445,330,470,790,325],
  ],
  byFerry: [],
};
