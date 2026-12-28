// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["brisbane", "minjerribah", "noosa", "glass-house-mountains", "springbrook", "kgari", "whitsundays", "cairns", "daintree", "kuranda", "mount-coot-tha", "lamington", "tamborine", "burleigh", "moreton-island", "redcliffe", "toowoomba", "magnetic-island", "atherton"],
  minutes: {
    "ballina": [120,210,225,185,120,365,890,1315,1455,1335,130,160,120,75,210,150,200,1100,1290],
    "tweed-heads": [70,160,175,135,65,320,840,1265,1410,1290,80,110,70,25,160,100,150,1050,1240],
    "brisbane-city": [5,120,115,75,105,260,780,1205,1350,1230,15,125,70,70,110,45,105,990,1180],
    "chermside": [15,125,100,60,115,245,770,1195,1335,1215,25,135,80,80,110,35,110,980,1170],
    "logan": [25,120,125,85,90,270,790,1215,1360,1240,30,110,55,60,115,55,100,1000,1190],
    "ipswich": [35,145,145,100,120,285,805,1235,1375,1255,35,130,80,85,135,75,80,1015,1205],
    "airlie-beach": [780,880,735,755,875,690,5,465,610,490,785,895,840,840,865,770,825,250,440],
    "bundaberg": [245,350,200,225,340,155,560,985,1125,1005,255,360,305,305,335,240,320,770,960],
    "cairns-city": [1205,1305,1160,1180,1300,1110,465,5,150,30,1210,1315,1265,1265,1290,1195,1225,305,95],
    "gladstone": [370,470,325,350,465,280,430,855,1000,880,380,485,430,430,460,365,420,640,830],
    "gold-coast": [60,150,165,120,65,305,830,1255,1395,1275,70,100,60,20,150,90,140,1040,1230],
    "gympie": [115,215,65,90,205,155,680,1105,1250,1130,120,225,170,170,200,105,205,890,1080],
    "hervey-bay": [200,300,155,175,295,75,630,1055,1200,1080,205,315,260,260,285,190,285,840,1030],
    "longreach": [805,910,865,850,890,820,645,785,885,765,805,900,850,855,905,840,735,590,705],
    "mackay": [675,775,625,650,765,580,115,545,685,565,680,785,730,730,760,665,720,325,515],
    "mount-isa": [1230,1335,1290,1275,1310,1240,780,830,935,815,1230,1325,1275,1275,1330,1265,1155,660,755],
    "port-douglas": [1265,1365,1220,1240,1360,1175,525,70,110,65,1270,1380,1325,1325,1350,1255,1285,365,140],
    "rockhampton": [440,540,395,415,535,345,345,770,915,795,445,550,500,500,525,430,485,555,745],
    "roma": [340,445,405,385,425,470,650,960,1105,985,340,435,385,390,440,375,270,750,935],
    "sunshine-coast": [75,175,45,45,170,205,725,1150,1295,1175,80,190,135,135,160,70,170,935,1125],
    "toowoomba": [95,205,200,160,180,335,815,1215,1360,1240,95,190,140,145,195,130,10,1000,1190],
    "townsville": [950,1050,905,925,1045,860,210,265,410,290,955,1065,1010,1010,1035,940,970,45,240],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "brisbane-city": [{"state":"nsw","id":"byron-bay","name":"Byron Bay","number":208,"area":"Northern Rivers","photo":true,"minutes":105}],
    "chermside": [{"state":"nsw","id":"byron-bay","name":"Byron Bay","number":208,"area":"Northern Rivers","photo":true,"minutes":115}],
    "logan": [{"state":"nsw","id":"byron-bay","name":"Byron Bay","number":208,"area":"Northern Rivers","photo":true,"minutes":95}],
    "ipswich": [{"state":"nsw","id":"byron-bay","name":"Byron Bay","number":208,"area":"Northern Rivers","photo":true,"minutes":120}],
    "gold-coast": [{"state":"nsw","id":"byron-bay","name":"Byron Bay","number":208,"area":"Northern Rivers","photo":true,"minutes":70}],
    "sunshine-coast": [{"state":"nsw","id":"byron-bay","name":"Byron Bay","number":208,"area":"Northern Rivers","photo":true,"minutes":170}],
  },
};
