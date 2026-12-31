// Estimated driving minutes from each starting town, in light traffic. Built by tools/build-starts.py, so don't edit by hand.
// Roads: Overture Maps and OpenStreetMap contributors (ODbL).
window.STARTS = {
  places: ["ubud", "tegallalang", "seminyak", "canggu", "kuta", "uluwatu", "jimbaran", "nusa-dua", "sanur", "tanah-lot", "bedugul", "munduk", "jatiluwih", "kintamani", "nusa-penida", "nusa-lembongan", "sidemen", "lempuyang", "amed", "lovina", "gili-islands"],
  minutes: {
    "seminyak-kuta": [90,115,10,45,10,70,35,45,40,65,130,160,110,160,120,105,115,150,185,190,240],
    "canggu-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
    "ubud-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
    "sanur-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
    "nusa-dua-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
    "uluwatu-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
    "amed-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
    "lovina-bali": [1590,1595,2255,1590,2255,1575,1570,1560,1570,1595,1625,1635,1620,1610,1540,1555,1575,1570,1570,1650,1535],
  },
  // Day plans whose first or last stop is well away from the place: minutes to the first, and home from the last.
  ends: {
  },
  // The closest places in other states, within 180 minutes.
  over: {
    "seminyak-kuta": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "canggu-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "ubud-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "sanur-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "nusa-dua-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "uluwatu-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "amed-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
    "lovina-bali": [{"state":"wa","id":"dampier-peninsula","name":"Dampier Peninsula","number":626,"area":"North of Broome","photo":true,"minutes":25},{"state":"wa","id":"broome","name":"Broome and Cable Beach","number":609,"area":"Kimberley","photo":true,"minutes":155}],
  },
};
