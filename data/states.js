// The states and territories, and which one this page shows. ?state=tas opens Tasmania, and no state means Victoria.
//
// Each state has the same files: places.js, stories.js, drives.js and toilets.js, in data/ for Victoria and data/<id>/ for the rest.
// covers   places whose photo can lead the front page
// checks   where to look for fire bans, park closures and emergencies
// numbers  start with the state's postcode digit, so 701 is always in Tasmania. The ACT uses 9. Never reuse one
window.STATES = {
  vic: {
    name: "Victoria", short: "Vic", count: 106, at: [-36.85, 144.1], timeZone: "Australia/Melbourne", capital: { name: "Melbourne", lat: -37.814, lon: 144.963 },
    line: "Day trips and weekends around Victoria, from 15 minutes to a few nights away from Melbourne's east.",
    covers: ["twelve-apostles", "warburton", "cape-schanck"], wideCovers: true,
    checks: [["fire bans and danger ratings", "https://www.cfa.vic.gov.au/warnings-restrictions/total-fire-bans-and-ratings"], ["park closures", "https://www.parks.vic.gov.au/coc-listing"], ["VicEmergency", "https://www.emergency.vic.gov.au/"]],
    hotline: "VicEmergency hotline 1800 226 226.", fireDistrict: "Central",
  },
  nsw: {
    name: "New South Wales", short: "NSW", count: 10, at: [-32.4, 146.6], timeZone: "Australia/Sydney", capital: { name: "Sydney", lat: -33.868, lon: 151.209 },
    line: "Harbour walks, white beaches and mountain valleys, from the middle of Sydney to Byron Bay and the Snowy Mountains.",
    covers: ["blue-mountains", "jervis-bay", "byron-bay"],
    checks: [["fire bans and danger ratings", "https://www.rfs.nsw.gov.au/fire-information/fdr-and-tobans"], ["park closures", "https://www.nationalparks.nsw.gov.au/alerts/map"], ["Hazards Near Me", "https://www.nsw.gov.au/emergency/hazards-near-me-app"]],
    hotline: "NSW RFS bush fire line 1800 679 737.",
  },
  qld: {
    name: "Queensland", short: "Qld", count: 10, at: [-23.2, 144.6], timeZone: "Australia/Brisbane", capital: { name: "Brisbane", lat: -27.47, lon: 153.025 },
    line: "Islands, reef and rainforest, from Brisbane and the Gold Coast hinterland to Cairns and the Daintree.",
    covers: ["whitsundays", "noosa", "daintree"],
    checks: [["fire warnings", "https://www.fire.qld.gov.au/Current-Incidents"], ["park closures", "https://parks.qld.gov.au/park-alerts"], ["weather warnings", "https://www.bom.gov.au/qld/warnings/"]],
    hotline: "Queensland SES 132 500.",
  },
  sa: {
    name: "South Australia", short: "SA", count: 9, at: [-29.8, 135.2], timeZone: "Australia/Adelaide", capital: { name: "Adelaide", lat: -34.928, lon: 138.6 },
    line: "Wine valleys close to Adelaide, then wild coast, big wildlife and the ranges at the edge of the outback.",
    covers: ["flinders-ranges", "kangaroo-island", "mclaren-vale"],
    checks: [["fire bans and danger ratings", "https://cfs.sa.gov.au/warnings-restrictions/restrictions/total-fire-bans-ratings/"], ["park closures", "https://parks.sa.gov.au/know-before-you-go/closures-and-alerts"], ["Alert SA", "https://www.alert.sa.gov.au/"]],
    hotline: "CFS bushfire information 1800 362 361.",
  },
  wa: {
    name: "Western Australia", short: "WA", count: 10, at: [-25.6, 121.6], timeZone: "Australia/Perth", capital: { name: "Perth", lat: -31.953, lon: 115.857 },
    line: "Island beaches and wine near Perth, then reef, red gorges and some of the longest, emptiest coast in the country.",
    covers: ["esperance", "karijini", "broome"],
    checks: [["Emergency WA fire bans and warnings", "https://www.emergency.wa.gov.au/"], ["park closures", "https://alerts.dbca.wa.gov.au/"], ["main roads", "https://travelmap.mainroads.wa.gov.au/"]],
    hotline: "Emergency WA information 13 3337.",
  },
  tas: {
    name: "Tasmania", short: "Tas", count: 10, at: [-41.9, 146.6], timeZone: "Australia/Hobart", capital: { name: "Hobart", lat: -42.882, lon: 147.329 },
    line: "Mountains, convict history, orange rocks and very good food, all within a few hours of Hobart or Launceston.",
    covers: ["cradle-mountain", "freycinet", "bay-of-fires"],
    checks: [["total fire bans", "https://fire.tas.gov.au/total-fire-bans-fire-permits-burn-registrations"], ["park closures", "https://parks.tas.gov.au/explore-our-parks/know-before-you-go/alerts"], ["TasALERT", "https://alert.tas.gov.au/"]],
    hotline: "Tasmania bushfire information 1800 000 699.",
  },
  nt: {
    name: "Northern Territory", short: "NT", count: 8, at: [-19.6, 133.4], timeZone: "Australia/Darwin", capital: { name: "Darwin", lat: -12.463, lon: 130.842 },
    line: "Waterfalls and rock art near Darwin in the Top End, then desert gorges, Uluru and huge skies in the Red Centre.",
    covers: ["uluru", "kakadu", "west-macdonnell"],
    checks: [["SecureNT warnings", "https://securent.nt.gov.au/"], ["which parks are open", "https://nt.gov.au/leisure/parks-reserves/check-park-open-darwin"], ["road conditions", "https://nt.gov.au/driving/safety/check-road-conditions"]],
    hotline: "NT SES 132 500.",
  },
  act: {
    name: "Australian Capital Territory", short: "ACT", count: 5, at: [-36.2, 150.9], timeZone: "Australia/Sydney", capital: { name: "Canberra", lat: -35.293, lon: 149.127 },
    line: "National collections around the lake, wild animals and mountain walks, all within an hour of the middle of Canberra.",
    covers: ["lake-burley-griffin", "arboretum", "tidbinbilla"],
    checks: [["fire bans and emergencies", "https://esa.act.gov.au/"], ["park closures", "https://www.parks.act.gov.au/"], ["ACT fire ban rules", "https://www.environment.act.gov.au/ACT-parks-conservation/bushfire-management/total-fire-ban"]],
    hotline: "ACT SES 132 500.",
  },
};

window.STATE = (() => {
  const id = new URLSearchParams(location.search).get("state");
  const chosen = id && Object.hasOwn(window.STATES, id) ? id : "vic";
  const home = chosen === "vic";
  return { id: chosen, ...window.STATES[chosen], isHome: home, folder: home ? "data/" : `data/${chosen}/`, page: home ? "./" : `./?state=${chosen}` };
})();
