// The states and territories, then the countries, and which one this page shows. ?state=tas opens Tasmania, ?state=bali
// opens Bali, and no state means Victoria.
//
// Each state has the same files: places.js, stories.js, drives.js and toilets.js, in data/ for Victoria and data/<id>/ for the rest.
// covers   places whose photo can lead the front page
// checks   where to look for fire bans, park closures and emergencies
// numbers  start with the state's postcode digit, so 701 is always in Tasmania. The ACT uses 9, Bali 301 to 349 and Japan 351 to 399. Never reuse one
// abroad   a country: its places.js has `practical` facts for Australians, there are no toilets, and starts are places to stay
// byTrain  times are by train, not by car
window.STATES = {
  vic: {
    name: "Victoria", short: "Vic", count: 164, at: [-36.85, 144.1], timeZone: "Australia/Melbourne", capital: { name: "Melbourne", lat: -37.814, lon: 144.963 },
    line: "The best known trips around Australia, Bali and Japan, measured from where you start.",
    covers: ["twelve-apostles", "warburton", "cape-schanck"], wideCovers: true,
    checks: [["fire bans and danger ratings", "https://www.cfa.vic.gov.au/warnings-restrictions/total-fire-bans-and-ratings"], ["park closures", "https://www.parks.vic.gov.au/coc-listing"], ["VicEmergency", "https://www.emergency.vic.gov.au/"]],
    hotline: "VicEmergency hotline 1800 226 226.", fireDistrict: "Central",
  },
  nsw: {
    name: "New South Wales", short: "NSW", count: 97, at: [-32.4, 146.6], timeZone: "Australia/Sydney", capital: { name: "Sydney", lat: -33.868, lon: 151.209 },
    line: "Day trips and weekends around Sydney, and the best known trips around Australia, measured from where you start.",
    covers: ["sydney-harbour", "blue-mountains", "jervis-bay", "byron-bay"],
    checks: [["fire bans and danger ratings", "https://www.rfs.nsw.gov.au/fire-information/fdr-and-tobans"], ["park closures", "https://www.nationalparks.nsw.gov.au/alerts/map"], ["Hazards Near Me", "https://www.nsw.gov.au/emergency/hazards-near-me-app"]],
    hotline: "NSW RFS bush fire line 1800 679 737.",
  },
  qld: {
    name: "Queensland", short: "Qld", count: 85, at: [-23.2, 144.6], timeZone: "Australia/Brisbane", capital: { name: "Brisbane", lat: -27.47, lon: 153.025 },
    line: "Day trips and weekends around Brisbane, then the reef, and the best known trips around Australia, measured from where you start.",
    covers: ["whitsundays", "noosa", "daintree"],
    checks: [["fire warnings", "https://www.fire.qld.gov.au/Current-Incidents"], ["park closures", "https://parks.qld.gov.au/park-alerts"], ["weather warnings", "https://www.bom.gov.au/qld/warnings/"]],
    hotline: "Queensland SES 132 500.",
  },
  sa: {
    name: "South Australia", short: "SA", count: 27, at: [-29.8, 135.2], timeZone: "Australia/Adelaide", capital: { name: "Adelaide", lat: -34.928, lon: 138.6 },
    line: "Wine valleys close to Adelaide, then wild coast, big wildlife and the ranges at the edge of the outback.",
    covers: ["flinders-ranges", "kangaroo-island", "mclaren-vale"],
    checks: [["fire bans and danger ratings", "https://cfs.sa.gov.au/warnings-restrictions/restrictions/total-fire-bans-ratings/"], ["park closures", "https://parks.sa.gov.au/know-before-you-go/closures-and-alerts"], ["Alert SA", "https://www.alert.sa.gov.au/"]],
    hotline: "CFS bushfire information 1800 362 361.",
  },
  wa: {
    name: "Western Australia", short: "WA", count: 54, at: [-25.6, 121.6], timeZone: "Australia/Perth", capital: { name: "Perth", lat: -31.953, lon: 115.857 },
    line: "Day trips and weekends around Perth, the long way north, and the best known trips around Australia, measured from where you start.",
    covers: ["esperance", "karijini", "broome"],
    checks: [["Emergency WA fire bans and warnings", "https://www.emergency.wa.gov.au/"], ["park closures", "https://alerts.dbca.wa.gov.au/"], ["main roads", "https://travelmap.mainroads.wa.gov.au/"]],
    hotline: "Emergency WA information 13 3337.",
  },
  tas: {
    name: "Tasmania", short: "Tas", count: 27, at: [-41.9, 146.6], timeZone: "Australia/Hobart", capital: { name: "Hobart", lat: -42.882, lon: 147.329 },
    line: "Mountains, convict history, orange rocks and very good food, all within a few hours of Hobart or Launceston.",
    covers: ["cradle-mountain", "freycinet", "bay-of-fires"],
    checks: [["total fire bans", "https://fire.tas.gov.au/total-fire-bans-fire-permits-burn-registrations"], ["park closures", "https://parks.tas.gov.au/explore-our-parks/know-before-you-go/alerts"], ["TasALERT", "https://alert.tas.gov.au/"]],
    hotline: "Tasmania bushfire information 1800 000 699.",
  },
  nt: {
    name: "Northern Territory", short: "NT", count: 20, at: [-19.6, 133.4], timeZone: "Australia/Darwin", capital: { name: "Darwin", lat: -12.463, lon: 130.842 },
    line: "Waterfalls and rock art near Darwin in the Top End, then desert gorges, Uluru and huge skies in the Red Centre.",
    covers: ["uluru", "kakadu", "west-macdonnell"],
    checks: [["SecureNT warnings", "https://securent.nt.gov.au/"], ["which parks are open", "https://nt.gov.au/leisure/parks-reserves/check-park-open-darwin"], ["road conditions", "https://nt.gov.au/driving/safety/check-road-conditions"]],
    hotline: "NT SES 132 500.",
  },
  act: {
    name: "Australian Capital Territory", short: "ACT", count: 11, at: [-36.2, 150.9], timeZone: "Australia/Sydney", capital: { name: "Canberra", lat: -35.293, lon: 149.127 },
    line: "National collections around the lake, wild animals and mountain walks, all within an hour of the middle of Canberra.",
    covers: ["lake-burley-griffin", "arboretum", "tidbinbilla"],
    checks: [["fire bans and emergencies", "https://esa.act.gov.au/"], ["park closures", "https://www.parks.act.gov.au/"], ["ACT fire ban rules", "https://www.environment.act.gov.au/ACT-parks-conservation/bushfire-management/total-fire-ban"]],
    hotline: "ACT SES 132 500.",
  },
  bali: {
    name: "Bali", short: "Bali", abroad: true, count: 21, at: [-8.4, 115.19], timeZone: "Asia/Makassar", capital: { name: "Seminyak and Kuta", lat: -8.705, lon: 115.169, maps: "Kuta, Bali" },
    line: "Temples, rice fields, surf and reefs, with what Australians need to know before they fly.",
    teaser: "21 places from Uluwatu to Amed, plus visas, money and getting around.",
    covers: ["bedugul", "jatiluwih", "uluwatu"],
    checks: [["Smartraveller", "https://www.smartraveller.gov.au/destinations/asia/indonesia"], ["Indonesia's official travel site", "https://www.indonesia.travel/"]],
    emergency: "Police 110 or 112, ambulance 118 or 119. Australian consular help +61 2 6261 3305.",
    timesNote: "Times are estimates in normal daytime traffic, and can double at busy times.",
  },
  japan: {
    name: "Japan", short: "Japan", abroad: true, byTrain: true, count: 37, at: [36.2, 138.3], timeZone: "Asia/Tokyo", capital: { name: "Tokyo", lat: 35.681, lon: 139.767, maps: "Tokyo Station" },
    line: "Cities, temples, hot springs and snow, with what Australians need to know before they fly.",
    teaser: "37 places from Hokkaido to Okinawa, plus trains, money and when to go.",
    covers: ["fuji-lakes", "kyoto", "miyajima"],
    checks: [["Smartraveller", "https://www.smartraveller.gov.au/destinations/asia/japan"], ["japan-guide.com", "https://www.japan-guide.com/"]],
    emergency: "Police 110, fire and ambulance 119. Japan Visitor Hotline 050 3816 2787. Australian consular help +61 2 6261 3305.",
    timesNote: "Times are estimates by train from station to station, with time for changes, and by plane where that's quicker.",
  },
};

// The cities a visitor can say they live near, each with where its trips start in data/start-towns.js.
window.HOME_CITIES = {
  vic: { name: "Melbourne", start: "melbourne-east" },
  nsw: { name: "Sydney", start: "sydney" },
  qld: { name: "Brisbane", start: "brisbane-city" },
  wa: { name: "Perth", start: "perth" },
};

window.STATE = (() => {
  const id = new URLSearchParams(location.search).get("state");
  const chosen = id && Object.hasOwn(window.STATES, id) ? id : "vic";
  const home = chosen === "vic";
  // A page with a home city works as a front page: the whole country as well as the state.
  const isFront = Object.hasOwn(window.HOME_CITIES, chosen);
  return { id: chosen, ...window.STATES[chosen], isHome: home, isFront, folder: home ? "data/" : `data/${chosen}/`, page: home ? "./" : `./?state=${chosen}` };
})();
