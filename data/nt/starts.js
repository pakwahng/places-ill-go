// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["darwin", "litchfield", "kakadu", "nitmiluk", "alice-springs", "west-macdonnell", "uluru", "kings-canyon", "berry-springs", "fogg-dam", "karlu-karlu", "mataranka", "finke-gorge", "east-macdonnell", "rainbow-valley", "tiwi-islands", "daly-waters", "tennant-creek", "curtin-springs", "kata-tjuta", "nightcliff", "mary-river", "leliyn", "katherine", "judbarra", "nhulunbuy"],
  minutes: {
    "kununurra": [490,450,510,300,955,1045,1280,1185,465,490,750,360,1100,1010,1045,490,455,715,1190,1295,490,515,355,310,150,745],
    "darwin-city": [5,85,170,200,860,950,1185,1090,50,60,655,265,1005,915,950,10,360,620,1095,1200,15,85,210,210,375,150],
    "alice": [860,825,880,670,5,95,325,235,840,865,240,610,150,60,95,865,520,320,240,345,865,890,730,680,845,1060],
    "jabiru": [170,200,40,260,920,1010,1240,1150,165,135,710,325,1065,975,1010,170,420,680,1155,1260,175,115,270,270,435,710],
    "katherine": [200,160,220,30,670,755,990,895,175,200,460,70,810,720,755,200,165,425,900,1010,200,225,50,5,170,515],
    "palmerston": [20,75,155,185,845,935,1170,1075,35,45,640,250,990,900,935,25,345,605,1080,1185,25,75,195,195,360,640],
    "tennant-creek": [585,545,605,390,285,375,605,515,560,585,65,330,430,340,375,585,240,5,515,625,585,610,450,400,565,780],
    "yulara": [1160,1120,1180,965,300,385,30,200,1135,1160,535,905,440,345,265,1160,815,615,60,50,1160,1185,1025,975,1140,1355],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
    "west-macdonnell": {"kununurra":[980,null],"darwin-city":[885,null],"alice":[30,null],"jabiru":[945,null],"katherine":[690,null],"palmerston":[870,null],"tennant-creek":[305,null],"yulara":[320,null]},
  },
  // The closest places in other states, within 180 minutes.
  over: {
  },
};
