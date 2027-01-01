// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["hobart", "kunanyi", "mount-field", "port-arthur", "bruny-island", "freycinet", "bay-of-fires", "launceston", "cradle-mountain", "strahan", "richmond", "huon-valley", "maria-island", "stanley", "mole-creek", "bridestowe", "penguin", "wynyard", "hastings", "lake-st-clair", "ross", "tamar", "derby", "flinders-island", "queenstown-tas", "zeehan", "corinna", "bicheno", "st-helens", "new-norfolk", "cygnet", "liffey-falls", "sheffield", "devonport", "burnie", "arthur-river", "king-island"],
  minutes: {
    "hobart-city": [5,35,70,90,95,155,210,140,265,270,30,95,125,290,200,190,220,245,100,150,80,180,215,280,225,260,340,150,215,35,60,150,80,75,110,220,145],
    "burnie": [220,250,230,275,310,215,225,100,115,160,205,310,275,70,95,145,20,30,315,195,135,115,175,250,140,125,120,210,230,220,275,95,40,30,5,80,230],
    "devonport": [190,220,200,250,280,185,200,70,100,195,175,280,245,100,70,120,25,60,285,165,105,90,145,220,175,160,155,180,200,190,245,70,20,5,25,105,250],
    "huonville": [35,50,100,120,100,185,240,170,295,300,60,60,155,320,230,220,250,275,65,180,110,210,245,315,255,290,370,180,245,65,25,180,160,165,185,260,410],
    "launceston-city": [140,170,170,195,230,135,145,5,140,240,125,230,195,160,75,55,90,120,235,160,55,45,85,165,220,205,215,130,145,140,195,60,45,50,65,145,295],
    "queenstown": [200,225,165,280,285,305,320,195,130,45,205,280,300,185,165,245,145,145,290,75,210,230,270,345,5,40,160,300,325,165,250,165,95,110,85,160,310],
    "st-helens": [190,220,220,235,280,100,15,130,250,355,175,280,190,275,185,105,205,230,285,255,100,145,60,270,330,320,325,70,5,190,245,170,120,125,145,220,370],
    "swansea": [105,135,155,145,195,55,110,105,225,325,90,195,100,250,160,150,180,205,200,220,55,140,150,245,295,295,300,40,105,120,160,145,100,110,125,205,350],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
    "port-arthur": {"hobart-city":[65,null],"burnie":[255,null],"devonport":[225,null],"huonville":[95,null],"launceston-city":[175,null],"queenstown":[255,null],"st-helens":[215,null],"swansea":[125,null]},
    "launceston": {"hobart-city":[null,155],"burnie":[null,90],"devonport":[null,60],"huonville":[null,185],"launceston-city":[null,20],"queenstown":[null,205],"st-helens":[null,145],"swansea":[null,115]},
  },
  // The closest places in other states, within 180 minutes.
  over: {
  },
};
