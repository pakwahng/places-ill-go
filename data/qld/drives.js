// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["brisbane", "minjerribah", "noosa", "glass-house-mountains", "springbrook", "kgari", "whitsundays", "cairns", "daintree", "kuranda"],
  minutes: [
    [],
    [115],
    [105,200],
    [60,155,65],
    [85,170,180,135],
    [285,380,225,245,360],
    [780,875,725,740,855,715],
    [1200,1295,1145,1160,1275,1135,460],
    [1365,1460,1305,1325,1440,1295,620,170],
    [1230,1330,1175,1190,1305,1165,490,40,175],
  ],
  byFerry: [],
};
