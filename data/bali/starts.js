// Estimated minutes by car in normal daytime traffic, with waiting time for boats. Built by tools/build-legs.mjs, so don't edit by hand.
window.STARTS = {
  places: ["ubud","tegallalang","seminyak","canggu","kuta","uluwatu","jimbaran","nusa-dua","sanur","tanah-lot","bedugul","munduk","jatiluwih","kintamani","nusa-penida","nusa-lembongan","sidemen","lempuyang","amed","lovina","gili-islands"],
  minutes: {
    "seminyak-kuta": [90,115,10,45,10,70,35,45,40,65,130,160,110,160,120,105,115,150,185,190,240],
    "canggu-bali": [75,100,35,10,50,110,75,85,75,35,100,130,85,145,155,140,140,185,200,160,275],
    "ubud-bali": [10,25,80,75,80,125,105,85,50,110,85,115,75,70,130,115,65,115,125,145,245],
    "sanur-bali": [50,75,40,75,30,75,55,35,10,95,135,165,125,120,80,65,75,110,145,195,200],
    "nusa-dua-bali": [85,110,50,85,35,40,25,10,35,105,170,200,150,155,115,100,110,145,180,230,235],
    "uluwatu-bali": [125,150,75,110,60,10,35,40,75,130,195,225,175,195,155,140,150,185,220,255,275],
    "amed-bali": [125,145,185,200,175,220,200,180,145,235,185,170,200,100,225,210,85,35,10,125,120],
    "lovina-bali": [145,125,180,160,195,255,220,230,195,180,60,45,105,80,275,260,155,160,125,10,245],
  },
  ends: {},
  over: {},
  // Places that need a boat or a plane from each start.
  boat: {
    "seminyak-kuta": ["nusa-penida","nusa-lembongan","gili-islands"],
    "canggu-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
    "ubud-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
    "sanur-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
    "nusa-dua-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
    "uluwatu-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
    "amed-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
    "lovina-bali": ["nusa-penida","nusa-lembongan","gili-islands"],
  },
  plane: {
    "seminyak-kuta": [],
    "canggu-bali": [],
    "ubud-bali": [],
    "sanur-bali": [],
    "nusa-dua-bali": [],
    "uluwatu-bali": [],
    "amed-bali": [],
    "lovina-bali": [],
  },
};
