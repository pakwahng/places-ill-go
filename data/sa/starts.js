// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["adelaide", "adelaide-hills", "barossa", "mclaren-vale", "victor-harbor", "kangaroo-island", "flinders-ranges", "mount-gambier", "port-lincoln"],
  minutes: {
    "hamilton-town": [355,345,400,385,390,550,650,100,780],
    "warrnambool-city": [430,420,475,455,465,625,725,145,855],
    "adelaide-city": [5,30,70,45,80,220,300,300,430],
    "glenelg": [15,30,75,40,75,215,305,305,435],
    "salisbury": [30,45,50,60,95,235,285,320,420],
    "noarlunga": [25,40,85,20,55,200,315,315,445],
    "ceduna": [510,525,530,540,575,715,410,800,275],
    "clare": [110,130,100,140,175,315,205,400,360],
    "coober-pedy": [545,560,565,575,610,750,445,835,560],
    "mount-barker": [30,20,90,55,75,225,325,275,455],
    "mount-gambier-city": [295,285,340,320,330,490,590,10,720],
    "murray-bridge": [55,50,95,85,90,250,345,255,480],
    "naracoorte": [225,220,270,255,260,420,520,80,650],
    "port-augusta": [205,225,225,240,275,415,120,500,225],
    "port-lincoln-city": [430,450,450,460,495,635,330,720,5],
    "port-pirie": [155,175,175,190,225,365,165,450,285],
    "renmark": [175,195,145,205,240,380,320,340,495],
    "victor-harbor-town": [65,80,125,50,5,180,355,320,485],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "mount-gambier-city": [{"state":"vic","id":"nelson","name":"Nelson and the Glenelg River","number":155,"area":"Far south-west","photo":true,"minutes":30},{"state":"vic","id":"portland","name":"Portland and Cape Bridgewater","number":102,"area":"The far south-west","photo":true,"minutes":85},{"state":"vic","id":"hamilton","name":"Hamilton","number":151,"area":"Western District","photo":true,"minutes":95},{"state":"vic","id":"budj-bim","name":"Budj Bim","number":103,"area":"Gunditjmara Country","photo":true,"minutes":105},{"state":"vic","id":"port-fairy","name":"Port Fairy","number":55,"area":"South-west coast","photo":true,"minutes":110},{"state":"vic","id":"warrnambool","name":"Warrnambool and Tower Hill","number":52,"area":"South-west coast","photo":true,"minutes":120},{"state":"vic","id":"dunkeld","name":"Dunkeld","number":152,"area":"Southern Grampians","photo":true,"minutes":125},{"state":"vic","id":"arapiles","name":"Mount Arapiles","number":153,"area":"Wimmera","photo":true,"minutes":165}],
    "naracoorte": [{"state":"vic","id":"nelson","name":"Nelson and the Glenelg River","number":155,"area":"Far south-west","photo":true,"minutes":100},{"state":"vic","id":"arapiles","name":"Mount Arapiles","number":153,"area":"Wimmera","photo":true,"minutes":100},{"state":"vic","id":"hamilton","name":"Hamilton","number":151,"area":"Western District","photo":true,"minutes":130},{"state":"vic","id":"dimboola","name":"Dimboola and the Pink Lake","number":154,"area":"Wimmera","photo":true,"minutes":145},{"state":"vic","id":"dunkeld","name":"Dunkeld","number":152,"area":"Southern Grampians","photo":true,"minutes":150},{"state":"vic","id":"portland","name":"Portland and Cape Bridgewater","number":102,"area":"The far south-west","photo":true,"minutes":155},{"state":"vic","id":"budj-bim","name":"Budj Bim","number":103,"area":"Gunditjmara Country","photo":true,"minutes":165},{"state":"vic","id":"port-fairy","name":"Port Fairy","number":55,"area":"South-west coast","photo":true,"minutes":175}],
    "renmark": [{"state":"vic","id":"mildura","name":"Mildura","number":104,"area":"Murray River","photo":true,"minutes":100},{"state":"vic","id":"hattah","name":"Hattah Lakes","number":156,"area":"Mallee","photo":true,"minutes":145}],
  },
};
