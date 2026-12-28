// Estimated driving minutes between places, in light traffic. Built by tools/build-drives.py, so don't edit by hand.
// Roads: Overture Maps 2026-12-16.0 and OpenStreetMap contributors (ODbL).
// Row n holds the minutes from place n to each place before it.
window.DRIVES = {
  places: ["brisbane", "minjerribah", "noosa", "glass-house-mountains", "springbrook", "kgari", "whitsundays", "cairns", "daintree", "kuranda", "mount-coot-tha", "lamington", "tamborine", "burleigh", "moreton-island", "redcliffe", "toowoomba", "magnetic-island", "atherton"],
  minutes: [
    [],
    [115],
    [105,200],
    [60,160,65],
    [85,175,180,135],
    [285,380,225,245,355],
    [780,880,725,745,855,715],
    [1205,1300,1150,1165,1280,1140,465],
    [1370,1470,1315,1335,1445,1305,630,175],
    [1235,1330,1175,1195,1305,1165,495,40,180],
    [15,125,115,70,95,290,790,1210,1380,1240],
    [120,205,210,165,110,390,885,1310,1480,1340,125],
    [65,150,155,110,70,335,830,1255,1425,1285,75,80],
    [65,150,160,115,45,335,835,1260,1425,1285,75,100,60],
    [115,200,195,150,180,375,870,1295,1460,1325,120,210,155,160],
    [40,135,90,45,110,270,770,1190,1360,1220,50,145,90,90,130],
    [95,200,190,145,160,365,820,1220,1385,1250,95,185,135,140,200,130],
    [990,1090,935,955,1065,925,250,310,475,335,1000,1100,1045,1045,1080,980,1010],
    [1175,1275,1120,1140,1250,1110,435,95,230,95,1185,1285,1230,1230,1265,1165,1190,280],
  ],
  byFerry: [],
};
