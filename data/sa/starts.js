// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["adelaide", "adelaide-hills", "barossa", "mclaren-vale", "victor-harbor", "kangaroo-island", "flinders-ranges", "mount-gambier", "port-lincoln", "morialta", "port-adelaide", "deep-creek", "clare-valley", "mannum", "yorke-peninsula", "coober-pedy", "remarkable", "renmark", "naracoorte", "robe", "streaky-bay", "quorn", "ceduna", "burra", "coorong", "monarto", "port-augusta"],
  minutes: {
    "hamilton-town": [355,345,400,385,390,550,650,100,780,355,370,430,455,335,560,880,565,395,130,175,810,580,860,465,290,330,555],
    "horsham": [295,290,340,325,330,495,590,180,720,295,315,375,395,280,500,820,505,325,125,205,755,520,800,405,240,270,495],
    "mildura-city": [270,280,240,305,325,480,415,405,595,280,265,365,265,245,430,695,350,105,345,390,625,370,675,230,265,260,370],
    "warrnambool-city": [430,420,475,455,465,625,725,145,855,430,445,505,530,410,635,955,640,475,205,230,885,655,935,540,360,405,630],
    "adelaide-city": [5,30,70,45,80,220,300,300,430,20,25,105,105,75,210,530,215,180,235,230,460,230,510,115,105,60,205],
    "glenelg": [15,30,75,40,75,215,305,305,435,35,25,100,110,80,215,535,220,185,240,240,470,235,515,120,110,65,210],
    "salisbury": [30,45,50,60,95,235,285,320,420,35,20,120,90,75,200,520,205,165,255,255,450,220,500,100,125,80,195],
    "noarlunga": [25,40,85,20,55,200,315,315,445,45,35,80,120,95,225,545,230,195,250,250,475,245,525,130,125,80,220],
    "ceduna": [510,525,530,540,575,715,410,800,275,520,500,600,450,560,575,595,355,580,740,735,80,340,5,445,610,565,300],
    "clare": [110,130,100,140,175,315,205,400,360,120,105,200,10,140,195,465,125,175,340,335,395,145,440,35,210,165,140],
    "coober-pedy": [545,560,565,575,610,750,445,835,560,555,535,635,485,595,610,5,390,615,775,770,590,375,605,480,645,600,330],
    "mount-barker": [30,20,90,55,75,225,325,275,455,30,45,110,130,55,235,555,240,190,210,210,485,255,535,140,80,35,230],
    "mount-gambier-city": [295,285,340,320,330,490,590,10,720,295,310,370,395,275,500,820,505,345,70,95,750,520,800,405,225,270,495],
    "murray-bridge": [55,50,95,85,90,250,345,255,480,55,70,135,150,30,260,580,265,160,190,190,510,280,560,160,60,20,255],
    "naracoorte": [225,220,270,255,260,420,520,80,650,225,240,300,325,205,430,750,435,275,15,90,680,450,730,335,165,200,425],
    "port-augusta": [205,225,225,240,275,415,120,500,225,220,200,300,150,260,275,335,50,280,435,435,260,40,305,140,305,260,10],
    "port-lincoln-city": [430,450,450,460,495,635,330,720,5,440,425,520,370,480,495,545,275,505,660,655,200,260,275,365,530,485,220],
    "port-pirie": [155,175,175,190,225,365,165,450,285,170,150,250,95,210,220,390,75,230,385,385,320,90,365,95,255,210,70],
    "renmark": [175,195,145,205,240,380,320,340,495,185,170,265,170,150,335,600,255,5,280,310,530,275,575,130,185,180,275],
    "victor-harbor-town": [65,80,125,50,5,180,355,320,485,85,80,50,160,95,265,585,270,235,255,255,515,285,565,170,125,80,260],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "mount-gambier-city": [{"state":"vic","id":"nelson","name":"Nelson and the Glenelg River","number":155,"area":"Far south-west","photo":true,"minutes":30},{"state":"vic","id":"portland","name":"Portland and Cape Bridgewater","number":102,"area":"The far south-west","photo":true,"minutes":85},{"state":"vic","id":"hamilton","name":"Hamilton","number":151,"area":"Western District","photo":true,"minutes":95},{"state":"vic","id":"budj-bim","name":"Budj Bim","number":103,"area":"Gunditjmara Country","photo":true,"minutes":105},{"state":"vic","id":"port-fairy","name":"Port Fairy","number":55,"area":"South-west coast","photo":true,"minutes":110},{"state":"vic","id":"warrnambool","name":"Warrnambool and Tower Hill","number":52,"area":"South-west coast","photo":true,"minutes":120},{"state":"vic","id":"dunkeld","name":"Dunkeld","number":152,"area":"Southern Grampians","photo":true,"minutes":125},{"state":"vic","id":"arapiles","name":"Mount Arapiles","number":153,"area":"Wimmera","photo":true,"minutes":165}],
    "naracoorte": [{"state":"vic","id":"nelson","name":"Nelson and the Glenelg River","number":155,"area":"Far south-west","photo":true,"minutes":100},{"state":"vic","id":"arapiles","name":"Mount Arapiles","number":153,"area":"Wimmera","photo":true,"minutes":100},{"state":"vic","id":"hamilton","name":"Hamilton","number":151,"area":"Western District","photo":true,"minutes":130},{"state":"vic","id":"dimboola","name":"Dimboola and the Pink Lake","number":154,"area":"Wimmera","photo":true,"minutes":145},{"state":"vic","id":"dunkeld","name":"Dunkeld","number":152,"area":"Southern Grampians","photo":true,"minutes":150},{"state":"vic","id":"portland","name":"Portland and Cape Bridgewater","number":102,"area":"The far south-west","photo":true,"minutes":155},{"state":"vic","id":"budj-bim","name":"Budj Bim","number":103,"area":"Gunditjmara Country","photo":true,"minutes":165},{"state":"vic","id":"silo-art","name":"The Silo Art Trail","number":158,"area":"Wimmera and Mallee","photo":false,"minutes":165}],
    "renmark": [{"state":"vic","id":"mildura","name":"Mildura","number":104,"area":"Murray River","photo":true,"minutes":100},{"state":"vic","id":"hattah","name":"Hattah Lakes","number":156,"area":"Mallee","photo":true,"minutes":145},{"state":"vic","id":"pink-lakes","name":"The Pink Lakes","number":157,"area":"Murray-Sunset National Park","photo":false,"minutes":170}],
  },
};
