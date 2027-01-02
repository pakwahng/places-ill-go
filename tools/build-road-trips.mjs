// Writes data/road-trips.js: the long drives on the Ideas screen. Edit the trips here, then run `node tools/build-road-trips.mjs`.
// It adds each place's name and position from the state files, and stops if an id is wrong or a drive looks too fast for its distance.
// A leg is [minutes to drive there, nights there, title, words, [guides]]. Guides are "state/id", and the first one is where you sleep.
// `from` and `to` are [name, lon, lat]. `home` is the minutes from the last stop to `to`.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const SYDNEY = ["Sydney", 151.21, -33.87], MELBOURNE = ["Melbourne", 144.96, -37.81], BRISBANE = ["Brisbane", 153.03, -27.47], PERTH = ["Perth", 115.86, -31.95],
  ADELAIDE = ["Adelaide", 138.6, -34.93], ALICE = ["Alice Springs", 133.88, -23.7], DARWIN = ["Darwin", 130.84, -12.46], HOBART = ["Hobart", 147.33, -42.88], CAIRNS = ["Cairns", 145.77, -16.92], TOWNSVILLE = ["Townsville", 146.82, -19.26],
  EXMOUTH = ["Exmouth", 114.13, -21.93], BROOME = ["Broome", 122.24, -17.96], KUNUNURRA = ["Kununurra", 128.74, -15.77], ULURU = ["Uluru", 131.04, -25.34], ROCKHAMPTON = ["Rockhampton", 150.51, -23.38];

const TRIPS = [
  { id: "sydney-to-brisbane", name: "Sydney to Brisbane by the coast", cover: "nsw/byron-bay", km: 1000, car: "Any car", from: SYDNEY, to: BRISBANE, home: 65,
    why: "Dolphins, river towns, Byron Bay and the Gold Coast, with a beach at every stop.",
    best: "March to May and September to November. In school holidays, book months ahead. Whales pass from June to October.",
    legs: [
      [150, 1, "Port Stephens", "Climb Tomaree Head for the view, then take a dolphin cruise or slide down the Stockton dunes.", ["nsw/port-stephens"]],
      [165, 1, "Port Macquarie", "Walk part of the coastal track between small beaches, and visit the Koala Hospital.", ["nsw/port-macquarie", "nsw/laurieton"]],
      [110, 1, "Coffs Harbour", "Stop at Nambucca Heads on the way. Walk out to Muttonbird Island at sunset, or drive up to Dorrigo's rainforest.", ["nsw/coffs-harbour", "nsw/nambucca-heads", "nsw/bellingen"]],
      [95, 1, "Yamba", "A fishing town at the mouth of the Clarence, with a lighthouse, ocean pool and the natural pools at Angourie.", ["nsw/yamba", "nsw/grafton"]],
      [95, 2, "Byron Bay", "See the sunrise from the lighthouse, swim at The Pass, and give a day to the hinterland villages and Minyon Falls.", ["nsw/byron-bay", "nsw/ballina", "nsw/byron-hinterland"]],
      [75, 2, "The Gold Coast", "Cross into Queensland at the Tweed. Choose Burleigh Heads for the walk and food, or Surfers Paradise for the theme parks.", ["qld/gold-coast", "nsw/tweed", "qld/burleigh", "qld/springbrook"]],
    ],
    book: ["Byron Bay beds in school holidays.", "A one-way hire car, if you're flying home. Ask about the one-way fee.", "From October to early April, Queensland clocks are an hour behind New South Wales."] },

  { id: "melbourne-to-sydney", name: "Melbourne to Sydney by the coast", cover: "nsw/sapphire-coast", km: 1100, car: "Any car", from: MELBOURNE, to: SYDNEY, home: 165,
    why: "The slow way between the two cities, past lakes, forest and some of the emptiest beaches in the south-east.",
    best: "November to April for swimming. February and March are warm and quieter than January.",
    legs: [
      [170, 2, "Wilsons Promontory", "Give it a full day: Squeaky Beach, the Mount Oberon summit and wombats at dusk.", ["vic/wilsons-promontory"]],
      [180, 1, "Lakes Entrance", "Take the ferry from Paynesville to Raymond Island to look for koalas, then walk out to Ninety Mile Beach.", ["vic/gippsland-lakes", "vic/ninety-mile-beach"]],
      [150, 1, "Mallacoota", "Turn off for the boardwalk at Cape Conran, then end the day by the inlet. Fill up in Orbost, as towns are far apart.", ["vic/mallacoota", "vic/cape-conran"]],
      [90, 1, "Eden and the Sapphire Coast", "Eden's Killer Whale Museum first, then oysters at Merimbula or Pambula.", ["nsw/sapphire-coast", "nsw/eden"]],
      [90, 1, "Narooma", "Go by Bermagui's Blue Pool. Look for Australia Rock, and seals on the breakwater.", ["nsw/narooma", "nsw/bermagui"]],
      [160, 2, "Jervis Bay", "Stop at Batemans Bay or Mollymook. Walk the white sand between Hyams Beach and Vincentia.", ["nsw/jervis-bay", "nsw/murramarang", "nsw/mollymook"]],
    ],
    book: ["Tidal River cabins and camp sites months ahead for summer.", "On a hot or windy day, check VicEmergency and Hazards Near Me NSW before you drive through the forests.", "Drive in daylight east of Orbost. Kangaroos and wallabies feed beside the road at dusk."] },

  { id: "melbourne-to-adelaide", name: "Melbourne to Adelaide by the Great Ocean Road", cover: "vic/twelve-apostles", km: 1150, car: "Any car", from: MELBOURNE, to: ADELAIDE, home: 45,
    why: "The Great Ocean Road, then the part most people miss: volcanic lakes, lobster towns and the Coorong.",
    best: "February to April. Winter is wild, with whales near Warrnambool and Port Fairy.",
    legs: [
      [135, 1, "Lorne", "See Bells Beach and the Split Point Lighthouse at Aireys Inlet on the way.", ["vic/lorne", "vic/torquay", "vic/aireys-inlet"]],
      [165, 1, "Port Campbell", "Look for koalas at Kennett River, walk in the Otways, and reach the Twelve Apostles late in the day.", ["vic/twelve-apostles", "vic/kennett-river", "vic/cape-otway"]],
      [95, 1, "Port Fairy", "Stop at the Bay of Islands and the emus at Tower Hill. Walk around Griffiths Island at dusk.", ["vic/port-fairy", "vic/warrnambool", "vic/timboon"]],
      [150, 1, "Mount Gambier", "Go by Cape Bridgewater and Nelson. In summer the Blue Lake turns a bright cobalt blue.", ["sa/mount-gambier", "vic/portland", "vic/nelson"]],
      [100, 1, "Robe", "A short day, so there's time for Beachport's jetty or the fossil caves at Naracoorte. Robe is for swimming and crayfish.", ["sa/robe", "sa/beachport", "sa/naracoorte"]],
      [200, 1, "Goolwa", "Follow the long lagoons of the Coorong, where pelicans gather, to the mouth of the Murray.", ["sa/goolwa", "sa/coorong"]],
      [50, 1, "McLaren Vale", "Cellar doors, then a swim at Port Willunga.", ["sa/mclaren-vale", "sa/victor-harbor"]],
    ],
    book: ["From 12 April 2027 there's a fee to visit the Twelve Apostles, so check before you go.", "Much fresh fruit can't enter South Australia. Check the list, or eat it before the border.", "South Australia is half an hour behind Victoria."] },

  { id: "murray-river", name: "Down the Murray to Adelaide", cover: "vic/echuca", km: 950, car: "Any car", from: MELBOURNE, to: ADELAIDE, home: 75,
    why: "Paddle steamers, red gums, desert lakes and orange cliffs, with the river beside you most of the way.",
    best: "April to June and September to November. Summer often passes 40 degrees in Mildura.",
    legs: [
      [150, 2, "Echuca", "Ride a paddle steamer from the old port, and spend a day among the red gums at Barmah.", ["vic/echuca", "vic/barmah"]],
      [110, 1, "Swan Hill", "See the Pioneer Settlement and its evening show on the river.", ["vic/swan-hill"]],
      [165, 2, "Mildura", "Go by Lake Tyrrell for the salt lake. From Mildura, take a day tour to Mungo or drive to Hattah's lakes.", ["vic/mildura", "vic/lake-tyrrell", "vic/hattah", "nsw/mungo"]],
      [105, 1, "Renmark", "Stop for the lookout at Headings Cliffs, or hire a canoe on the creeks.", ["sa/renmark"]],
      [140, 1, "Mannum", "Free ferries carry cars across the river. Watch the cliffs glow late in the day.", ["sa/mannum"]],
    ],
    book: ["You can't take fruit, or vegetables such as tomatoes and capsicums, into the Riverland without a certificate. Officers check cars at Yamba, before Renmark.", "The dirt road to Mungo closes after rain.", "South Australia is half an hour behind Victoria."] },

  { id: "snowy-mountains", name: "Melbourne to Sydney over the mountains", cover: "nsw/thredbo", km: 1050, car: "Any car, with the alpine roads clear of snow", from: MELBOURNE, to: SYDNEY, home: 175,
    why: "Cycle paths, gold towns, the highest walk in the country and Canberra's museums.",
    best: "November to April. Late April and early May have the best autumn colour around Bright.",
    legs: [
      [210, 2, "Bright", "Ride the rail trail to Porepunkah or Myrtleford. Drive up Mount Buffalo for the granite and the view.", ["vic/bright", "vic/mount-buffalo"]],
      [65, 1, "Beechworth", "Ned Kelly's courtroom, honey, a bakery with a queue and waterfalls at the edge of town.", ["vic/beechworth", "vic/yackandandah"]],
      [110, 1, "Corryong", "A winding drive through the upper Murray, below the mountains.", ["vic/corryong", "nsw/tumbarumba"]],
      [120, 2, "Thredbo", "The Alpine Way climbs past Dead Horse Gap. Take the chairlift, then walk to the top of Mount Kosciuszko, 13 km there and back.", ["nsw/thredbo", "nsw/jindabyne"]],
      [155, 2, "Canberra", "The War Memorial, the National Gallery and a walk beside the lake. Most of the big museums are free.", ["act/war-memorial", "act/lake-burley-griffin", "act/parliament-house"]],
    ],
    book: ["Kosciuszko costs $29 a car each day from the June long weekend to the October one, and $17 for the rest of the year.", "Cars without four-wheel drive must carry snow chains on parts of the Alpine Way in the snow season.", "The Alpine Way is narrow and steep, and isn't recommended for caravans."] },

  { id: "cairns-to-brisbane", name: "Cairns to Brisbane", cover: "qld/whitsundays", km: 1800, car: "Any car. A tour or a four-wheel drive for K'gari", from: CAIRNS, to: BRISBANE, home: 110,
    why: "The whole Queensland coast: the reef, Magnetic Island, the Whitsundays and K'gari.",
    best: "June to September, for dry days and no stingers. Whales visit Hervey Bay from July to October.",
    legs: [
      [0, 2, "Cairns", "Spend a day on the outer reef, and ride the train or Skyrail to Kuranda.", ["qld/cairns", "qld/outer-reef", "qld/kuranda"]],
      [120, 1, "Mission Beach", "Stop at Babinda Boulders or Paronella Park. Drive slowly, as cassowaries cross the road here.", ["qld/mission-beach", "qld/babinda", "qld/paronella-park"]],
      [170, 2, "Magnetic Island", "The ferry from Townsville takes about 20 minutes. Walk the Forts track to look for koalas.", ["qld/magnetic-island", "qld/townsville", "qld/wallaman-falls"]],
      [200, 3, "Airlie Beach", "One day sailing to Whitehaven Beach and Hill Inlet, one to rest. Bowen's small bays are on the way.", ["qld/airlie-beach", "qld/whitsundays", "qld/bowen"]],
      [150, 1, "Eungella", "Look for platypus from the bridge at Broken River, early or late in the day.", ["qld/eungella", "qld/cape-hillsborough", "qld/mackay"]],
      [300, 1, "Rockhampton", "The longest day. Towns are far apart, so fill up in Mackay or Sarina.", ["qld/rockhampton", "qld/great-keppel"]],
      [155, 1, "Seventeen Seventy", "A quiet beach town with the most northern surf on the coast, and a sunset over the water.", ["qld/seventeen-seventy"]],
      [165, 2, "Hervey Bay and K'gari", "See Lake McKenzie, the rainforest and the beach on a day tour. Nobody needs to drive on sand.", ["qld/hervey-bay", "qld/kgari"]],
      [150, 1, "Noosa", "Walk the headland to Dolphin Point and Tea Tree Bay.", ["qld/noosa", "qld/eumundi"]],
    ],
    book: ["The reef, Whitehaven and K'gari tours before you leave home in school holidays.", "From November to May, swim inside stinger nets or wear a full suit north of about Agnes Water.", "Crocodiles live in creeks, rivers and beaches in the north. Swim only where signs say it's safe."] },

  { id: "outback-queensland", name: "Outback Queensland, dinosaurs and all", cover: "qld/winton", km: 1400, car: "Any car", from: TOWNSVILLE, to: ROCKHAMPTON, home: 200,
    why: "Dinosaur bones, the birthplace of Qantas and the widest skies you'll see, on sealed roads.",
    best: "May to September. Summer passes 40 degrees, and many places shut or shorten their hours.",
    legs: [
      [85, 1, "Charters Towers", "A gold town with grand old streets and a drive-in cinema.", ["qld/charters-towers"]],
      [180, 1, "Porcupine Gorge", "Sleep in Hughenden or camp at the gorge. Walk down early to the pyramid rock and the pools.", ["qld/porcupine-gorge"]],
      [185, 2, "Winton", "The Australian Age of Dinosaurs museum sits up on a mesa. Give a day to the dinosaur footprints at Lark Quarry.", ["qld/winton"]],
      [115, 2, "Longreach", "The Qantas Founders Museum, the Stockman's Hall of Fame and a sunset cruise on the Thomson.", ["qld/longreach"]],
      [75, 1, "Barcaldine", "See the Tree of Knowledge, where shearers met in the 1891 strike.", ["qld/barcaldine"]],
      [225, 1, "The Gemfields", "Fossick for sapphires at Rubyvale or Sapphire, and look at real finds in the small shops.", ["qld/gemfields"]],
    ],
    book: ["Winton and Longreach beds and tours from June to August.", "Part of the road to Lark Quarry is dirt, and closes after rain. Ask in Winton.", "Carry water, and don't drive at night. Kangaroos, cattle and road trains share these roads."] },

  { id: "tasmania-lap", name: "A lap of Tasmania", cover: "tas/cradle-mountain", km: 1300, car: "Any car", from: HOBART, to: HOBART, home: 270,
    why: "Convict ruins, white beaches, Cradle Mountain and the wild west coast, with short drives between.",
    best: "November to April. February and March are the steadiest months.",
    legs: [
      [0, 2, "Hobart", "Mona by ferry, Salamanca Market on a Saturday, and the top of kunanyi / Mount Wellington.", ["tas/hobart", "tas/kunanyi"]],
      [100, 1, "Port Arthur", "Go by Richmond. Walk to the sea cliffs around Eaglehawk Neck, and stay for the night tour.", ["tas/port-arthur", "tas/richmond"]],
      [180, 2, "Freycinet", "Climb to the Wineglass Bay lookout early, and eat oysters beside the road. Maria Island's wombats make a good day on the way.", ["tas/freycinet", "tas/maria-island"]],
      [110, 1, "The Bay of Fires", "Orange rocks and pale sand north of St Helens. Bicheno's blowhole is on the way.", ["tas/bay-of-fires", "tas/st-helens", "tas/bicheno"]],
      [150, 1, "Launceston", "Drive inland by Derby and the lavender farm at Bridestowe, then walk in Cataract Gorge.", ["tas/launceston", "tas/derby", "tas/bridestowe"]],
      [140, 2, "Cradle Mountain", "Walk around Dove Lake. Wombats graze near Ronny Creek at dusk.", ["tas/cradle-mountain", "tas/mole-creek", "tas/sheffield"]],
      [135, 1, "Strahan", "A Gordon River cruise, or the steam railway from Queenstown.", ["tas/strahan", "tas/queenstown-tas", "tas/zeehan"]],
    ],
    book: ["A holiday parks pass covers a car for up to two months. It's $95.50, and the Cradle Mountain shuttle is extra.", "Cradle Mountain and Freycinet beds months ahead for summer.", "Bringing your own car? The ferry runs from Geelong to Devonport in 9 to 11 hours, so start the lap there.", "The last day is long. Break it at Lake St Clair, or stop the night there."] },

  { id: "red-centre", name: "The Red Centre Way", cover: "nt/uluru", km: 1150, car: "Four-wheel drive for the direct road. Any car by the highway", from: ALICE, to: ALICE, home: 300,
    why: "Gorges with cold waterholes, the rim of Kings Canyon and Uluru, in one loop from Alice Springs.",
    best: "April to September. Nights are near freezing in June and July. In summer, walks close by mid-morning when it's hot.",
    legs: [
      [0, 1, "Alice Springs", "The Desert Park and the old Telegraph Station. Buy food here, as it costs much more further on.", ["nt/alice-springs", "nt/east-macdonnell"]],
      [100, 1, "The West MacDonnell Ranges", "Simpsons Gap, Standley Chasm, and a very cold swim at Ellery Creek Big Hole or Ormiston Gorge.", ["nt/west-macdonnell", "nt/finke-gorge"]],
      [270, 2, "Kings Canyon", "The Mereenie Loop is rough dirt and needs a permit. In a small car, go back through Alice Springs. Start the 6 km rim walk at dawn.", ["nt/kings-canyon"]],
      [210, 3, "Uluru", "Walk the base, see Kata Tjuta's Valley of the Winds, and keep one evening free for sunset.", ["nt/uluru", "nt/kata-tjuta", "nt/curtin-springs"]],
    ],
    book: ["A pass for Uluru: $38 for three days, and free for anyone under 18.", "A Northern Territory parks pass for Kings Canyon and the MacDonnell Ranges.", "The Mereenie Loop permit is about $5 a car, from Hermannsburg, Kings Canyon or the Alice Springs visitor centre. Ask the hire company if you may use that road. Many say no.", "You can fly home from Uluru and skip the last drive."] },

  { id: "darwin-to-uluru", name: "Darwin to Uluru", cover: "nt/kakadu", km: 2250, car: "Any car", from: DARWIN, to: ULURU, home: 0,
    why: "From crocodile country to the desert, down the middle of Australia.",
    best: "May to August. From November to April, floods can close roads and most swimming spots in the Top End.",
    legs: [
      [0, 1, "Darwin", "Mindil Beach market runs on dry season evenings. Swim at the Waterfront, never at the beaches.", ["nt/darwin", "nt/nightcliff"]],
      [180, 3, "Kakadu", "Rock art at Ubirr at sunset, and a dawn cruise on Yellow Water. Stop at Fogg Dam or Mary River on the way.", ["nt/kakadu", "nt/mary-river", "nt/fogg-dam"]],
      [180, 2, "Katherine and Nitmiluk", "Cruise or paddle the gorge, and swim at Leliyn (Edith Falls) when the sign says it's open.", ["nt/nitmiluk", "nt/leliyn", "nt/katherine"]],
      [450, 1, "Tennant Creek", "A long day on a straight road. Swim in the warm springs at Mataranka and eat at the Daly Waters pub.", ["nt/tennant-creek", "nt/mataranka", "nt/daly-waters"]],
      [320, 2, "Alice Springs", "Karlu Karlu, the Devils Marbles, is an hour south of Tennant Creek.", ["nt/alice-springs", "nt/karlu-karlu", "nt/west-macdonnell"]],
      [290, 2, "Uluru", "Sunset the day you arrive, then the base walk in the cool of the morning.", ["nt/uluru", "nt/kata-tjuta"]],
    ],
    book: ["Three passes: Kakadu ($40 in the dry season, $25 in the wet), Uluru ($38) and the Northern Territory parks pass.", "A one-way hire car. The fee can be large, so compare it with flying between Darwin and Alice Springs.", "Fill up whenever you can, and carry water for everyone in the car."] },

  { id: "flinders-ranges", name: "Adelaide to the Flinders Ranges", cover: "sa/flinders-ranges", km: 1350, car: "Any car. A high one for Arkaroola", from: ADELAIDE, to: ADELAIDE, home: 250,
    why: "Riesling on the way up, then ancient red ranges, rock wallabies and very dark skies.",
    best: "April to October. Wildflowers come in September after good rain.",
    legs: [
      [110, 1, "The Clare Valley", "Ride or walk part of the Riesling Trail between cellar doors. Detour to the old mining town of Burra.", ["sa/clare-valley", "sa/burra"]],
      [240, 3, "Wilpena Pound", "Walk to the Wangara lookout, drive Bunyeroo and Brachina gorges, and see the Pound from the air if you can.", ["sa/flinders-ranges"]],
      [200, 2, "Arkaroola", "Mostly dirt roads. Take the ridge-top tour and the observatory. Turn back at Blinman if it has rained.", ["sa/arkaroola"]],
      [240, 1, "Quorn", "Go by Leigh Creek and Hawker. Quorn has old railway streets and, on some days, the Pichi Richi train.", ["sa/quorn", "sa/remarkable", "sa/port-augusta"]],
    ],
    book: ["Entry to Ikara-Flinders Ranges is $14.40 a car. Pay online first, as reception is poor.", "Arkaroola's tours, and a check of the dirt roads on the outback road report.", "Two spare days help if rain closes a road."] },

  { id: "nullarbor", name: "Across the Nullarbor", cover: "wa/eucla", km: 2900, car: "Any car", from: ADELAIDE, to: PERTH, home: 285,
    why: "Adelaide to Perth, with whales under the cliffs and the whitest beaches in the country at the far end.",
    best: "June to September for whales at the Head of Bight. April, May, September and October for mild days.",
    legs: [
      [195, 1, "Port Augusta", "A walk in the Arid Lands Botanic Garden, with the Flinders Ranges behind.", ["sa/port-augusta"]],
      [240, 2, "Streaky Bay", "Oysters, sea lions at Point Labatt and the round granite of Murphys Haystacks.", ["sa/streaky-bay", "sa/gawler-ranges"]],
      [375, 1, "Eucla", "Fill up in Ceduna. See the Head of Bight and the Bunda Cliffs, then the old telegraph station buried in the dunes.", ["wa/eucla", "sa/ceduna"]],
      [450, 1, "Norseman", "The longest day, with one dead straight stretch of 146 km. Roadhouses have fuel, food and beds, so stop early if you're tired.", ["wa/esperance"]],
      [130, 2, "Esperance", "Lucky Bay, where kangaroos lie on the sand, and the coast road past Twilight Beach.", ["wa/esperance", "wa/cape-arid"]],
      [290, 2, "Albany", "The Gap, the National Anzac Centre and beaches at Two Peoples Bay. Hopetoun makes a good lunch stop.", ["wa/albany", "wa/hopetoun", "wa/stirling-range"]],
    ],
    book: ["Eat or bin your fruit, vegetables and honey before the Western Australian border. Every car is checked.", "A bed at each roadhouse in school holidays.", "The clock goes back by an hour and a half on the way, or two and a half in summer, so watch when kitchens close.", "Don't drive after dark. Kangaroos, emus and camels cross the road."] },

  { id: "south-west-wa", name: "Perth, the tall trees and Esperance", cover: "wa/esperance", km: 1900, car: "Any car", from: PERTH, to: PERTH, home: 245,
    why: "Surf and wine, karri forest, granite coast and Lucky Bay, home by Wave Rock.",
    best: "October to April for beaches. September and October for wildflowers.",
    legs: [
      [195, 3, "Margaret River", "Busselton Jetty on the way down, then caves, cellar doors and the surf at Prevelly.", ["wa/margaret-river", "wa/busselton", "wa/yallingup", "wa/augusta"]],
      [100, 1, "Pemberton", "Karri forest drives, and a swim in the old forest pool.", ["wa/pemberton", "wa/bridgetown", "wa/manjimup"]],
      [150, 1, "Denmark", "The Tree Top Walk near Walpole, then Greens Pool and Elephant Rocks.", ["wa/denmark", "wa/walpole"]],
      [45, 2, "Albany", "The Gap, the whaling station and Torndirrup's coast. Climb Bluff Knoll if the cloud lifts.", ["wa/albany", "wa/porongurup", "wa/stirling-range"]],
      [290, 2, "Esperance", "A day in Cape Le Grand for Lucky Bay, Hellfire Bay and Frenchman Peak.", ["wa/esperance", "wa/hopetoun"]],
      [245, 1, "Hyden and Wave Rock", "Golden in the late afternoon. It breaks the long drive home.", ["wa/wave-rock"]],
    ],
    book: ["Margaret River and Esperance beds in summer and at Easter.", "A holiday parks pass if you'll enter more than one or two parks. Entry is $18 a car each day.", "Kangaroos are out from dusk, so finish each day's drive in daylight."] },

  { id: "perth-to-ningaloo", name: "Perth to Ningaloo", cover: "wa/ningaloo", km: 1500, car: "Any car", from: PERTH, to: EXMOUTH, home: 0,
    why: "Pinnacles, red gorges, dolphins and a reef you can swim to from the sand.",
    best: "April to October. Whale sharks are around from about March to July. Summer is very hot, and cyclones are possible.",
    legs: [
      [140, 1, "The Pinnacles", "Stay in Cervantes or Jurien Bay and go at sunset, then again for the stars.", ["wa/pinnacles", "wa/jurien-bay"]],
      [260, 2, "Kalbarri", "The Kalbarri Skywalk over the gorge, Nature's Window and the coastal cliffs. Pass Geraldton and the pink lake at Port Gregory.", ["wa/kalbarri", "wa/geraldton", "wa/dongara"]],
      [240, 2, "Shark Bay", "Dolphins at Monkey Mia in the morning, Shell Beach and the living rocks at Hamelin Pool.", ["wa/shark-bay"]],
      [360, 2, "Coral Bay", "Stop at Carnarvon for fuel, fruit and the blowholes. Snorkel straight off the beach at Coral Bay.", ["wa/coral-bay", "wa/carnarvon"]],
      [110, 3, "Exmouth and Cape Range", "Turquoise Bay, Mandu Mandu gorge, and a swim with whale sharks or humpbacks in season.", ["wa/ningaloo", "wa/charles-knife"]],
    ],
    book: ["Whale shark and humpback swims, and any bed in Exmouth, for the winter school holidays.", "A one-way hire car, then the flight home from Learmonth, near Exmouth.", "Sit out the middle of the day in gorges. Heat is the main danger at Kalbarri."] },

  { id: "gibb-river-road", name: "The Gibb River Road", cover: "wa/gibb-river", km: 1100, car: "A high four-wheel drive only, with two spare tyres if you can", from: BROOME, to: KUNUNURRA, home: 0,
    why: "Gorges, waterfalls and cattle stations on the Kimberley's famous dirt road.",
    best: "May to September, in the dry. The road closes in the wet, and opening dates change each year.",
    legs: [
      [0, 1, "Broome", "Camels on Cable Beach, and the last big supermarket for more than a week.", ["wa/broome"]],
      [150, 1, "Derby", "See the huge tides from the jetty, and the old boab.", ["wa/derby-kimberley"]],
      [600, 6, "Along the Gibb", "Spread the driving over the week. Windjana and Bell gorges first, then Galvans and Manning. Camp or book station stays, and keep drives short. End at El Questro and Emma Gorge.", ["wa/gibb-river", "wa/fitzroy-crossing"]],
      [90, 2, "Kununurra", "Lake Argyle, Mirima's small domes, and a flight over Purnululu (the Bungle Bungles).", ["wa/kununurra", "wa/purnululu", "wa/wyndham"]],
    ],
    book: ["Station stays and El Questro, which reopens on 1 April 2027.", "Parks passes, and the visitor permits for Aboriginal land. The Explore Parks WA website has both.", "Recovery gear, a satellite phone or beacon, and at least 10 litres of water for each person.", "Check the hire company allows the Gibb River Road."] },
];

const ROOT = new URL("../", import.meta.url);
const placesIn = {};
function findPlace(ref) {
  const [state, id] = ref.split("/");
  placesIn[state] ??= (() => {
    const window = {};
    vm.runInNewContext(readFileSync(new URL(`data/${state === "vic" ? "" : `${state}/`}places.js`, ROOT), "utf8"), { window });
    return new Map(window.SITE.dayTrips.map((t) => [t.id, t]));
  })();
  const place = placesIn[state].get(id);
  if (!place) throw new Error(`No place called ${ref}`);
  return { state, ...place };
}
const km = ([, a, b], [, c, d]) => { const r = Math.PI / 180, h = Math.sin((d - b) * r / 2) ** 2 + Math.cos(b * r) * Math.cos(d * r) * Math.sin((c - a) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

const out = TRIPS.map(({ legs, from, to, cover, home, ...trip }) => {
  let at = from, straight = 0;
  const check = (next, minutes, title) => {
    const far = km(at, next);
    straight += far;
    if (far > 20 && (far * 1.15 / (minutes / 60) > 100 || far * 1.1 / (minutes / 60) < 35)) console.warn(`${trip.id}: ${title} is ${Math.round(far)} km in a straight line and ${minutes} minutes`);
    at = next;
  };
  const places = legs.map(([drive, nights, title, text, refs]) => {
    const guides = refs.map(findPlace), sleep = title === "Norseman" ? { lon: 121.78, lat: -32.2 } : guides[0];
    const here = [title, sleep.lon, sleep.lat];
    check(here, drive, title);
    return { title, drive, nights, text, at: here.slice(1), guides: guides.map(({ state, id, name }) => [state, id, name]) };
  });
  if (home) check(to, home, "the way home");
  if (trip.km < straight || trip.km > straight * 2.1) console.warn(`${trip.id}: ${trip.km} km, but ${Math.round(straight)} km in a straight line`);
  const covered = findPlace(cover);
  return { ...trip, cover: covered.id, photo: covered.photo, states: [...new Set(places.flatMap((p) => p.guides.map(([state]) => state)))], from, to, home, nights: legs.reduce((sum, [, n]) => sum + n, 0), legs: places };
});
writeFileSync(new URL("data/road-trips.js", ROOT), `// Made by tools/build-road-trips.mjs, so don't edit it by hand.\nwindow.ROAD_TRIPS_CHECKED = "2 January 2027";\nwindow.ROAD_TRIPS = ${JSON.stringify(out, null, 1)};\n`);
console.log(out.map((t) => `${t.id}: ${t.nights} nights, ${t.states.join(" ")}`).join("\n"));
