// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["darwin", "litchfield", "kakadu", "nitmiluk", "alice-springs", "west-macdonnell", "uluru", "kings-canyon", "berry-springs", "fogg-dam", "karlu-karlu", "mataranka", "finke-gorge", "east-macdonnell", "rainbow-valley", "tiwi-islands", "daly-waters", "tennant-creek", "curtin-springs", "kata-tjuta"],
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
    [935,935,985,770,80,170,395,320,910,945,300,690,200],
    [970,965,1015,800,110,200,335,260,940,975,335,720,230,175],
    [10,120,200,230,865,960,1185,1115,50,70,645,270,990,940,970],
    [360,355,405,195,515,610,840,765,330,365,295,110,640,590,620,360],
    [585,580,630,415,285,380,605,535,555,590,65,335,410,360,390,585,235],
    [1100,1095,1145,935,245,335,90,160,1070,1110,465,850,365,305,250,1100,755,520],
    [1205,1200,1250,1040,345,440,60,265,1175,1210,570,955,470,410,355,1205,860,625,110],
  ],
  byFerry: [],
};
