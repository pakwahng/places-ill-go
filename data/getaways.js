// Weekends and short breaks from Melbourne (vic), Sydney (nsw), Brisbane (qld) and Perth (wa), shown on those four front pages, best known first.
// from: how to get there from each city, as [car, train, boat or plane, words]. A city with no entry doesn't see the break in its list.
// days: one more than nights. stops: [place, minutes, nights after it] in the state's trip planner, with start as the town to plan from.
// cover: the place whose main photo is used. Its credit is repeated in photo, because the page may belong to another state.
window.GETAWAYS_CHECKED = "1 January 2027";
// The four shown first in each city.
window.GETAWAYS_FIRST = { vic: ["great-ocean-road", "hobart", "high-country", "sydney"], nsw: ["blue-mountains-by-train", "hunter-and-newcastle", "jervis-bay", "melbourne"],
  qld: ["noosa", "byron-bay", "kgari-and-hervey-bay", "granite-belt"], wa: ["margaret-river", "rottnest", "pinnacles-and-kalbarri", "albany-and-denmark"] };
window.GETAWAYS = [
  { id: "great-ocean-road",
    name: "Great Ocean Road",
    nights: 2,
    state: "vic",
    cover: "twelve-apostles",
    from: {"vic": ["car", "Leave from the Torquay end and come home inland through Colac, which takes about 3 hours."], "nsw": ["plane", "Fly to Melbourne, about 1 hr 30 min, and hire a car at the airport."], "qld": ["plane", "Fly to Melbourne, about 2 hr 25 min, and hire a car at the airport."], "wa": ["plane", "Fly to Melbourne, about 3 hr 35 min, and hire a car at the airport."]},
    why: "Surf towns, rainforest and the Twelve Apostles, slowly enough to stop.",
    best: "February to April, once the holiday traffic has gone. Winter is wild and quiet.",
    days: [
      ["Torquay to Apollo Bay","Have coffee in Torquay and look over Bells Beach. Stop in Lorne for lunch and the view from Teddys Lookout, then follow the coast to Apollo Bay for the night."],
      ["Rainforest, then the Apostles","Walk the short loop at Maits Rest, then drive on to Port Campbell. See Loch Ard Gorge in the afternoon and the Twelve Apostles near sunset. Sleep in Port Campbell."],
      ["The quiet end, then home","See London Bridge and the Grotto before the tour buses arrive. Drive home inland."]
    ],
    book: [
      "A timed entry for the Twelve Apostles. It's free until 12 April 2027.",
      "Beds in Port Campbell, which has few of them."
    ],
    stops: [["torquay",60],["lorne",120],["cape-otway",120,1],["twelve-apostles",240,1]],
    guides: [["vic","torquay","Torquay"],["vic","lorne","Lorne"],["vic","cape-otway","Apollo Bay and Cape Otway"],["vic","twelve-apostles","Twelve Apostles and Port Campbell"]],
    photo: {"alt":"Loch Ard Gorge at sunset, a few minutes from the Twelve Apostles","credit":"Kegzy75","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Great_Ocean_Road_Apostles.jpg"} },
  { id: "blue-mountains-by-train",
    name: "Blue Mountains by train",
    nights: 2,
    state: "nsw",
    cover: "blue-mountains",
    from: {"nsw": ["train", "About 2 hours from Central to Katoomba, roughly every hour. Opal caps an adult at $9.65 a day from Friday to Sunday."], "vic": ["plane", "Fly to Sydney, about 1 hr 30 min, then take the train from Central, about 2 hours."], "qld": ["plane", "Fly to Sydney, about 1 hr 30 min, then take the train from Central, about 2 hours."]},
    why: "Cliffs, waterfalls and scones, with a station in every village.",
    best: "April and May, and September to November.",
    days: [
      ["Leura and Echo Point","Get off at Leura for lunch. Walk part of the Prince Henry Cliff Walk to the Three Sisters, and sleep in Katoomba."],
      ["Blackheath","Take the train to Blackheath and walk or taxi to Govetts Leap. If you're fit, do the Grand Canyon loop, 3 to 4 hours."],
      ["Wentworth Falls","Stop at Wentworth Falls on the way home. Walk down through Charles Darwin Walk from near the station."]
    ],
    book: [
      "Dinner and rooms on weekends. Check for trackwork the night before, because buses add 30 to 60 minutes."
    ],
    guides: [["nsw","blue-mountains","Blue Mountains"],["nsw","blackheath","Blackheath and the Grand Canyon"]],
    photo: {"alt":"Upper Wentworth Falls pouring over a sandstone overhang","credit":"Diliff","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Upper_Wentworth_Falls%2C_NSW%2C_Australia_-_Nov_2008.jpg"} },
  { id: "hobart",
    name: "Hobart",
    nights: 3,
    state: "tas",
    cover: "hobart",
    from: {"vic": ["plane", "Fly direct, about 1 hr 15 min."], "nsw": ["plane", "Fly direct, about 1 hr 55 min."], "qld": ["plane", "Fly direct, about 2 hr 45 min."], "wa": ["plane", "Fly direct, about 4 hours."]},
    why: "Mona, a Saturday market and convict ruins above the sea.",
    best: "December to March. June is dark, cold and fun, with the winter festival.",
    days: [
      ["The waterfront","Walk through Battery Point to the docks for seafood. If the sky is clear, drive up kunanyi for the last light."],
      ["Salamanca and Mona","Go to Salamanca Market if it's Saturday. Take the ferry to Mona and give it at least three hours."],
      ["Port Arthur","Drive out past the Tessellated Pavement and Tasman Arch. The Port Arthur ticket includes a harbour cruise."],
      ["Bruny or Mount Field","With a late flight, see Russell Falls at Mount Field. Bruny Island needs a full day, so add a night for it."]
    ],
    book: [
      "Mona, $45 for an adult. It's closed on Tuesday and Wednesday, apart from Wednesday 6 January 2027."
    ],
    start: "hobart-city",
    stops: [["kunanyi",90],["hobart",420,2],["port-arthur",270,1],["mount-field",150]],
    guides: [["tas","kunanyi","kunanyi / Mount Wellington"],["tas","hobart","Hobart and Mona"],["tas","port-arthur","Port Arthur and the Tasman cliffs"],["tas","mount-field","Mount Field"]],
    photo: {"alt":"Sandstone warehouses at Salamanca with snow on kunanyi behind","credit":"Cheng Fei","licence":"CC BY-SA 2.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/2.0/","source":"https://commons.wikimedia.org/wiki/File:Hobart_Tasmania_Salamanca_Place.jpg"} },
  { id: "reef-and-rainforest",
    name: "The reef and the Daintree",
    nights: 5,
    state: "qld",
    cover: "outer-reef",
    from: {"vic": ["plane", "Fly direct to Cairns, about 3 hr 30 min."], "nsw": ["plane", "Fly direct to Cairns, about 3 hours."], "qld": ["plane", "Fly direct to Cairns, about 2 hr 20 min."], "wa": ["plane", "Fly direct to Cairns, about 4 hr 20 min, on some days. Otherwise change in Brisbane."]},
    why: "Two World Heritage places that meet at the water's edge.",
    best: "May to October, which is dry and has no stingers. From November to May it's hot, wet and cheaper.",
    days: [
      ["Cairns","Swim in the Esplanade lagoon and have dinner on the boardwalk."],
      ["Kuranda","Go up by the old railway and down by the Skyrail cable car."],
      ["Up the coast","Drive to Port Douglas, about an hour and one of the best roads in the country. Walk up Flagstaff Hill."],
      ["The reef","Take a full-day boat to the outer reef. Choose a calm day if you can."],
      ["The Daintree","Start with Mossman Gorge, then take the ferry north to Cape Tribulation. Don't swim, because of crocodiles."],
      ["Home","Have breakfast on Four Mile Beach and drive back to Cairns."]
    ],
    book: [
      "The reef boat, for early in the trip, so you can move it if the wind comes up."
    ],
    start: "cairns-city",
    stops: [["cairns",180,1],["kuranda",360,1],["port-douglas",240,1],["outer-reef",480,1],["daintree",300,1]],
    guides: [["qld","cairns","Cairns and the reef"],["qld","kuranda","Kuranda"],["qld","port-douglas","Port Douglas"],["qld","outer-reef","Great Barrier Reef day trip"],["qld","daintree","Daintree and Cape Tribulation"]],
    photo: {"alt":"Pink and cream corals on the outer reef","credit":"Gökhan Tolun","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Great_Barrier_Reef_Corals.jpg"} },
  { id: "hunter-and-newcastle",
    name: "Hunter wine and Newcastle",
    nights: 2,
    state: "nsw",
    cover: "hunter-valley",
    from: {"nsw": ["car", "About 2 hours by the motorway, or a bit longer through Wollombi."], "vic": ["plane", "Fly to Newcastle, about 1 hr 35 min, then drive about 50 minutes."], "qld": ["plane", "Fly to Newcastle, about 1 hr 15 min, then drive about 50 minutes."]},
    why: "Vineyards on Saturday, ocean baths on Sunday.",
    best: "March to May, and September to November. The middle of summer is hot.",
    days: [
      ["Wollombi and Pokolbin","Take the old road through Wollombi and stop for coffee. Have a long lunch, then see one big cellar door and one small one."],
      ["Morning wine, afternoon sea","Drive up to Bimbadeen Lookout, then see Morpeth's old main street. Get to Newcastle in time for a swim at Merewether Ocean Baths."],
      ["Bathers Way","Walk the clifftop from Merewether to Nobbys, about 6 km one way, and swim on the way. Have lunch on Darby Street and drive home."]
    ],
    book: [
      "Lunch and tastings on weekends. Rooms fill when there's a concert, so check before you choose dates."
    ],
    stops: [["wollombi",60],["hunter-valley",300,1],["morpeth",90],["newcastle",300,1]],
    guides: [["nsw","wollombi","Wollombi"],["nsw","hunter-valley","Hunter Valley"],["nsw","morpeth","Morpeth and Maitland"],["nsw","newcastle","Newcastle"]],
    photo: {"alt":"Vineyards at Pokolbin under a wide sky","credit":"Gmie223","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Pokolbin%2C_The_Hunter_Valley%2C_NSW.jpg"} },
  { id: "wilsons-prom",
    name: "Wilsons Prom",
    nights: 2,
    state: "vic",
    cover: "wilsons-promontory",
    from: {"vic":["car","About 3 hours. Shop in Leongatha or Foster on the way."]},
    why: "Squeaky white sand, granite peaks and wombats at dusk.",
    best: "February to April for warm water, and September to November for wildflowers.",
    days: [
      ["Fish Creek and Cape Liptrap","Break the drive with lunch at Fish Creek, then walk out to the lighthouse at Cape Liptrap. Sleep at Tidal River, Yanakie or Foster."],
      ["Beaches and a big view","Climb Mount Oberon first thing, about 2 hours return. Swim at Norman Beach, then cross the rocks to Squeaky Beach late in the day. Look for wombats near dusk."],
      ["One more walk","Take the easy track to Lilly Pilly Gully, have a last swim, and drive home."]
    ],
    book: [
      "Tidal River, months ahead for summer and long weekends. Foster and Yanakie are the fallback."
    ],
    stops: [["waratah-bay",120],["wilsons-promontory",240,2]],
    guides: [["vic","waratah-bay","Fish Creek and Cape Liptrap"],["vic","wilsons-promontory","Wilsons Promontory"]],
    photo: {"alt":"Norman Beach and Tidal River from the top of Mount Oberon","credit":"Emanuele.ancona","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Norman_Beach%2C_Tidal_River%2C_and_squeaky_beach_from_Mt_Oberon_summit.jpg"} },
  { id: "jervis-bay",
    name: "Jervis Bay and the South Coast",
    nights: 2,
    state: "nsw",
    cover: "jervis-bay",
    from: {"nsw":["car","About 2 hr 50 min by the coast road and the motorway."]},
    why: "White sand, clear water and doughnuts on the way.",
    best: "November to April for swimming. Whales pass from June to November.",
    days: [
      ["Sea Cliff Bridge and Kiama","Drive the coast from Stanwell Tops over the Sea Cliff Bridge. See the Kiama Blowhole, stop in Berry, and sleep in Huskisson."],
      ["Four beaches","Walk the White Sands Walk from Greenfield Beach to Hyams Beach. Spend the afternoon at Murrays Beach in Booderee National Park."],
      ["Dolphins, then home","Take a morning cruise from Huskisson, or see the ruins at Cape St George. Eat fish and chips on the grass before you leave."]
    ],
    book: [
      "Beds from December to January, early. Booderee costs $20 a day for a car."
    ],
    stops: [["wollongong",60],["kiama",90],["jervis-bay",240,2]],
    guides: [["nsw","wollongong","Wollongong and Nan Tien Temple"],["nsw","kiama","Kiama and the Illawarra"],["nsw","jervis-bay","Jervis Bay"]],
    photo: {"alt":"White sand and clear water at Hyams Beach","credit":"Nick-D","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Hyams_Beach_December_2026.jpg"} },
  { id: "uluru",
    name: "Uluru",
    nights: 3,
    state: "nt",
    cover: "uluru",
    from: {"vic": ["plane", "Fly direct to Ayers Rock Airport, about 3 hours, on some days. Otherwise change in Sydney."], "nsw": ["plane", "Fly direct to Ayers Rock Airport, about 3 hr 30 min."], "qld": ["plane", "Fly to Ayers Rock Airport with a change, usually in Sydney. Allow most of a day each way."], "wa": ["plane", "Fly to Ayers Rock Airport with a change in Melbourne or Sydney. Allow a full day each way."]},
    why: "Sunrise, the base walk and more stars than you've ever seen.",
    best: "May to September. In summer it's often close to 40 degrees, and walks shut by late morning.",
    days: [
      ["Sunset","Land around the middle of the day, buy a park pass online, and watch the rock change colour."],
      ["The base walk","Start at first light for the 10.6 km walk, about 3.5 hours. See the Cultural Centre before lunch, and the Field of Light after dark."],
      ["Kata Tjuta","Walk the Valley of the Winds early, or Walpa Gorge for something shorter. Stay at the dune viewing area for sunset."],
      ["One more sunrise","Walk to the Mutitjulu waterhole before your flight."]
    ],
    book: [
      "A room at Yulara, as there's nowhere else to stay close by. The park pass is $38 for three days."
    ],
    start: "yulara",
    stops: [["uluru",420,2],["kata-tjuta",300,1]],
    guides: [["nt","uluru","Uluru and Kata Tjuta"],["nt","kata-tjuta","Kata Tjuta"]],
    photo: {"alt":"Uluru glowing at sunset above pale grass","credit":"Matheus Hobold Sovernigo","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Golden_Uluru_Sunset.jpg"} },
  { id: "melbourne",
    name: "Melbourne",
    nights: 3,
    state: "vic",
    cover: "city-laneways",
    from: {"nsw": ["plane", "Fly about 1 hr 30 min, then take the airport bus to the city. You only need a car for the last day."], "qld": ["plane", "Fly about 2 hr 25 min, then take the airport bus to the city. You only need a car for the last day."], "wa": ["plane", "Fly about 3 hr 35 min, then take the airport bus to the city. You only need a car for the last day."]},
    why: "Laneways, big sport, good coffee and a day in the wine country.",
    best: "March to May, and October and November. Bring a layer in any month.",
    days: [
      ["Laneways and markets","Start at Queen Victoria Market, then walk the arcades and Hosier Lane. See the State Library's domed reading room."],
      ["Art and the MCG","Visit the NGV in the morning and tour the MCG in the afternoon. Better still, go to a match."],
      ["Fitzroy and St Kilda","Browse Gertrude and Smith Streets, then take the tram to St Kilda for cake on Acland Street and the pier."],
      ["The Yarra Valley","Hire a car for the day. See Healesville Sanctuary and have lunch at a winery on the way back."]
    ],
    book: [
      "Rooms go early for the Australian Open in January, the Grand Prix in March and the footy finals in September."
    ],
    start: "melbourne",
    stops: [["city-laneways",240,1],["southbank",300,1],["fitzroy",150],["st-kilda",150,1],["healesville",240]],
    guides: [["vic","city-laneways","City laneways and arcades"],["vic","southbank","The MCG, Southbank and Queen Victoria Market"],["vic","fitzroy","Fitzroy and Collingwood"],["vic","st-kilda","St Kilda and Brighton"],["vic","healesville","Healesville"]],
    photo: {"alt":"A white scooter parked beside a wall of street art in Hosier Lane","credit":"AFP","licence":"CC BY 2.0","licenceUrl":"https://creativecommons.org/licenses/by/2.0/","source":"https://commons.wikimedia.org/wiki/File:Hosier_Lane_Melbourne_Australia.jpg"} },
  { id: "sydney",
    name: "Sydney",
    nights: 3,
    state: "nsw",
    cover: "sydney-harbour",
    from: {"vic": ["plane", "Fly about 1 hr 30 min, then take the train to the city. You don't need a car."], "qld": ["plane", "Fly about 1 hr 30 min, then take the train to the city. You don't need a car."], "wa": ["plane", "Fly about 4 hr 15 min, then take the train to the city. You don't need a car."]},
    why: "The harbour, the ocean and the mountains, all by public transport.",
    best: "March to May, and September to November.",
    days: [
      ["The harbour","Walk from the Opera House through the Botanic Garden. Wander The Rocks and have dinner at Barangaroo."],
      ["Manly by ferry","Take the ferry from Circular Quay, sit outside, and swim at Shelly Beach. Keen walkers can come back over the Spit to Manly track, 10 km."],
      ["Bondi to Coogee","Walk the clifftop, 6 km, and swim along the way. Have dinner in Newtown."],
      ["Taronga or the mountains","See the giraffes with the skyline behind them, or take the early train to Katoomba if you fly home late."]
    ],
    book: [
      "Taronga is cheaper online. Avoid Vivid in late May and June unless you want the crowds."
    ],
    start: "sydney",
    stops: [["sydney-harbour",360,1],["spit-to-manly",270,1],["bondi-coogee",240,1],["taronga",240]],
    guides: [["nsw","sydney-harbour","Sydney Harbour and Manly"],["nsw","spit-to-manly","Spit Bridge to Manly walk"],["nsw","bondi-coogee","Bondi to Coogee"],["nsw","taronga","Taronga Zoo"]],
    photo: {"alt":"The sails of the Sydney Opera House from the water","credit":"Windmemories","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:20230722_Sydney_Opera_House.jpg"} },
  { id: "high-country",
    name: "Beechworth and Bright",
    nights: 3,
    state: "vic",
    cover: "bright",
    from: {"vic":["car","About 3 hours to Beechworth, most of it on the Hume Freeway."],"nsw":["car","About 6 hours on the Hume Highway, so go for a long weekend at least."]},
    why: "Honey-coloured streets, mountain roads and a river to swim in.",
    best: "Late April for autumn colour, and December to March for swimming and walking.",
    days: [
      ["Milawa and Beechworth","Buy cheese in Milawa and have lunch at a winery. Walk Ford Street in Beechworth, then have pizza at Bridge Road Brewers."],
      ["To Bright by the river","See Woolshed Falls, then drive to Bright, about 50 minutes. Walk the Canyon Walk and swim at Howitt Park."],
      ["Up Mount Buffalo","Drive to the Gorge and Lake Catani, then climb the Horn for the view. Bring lunch in case the Chalet cafe is shut."],
      ["Bikes, then home","Ride the rail trail to Porepunkah and back before you leave."]
    ],
    book: [
      "Bright in April and during the autumn festival, a long way ahead."
    ],
    stops: [["king-valley",150],["beechworth",150,1],["bright",240,2],["mount-buffalo",240]],
    guides: [["vic","king-valley","Milawa and the King Valley"],["vic","beechworth","Beechworth"],["vic","bright","Bright"],["vic","mount-buffalo","Mount Buffalo"]],
    photo: {"alt":"Autumn leaves along the Ovens River at the start of the Canyon Walk","credit":"Khlim28","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Autumn_at_Canyon_walk.jpg"} },
  { id: "whitsundays",
    name: "Whitsundays",
    nights: 4,
    state: "qld",
    cover: "whitsundays",
    from: {"vic": ["plane", "Fly direct to Proserpine, about 3 hours, or Hamilton Island when flights are running."], "nsw": ["plane", "Fly direct to Proserpine, about 2 hr 30 min, or Hamilton Island, about 2 hr 30 min."], "qld": ["plane", "Fly direct to Proserpine, about 1 hr 40 min, or Hamilton Island, about 1 hr 45 min."], "wa": ["plane", "Fly to Proserpine or Hamilton Island with a change in Brisbane. Allow a full day each way."]},
    why: "Whitehaven Beach, and a boat to get you there.",
    best: "June to October. The sea has stingers from about November to May, so wear a suit.",
    days: [
      ["Airlie Beach","Swim in the free lagoon and book your boats."],
      ["Whitehaven","Take a day trip that includes Hill Inlet lookout. That's the view on every postcard."],
      ["The reef","Go out to the outer reef, or sail around the closer islands."],
      ["Hamilton Island","Take the ferry over for the day. Climb Passage Peak early, then swim at Catseye Beach."],
      ["Home","Have breakfast by the water and take the shuttle to the airport."]
    ],
    book: [
      "A Whitehaven trip that stops at Hill Inlet, because some don't."
    ],
    start: "airlie-beach",
    stops: [["whitsundays",480,3],["hamilton-island",360,1]],
    guides: [["qld","whitsundays","Whitsundays and Whitehaven Beach"],["qld","hamilton-island","Hamilton Island"]],
    photo: {"alt":"Swirls of white sand and turquoise water at the end of Whitehaven Beach","credit":"DANIEL JULIE","licence":"CC BY 2.0","licenceUrl":"https://creativecommons.org/licenses/by/2.0/","source":"https://commons.wikimedia.org/wiki/File:Whitehaven_view_from_The_Southern_Hill.jpg"} },
  { id: "canberra",
    name: "Canberra",
    nights: 2,
    state: "act",
    cover: "war-memorial",
    from: {"nsw": ["car", "About 3 hours on the motorway, or about 4 hr 30 min by train, three times a day."], "vic": ["plane", "Fly direct, about 1 hr 10 min. Everything is close to the airport."], "qld": ["plane", "Fly direct, about 1 hr 45 min. Everything is close to the airport."], "wa": ["plane", "Fly direct, about 3 hr 50 min, on some days. Everything is close to the airport."]},
    why: "Big museums, most of them free, and bush at the edge of town.",
    best: "March to May, and September for the flowers.",
    days: [
      ["The lake and the galleries","See the National Gallery and walk through its sculpture garden to the lake. Have dinner at Kingston Foreshore."],
      ["War Memorial and the Arboretum","Give the morning to the War Memorial. See the bonsai at the Arboretum, then be back for the Last Post in the late afternoon."],
      ["Parliament or platypus","Visit Parliament House and Old Parliament House, or drive to Tidbinbilla, about 45 minutes, for kangaroos and koalas."]
    ],
    book: [
      "Last Post places are booked online and free. Parts of the War Memorial are closed for building work."
    ],
    start: "canberra",
    stops: [["lake-burley-griffin",240,1],["war-memorial",240],["arboretum",120,1],["tidbinbilla",240]],
    guides: [["act","lake-burley-griffin","Lake Burley Griffin and the galleries"],["act","war-memorial","Australian War Memorial"],["act","arboretum","National Arboretum"],["act","tidbinbilla","Tidbinbilla"]],
    photo: {"alt":"The front of the Australian War Memorial","credit":"Shkuru Afshar","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Australian_War_Memorial_front_view.jpg"} },
  { id: "cradle-mountain",
    name: "Cradle Mountain and the Tamar",
    nights: 3,
    state: "tas",
    cover: "cradle-mountain",
    from: {"vic": ["plane", "Fly direct to Launceston, about 1 hr 10 min. Hire a car."], "nsw": ["plane", "Fly direct to Launceston, about 1 hr 45 min. Hire a car."], "qld": ["plane", "Fly direct to Launceston, about 2 hr 35 min. Hire a car."], "wa": ["plane", "Fly to Launceston with a change in Melbourne. Hire a car."]},
    why: "Wombats and a mirror lake, then cool-climate wine.",
    best: "December to April. Late April has the golden beech.",
    days: [
      ["Launceston to Cradle","Walk into Cataract Gorge, then drive about 2 hr 20 min to Cradle Mountain. Look for wombats at Ronny Creek near dusk."],
      ["Dove Lake","Take the shuttle to Dove Lake and walk the 6 km circuit, 2 to 3 hours. Have a spare plan, because it often rains."],
      ["Mole Creek, then the Tamar","See a cave at Mole Creek on the way back. Sleep in Launceston."],
      ["Cellar doors","Follow the Tamar north for sparkling wine before your flight."]
    ],
    book: [
      "A room near the park, months ahead for summer, and the Icon Daily Pass, $29.80 for an adult, which includes the shuttle."
    ],
    start: "launceston-city",
    stops: [["cradle-mountain",420,2],["mole-creek",120],["launceston",240,1]],
    guides: [["tas","cradle-mountain","Cradle Mountain"],["tas","mole-creek","Mole Creek Caves and Deloraine"],["tas","launceston","Launceston and the Tamar Valley"]],
    photo: {"alt":"Cradle Mountain in cloud above Dove Lake","credit":"Peripitus","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Misty_cradle_mountain_and_lake_-_tasmania.jpg"} },
  { id: "byron-bay",
    name: "Byron Bay",
    nights: 3,
    state: "nsw",
    cover: "byron-bay",
    from: {"vic": ["plane", "Fly to Ballina or the Gold Coast, about 2 hr 10 min. Hire a car."], "nsw": ["plane", "Fly to Ballina, about 1 hr 20 min. Hire a car, or drive about 8 hours with a stop overnight."], "qld": ["car", "About 2 hours on the motorway. Allow longer on Friday afternoons."], "wa": ["plane", "Fly to Brisbane, about 4 hr 35 min, then drive about 2 hours."]},
    why: "A lighthouse walk, warm water and lunch in the hills.",
    best: "March to May for warm sea and smaller crowds, and June to October for whales.",
    days: [
      ["Settle in","Swim at the Pass or Wategos, then have an early dinner."],
      ["Cape Byron","Walk the 3.7 km loop at sunrise, when parking is easy. Spend the rest of the day on the beach."],
      ["The hinterland","Browse Bangalow, see Minyon Falls, and book a long lunch at Newrybar or Federal."],
      ["The Tweed","If you fly from the Gold Coast, stop at the Tweed Regional Gallery at Murwillumbah. It's open Wednesday to Sunday."]
    ],
    book: [
      "Rooms, well ahead for school holidays, Easter and the music festivals."
    ],
    start: "ballina",
    stops: [["byron-bay",420,2],["byron-hinterland",240,1],["tweed",120]],
    guides: [["nsw","byron-bay","Byron Bay"],["nsw","byron-hinterland","Bangalow, Minyon Falls and Nimbin"],["nsw","tweed","The Tweed and Murwillumbah"]],
    photo: {"alt":"The lighthouse on the green headland at Cape Byron, from the air","credit":"Maksym Kozlenko","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:2020-12-19_Cape_Byron_Lighthouse.jpg"} },
  { id: "spa-country",
    name: "Spa country and gold towns",
    nights: 2,
    state: "vic",
    cover: "daylesford",
    from: {"vic":["car","About 1 hr 45 min to Daylesford."]},
    why: "Mineral springs, long lunches and main streets that haven't changed much.",
    best: "April and May for the leaves, or winter with a fire going.",
    days: [
      ["Trentham and Daylesford","Look at Trentham Falls and have lunch in town. Walk around Lake Daylesford before dinner."],
      ["Springs and a slow day","Taste the water at Hepburn Mineral Springs, walk the Peace Mile, and see the gardens on Wombat Hill. Spend the afternoon at the bathhouse or the Convent gallery."],
      ["Castlemaine and Maldon","On Sunday, start at Daylesford's market. Have lunch at the Mill in Castlemaine, then walk Maldon's main street before the drive home."]
    ],
    book: [
      "The Hepburn Bathhouse and Saturday dinner."
    ],
    stops: [["trentham",90],["daylesford",360,2],["castlemaine-maldon",180]],
    guides: [["vic","trentham","Trentham"],["vic","daylesford","Daylesford"],["vic","castlemaine-maldon","Castlemaine and Maldon"]],
    photo: {"alt":"Clouds reflected in Lake Daylesford","credit":"Canberranone","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Lake_Daylesford_2.jpg"} },
  { id: "dunes-and-lighthouses",
    name: "Port Stephens and Seal Rocks",
    nights: 3,
    state: "nsw",
    cover: "myall-lakes",
    from: {"nsw":["car","About 2 hr 35 min to Nelson Bay."],"vic":["plane","Fly to Newcastle, about 1 hr 35 min. Its airport is about 40 minutes from Nelson Bay."]},
    why: "Dolphins, giant dunes and a lighthouse above two beaches.",
    best: "February to May. Seal Rocks is very busy over Christmas.",
    days: [
      ["Nelson Bay","Have oysters on the way, then swim at Shoal Bay."],
      ["Tomaree and the dunes","Climb Tomaree Head before the heat, an hour or more return. Take a dolphin cruise or a dune tour in the afternoon."],
      ["Up to Seal Rocks","Drive around to Seal Rocks and walk up to Sugarloaf Point Lighthouse. Swim at Number One Beach."],
      ["Myall Lakes","Paddle or picnic by the lake before the drive home. The Bombah Point ferry takes cash only."]
    ],
    book: [
      "Seal Rocks has few beds. Forster is the fallback, about 40 minutes away."
    ],
    stops: [["port-stephens",420,2],["myall-lakes",360,1]],
    guides: [["nsw","port-stephens","Port Stephens"],["nsw","myall-lakes","Seal Rocks and Myall Lakes"]],
    photo: {"alt":"A curve of golden sand and blue water at Seal Rocks","credit":"Maksym Kozlenko","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Seal_Rocks_beach.jpg"} },
  { id: "perth-and-margaret-river",
    name: "Perth, Rottnest and Margaret River",
    nights: 6,
    state: "wa",
    cover: "rottnest",
    from: {"vic": ["plane", "Fly to Perth, about 4 hours."], "nsw": ["plane", "Fly to Perth, about 5 hours."], "qld": ["plane", "Fly to Perth, about 5 hr 20 min."]},
    why: "Quokkas, wine and beaches worth crossing the country for.",
    best: "October to April for beaches, and September for wildflowers.",
    days: [
      ["Fremantle","Tour the old prison, then have a beer on the fishing boat harbour."],
      ["Rottnest Island","Take the ferry and hire a bike. Swim at the Basin and Little Salmon Bay. You'll meet quokkas around the settlement."],
      ["South to Busselton","Drive about 2 hr 30 min and walk out on the jetty."],
      ["Wine country","See two or three cellar doors around Wilyabrup, with lunch at one of them."],
      ["Caves and capes","Go underground at Lake Cave, look for stingrays at Hamelin Bay, and finish at Cape Leeuwin."],
      ["Back to Perth","Drive north and watch the sunset from Kings Park."],
      ["Home","Have breakfast at Cottesloe if your flight is late enough."]
    ],
    book: [
      "The Rottnest ferry, $90 return for an adult from Fremantle with the island fee. Cheaper days come up on sale."
    ],
    start: "perth",
    stops: [["fremantle",300,1],["rottnest",420,1],["busselton",180,1],["margaret-river",420,2],["kings-park",120,1]],
    guides: [["wa","fremantle","Fremantle"],["wa","rottnest","Rottnest Island"],["wa","busselton","Busselton and Dunsborough"],["wa","margaret-river","Margaret River"],["wa","kings-park","Kings Park and Perth city"]],
    photo: {"alt":"A quokka on Rottnest Island","credit":"SeanMack","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Rottnest_Quokka_2004_SeanMcClean.jpg"} },
  { id: "gold-coast",
    name: "Gold Coast and rainforest",
    nights: 3,
    state: "qld",
    cover: "gold-coast",
    from: {"vic": ["plane", "Fly direct, about 2 hr 10 min."], "nsw": ["plane", "Fly direct, about 1 hr 20 min."], "qld": ["car", "About 1 hr 10 min on the motorway. The train and tram go too."], "wa": ["plane", "Fly to Brisbane, about 4 hr 35 min, then drive about 1 hr 10 min. Some direct flights run in December and January."]},
    why: "A theme park day for the kids, and old rainforest an hour inland.",
    best: "April to October, with warm days and less rain.",
    days: [
      ["The beach","Swim between the flags at Surfers Paradise, then have dinner in Broadbeach."],
      ["Theme park day","Choose one park and get there when it opens. Ride the biggest things first."],
      ["Springbrook","See Purling Brook Falls from the lookout and walk to Best of All Lookout. Natural Bridge is good after dark for glow worms."],
      ["Burleigh Heads","Walk around the headland, swim at Tallebudgera Creek, and have lunch on James Street."]
    ],
    book: [
      "Park tickets online, which usually cost less than at the gate."
    ],
    start: "gold-coast",
    stops: [["gold-coast",420,2],["springbrook",240,1],["burleigh",180]],
    guides: [["qld","gold-coast","Surfers Paradise and the theme parks"],["qld","springbrook","Springbrook"],["qld","burleigh","Burleigh Heads"]],
    photo: {"alt":"Towers lined up along the long beach at Surfers Paradise","credit":"Jordan Gellie","licence":"CC0","licenceUrl":"https://creativecommons.org/publicdomain/zero/1.0/","source":"https://commons.wikimedia.org/wiki/File:Gold_Coast_skyline_%28Unsplash%29.jpg"} },
  { id: "noosa",
    name: "Noosa and the hinterland",
    nights: 4,
    state: "qld",
    cover: "noosa",
    from: {"vic": ["plane", "Fly to the Sunshine Coast, about 2 hr 20 min, then drive about 30 minutes."], "nsw": ["plane", "Fly to the Sunshine Coast, about 1 hr 35 min, then drive about 30 minutes."], "qld": ["car", "About 2 hours on the motorway."], "wa": ["plane", "Fly to Brisbane, about 4 hr 35 min, then drive about 2 hours."]},
    why: "A gentle beach, a national park and nowhere you have to be.",
    best: "April to October. January is hot, wet and busy.",
    days: [
      ["Main Beach","Swim, then have dinner in Noosaville, which costs less than Hastings Street."],
      ["The national park","Walk to Hell's Gates early, 5.4 km return. Look up for koalas and out for dolphins."],
      ["The Everglades","Take a boat or a canoe through the still, dark water upstream."],
      ["Hinterland","Go to Eumundi Markets on Wednesday or Saturday, then see the view from Mary Cairncross at Maleny."],
      ["Australia Zoo","It's on the way if you fly home from Brisbane. Otherwise have one more swim."]
    ],
    book: [
      "Rooms in school holidays, and the Everglades tour."
    ],
    start: "sunshine-coast",
    stops: [["noosa",480,3],["glass-house-mountains",240,1],["australia-zoo",300]],
    guides: [["qld","noosa","Noosa"],["qld","glass-house-mountains","Glass House Mountains and Maleny"],["qld","australia-zoo","Australia Zoo"]],
    photo: {"alt":"Alexandria Bay curving away below the headland","credit":"Jack Bain","licence":"CC BY 4.0","licenceUrl":"https://creativecommons.org/licenses/by/4.0/","source":"https://commons.wikimedia.org/wiki/File:Alexandria_Bay_beach%2C_Noosa_National_Park%2C_Queensland%2C_Australia.jpg"} },
  { id: "both-sides-of-the-bay",
    name: "Both sides of the bay",
    nights: 2,
    state: "vic",
    cover: "sorrento",
    from: {"vic":["car","About 1 hr 40 min to Sorrento. You come home through Geelong."]},
    why: "Wine, hot springs, a car ferry and two old seaside towns.",
    best: "March to May, and any dry weekend in winter for the hot springs.",
    days: [
      ["Red Hill and Sorrento","Have a long lunch at a Red Hill winery, then drive to Sorrento. Walk Millionaire's Walk before dinner."],
      ["Hot springs, then the ferry","Soak at Peninsula Hot Springs early, when it's quietest. Take the car ferry to Queenscliff, about 40 minutes, and look for dolphins on the way."],
      ["The Bellarine","Walk to Shortland Bluff, then see Point Lonsdale. Have lunch in Barwon Heads and drive home through Geelong."]
    ],
    book: [
      "A hot springs time, lunch in Red Hill, and the ferry if you're taking the car."
    ],
    stops: [["red-hill",180],["sorrento",120,1],["hot-springs",150],["queenscliff",120,1],["barwon-heads",120]],
    guides: [["vic","red-hill","Red Hill"],["vic","sorrento","Sorrento"],["vic","hot-springs","Peninsula Hot Springs"],["vic","queenscliff","Queenscliff"],["vic","barwon-heads","Barwon Heads and Ocean Grove"]],
    photo: {"alt":"Private jetties and boats below the clifftop walk","credit":"Stephen Digby","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Sorrento_Artists_Walk_-_Millionaires_Walk_-_Jettys_-_panoramio_%281%29.jpg"} },
  { id: "southern-highlands",
    name: "Southern Highlands and Kiama",
    nights: 2,
    state: "nsw",
    cover: "southern-highlands",
    from: {"nsw":["car","About 1 hr 55 min to Bowral."]},
    why: "Waterfalls, old inns and pies, then down the escarpment to the sea.",
    best: "April and May for the leaves, and September for tulips.",
    days: [
      ["Berrima and Bowral","Have lunch in Berrima and look through its old shops. Spend the evening in Bowral."],
      ["Fitzroy Falls, then the coast","See Fitzroy Falls in the morning, when the light is on the water. Eat a pie in Robertson, then drive down to Kiama."],
      ["Kiama Coast Walk","Walk as much as you like of the 6 km track over the green headlands. Go home over the Sea Cliff Bridge."]
    ],
    book: [
      "Bowral during Tulip Time in September."
    ],
    stops: [["southern-highlands",360,1],["kiama",240,1],["wollongong",60]],
    guides: [["nsw","southern-highlands","Southern Highlands and Fitzroy Falls"],["nsw","kiama","Kiama and the Illawarra"],["nsw","wollongong","Wollongong and Nan Tien Temple"]],
    photo: {"alt":"Fitzroy Falls dropping past a sandstone cliff into the forest","credit":"Albyontour","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Fitzroy_Falls_from_West_Rim_Track.jpg","focus":"50% 40%"} },
  { id: "adelaide-and-barossa",
    name: "Adelaide and the Barossa",
    nights: 3,
    state: "sa",
    cover: "barossa",
    from: {"vic": ["plane", "Fly about 1 hr 20 min. Hire a car for the Barossa."], "nsw": ["plane", "Fly about 2 hours. Hire a car for the Barossa."], "qld": ["plane", "Fly about 2 hr 40 min. Hire a car for the Barossa."], "wa": ["plane", "Fly about 2 hr 50 min. Hire a car for the Barossa."]},
    why: "One of the best food markets in the country, an hour from old vines.",
    best: "March and April, and September to November.",
    days: [
      ["The city","Eat your way through the Central Market, then see the Art Gallery and the Botanic Garden. Have dinner around Peel Street."],
      ["Into the Barossa","Go through Hahndorf and the hills, then see Seppeltsfield and one small cellar door. Sleep in Tanunda."],
      ["Market and Mengler Hill","The Barossa Farmers Market is on Saturday morning. Have lunch at a winery and see the view from Mengler Hill."],
      ["Glenelg","Drive back and take the tram to Glenelg for a last lunch by the sea."]
    ],
    book: [
      "The Central Market is closed on Sundays and Mondays. Avoid mid-February to mid-March unless you want the festivals, when rooms cost more."
    ],
    start: "adelaide-city",
    stops: [["adelaide",180,1],["adelaide-hills",120],["barossa",300,2]],
    guides: [["sa","adelaide","Adelaide and Glenelg"],["sa","adelaide-hills","Adelaide Hills and Hahndorf"],["sa","barossa","Barossa Valley"]],
    photo: {"alt":"Rows of vines at Seppeltsfield","credit":"Yu Chu Chin","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Seppeltsfield%2C_Adelaide_on_28_September_2025_-_03.jpg"} },
  { id: "kangaroo-island",
    name: "Kangaroo Island",
    nights: 4,
    state: "sa",
    cover: "kangaroo-island",
    from: {"vic": ["plane", "Fly to Adelaide, about 1 hr 20 min, and drive about 1 hr 45 min to the ferry."], "nsw": ["plane", "Fly to Adelaide, about 2 hours, and drive about 1 hr 45 min to the ferry."], "qld": ["plane", "Fly to Adelaide, about 2 hr 40 min, and drive about 1 hr 45 min to the ferry."], "wa": ["plane", "Fly to Adelaide, about 2 hr 50 min, and drive about 1 hr 45 min to the ferry."]},
    why: "Sea lions on the sand, strange orange rocks and hardly any traffic.",
    best: "October to April.",
    days: [
      ["McLaren Vale","Drive down from Adelaide for a long lunch at a winery. Sleep in the vines, so you can catch a morning ferry."],
      ["The north coast","Take the ferry from Cape Jervis, about 45 minutes. Swim at Stokes Bay, through the tunnel in the rocks. Eat oysters at American River."],
      ["Seal Bay and Vivonne Bay","Walk the boardwalk above the sea lions, then have a whiting burger at Vivonne Bay."],
      ["Remarkable Rocks","Spend the day in Flinders Chase, with the fur seals at Admirals Arch and the rocks late in the day."],
      ["Back to Adelaide","Catch a morning ferry and allow plenty of time before your flight."]
    ],
    book: [
      "The ferry, from about $49 for an adult and $99 for a car each way. Check that your hire car is allowed on it."
    ],
    start: "adelaide-city",
    stops: [["mclaren-vale",150,1],["kangaroo-island",300,3]],
    guides: [["sa","mclaren-vale","McLaren Vale and Port Willunga"],["sa","kangaroo-island","Kangaroo Island"]],
    photo: {"alt":"The Remarkable Rocks, carved by wind and salt","credit":"GrahamWitt","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Remarkable_Rocks_by_Graham.jpg"} },
  { id: "penguins-and-dinosaurs",
    name: "Penguins and dinosaur coast",
    nights: 2,
    state: "vic",
    cover: "phillip-island",
    from: {"vic": ["car", "About 2 hours to Phillip Island."], "nsw": ["plane", "Fly to Melbourne, about 1 hr 30 min, then drive about 2 hr 15 min from the airport."], "qld": ["plane", "Fly to Melbourne, about 2 hr 25 min, then drive about 2 hr 15 min from the airport."]},
    why: "The easiest weekend for kids: penguins, koalas, rock pools and fossils.",
    best: "All year. Penguins come in every night, later in summer and earlier in winter.",
    days: [
      ["Phillip Island","Walk part of Cape Woolamai and have lunch in Newhaven. Rest in the afternoon, then see the Penguin Parade at dusk."],
      ["Koalas and the Nobbies","Start at the Koala Conservation Reserve and walk the Nobbies boardwalk. Drive to Inverloch, less than an hour away, for fish and chips by the inlet."],
      ["The Bunurong coast","See the dinosaur display in Inverloch and the rock pools at the Caves at low tide. Visit the State Coal Mine at Wonthaggi on the way home."]
    ],
    book: [
      "The Penguin Parade, from $34 for an adult. It sells out in the holidays."
    ],
    stops: [["phillip-island",420,1],["inverloch",300,1]],
    guides: [["vic","phillip-island","Phillip Island"],["vic","inverloch","Inverloch and the Bunurong coast"]],
    photo: {"alt":"The Nobbies boardwalk running along the coast","credit":"KeepActive Australia","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:The_Nobbies_Walk_at_Phillip_Island_VIC_Australia.jpg"} },
  { id: "orange",
    name: "Orange",
    nights: 2,
    state: "nsw",
    cover: "orange",
    from: {"nsw":["car","About 3 hr 50 min. The Great Western Highway is closed west of Mount Victoria until about mid-2027, so follow the signs and allow longer."]},
    why: "Cool-climate wine, orchards and a very good dinner.",
    best: "April for the colours and the food festival. Winter for fires and maybe snow.",
    days: [
      ["Over the mountains","Break the drive in the Blue Mountains. Get to Orange in time for a drink and dinner."],
      ["Mount Canobolas and wine","Drive almost to the top of the mountain for the view. Spend the afternoon at the cellar doors around Nashdale Lane."],
      ["Millthorpe","Walk the main street and stay for lunch before the drive home."]
    ],
    book: [
      "Dinner in Orange and lunch in Millthorpe. Tonic there opens Thursday to Sunday."
    ],
    stops: [["blue-mountains",90],["orange",180,2]],
    guides: [["nsw","blue-mountains","Blue Mountains"],["nsw","orange","Orange and Mount Canobolas"]],
    photo: {"alt":"Red autumn trees along Byng Street in Orange","credit":"Puzzlement","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Autumn_trees_in_Byng_St%2C_Orange_NSW.jpg"} },
  { id: "grampians",
    name: "Grampians",
    nights: 2,
    state: "vic",
    cover: "grampians",
    from: {"vic":["car","About 3 hr 10 min to Halls Gap."]},
    why: "Sandstone peaks, big lookouts and kangaroos on the footy oval.",
    best: "September to November for wildflowers, and April and May. Avoid hot, windy days.",
    days: [
      ["Halls Gap","Stop in Ararat or at Bunjil's Shelter on the way. Walk to Venus Baths, then watch the kangaroos at dusk."],
      ["The Pinnacle and the Balconies","Start early for the Pinnacle, 1.5 to 2 hours from Sundial car park. See Reed Lookout and the Balconies late in the day."],
      ["Boroka, then home","Be at Boroka Lookout for sunrise. Have breakfast in Halls Gap and drive home."]
    ],
    book: [
      "Check Parks Victoria first. MacKenzie Falls and several walks are closed until about autumn 2027, and the park shuts on days of extreme fire danger."
    ],
    stops: [["grampians",420,2]],
    guides: [["vic","grampians","Grampians (Gariwerd)"]],
    photo: {"alt":"The Pinnacle lookout on top of a sandstone cliff in the Grampians","credit":"Faj2323","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:150816-015_The_Pinnacle.jpg"} },
  { id: "kosciuszko",
    name: "Walk to the top of Australia",
    nights: 3,
    state: "nsw",
    cover: "thredbo",
    from: {"nsw":["car","About 5 hr 30 min to Thredbo, with Canberra or Cooma as the break."],"vic":["car","About 6 hours through Albury and Khancoban, or fly to Canberra and drive about 2 hr 30 min."]},
    why: "A chairlift, a mesh path and the country's highest summit.",
    best: "December to April. The walk is under snow in winter.",
    days: [
      ["To Thredbo","Shop in Jindabyne. Take an evening walk beside the river."],
      ["Mount Kosciuszko","Ride the chairlift and walk to the summit, 13 km return and 4 to 5 hours. Take warm and wet weather clothes in any month."],
      ["An easy day","Follow the Thredbo Valley Track, or drive to Charlotte Pass for the view of the main range."],
      ["Home","Have breakfast in Jindabyne by the lake, then start the long drive."]
    ],
    book: [
      "The chairlift stops for wind and lightning, so keep a spare day for the walk."
    ],
    start: "sydney",
    stops: [["thredbo",180,3]],
    guides: [["nsw","thredbo","Thredbo and Mount Kosciuszko"]],
    photo: {"alt":"A blue lake among green alpine hills below Mount Kosciuszko","credit":"Robert van Aalst","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:A_northeasterly_view_from_Mount_Kosciuszko.jpg"} },
  { id: "lakes-and-caves",
    name: "Gippsland Lakes and Buchan Caves",
    nights: 3,
    state: "vic",
    cover: "gippsland-lakes",
    from: {"vic":["car","About 3 hr 45 min to Paynesville."]},
    why: "Koalas by ferry, a very long beach and caves full of crystal.",
    best: "February to April, and spring.",
    days: [
      ["Raymond Island","Leave the car in Paynesville and take the free foot ferry. The koala trail is 2 km, and you'll probably see several. Sleep in Paynesville or Metung."],
      ["Lakes Entrance","Walk across the footbridge to Ninety Mile Beach. See the view from Jemmys Point, then buy fish off the boats."],
      ["Buchan Caves","Drive to Buchan, about an hour, for a tour of Royal Cave or Fairy Cave. The spring-fed pool is cold in any season."],
      ["Home by the coast","Take a last swim and stop in Sale for lunch."]
    ],
    book: [
      "Cave tours, especially in the school holidays."
    ],
    stops: [["gippsland-lakes",360,2],["buchan-caves",240,1]],
    guides: [["vic","gippsland-lakes","Raymond Island and Lakes Entrance"],["vic","buchan-caves","Buchan Caves"]],
    photo: {"alt":"The Raymond Island ferry at its landing","credit":"Jpatokal","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Raymond_Island_Ferry_2024.jpg"} },
  { id: "ballarat-by-train",
    name: "Ballarat by train",
    nights: 1,
    state: "vic",
    cover: "ballarat",
    from: {"vic":["train","About 1 hr 30 min from Southern Cross. A day of trains costs an adult at most $11.60, or $8.40 on weekends, from 2 January 2027."]},
    why: "Gold panning, grand old streets and no parking to find.",
    best: "All year. Take a coat from May to September.",
    days: [
      ["Sovereign Hill","Take a bus or taxi from the station. Pan for gold, ride the coach and take a mine tour. Stay for the gold pour."],
      ["Lydiard Street and the lake","Walk past the old theatres and banks to the art gallery. Walk around Lake Wendouree, 6 km, then catch the train home."]
    ],
    book: [
      "Sovereign Hill, from $68 for an adult. Check V/Line for trackwork, when coaches replace trains."
    ],
    guides: [["vic","ballarat","Ballarat"]],
    photo: {"alt":"A horse-drawn coach in Ballarat","credit":"Bukvoed","licence":"CC BY 4.0","licenceUrl":"https://creativecommons.org/licenses/by/4.0/","source":"https://commons.wikimedia.org/wiki/File:Ballarat-coach.jpg"} },
  { id: "newcastle-by-train",
    name: "Newcastle by train",
    nights: 1,
    state: "nsw",
    cover: "newcastle",
    from: {"nsw":["train","About 2 hr 45 min from Central, along the Hawkesbury. Opal caps an adult at $9.65 a day from Friday to Sunday."]},
    why: "Ocean baths, a high clifftop walk and a harbour full of ships.",
    best: "October to April for swimming.",
    days: [
      ["The harbour and Nobbys","Look out for the Hawkesbury River on the way up. Take the light rail to the beach, walk out to Nobbys, and swim at the Ocean Baths."],
      ["Bathers Way","Walk to Merewether along the cliffs, about 6 km one way. Have lunch on Darby Street and catch the train home."]
    ],
    book: [
      "Nothing except a room. Check for trackwork first."
    ],
    guides: [["nsw","newcastle","Newcastle"]],
    photo: {"alt":"Swimmers at Newcastle Ocean Baths, with the sun over the water","credit":"DaHuzyBru","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Newcastle_Ocean_Baths%2C_December_2025_03.jpg"} },
  { id: "warrnambool-by-train",
    name: "Warrnambool by train",
    nights: 2,
    state: "vic",
    cover: "warrnambool",
    from: {"vic":["train","About 3 hr 30 min from Southern Cross, for the same capped fare as any other V/Line trip."]},
    why: "A volcano, a long beach and whales in winter, for the price of a train ticket.",
    best: "June to September for whales, and February and March for swimming.",
    days: [
      ["The foreshore","Walk from the breakwater along the promenade. Have dinner on Liebig Street."],
      ["Tower Hill or Port Fairy","Take a taxi to Tower Hill to see emus and koalas in an old crater. Or take the bus to Port Fairy and walk around Griffiths Island."],
      ["Whales or a last swim","Watch from the Logans Beach platform in winter. In summer, swim at the main beach before the train."]
    ],
    book: [
      "Reserve a seat on the train. There were five each way on weekdays when this was written, and fewer on weekends."
    ],
    guides: [["vic","warrnambool","Warrnambool and Tower Hill"],["vic","port-fairy","Port Fairy"]],
    photo: {"alt":"The maritime village at Flagstaff Hill reflected in its lake","credit":"inas","licence":"Public domain","licenceUrl":"https://commons.wikimedia.org/wiki/File:Victoria_warrnambool_flagstaff_hill.jpg","source":"https://commons.wikimedia.org/wiki/File:Victoria_warrnambool_flagstaff_hill.jpg"} },
  { id: "kiama-by-train",
    name: "Kiama by train",
    nights: 1,
    state: "nsw",
    cover: "kiama",
    from: {"nsw":["train","About 2 hr 30 min from Central, much of it beside the sea. You may change at Wollongong or Dapto."]},
    why: "Blowholes and green headlands, straight from the station.",
    best: "September to May. Go to the blowhole in a south-east swell.",
    days: [
      ["The blowhole and the pools","See the big blowhole, then swim at one of the rock pools. Have dinner by the harbour."],
      ["Kiama Coast Walk","Walk south over the headlands towards Gerringong. The full walk is 6 km one way from Loves Bay to Werri Lagoon. Gerringong has a station too."]
    ],
    book: [
      "A room, early for summer weekends."
    ],
    guides: [["nsw","kiama","Kiama and the Illawarra"],["nsw","wollongong","Wollongong and Nan Tien Temple"]],
    photo: {"alt":"A jet of spray shooting up from the Kiama Blowhole","credit":"portengaround","licence":"CC BY-SA 2.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/2.0/","source":"https://commons.wikimedia.org/wiki/File:Kiama_Blowhole_%288763226090%29.jpg"} },
  { id: "castlemaine-by-train",
    name: "Castlemaine by train",
    nights: 1,
    state: "vic",
    cover: "castlemaine-maldon",
    from: {"vic":["train","About 1 hr 30 min from Southern Cross on the Bendigo line."]},
    why: "Galleries, gardens and old brick, all within a walk of the station.",
    best: "April and May, and September to November.",
    days: [
      ["Town and the Mill","Walk to the art museum and Buda, the old house with the big garden. Have lunch or a beer at the Mill."],
      ["Steam train to Maldon","On Sundays and Wednesdays, an old steam train usually runs from Castlemaine station to Maldon. Walk the main street and come back for the train home."]
    ],
    book: [
      "The Victorian Goldfields Railway to Maldon. Check the day's timetable. It doesn't run on Total Fire Ban days."
    ],
    guides: [["vic","castlemaine-maldon","Castlemaine and Maldon"]],
    photo: {"alt":"A steam locomotive at Maldon on the Victorian Goldfields Railway","credit":"nzsteam","licence":"CC BY 2.0","licenceUrl":"https://creativecommons.org/licenses/by/2.0/","source":"https://commons.wikimedia.org/wiki/File:Loco_K190_1_Maldon_2014-05-07.jpg"} },
  { id: "granite-belt",
    name: "Granite Belt wine weekend",
    nights: 2,
    state: "qld",
    cover: "stanthorpe",
    from: {"qld": ["car", "About 3 hours to Stanthorpe, over Cunninghams Gap."]},
    why: "Cellar doors, log fires and bare granite domes, in Queensland's coldest corner.",
    best: "May to October. Frosty mornings in July are the best of it.",
    days: [
      ["Pie, wine, fire", "Stop at Suttons for apple pie, and share it, because the slices are huge. Call at a cellar door around Glen Aplin, then light the fire."],
      ["Girraween", "Climb the Pyramid early, 3.6 km return with a very steep bare rock at the end. If that's too much, the Granite Arch loop is 1.6 km and easy. Have a long winery lunch at Ballandean."],
      ["A farm stall, then home", "Buy fruit from a roadside stall and take the drive home slowly."]
    ],
    book: [
      "A cottage with a fire, well ahead for winter weekends. Stay off the domes in the rain."
    ],
    stops: [["stanthorpe", 420, 2]],
    guides: [["qld", "stanthorpe", "Stanthorpe and Girraween"]],
    photo: {"alt":"Walkers climbing the bare granite of The Pyramid at Girraween","credit":"Patncath","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Giraween_National_Park_-_The_Pyramids.jpg"} },
  { id: "straddie",
    name: "Straddie by train and ferry",
    nights: 2,
    state: "qld",
    cover: "minjerribah",
    from: {"qld": ["train", "Train to Cleveland, a bus to the ferry, then the island bus from Dunwich to Point Lookout. Allow about 2 hours to the island."]},
    why: "Gorges, turtles and very long beaches, and you can leave the car at home.",
    best: "June to October for whales. Any time for a swim.",
    days: [
      ["Point Lookout", "Swim at Cylinder Beach, the calmest of the patrolled ones. Walk the North Gorge boardwalk at dusk, 1.2 km, when the kangaroos are out."],
      ["The lakes and Main Beach", "Swim in the warm, tea-coloured water of Brown Lake. Walk to Karboora, or Blue Lake, but don't swim there, because it's sacred."],
      ["One more swim", "Walk the gorge again early and look for turtles and rays. Catch an afternoon boat."]
    ],
    book: [
      "A room at Point Lookout. The walk-on ferry is $23 return for an adult."
    ],
    stops: [["minjerribah", 420, 2]],
    guides: [["qld", "minjerribah", "Minjerribah / North Stradbroke Island"]],
    photo: {"alt":"Pandanus and blue water beside the North Gorge Walk","credit":"Tanya Dedyukhina","licence":"CC BY 3.0","licenceUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Gorge_walk_-_panoramio.jpg"} },
  { id: "kgari-and-hervey-bay",
    name: "K'gari and Hervey Bay",
    nights: 4,
    state: "qld",
    cover: "kgari",
    from: {"qld": ["car", "About 3 hr 35 min to Hervey Bay. The barge to the island leaves from River Heads, close by."], "vic": ["plane", "Fly to Brisbane and drive about 3 hr 35 min, or change planes there for Hervey Bay."], "nsw": ["plane", "Fly to Brisbane, about 1 hr 30 min, and drive about 3 hr 35 min, or change planes there for Hervey Bay."]},
    why: "Lakes, rainforest and a beach for a highway, on the biggest sand island in the world.",
    best: "Late July to October, when the whales are in the bay. April to October is dry.",
    days: [
      ["Hervey Bay", "Swim near high tide, then walk to the end of Urangan Pier for sunset."],
      ["Whales or the gardens", "Take a half day whale cruise in season. Otherwise, see the botanic gardens and walk the Esplanade."],
      ["Across to the island", "Take the barge from River Heads. Swim at Lake McKenzie after 3 pm, when the tours have gone."],
      ["The eastern beach", "See Eli Creek, the Maheno wreck and Indian Head, and swim at Champagne Pools."],
      ["Central Station, then home", "Walk beside Wanggoolba Creek early, catch the barge back and start the drive home."]
    ],
    book: [
      "A guided tour, unless you've driven on sand before. You need a real four-wheel drive, a $61.80 permit and the barge.",
      "Keep children close and never feed the dingoes."
    ],
    start: "brisbane-city",
    stops: [["hervey-bay", 240, 2], ["kgari", 480, 2]],
    guides: [["qld", "kgari", "K'gari"], ["qld", "hervey-bay", "Hervey Bay"]],
    photo: {"alt":"Lake McKenzie's white rim and blue water from the air","credit":"Hagai Agmon-Snir","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:LakeMcKenzieNov112024.jpg"} },
  { id: "rainforest-rim",
    name: "Springbrook and Lamington",
    nights: 2,
    state: "qld",
    cover: "lamington",
    from: {"qld": ["car", "About 2 hours to Lamington, the last part narrow and winding. Drive it in daylight."], "nsw": ["plane", "Fly to the Gold Coast, about 1 hr 20 min, then drive about 1 hr 30 min."], "vic": ["plane", "Fly to the Gold Coast, about 2 hr 10 min, then drive about 1 hr 30 min."]},
    why: "Ancient rainforest on the edge of an old volcano, with parrots at breakfast.",
    best: "April to October. Nights are cold and clear.",
    days: [
      ["Up to the trees", "Have lunch in Canungra. Cross the tree top walk, then see the sunset from Python Rock, 3.1 km return."],
      ["Morans Falls", "Get up for the birds. Walk to Morans Falls, 4.4 km return and steep on the way back. Spend the afternoon on a shorter track, or doing nothing."],
      ["Springbrook", "Drive around to Best of All Lookout, a 600 metre walk past Antarctic beech trees, and the western lookout at Purling Brook Falls."]
    ],
    book: [
      "Check the Queensland park alerts first. Storm damage has closed parts of some tracks."
    ],
    stops: [["lamington", 420, 2], ["springbrook", 180]],
    guides: [["qld", "lamington", "Lamington and O'Reilly's"], ["qld", "springbrook", "Springbrook"]],
    photo: {"alt":"Elabana Falls spilling over mossy ledges","credit":"Alandean88","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Elebana_Falls%2C_Lamington_National_Park.jpg"} },
  { id: "montville-and-the-sea",
    name: "Montville, Maleny and the sea",
    nights: 2,
    state: "qld",
    cover: "glass-house-mountains",
    from: {"qld": ["car", "About 1 hr 15 min to the Glass House Mountains."]},
    why: "Volcanic peaks, a waterfall and a ridge-top village, then prawns at the beach.",
    best: "March to June, after the summer rain.",
    days: [
      ["The Glass House Mountains", "Climb Mount Ngungun early, 2.8 km return and steep. Have lunch in Maleny, then walk the Mary Cairncross loop and look for pademelons."],
      ["Kondalilla Falls", "Be there by 8 am for the circuit, 4.7 km with more than 300 stairs. Spend the afternoon in Montville."],
      ["Mooloolaba", "Swim between the flags, then buy cooked prawns at the trawler wharf. It's about 1 hr 20 min home."]
    ],
    book: [
      "A cottage on the range for the weekend. Check that the whole Kondalilla circuit is open."
    ],
    stops: [["glass-house-mountains", 300, 1], ["kondalilla", 240, 1], ["mooloolaba", 240]],
    guides: [["qld", "glass-house-mountains", "Glass House Mountains and Maleny"], ["qld", "kondalilla", "Montville and Kondalilla Falls"], ["qld", "mooloolaba", "Mooloolaba and Caloundra"]],
    photo: {"alt":"Sunset over the peaks from Mount Ngungun","credit":"Newretreads","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Glasshouse_Mountains_from_Mt_Ngungun_2.jpg"} },
  { id: "turtles",
    name: "Turtles at Mon Repos",
    nights: 2,
    state: "qld",
    cover: "bundaberg",
    from: {"qld": ["car", "About 4 hr 30 min to Bundaberg, or fly in under an hour."]},
    why: "Stand on a dark beach while a loggerhead turtle lays her eggs.",
    best: "Mid-November to January for nesting, and January to late March for hatchlings.",
    days: [
      ["Bargara, then the beach at night", "Swim at Bargara and have an early dinner. Be at Mon Repos for your time slot, and bring a jumper and patience."],
      ["Rum and a flyer", "Sleep in. See the Hinkler Hall of Aviation or tour the distillery, then swim again."],
      ["The slow way home", "Walk part of the Turtle Trail before you go."]
    ],
    book: [
      "The turtle tour, $31.30 for an adult. It must be booked online, and holiday nights sell out. Storms can cancel it."
    ],
    stops: [["bundaberg", 300, 2]],
    guides: [["qld", "bundaberg", "Bundaberg and Mon Repos"]],
    photo: {"alt":"Two turtle hatchlings crossing the sand towards the sea at Mon Repos","credit":"Caroline","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Turtle_Conservation_Park%2C_Mon_Repos%2C_Queensland%2C_2020%2C_01.jpg","focus":"50% 80%"} },
  { id: "tangalooma",
    name: "Tangalooma and the wrecks",
    nights: 1,
    state: "qld",
    cover: "moreton-island",
    from: {"qld": ["boat", "A ferry from Brisbane. Check-in and the crossing take about 1 hr 50 min."]},
    why: "Snorkel over fifteen old ships, then see wild dolphins at the jetty.",
    best: "September to May, on calm weekdays.",
    days: [
      ["The wrecks", "Take the first boat. Walk about 1.5 km up the beach and snorkel the wrecks at slack tide. Be at the jetty at dusk for the dolphins."],
      ["The Desert", "Climb the bare dunes early, before the sand gets hot, then swim until the boat home."]
    ],
    book: [
      "The boat and a room, well before weekends and holidays. Go another day if it's windy."
    ],
    stops: [["moreton-island", 420, 1]],
    guides: [["qld", "moreton-island", "Mulgumpin / Moreton Island"]],
    photo: {"alt":"Rusting shipwrecks off a beach at sunset","credit":"[mapu]","licence":"CC BY 2.0","licenceUrl":"https://creativecommons.org/licenses/by/2.0/","source":"https://commons.wikimedia.org/wiki/File:Moreton_Island_shipwrecks.jpg"} },
  { id: "margaret-river",
    name: "Margaret River",
    nights: 3,
    state: "wa",
    cover: "margaret-river",
    from: {"wa": ["car", "About 3 hr 15 min, with Busselton as the break."]},
    why: "Wine, caves, karri trees and two capes, without rushing any of it.",
    best: "October and November, and March to May.",
    days: [
      ["Busselton, then sunset", "Walk or ride the train along the Busselton Jetty. Drive on to Sugarloaf Rock for sunset."],
      ["Wilyabrup", "See three cellar doors, with a long lunch at one of them."],
      ["South to the lighthouse", "See Lake Cave, the Boranup forest and the stingrays at Hamelin Bay, then climb the lighthouse at Cape Leeuwin."],
      ["A last swim", "Go to the farmers market if it's Saturday, swim at Meelup, then drive home."]
    ],
    book: [
      "The big lunch, a few weeks ahead, and the train on the jetty."
    ],
    stops: [["busselton", 120], ["margaret-river", 180, 3]],
    guides: [["wa", "margaret-river", "Margaret River"], ["wa", "busselton", "Busselton and Dunsborough"]],
    photo: {"alt":"Sugarloaf Rock standing in the sea near Cape Naturaliste","credit":"David Stanley","licence":"CC BY 2.0","licenceUrl":"https://creativecommons.org/licenses/by/2.0/","source":"https://commons.wikimedia.org/wiki/File:Sugarloaf_Rock_%2823760632472%29.jpg"} },
  { id: "rottnest",
    name: "A night on Rottnest",
    nights: 1,
    state: "wa",
    cover: "rottnest",
    from: {"wa": ["boat", "Ferries take 25 minutes from Fremantle, 45 from Hillarys and 90 from Perth."], "vic": ["plane", "Fly to Perth, about 4 hours, then take the ferry."], "nsw": ["plane", "Fly to Perth, about 5 hours, then take the ferry."], "qld": ["plane", "Fly to Perth, about 5 hr 20 min, then take the ferry."]},
    why: "Quokkas, bikes and 63 beaches, and the place to yourself after the last day boat.",
    best: "October to April, and midweek if you can.",
    days: [
      ["The near bays", "Take the first ferry and pick up a bike. Swim at the Basin, then climb Wadjemup Lighthouse. The quokkas come out around the settlement at dusk."],
      ["West End", "Ride out to the seals and the boardwalk at the end of the island. Snorkel at Little Salmon Bay on the way back, then catch a late ferry."]
    ],
    book: [
      "A room or cabin, months ahead for summer, with your ferry and bike."
    ],
    stops: [["rottnest", 480, 1]],
    guides: [["wa", "rottnest", "Rottnest Island"]],
    photo: {"alt":"A quokka on Rottnest Island","credit":"SeanMack","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Rottnest_Quokka_2004_SeanMcClean.jpg"} },
  { id: "pinnacles-and-kalbarri",
    name: "Pinnacles to Kalbarri",
    nights: 4,
    state: "wa",
    cover: "kalbarri",
    from: {"wa": ["car", "About 2 hours to Cervantes. Kalbarri is about 6 hr 15 min from Perth in one go."]},
    why: "Limestone spires at sunset, a pink lake and red river gorges.",
    best: "August to October, for wildflowers and cool mornings.",
    days: [
      ["The Pinnacles", "Stop at Lancelin for the dunes and Cervantes for lobster. Be at the Pinnacles 90 minutes before sunset, and stay in Cervantes."],
      ["Up the coast", "Look around Geraldton's museum and the HMAS Sydney II Memorial. See Hutt Lagoon, pinkest in the middle of a sunny day, on the way to Kalbarri."],
      ["The gorges", "Be at Nature's Window for sunrise, then walk out on the Skywalk. Swim at the river mouth in the afternoon."],
      ["The cliffs", "Walk part of the Bigurda Trail past Natural Bridge. Watch the sun go down at Red Bluff."],
      ["Home", "Start early. Watch for kangaroos at both ends of the day."]
    ],
    book: [
      "Rooms in Kalbarri for spring. Don't plan gorge walks in the warm months, when the Loop Trail closes at 7 am."
    ],
    stops: [["pinnacles", 150, 1], ["geraldton", 120], ["kalbarri", 150, 3]],
    guides: [["wa", "pinnacles", "The Pinnacles and Cervantes"], ["wa", "geraldton", "Geraldton and the Abrolhos"], ["wa", "kalbarri", "Kalbarri"]],
    photo: {"alt":"Nature's Window, a hole through layered red rock","credit":"Tirin","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Kalbarri_Natures_Window.jpg"} },
  { id: "albany-and-denmark",
    name: "Albany, Denmark and the giant trees",
    nights: 4,
    state: "wa",
    cover: "denmark",
    from: {"wa": ["car", "About 4 hr 45 min to Albany, or fly in a little over an hour."]},
    why: "Wild granite coast, a green swimming hole and a walk through the treetops.",
    best: "November to April for swimming, and June to October for whales.",
    days: [
      ["The Porongurups", "Break the drive with the Granite Skywalk, 4.7 km return with a ladder at the end. Sleep in Albany."],
      ["Albany", "Give the National Anzac Centre two hours, then see The Gap and Natural Bridge. Stay well back from the edges."],
      ["Little Beach", "Take a picnic to Two Peoples Bay, then drive to Denmark for the night."],
      ["Greens Pool and the giants", "Swim at Greens Pool before nine, then walk up into the tingle trees in the Valley of the Giants."],
      ["Scotsdale Road", "Buy cheese and wine for home, then start the long drive."]
    ],
    book: [
      "The Tree Top Walk, $23 for an adult, and rooms for the summer holidays."
    ],
    stops: [["porongurup", 150], ["albany", 90, 2], ["denmark", 420, 2]],
    guides: [["wa", "albany", "Albany and the south coast"], ["wa", "denmark", "Denmark, Greens Pool and the tree tops"], ["wa", "porongurup", "Porongurup Granite Skywalk"]],
    photo: {"alt":"Sheltered water and low rocks at Greens Pool on a cloudy day","credit":"Aliceinthealice","licence":"CC0","licenceUrl":"https://creativecommons.org/publicdomain/zero/1.0/","source":"https://commons.wikimedia.org/wiki/File:Greens_Pool_at_William_Bay_National_Park%2C_September_2026_01.jpg"} },
  { id: "karri-forest",
    name: "Pemberton and the karri forest",
    nights: 2,
    state: "wa",
    cover: "pemberton",
    from: {"wa": ["car", "About 3 hr 40 min to Pemberton."]},
    why: "Some of the tallest trees in the world, and a fire to sit beside afterwards.",
    best: "September to November for wildflowers. Winter is misty, with the falls running.",
    days: [
      ["Under the big trees", "Drive in through Manjimup. Look up at the Gloucester Tree late in the day, and climb only if it's open and you want to."],
      ["Warren and Beedelup", "Drive the Heartbreak Trail down to the Warren River, then cross the swinging bridge at Beedelup Falls. Have a long lunch between them."],
      ["Big Brook Dam", "Walk or swim at the dam in the forest, then drive home."]
    ],
    book: [
      "A cottage in the trees. Check the park alerts for the climbing trees."
    ],
    stops: [["pemberton", 420, 2]],
    guides: [["wa", "pemberton", "Pemberton and the karri forest"]],
    photo: {"alt":"Climbing pegs winding up the Gloucester Tree","credit":"badjonni","licence":"CC BY-SA 2.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/2.0/","source":"https://commons.wikimedia.org/wiki/File:Climbing_the_gloucester_tree_%28845071407%29.jpg"} },
  { id: "fremantle-by-train",
    name: "Fremantle by train",
    nights: 1,
    state: "wa",
    cover: "fremantle",
    from: {"wa": ["train", "About 30 minutes from Perth station. Everything is on foot from there."]},
    why: "Convict history, markets and a drink with your feet almost in the sand.",
    best: "Friday to Sunday, when the markets are open.",
    days: [
      ["The prison and the markets", "Take a tour of Fremantle Prison, then eat your way around the markets. Have a drink at Bathers Beach at sunset."],
      ["Shipwrecks", "See the stern of the Batavia in the Shipwrecks Museum. Have a long lunch before the train home, or take the ferry to Rottnest."]
    ],
    book: [
      "A prison tour, from $25. The torchlight one fills up."
    ],
    stops: [["fremantle", 420, 1]],
    guides: [["wa", "fremantle", "Fremantle"]],
    photo: {"alt":"Old stone buildings along High Street, Fremantle","credit":"Calistemon","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:High_Street%2C_Fremantle%2C_seen_from_Cliff_Street%2C_May_2026.jpg"} },
  { id: "wave-rock",
    name: "York and Wave Rock",
    nights: 1,
    state: "wa",
    cover: "wave-rock",
    from: {"wa": ["car", "About 1 hr 25 min to York, and under 4 hours to Wave Rock."]},
    why: "An old main street, golden wheat and a granite wave fifteen metres high.",
    best: "August to October, for canola and wildflowers.",
    days: [
      ["Out through York", "Walk up Avon Terrace and look in at the Town Hall. Reach Wave Rock for the late light, when the stripes glow."],
      ["Sunrise on top", "Climb the steps early, then walk to Hippo's Yawn. See the hand stencils at Mulka's Cave before the drive home."]
    ],
    book: [
      "A room in Hyden. Entry to Wave Rock is $15 a vehicle."
    ],
    stops: [["york", 120], ["wave-rock", 240, 1]],
    guides: [["wa", "york", "York and the Avon Valley"], ["wa", "wave-rock", "Wave Rock and Hyden"]],
    photo: {"alt":"Wave Rock curling over bare granite","credit":"DaHuzyBru","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Wave_Rock%2C_January_2025_01.jpg"} },
  { id: "ningaloo",
    name: "Ningaloo Reef",
    nights: 4,
    state: "wa",
    cover: "ningaloo",
    from: {"wa": ["plane", "Fly to Exmouth, about 2 hours, and hire a car."], "vic": ["plane", "Fly to Perth, about 4 hours, then on to Exmouth, about 2 hours. Hire a car."], "nsw": ["plane", "Fly to Perth, about 5 hours, then on to Exmouth, about 2 hours. Hire a car."], "qld": ["plane", "Fly to Perth, about 5 hr 20 min, then on to Exmouth, about 2 hours. Hire a car."]},
    why: "Walk in off the sand, put your face in the water and you're over the coral.",
    best: "April and May, when the whale sharks are in and the wind has dropped.",
    days: [
      ["Exmouth", "Pick up the car and some food. See the sunset from Vlamingh Head lighthouse."],
      ["Turquoise Bay and Yardie Creek", "Walk above the red gorge at Yardie Creek early and look for rock-wallabies. Then snorkel the calm Bay side of Turquoise Bay. The Drift side is for strong swimmers, and you must get out before the sandbar."],
      ["A day on a boat", "Swim beside whale sharks from March to early August. Otherwise, go for mantas or humpbacks."],
      ["Coral Bay", "Drive down and stay the night. The reef starts at the beach."],
      ["Charles Knife Canyon", "Drive the ridge road on the way back to Exmouth, then fly home."]
    ],
    book: [
      "The whale shark swim, about $400 to $500, and rooms well before the April and July holidays."
    ],
    start: "exmouth",
    stops: [["ningaloo", 420, 3], ["coral-bay", 300, 1]],
    guides: [["wa", "ningaloo", "Ningaloo and Exmouth"], ["wa", "coral-bay", "Coral Bay"], ["wa", "charles-knife", "Charles Knife Canyon"]],
    photo: {"alt":"Ningaloo Reef hugging the North West Cape, from the air","credit":"Andrew Turner","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Cape_Range_National_Park_and_Ningaloo_Reef_from_the_air.jpg"} },
  { id: "broome",
    name: "Broome in the dry",
    nights: 4,
    state: "wa",
    cover: "broome",
    from: {"wa": ["plane", "Fly direct, about 2 hr 35 min."], "vic": ["plane", "Direct flights run in the dry season only. Otherwise change in Perth."], "nsw": ["plane", "Direct flights run in the dry season only. Otherwise change in Perth."], "qld": ["plane", "Change in Perth, and allow a full day each way."]},
    why: "Red cliffs, a milky blue sea and nothing urgent to do.",
    best: "May to October. Around a full moon is best of all.",
    days: [
      ["Cable Beach", "Swim between the flags, then stay for the sunset."],
      ["Chinatown and the cliffs", "See the pearl shops and the Japanese Cemetery. Be at Gantheaume Point for low tide, and see a film outdoors at Sun Pictures."],
      ["Up the Cape", "Take the sealed road to the Dampier Peninsula. Book ahead, and ask before you enter a community."],
      ["A day of nothing", "Swim, read and eat. The Staircase to the Moon shows at Town Beach after a full moon, from March to October."],
      ["Town Beach", "Have breakfast by the water, then fly home."]
    ],
    book: [
      "Flights and rooms months ahead for June to August. Check the tide times, and obey any crocodile closures."
    ],
    start: "broome-town",
    stops: [["broome", 480, 3], ["dampier-peninsula", 300, 1]],
    guides: [["wa", "broome", "Broome and Cable Beach"], ["wa", "dampier-peninsula", "Dampier Peninsula"]],
    photo: {"alt":"Red rock beside a pale green sea at Gantheaume Point","credit":"Dan arndt","licence":"CC BY-SA 4.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/4.0/","source":"https://commons.wikimedia.org/wiki/File:Broome_-_Gantheaume_Point_03.jpg"} },
  { id: "esperance",
    name: "Esperance and Lucky Bay",
    nights: 3,
    state: "wa",
    cover: "esperance",
    from: {"wa": ["plane", "Fly about 1 hr 35 min and hire a car. It's about 8 hr 40 min by road."]},
    why: "Kangaroos on very white sand, and water that doesn't look real.",
    best: "December to April for swimming, and September and October for flowers.",
    days: [
      ["Great Ocean Drive", "Follow the 40 km loop west of town and swim at Twilight Beach."],
      ["Cape Le Grand", "See Lucky Bay before 9 am, then Thistle Cove and Hellfire Bay. Take all your food and water."],
      ["Frenchman Peak", "Climb it early if it's dry and still, about 3 km return and very steep. Spend the afternoon on a boat to the islands, or on a beach."],
      ["One more swim", "Have breakfast in town and fly home."]
    ],
    book: [
      "The flight and the car together, because there aren't many of either."
    ],
    start: "esperance-town",
    stops: [["esperance", 480, 3]],
    guides: [["wa", "esperance", "Esperance and Lucky Bay"]],
    photo: {"alt":"Lucky Bay in Cape Le Grand National Park","credit":"Cookaa","licence":"CC BY-SA 3.0","licenceUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Lucky_Bay_WA.JPG"} },
];
