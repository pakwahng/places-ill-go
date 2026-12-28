// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["fremantle", "rottnest", "swan-valley", "pinnacles", "margaret-river", "albany", "esperance", "ningaloo", "broome", "karijini", "penguin-island", "mandurah", "yanchep", "mundaring", "york", "busselton", "pemberton", "wave-rock", "kalbarri"],
  minutes: [
    [],
    [50],
    [45,90],
    [155,200,145],
    [185,230,195,310],
    [290,335,290,415,270],
    [535,585,535,660,555,370],
    [900,945,875,775,1055,1150,1395],
    [1480,1525,1450,1435,1630,1725,1855,980],
    [920,965,895,875,1075,1170,1300,610,650],
    [55,100,80,190,180,310,560,935,1515,955],
    [55,100,70,180,145,295,540,930,1505,945,50],
    [60,105,55,100,215,320,570,855,1460,900,95,90],
    [60,105,35,170,210,290,530,900,1470,910,90,80,75],
    [95,140,70,200,245,285,480,935,1445,890,125,120,110,60],
    [150,195,165,275,45,255,540,1020,1600,1040,150,110,180,175,215],
    [230,275,245,355,105,180,510,1100,1680,1120,230,190,260,255,295,110],
    [250,295,245,370,345,250,310,1105,1610,1050,280,270,275,240,185,310,335],
    [435,480,410,305,590,685,930,615,1275,885,470,460,390,435,465,555,635,640],
  ],
  byFerry: [],
};
