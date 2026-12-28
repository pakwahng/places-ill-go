// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["darwin", "litchfield", "kakadu", "nitmiluk", "alice-springs", "west-macdonnell", "uluru", "kings-canyon", "berry-springs", "fogg-dam", "karlu-karlu", "mataranka", "finke-gorge"],
  minutes: [
    [],
    [120],
    [200,260],
    [230,225,275],
    [865,860,910,695],
    [960,955,1005,790,100],
    [1185,1180,1230,1020,330,420],
    [1110,1110,1160,945,255,230,245],
    [45,95,185,200,835,930,1160,1085],
    [70,130,170,235,870,965,1195,1120,55],
    [640,640,690,475,230,325,550,475,615,650],
    [270,265,315,105,615,710,935,865,240,275,395],
    [990,985,1035,820,130,120,450,230,960,995,355,740],
  ],
  byFerry: [],
};
