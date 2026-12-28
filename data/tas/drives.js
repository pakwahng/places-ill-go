// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["hobart", "kunanyi", "mount-field", "port-arthur", "bruny-island", "freycinet", "bay-of-fires", "launceston", "cradle-mountain", "strahan", "richmond", "huon-valley", "maria-island", "stanley", "mole-creek", "bridestowe", "penguin", "wynyard", "hastings"],
  minutes: [
    [],
    [35],
    [70,95],
    [80,105,140],
    [95,115,160,165],
    [160,185,205,185,245],
    [200,230,230,235,290,110],
    [145,170,175,185,230,140,140],
    [245,270,255,290,335,245,240,125],
    [235,260,200,305,325,330,330,210,130],
    [30,55,75,70,115,140,185,125,225,240],
    [90,100,140,165,155,245,285,230,330,310,115],
    [120,145,165,145,205,145,195,190,295,330,100,205],
    [280,305,290,325,370,280,275,160,155,195,260,365,325],
    [190,220,200,235,280,190,190,70,85,170,175,275,240,150],
    [190,220,220,235,280,190,120,60,170,260,175,275,240,205,120],
    [210,235,215,250,295,205,205,85,90,155,190,295,255,80,80,135],
    [245,270,250,285,330,240,240,120,120,160,225,330,290,50,115,170,45],
    [100,110,165,175,165,255,295,240,340,330,125,90,215,375,285,285,305,340],
  ],
  byFerry: [],
};
