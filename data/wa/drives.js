// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["fremantle", "rottnest", "swan-valley", "pinnacles", "margaret-river", "albany", "esperance", "ningaloo", "broome", "karijini"],
  minutes: [
    [],
    [50],
    [50,95],
    [145,190,135],
    [185,230,205,300],
    [295,340,300,410,280],
    [535,580,540,650,565,365],
    [890,935,865,755,1045,1145,1385],
    [1450,1495,1425,1390,1605,1700,1810,935],
    [915,960,890,865,1070,1165,1275,585,630],
  ],
  byFerry: [],
};
