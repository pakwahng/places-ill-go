// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["war-memorial", "lake-burley-griffin", "arboretum", "tidbinbilla", "namadgi", "black-mountain", "parliament-house", "murrumbateman", "gold-creek", "national-zoo", "bungendore"],
  minutes: {
    "sydney": [180,185,185,215,210,180,180,175,180,185,170],
    "parramatta": [175,175,180,205,200,175,175,170,175,175,165],
    "penrith": [175,180,180,210,205,175,180,175,175,180,170],
    "campbelltown": [145,150,150,180,175,145,145,140,145,150,135],
    "sutherland": [175,175,180,210,205,175,175,170,175,180,165],
    "albury": [210,215,215,245,240,210,215,175,200,210,225],
    "batemans-bay": [120,120,130,150,145,125,125,135,125,125,85],
    "cooma": [95,90,95,100,90,95,90,120,105,95,105],
    "goulburn": [65,65,70,100,95,65,65,60,65,70,55],
    "nowra": [160,165,165,195,190,160,165,160,160,165,140],
    "wagga-wagga": [165,170,165,200,195,165,165,130,155,165,180],
    "wollongong": [155,160,160,190,185,155,160,155,155,160,150],
    "canberra": [10,5,10,45,40,10,10,35,20,10,35],
    "belconnen": [15,20,15,50,45,15,15,30,15,15,40],
    "gungahlin": [20,20,20,55,50,20,20,30,10,20,30],
    "tuggeranong": [25,20,20,30,25,20,20,45,30,20,45],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "canberra": [{"state":"nsw","id":"goulburn","name":"Goulburn and the Big Merino","number":280,"area":"Southern Tablelands","photo":true,"minutes":70},{"state":"nsw","id":"wee-jasper","name":"Yass and Wee Jasper","number":283,"area":"Yass Valley","photo":true,"minutes":90},{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":115},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":135},{"state":"nsw","id":"young","name":"Young, the cherry capital","number":281,"area":"Hilltops","photo":true,"minutes":135},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":140},{"state":"nsw","id":"jindabyne","name":"Jindabyne and Perisher","number":282,"area":"Snowy Mountains","photo":true,"minutes":145},{"state":"nsw","id":"murramarang","name":"Batemans Bay and Murramarang","number":233,"area":"South Coast","photo":true,"minutes":150}],
    "belconnen": [{"state":"nsw","id":"goulburn","name":"Goulburn and the Big Merino","number":280,"area":"Southern Tablelands","photo":true,"minutes":70},{"state":"nsw","id":"wee-jasper","name":"Yass and Wee Jasper","number":283,"area":"Yass Valley","photo":true,"minutes":90},{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":110},{"state":"nsw","id":"young","name":"Young, the cherry capital","number":281,"area":"Hilltops","photo":true,"minutes":130},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":135},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":135},{"state":"nsw","id":"tumbarumba","name":"Tumbarumba and Batlow","number":297,"area":"Snowy Valleys","photo":true,"minutes":145},{"state":"nsw","id":"jindabyne","name":"Jindabyne and Perisher","number":282,"area":"Snowy Mountains","photo":true,"minutes":150}],
    "gungahlin": [{"state":"nsw","id":"goulburn","name":"Goulburn and the Big Merino","number":280,"area":"Southern Tablelands","photo":true,"minutes":65},{"state":"nsw","id":"wee-jasper","name":"Yass and Wee Jasper","number":283,"area":"Yass Valley","photo":true,"minutes":95},{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":105},{"state":"nsw","id":"young","name":"Young, the cherry capital","number":281,"area":"Hilltops","photo":true,"minutes":130},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":130},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":130},{"state":"nsw","id":"tumbarumba","name":"Tumbarumba and Batlow","number":297,"area":"Snowy Valleys","photo":true,"minutes":145},{"state":"nsw","id":"murramarang","name":"Batemans Bay and Murramarang","number":233,"area":"South Coast","photo":true,"minutes":145}],
    "tuggeranong": [{"state":"nsw","id":"goulburn","name":"Goulburn and the Big Merino","number":280,"area":"Southern Tablelands","photo":true,"minutes":85},{"state":"nsw","id":"wee-jasper","name":"Yass and Wee Jasper","number":283,"area":"Yass Valley","photo":true,"minutes":95},{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":125},{"state":"nsw","id":"jindabyne","name":"Jindabyne and Perisher","number":282,"area":"Snowy Mountains","photo":true,"minutes":135},{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":145},{"state":"nsw","id":"young","name":"Young, the cherry capital","number":281,"area":"Hilltops","photo":true,"minutes":145},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":150},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":150}],
  },
};
