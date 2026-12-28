// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["war-memorial", "lake-burley-griffin", "arboretum", "tidbinbilla", "namadgi"],
  minutes: {
    "sydney": [180,185,185,215,210],
    "parramatta": [175,175,180,205,200],
    "penrith": [175,180,180,210,205],
    "campbelltown": [145,150,150,180,175],
    "sutherland": [175,175,180,210,205],
    "batemans-bay": [120,120,130,150,145],
    "cooma": [95,90,95,100,90],
    "goulburn": [65,65,70,100,95],
    "nowra": [160,165,165,195,190],
    "wagga-wagga": [165,170,165,200,195],
    "wollongong": [155,160,160,190,185],
    "canberra": [10,5,10,45,40],
    "belconnen": [15,20,15,50,45],
    "gungahlin": [20,20,20,55,50],
    "tuggeranong": [25,20,20,30,25],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "canberra": [{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":155},{"state":"nsw","id":"kiama","name":"Kiama and the Illawarra","number":209,"area":"Illawarra","photo":true,"minutes":175}],
    "belconnen": [{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":160},{"state":"nsw","id":"kiama","name":"Kiama and the Illawarra","number":209,"area":"Illawarra","photo":true,"minutes":180}],
    "gungahlin": [{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":165},{"state":"nsw","id":"kiama","name":"Kiama and the Illawarra","number":209,"area":"Illawarra","photo":true,"minutes":170},{"state":"nsw","id":"sydney-harbour","name":"Sydney Harbour and Manly","number":201,"area":"Sydney","photo":true,"minutes":175}],
    "tuggeranong": [{"state":"nsw","id":"thredbo","name":"Thredbo and Mount Kosciuszko","number":210,"area":"Snowy Mountains","photo":true,"minutes":145}],
  },
};
