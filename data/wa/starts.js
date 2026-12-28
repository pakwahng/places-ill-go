// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["fremantle", "rottnest", "swan-valley", "pinnacles", "margaret-river", "albany", "esperance", "ningaloo", "broome", "karijini"],
  minutes: {
    "perth": [30,75,30,120,195,285,520,880,1460,880],
    "fremantle-city": [5,55,45,135,195,285,520,895,1475,895],
    "joondalup": [45,90,30,105,210,300,530,870,1455,875],
    "midland": [45,90,15,130,205,285,515,875,1455,875],
    "rockingham": [40,85,55,155,180,290,520,910,1490,915],
    "albany-city": [295,340,290,400,285,5,350,1145,1725,1145],
    "broome-town": [1480,1525,1445,1420,1645,1725,1840,975,10,630],
    "bunbury": [125,170,135,230,85,250,500,990,1570,990],
    "busselton": [150,200,160,260,45,255,525,1015,1595,1020],
    "carnarvon": [610,655,575,465,770,850,1080,305,970,580],
    "esperance-town": [490,535,485,595,525,315,45,1340,1805,1225],
    "exmouth": [850,895,810,705,1010,1090,1320,60,925,530],
    "geraldton": [300,345,265,155,460,540,770,610,1275,735],
    "kalgoorlie": [420,465,390,485,585,550,305,1220,1540,965],
    "karratha": [1005,1050,970,865,1170,1250,1480,420,575,325],
    "kununurra": [2125,2170,2090,2065,2290,2370,2485,1620,705,1275],
    "mandurah": [60,105,70,165,160,295,525,925,1505,925],
    "port-hedland": [1070,1115,1035,1015,1235,1315,1430,570,425,220],
    "tom-price": [965,1010,930,910,1130,1210,1325,520,695,75],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
    "pinnacles": {"perth":[95,null],"fremantle-city":[110,null],"joondalup":[80,null],"midland":[105,null],"rockingham":[125,null],"albany-city":[375,null],"broome-town":[1440,null],"bunbury":[205,null],"busselton":[230,null],"carnarvon":[515,null],"esperance-town":[570,null],"exmouth":[755,null],"geraldton":[205,null],"kalgoorlie":[455,null],"karratha":[915,null],"kununurra":[2085,null],"mandurah":[140,null],"port-hedland":[1030,null],"tom-price":[925,null]},
  },
  // The closest places in other states, within 180 minutes.
  over: {
  },
};
