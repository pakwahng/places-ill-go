// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["hobart", "kunanyi", "mount-field", "port-arthur", "bruny-island", "freycinet", "bay-of-fires", "launceston", "cradle-mountain", "strahan", "richmond", "huon-valley", "maria-island", "stanley", "mole-creek", "bridestowe"],
  minutes: {
    "hobart-city": [5,35,70,90,95,155,210,140,265,270,30,95,125,290,200,190],
    "burnie": [220,250,230,275,310,215,225,100,115,160,205,310,275,70,95,145],
    "devonport": [190,220,200,250,280,185,200,70,100,195,175,280,245,100,70,120],
    "huonville": [35,50,100,120,100,185,240,170,295,300,60,60,155,320,230,220],
    "launceston-city": [140,170,170,195,230,135,145,5,140,240,125,230,195,160,75,55],
    "queenstown": [200,225,165,280,285,305,320,195,130,45,205,280,300,185,165,245],
    "st-helens": [190,220,220,235,280,100,15,130,250,355,175,280,190,275,185,105],
    "swansea": [105,135,155,145,195,55,110,105,225,325,90,195,100,250,160,150],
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
