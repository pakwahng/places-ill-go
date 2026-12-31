// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["war-memorial", "lake-burley-griffin", "arboretum", "tidbinbilla", "namadgi", "black-mountain", "parliament-house", "murrumbateman"],
  minutes: {
    "sydney": [180,185,185,215,210,180,180,175],
    "parramatta": [175,175,180,205,200,175,175,170],
    "penrith": [175,180,180,210,205,175,180,175],
    "campbelltown": [145,150,150,180,175,145,145,140],
    "sutherland": [175,175,180,210,205,175,175,170],
    "albury": [210,215,215,245,240,210,215,175],
    "batemans-bay": [120,120,130,150,145,125,125,135],
    "cooma": [95,90,95,100,90,95,90,120],
    "goulburn": [65,65,70,100,95,65,65,60],
    "nowra": [160,165,165,195,190,160,165,160],
    "wagga-wagga": [165,170,165,200,195,165,165,130],
    "wollongong": [155,160,160,190,185,155,160,155],
    "canberra": [10,5,10,45,40,10,10,35],
    "belconnen": [15,20,15,50,45,15,15,30],
    "gungahlin": [20,20,20,55,50,20,20,30],
    "tuggeranong": [25,20,20,30,25,20,20,45],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "canberra": [{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":115},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":135},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":140},{"state":"nsw","id":"murramarang","name":"Batemans Bay and Murramarang","number":233,"area":"South Coast","photo":true,"minutes":150},{"state":"nsw","id":"kangaroo-valley","name":"Kangaroo Valley and Berry","number":216,"area":"Shoalhaven","photo":true,"minutes":155},{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":155},{"state":"nsw","id":"mount-annan","name":"Australian Botanic Garden","number":259,"area":"Mount Annan, South-west Sydney","photo":false,"minutes":155},{"state":"nsw","id":"wollongong","name":"Wollongong and Nan Tien Temple","number":265,"area":"Illawarra","photo":false,"minutes":165}],
    "belconnen": [{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":110},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":135},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":135},{"state":"nsw","id":"murramarang","name":"Batemans Bay and Murramarang","number":233,"area":"South Coast","photo":true,"minutes":150},{"state":"nsw","id":"kangaroo-valley","name":"Kangaroo Valley and Berry","number":216,"area":"Shoalhaven","photo":true,"minutes":155},{"state":"nsw","id":"mount-annan","name":"Australian Botanic Garden","number":259,"area":"Mount Annan, South-west Sydney","photo":false,"minutes":160},{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":160},{"state":"nsw","id":"wagga","name":"Wagga Wagga and Junee","number":229,"area":"The Riverina","photo":true,"minutes":160}],
    "gungahlin": [{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":105},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":130},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":130},{"state":"nsw","id":"murramarang","name":"Batemans Bay and Murramarang","number":233,"area":"South Coast","photo":true,"minutes":145},{"state":"nsw","id":"kangaroo-valley","name":"Kangaroo Valley and Berry","number":216,"area":"Shoalhaven","photo":true,"minutes":150},{"state":"nsw","id":"mount-annan","name":"Australian Botanic Garden","number":259,"area":"Mount Annan, South-west Sydney","photo":false,"minutes":155},{"state":"nsw","id":"wagga","name":"Wagga Wagga and Junee","number":229,"area":"The Riverina","photo":true,"minutes":160},{"state":"nsw","id":"wollongong","name":"Wollongong and Nan Tien Temple","number":265,"area":"Illawarra","photo":false,"minutes":160}],
    "tuggeranong": [{"state":"nsw","id":"gundagai","name":"Gundagai and Tumut","number":241,"area":"Snowy Valleys","photo":true,"minutes":125},{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":145},{"state":"nsw","id":"southern-highlands","name":"Southern Highlands and Fitzroy Falls","number":213,"area":"Bowral","photo":true,"minutes":150},{"state":"nsw","id":"cowra","name":"Cowra Japanese Garden","number":238,"area":"Central West","photo":false,"minutes":150},{"state":"nsw","id":"murramarang","name":"Batemans Bay and Murramarang","number":233,"area":"South Coast","photo":true,"minutes":155},{"state":"nsw","id":"kangaroo-valley","name":"Kangaroo Valley and Berry","number":216,"area":"Shoalhaven","photo":true,"minutes":170},{"state":"nsw","id":"mount-annan","name":"Australian Botanic Garden","number":259,"area":"Mount Annan, South-west Sydney","photo":false,"minutes":170},{"state":"nsw","id":"wagga","name":"Wagga Wagga and Junee","number":229,"area":"The Riverina","photo":true,"minutes":175}],
  },
};
