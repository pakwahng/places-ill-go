// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["fremantle", "rottnest", "swan-valley", "pinnacles", "margaret-river", "albany", "esperance", "ningaloo", "broome", "karijini", "penguin-island", "mandurah", "yanchep", "mundaring", "york", "busselton", "pemberton", "wave-rock", "kalbarri"],
  minutes: {
    "perth": [30,75,30,120,195,285,520,880,1460,880,60,65,50,50,85,155,220,225,375],
    "fremantle-city": [5,55,45,135,195,285,520,895,1475,895,55,65,65,60,95,155,220,230,390],
    "joondalup": [45,90,30,105,210,300,530,870,1455,875,75,80,30,60,95,170,235,240,365],
    "midland": [45,90,15,130,205,285,515,875,1455,875,70,75,60,30,65,165,230,220,370],
    "rockingham": [40,85,55,155,180,290,520,910,1490,915,25,40,85,70,110,140,205,240,405],
    "albany-city": [295,340,290,400,285,5,350,1145,1725,1145,310,305,330,295,290,265,175,230,640],
    "broome-town": [1480,1525,1445,1420,1645,1725,1840,975,10,630,1510,1515,1470,1470,1450,1605,1670,1595,1230],
    "bunbury": [125,170,135,230,85,250,500,990,1570,990,115,95,160,150,185,50,125,265,485],
    "busselton": [150,200,160,260,45,255,525,1015,1595,1020,145,120,190,175,215,5,105,290,510],
    "carnarvon": [610,655,575,465,770,850,1080,305,970,580,635,640,565,605,640,730,795,785,285],
    "esperance-town": [490,535,485,595,525,315,45,1340,1805,1225,505,500,525,480,430,500,455,235,835],
    "exmouth": [850,895,810,705,1010,1090,1320,60,925,530,875,880,805,845,880,970,1035,1025,515],
    "geraldton": [300,345,265,155,460,540,770,610,1275,735,325,330,255,295,330,420,485,475,135],
    "kalgoorlie": [420,465,390,485,585,550,305,1220,1540,965,450,455,440,380,340,545,600,295,715],
    "karratha": [1005,1050,970,865,1170,1250,1480,420,575,325,1035,1040,965,1005,1035,1130,1195,1185,670],
    "kununurra": [2125,2170,2090,2065,2290,2370,2485,1620,705,1275,2155,2160,2115,2115,2095,2250,2315,2240,1875],
    "mandurah": [60,105,70,165,160,295,525,925,1505,925,50,5,95,85,120,120,185,255,420],
    "port-hedland": [1070,1115,1035,1015,1235,1315,1430,570,425,220,1100,1105,1060,1060,1040,1195,1260,1185,820],
    "tom-price": [965,1010,930,910,1130,1210,1325,520,695,75,995,1000,955,955,935,1090,1155,1080,775],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
    "pinnacles": {"perth":[95,null],"fremantle-city":[110,null],"joondalup":[80,null],"midland":[105,null],"rockingham":[125,null],"albany-city":[375,null],"broome-town":[1440,null],"bunbury":[205,null],"busselton":[230,null],"carnarvon":[515,null],"esperance-town":[570,null],"exmouth":[755,null],"geraldton":[205,null],"kalgoorlie":[455,null],"karratha":[915,null],"kununurra":[2085,null],"mandurah":[140,null],"port-hedland":[1030,null],"tom-price":[925,null]},
  },
  // The closest places in other states, within 180 minutes.
  over: {
  },
};
