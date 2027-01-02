{
  const { STATE, START } = window;
  const overseas = window.OVERSEAS;
  const { dayTrips, checked, season = { picks: [] }, ideas = [], months, collections = [], regions, notices = [] } = window.SITE;
  const popular = window.POPULAR[window.STATE.id] ?? [];
  const ABROAD = Boolean(STATE.abroad);
  const BY = STATE.byTrain ? "by train" : "drive"; // "20 min drive", "20 min by train"
  const pageOf = (state) => `./?state=${state}`; // always named, because a bare address opens the city someone lives near
  const tripTypes = { popular: "Best known", ...window.SITE.tripTypes };
  let geo; // map projections for the world map, loaded when it comes near
  const SVG = "http://www.w3.org/2000/svg";
  const EARTH_KM = 6371;
  const L = window.L;
  const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PIN_GAP = 28;
  const MOST_PINS = 40, ROOM_PER_PIN = 7000; // numbered pins need this many square pixels each. With less, places show as dots on their exact spots
  const NAME_DOTS_FROM = 700; // a map this wide has room to name some of the dots
  const DAY_TRIP_LIMIT = 120; // longer drives than this are weekends away
  const DRIVE_BANDS = [
    { title: "Up to an hour away", over: 0, upTo: 60 },
    { title: "Up to an hour and a half", over: 60, upTo: 90 },
    { title: "Up to two hours", over: 90, upTo: DAY_TRIP_LIMIT },
    { title: ABROAD ? "Further, so stay a night or more" : "Weekends and longer", over: DAY_TRIP_LIMIT, upTo: Infinity },
  ];
  const DRIVE_CHOICES = [[ABROAD ? "Any distance" : "Any drive", { over: 0, upTo: Infinity }], ["Up to 1 hour", { over: 0, upTo: 60 }], ["Up to 1.5 hours", { over: 0, upTo: 90 }],
    ["Up to 2 hours", { over: 0, upTo: DAY_TRIP_LIMIT }], ["Over 2 hours", { over: DAY_TRIP_LIMIT, upTo: Infinity }]];
  const DAY_CHOICES = [["Any length", Infinity], ["Up to 5 hours", 300], ["Up to 7 hours", 420]]; // door to door
  const LEAVE_TIMES = [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720]; // minutes after midnight
  const BEEN_CHOICES = [["All places", () => true], ["Not yet", (trip) => !visits[trip.id]?.been], ["Been there", (trip) => visits[trip.id]?.been]];
  // What someone keeps is stored for each state. Victoria's names have no ending, from before there were others.
  const keyFor = (name, state = STATE.id) => `places-ill-go:${name}${state === "vic" ? "" : `:${state}`}`;
  const SAVED_KEY = keyFor("saved");
  const PAGE_URL = new URL(STATE.page, location.href).href; // this state's page, for links to share
  const PAGE_JOIN = STATE.isHome ? "?" : "&";
  const PLAN_KEY = keyFor("plan");
  const PLANNER = window.PLANNER;
  // Kyoto had a page here before Japan had its own, so old links still get there.
  if (STATE.isHome && location.hash === "#kyoto") location.replace("?state=japan#kyoto");
  const STAY_CHOICES = [30, 45, 60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480];
  const LATE = 1200; // 8 pm
  const VISITS_KEY = keyFor("visits");
  const script = (src) => new Promise((resolve, reject) => document.body.append(el("script", { src, onload: resolve, onerror: reject })));
  // The longer guides and the toilets are big and the front page works without them, so they load just after it.
  let details, detailsLoaded = false;
  const loadDetails = () => details ??= Promise.allSettled([script(`${STATE.folder}stories.js`), ...(ABROAD ? [] : [script(`${STATE.folder}toilets.js`)])]).then(() => { detailsLoaded = true; });
  const storyOf = (id) => window.OVERSEAS_STORIES[id] ?? window.STORIES?.[id];
  const BIG_NAMES_SHOWN = 8;
  const FEATURED = 5; // how many places the front page shows, a different set each day
  for (const trip of dayTrips) if (popular.includes(trip.id)) trip.tags = ["popular", ...trip.tags];
  const trips = [...dayTrips].sort((a, b) => a.fromStart - b.fromStart);
  // In a list grouped by distance, the best known places come first.
  const bestKnownFirst = [...trips].sort((a, b) => popular.includes(b.id) - popular.includes(a.id));

  // "Paysanne is usually closed on Mondays.", for a date like 2026-12-28.
  function shutNote(trip, date) {
    const at = new Date(`${date}T12:00Z`);
    const names = Object.entries(trip.shut ?? {}).filter(([, days]) => days.includes(at.getUTCDay())).map(([name]) => name);
    if (!names.length) return "";
    const weekday = new Intl.DateTimeFormat("en-AU", { weekday: "long", timeZone: "UTC" }).format(at);
    return `${names.join(" and ")} ${names.length > 1 ? "are" : "is"} usually closed on ${weekday}s.`;
  }

  const SITE_TITLE = document.title;
  const localToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: STATE.timeZone }).format(new Date()); // 2026-12-27
  const lonLat = (p) => [p.lon, p.lat];
  function kmBetween(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
    return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
  }
  const kmFromStart = (p) => kmBetween(START, p);
  const formatKm = (km) => `${(Math.round(km / 10) * 10).toLocaleString("en-AU")} km`;

  function formatDrive(minutes) {
    const h = Math.floor(minutes / 60), m = minutes % 60;
    return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
  }

  function formatClock(minutes) {
    const h = Math.floor(minutes / 60) % 24, m = String(minutes % 60).padStart(2, "0");
    return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
  }

  // Some places close or are unsafe for part of the year, such as the Top End in the wet.
  const offSeasonNow = (place) => place.offSeason?.months.includes(Number(localToday().slice(5, 7)));
  const isWeekend = (trip) => trip.isAway;
  // Door to door: every drive and stop in the plan, plus the drive home. Weekends away have no such day.
  const dayMinutes = (trip) => isWeekend(trip) ? Infinity : Math.round(trip.plan.reduce((sum, [drive, , stay]) => sum + drive + stay, trip.driveHome) / 5) * 5;

  const lengthOf = (trip) => isWeekend(trip) ? `${trip.nights} night${trip.nights > 1 ? "s" : ""}` : `${formatDrive(dayMinutes(trip))} day`;
  const numbered = (trip) => trip.number ? `${trip.number}. ${trip.name}` : trip.name;

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  /* ---------- Lists ---------- */

  function placeCard(place, metric, number) {
    const open = el("a", { className: "place-link", href: `#${place.id}` },
      ...picture(place, "thumb"),
      ...(number ? [el("span", { className: "number", textContent: number })] : []),
      el("h3", { textContent: place.name }));
    open.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab or window
      e.preventDefault();
      openPlace(place.id);
    });
    const card = el("article", { id: place.id, className: "place" }, open,
      ...(number ? [saveButton(place)] : []),
      el("p", { className: "place-line" }, el("span", { className: "where", textContent: place.area }), el("span", { className: "metric", textContent: metric })),
      el("p", { className: "blurb", textContent: place.summary }),
      ...(number ? [el("p", { className: "why" })] : []),
      ...(number ? [weatherLine(place), visitLine(place)] : []));
    linkHighlight(card, place.id);
    return card;
  }

  /* ---------- The full guide, over the whole screen ---------- */

  const heading = (text) => el("h3", { textContent: text });
  const pairs = (list, tag = "ul", className = "things") => el(tag, { className },
    ...list.map(([name, text]) => el("li", {}, el("strong", { textContent: name }), el("span", { textContent: text }))));
  const paragraph = (className, text) => el("p", { className, textContent: text });

  function guide(place) {
    const { number } = place, story = storyOf(place.id);
    const facts = el("dl", { className: "facts" });
    const fact = (term, text) => text && facts.append(el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text })));
    if (place.headsUp) facts.append(el("div", { className: "heads-up" }, el("dt", { textContent: "Heads up" }), el("dd", { textContent: place.headsUp })));
    if (offSeasonNow(place)) facts.append(el("div", { className: "heads-up" }, el("dt", { textContent: "Not the best time of year" }), el("dd", { textContent: place.offSeason.why })));
    fact("This holiday", (place.holidays ?? []).filter((h) => h.until >= localToday()).map((h) => h.text).join(" "));
    fact("When to go", place.when);
    fact("Getting around", place.gettingAround);
    const practical = window.PRACTICAL[place.id] ?? {};
    fact("Where to stay", practical.stay);
    fact("Without a car", practical.noCar);
    fact("With children", practical.kids);
    fact("Eat", place.eat);
    fact("Cost", place.cost);
    fact("Parking", place.parking);
    fact("Dogs", place.dogs);
    fact("If it rains", place.wetDay);
    fact("If it's hot", place.hotDay);
    const beaches = window.BEACH_LINKS[place.id];
    if (beaches) facts.append(el("div", {}, el("dt", { textContent: "Swimming" }), el("dd", {}, "Surf, rips, sand and food at ",
      ...beaches.flatMap(([id, name], i) => [i ? (i === beaches.length - 1 ? " and " : ", ") : "", el("a", { href: `beaches.html#${id}`, textContent: name })]), ".")));
    const walks = window.WALK_LINKS[place.id];
    if (walks) facts.append(el("div", {}, el("dt", { textContent: "Bushwalks" }), el("dd", {}, "Distance, time and grade for ",
      ...walks.flatMap(([id, name], i) => [i ? (i === walks.length - 1 ? " and " : ", ") : "", el("a", { href: `walks.html#${id}`, textContent: name })]), ".")));
    const rides = window.RIDE_LINKS[place.id];
    if (rides) facts.append(el("div", {}, el("dt", { textContent: "Bike rides" }), el("dd", {}, "Route maps and distances for ",
      ...rides.flatMap(([id, name], i) => [i ? (i === rides.length - 1 ? " and " : ", ") : "", el("a", { href: `rides.html#${id}`, textContent: name })]), ".")));
    const bigs = window.BIG_LINKS[place.id];
    if (bigs) facts.append(el("div", {}, el("dt", { textContent: "Big Things" }), el("dd", {},
      ...bigs.flatMap(([id, name], i) => [i ? (i === bigs.length - 1 ? " and " : ", ") : "", el("a", { href: `big-things.html#${id}`, textContent: name })]), ", up to 25 km away.")));
    if (number && window.TOILETS) facts.append(toiletFact(place));
    if (number) fact("Fire district", place.fireDistrict ?? STATE.fireDistrict);
    const [linkText, url] = place.link;
    facts.append(el("div", {}, el("dt", { textContent: "Check before you go" }), el("dd", {}, el("a", { href: url, textContent: linkText }))));

    const actions = el("p", { className: "reader-actions" });
    if (place.directionsTo) actions.append(el("a", {
      className: "button primary",
      href: `https://www.google.com/maps/dir/?api=1&travelmode=${place.number ? TRAVEL_MODE : "driving"}${place.number ? originFor(place) : ""}&destination=${encodeURIComponent(place.directionsTo)}`,
      textContent: "Directions",
    }));
    if (number) {
      const toMap = el("button", { type: "button", textContent: "Map", ariaLabel: `See ${place.name} on the map` });
      toMap.addEventListener("click", () => showOnMap(place.id));
      actions.append(planButton(place), toMap);
    }

    const glance = number ? [el("dl", { className: "glance" },
      ...[[place.flyTo ? "Getting there" : `From ${START.name}`, driveLabel(place)], ["How long", isWeekend(place) ? lengthOf(place) : formatDrive(dayMinutes(place))], ["Good for", place.tags.slice(0, 3).map((t) => tripTypes[t]).join(", ")]]
        .map(([term, text]) => el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text }))),
      ...(forecast ? [el("div", {}, el("dt", { textContent: `Forecast, ${shortDay(weatherDay)}` }), el("dd", {}, weatherLine(place, false)))] : [])),
      locator([place], `${regions[place.region].name}. ${whereIs(place)}.`),
      ...((START.isStandard || START.name === cityNear(place).name) && !place.flyTo ? [] : place.byAir ? [paragraph("start-note", "There's no road or car ferry, so everyone arrives by plane. Drive times are from the airport.")] : [paragraph("start-note", `${place.flyTo ? `${ABROAD ? "The whole way is" : "By road it's"} about ${formatDrive(roundHour(place.fromStart))} from ${START.name}.` : `Times are estimates from ${START.name}.`} The words below were written for people coming from ${cityNear(place).name}, so a stop on the way may not suit you.`)])] : [];

    const second = place.secondPhoto ? [photoFigure(place.secondPhoto, `photos/${place.id}-2.jpg`, () => [])] : [];
    const main = el("div", { className: "story" },
      paragraph("standfirst", place.summary),
      ...(story ? story.intro.map((text) => paragraph("", text)) : []),
      ...(story ? [heading("What to see, in order"), pairs(story.stops, "ol", "route")] : [heading("Things to do and see"), pairs(place.things)]),
      ...second,
      ...(story ? [el("div", { className: "verdicts" },
        el("div", {}, heading("Best time"), paragraph("", story.best)),
        el("div", {}, heading("What to skip"), paragraph("", story.skip))),
        heading("Good to know"), el("ul", { className: "tips" }, ...story.tips.map((textContent) => el("li", { textContent })))] : []),
      ...(place.walks ? [Object.assign(heading("Walks"), { className: "walks-title" }), pairs(place.walks)] : []),
      ...(place.plan ? [dayPlan(place)] : []),
      ...(place.weekend ? [weekendPlan(place)] : []));

    const page = [
      el("header", { className: `reader-cover${place.photo ? "" : " is-plain"}` },
        ...(place.photo ? [coverPhoto(place)] : []),
        el("div", { className: "wrap" },
          el("h2", { id: "reader-title", tabIndex: -1, textContent: place.name }),
          paragraph("", `${number ? `Trip ${number}. ` : ""}${place.area}`),
          ...(place.photo?.rendered ? [el("span", { className: "rendered", textContent: RENDERED })] : []))),
      el("div", { className: "wrap" }, ...currentNotices().filter((n) => n.places?.includes(place.id)).map(noticeBox), ...glance, actions,
        el("div", { className: "reader-columns" }, main, el("aside", {}, heading("The practical part"), facts, printButton(() => print()),
          ...(place.photo ? [creditLine(place.photo)] : []))),
        ...(number ? [visitNotes(place), nearby(place)] : [])),
    ];
    page[1].querySelector(".reader-columns").before(guideParts(page[1]));
    return page;
  }

  // Jumps to each part of a long guide. It stays at the top, and shows which part is on screen.
  const GUIDE_PARTS = [["See", ".story > h3"], ["Walks", ".walks-title"], ["Plan", ".plan h3"], ["Practical", "aside h3"], ["Notes", ".visit h3, .visit"], ["Nearby", ".nearby h3"]];
  let guideTargets = []; // [button, the part it goes to]
  function guideParts(page) {
    guideTargets = GUIDE_PARTS.flatMap(([name, where]) => {
      const target = page.querySelector(where);
      if (!target) return [];
      const button = el("button", { type: "button", textContent: name });
      button.addEventListener("click", () => {
        target.scrollIntoView();
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      });
      return [[button, target]];
    });
    return el("nav", { className: "guide-parts", ariaLabel: "Parts of this guide" }, ...guideTargets.map(([button]) => button));
  }
  function markGuidePart() {
    const atEnd = reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 4; // the last part can be too short to reach the top
    const current = (atEnd ? guideTargets : guideTargets.filter(([, target]) => target.getBoundingClientRect().top < 160)).at(-1)?.[0];
    for (const [button] of guideTargets) {
      if ((button === current) === (button.ariaCurrent === "true")) continue;
      button.ariaCurrent = button === current ? "true" : null;
      if (button === current) button.parentNode.scrollTo({ left: button.offsetLeft - 60 });
    }
  }

  // The city or airport that visitors to a place usually come from: the state's capital, unless there's a closer one, such as Cairns.
  const cityNear = (place) => place.from ?? regions[place.region].from ?? STATE.capital;
  const startOf = (place) => place.flyTo ?? START;
  const roundHour = (minutes) => Math.round(minutes / 60) * 60;
  const driveLabel = (place) => `${place.flyTo ? `Fly to ${place.flyTo.name}, then ` : ""}${formatDrive(place.driveMinutes)}${place.flyTo ? "" : place.byPlane ? " with a flight" : place.byBoat ? ` with the ${ABROAD ? "boat" : "ferry"}` : ""}`;
  const driveWords = (place) => place.flyTo ? driveLabel(place) : `${driveLabel(place)}${place.byBoat || place.byPlane ? "" : ` ${BY}`}`;
  // Maps start from the town that was chosen. After "Use my location" they start from the phone, which is closer to the truth.
  const originFor = (place) => {
    const from = startOf(place);
    return from.noOrigin || (from === START && START.located) ? "" : `&origin=${encodeURIComponent(from.maps ?? `${from.name} ${window.STATES[from.state ?? STATE.id].short}, Australia`)}`;
  };
  const backTo = (place) => `Back in ${startOf(place).name}`;

  const TRAVEL_MODE = STATE.byTrain ? "transit" : "driving";

  // "110 km north-east of Melbourne"
  function whereIs(place) {
    const CITY = startOf(place), name = CITY.noOrigin ? "your start" : CITY.name;
    const km = Math.round(kmBetween(CITY, place) / 5) * 5;
    if (km < 10) return `Close to ${name}`;
    const east = (place.lon - CITY.lon) * Math.cos(CITY.lat * Math.PI / 180), north = place.lat - CITY.lat;
    const turn = Math.round(Math.atan2(east, north) / (Math.PI / 4));
    return `${km} km ${["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][(turn + 8) % 8]} of ${name}`;
  }

  // A small map of the whole state, with the start and these places marked.
  function locator(list, caption) {
    const CITY = START, edge = window.OUTLINE.flat(), bounds = (n) => [Math.min(...edge.map((p) => p[n])), Math.max(...edge.map((p) => p[n]))];
    const [west, east] = bounds(0), [south, north] = bounds(1), squash = Math.cos((south + north) / 2 * Math.PI / 180);
    const scale = Math.min(284 / ((east - west) * squash), 230 / (north - south)); // pixels to a degree
    // A start just over the border is drawn at the edge.
    const x = (lon) => (4 + (Math.min(east, Math.max(west, lon)) - west) * squash * scale).toFixed(1), y = (lat) => (4 + (north - Math.min(north, Math.max(south, lat))) * scale).toFixed(1);
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", `0 0 ${Math.ceil(8 + (east - west) * squash * scale)} ${Math.ceil(8 + (north - south) * scale)}`);
    svg.setAttribute("aria-hidden", "true");
    const add = (tag, attributes, text = "") => {
      const node = document.createElementNS(SVG, tag);
      for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
      node.textContent = text;
      svg.append(node);
    };
    add("path", { class: "state", d: window.OUTLINE.map((ring) => `M${ring.map(([lon, lat]) => `${x(lon)} ${y(lat)}`).join("L")}Z`).join("") });
    add("circle", { class: "city", cx: x(CITY.lon), cy: y(CITY.lat), r: 4 });
    if (list.length > 1 || kmBetween(CITY, list[0]) * scale / 111 > 16) add("text", { x: x(CITY.lon), y: y(CITY.lat) - 9, "text-anchor": x(CITY.lon) > 220 ? "end" : x(CITY.lon) < 60 ? "start" : "middle" }, CITY.name);
    for (const place of list) add("circle", { class: "here", cx: x(place.lon), cy: y(place.lat), r: list.length > 1 ? 5 : 8 });
    return el("figure", { className: "locator" }, svg, el("figcaption", { textContent: caption }));
  }

  function coverPhoto(place) {
    const img = el("img", { alt: place.photo.alt, src: `photos/${place.id}.jpg` });
    img.style.objectPosition = place.photo.focus ?? "";
    img.addEventListener("error", () => img.replaceWith(...drawingOf(place, "scene")));
    return img;
  }

  /* ---------- A page for each region ---------- */

  /* ---------- Screens ---------- */

  // The page shows one part at a time, and the bar switches between them. Each screen has an address, so the back button works.
  // Wider screens have room for the map beside the places.
  const phone = matchMedia("(max-width: 560px)"); // the same width as in style.css
  const SCREEN_TOPS = ["cover", "ideas-top", "chooser", "day-trips", "local-map", "planner", "where-to", "overseas"];
  let view = document.body.dataset.view, firstView = view; // "home", or a country's own ideas
  const leftAt = {}; // how far down each screen was

  function viewOf(id) {
    const node = document.getElementById(id);
    if (id.startsWith("region-") && !node) return "places";
    if (/^(break|drive)-/.test(id) && !node) return "ideas";
    for (const [name, parts] of [["home", "body:not(.is-abroad) :is(#cover, #notices, #choices)"], ["map", "#map-tools"], ["trip", "#planner"], ["start", "#where-to"], ["places", "#chooser, .split"], ["overseas", "#overseas"]]) if (node?.closest(parts)) return onThisScreen(name);
    return "ideas";
  }
  const onThisScreen = (name) => !phone.matches && name === "map" ? "places" : name;
  const isTop = (id) => SCREEN_TOPS.includes(id);

  function setView(next) {
    if (next === view) return false;
    leftAt[view] = scrollY;
    view = document.body.dataset.view = next;
    markTab();
    scrollTo({ top: leftAt[view] ?? 0, behavior: "instant" });
    homeMap();
    return true;
  }
  function markTab() {
    for (const link of document.querySelectorAll(".tab-bar a")) link.ariaCurrent = link.dataset.view === (view === "map" ? "places" : view) ? "page" : null;
  }

  function scrollToPart(id, options) {
    if (id === "local-map" && !phone.matches) document.getElementById(id).scrollIntoView({ block: "nearest", behavior: "instant" }); // it's usually on screen already
    else if (isTop(id)) scrollTo({ top: 0, behavior: "instant" });
    else document.getElementById(id).scrollIntoView(options);
  }

  // Goes to a part of the page, on whichever screen it's on.
  function goTo(id, options) {
    if (viewOf(id) !== view) {
      history.pushState(null, "", `#${id}`);
      setView(viewOf(id));
    }
    scrollToPart(id, options);
  }

  function setUpScreens() {
    history.scrollRestoration = "manual"; // each screen remembers its own place
    // Runs after a link or the back button changes the address.
    const follow = () => {
      const id = location.hash.slice(1);
      if (hasPage(id)) return; // a guide opens over the screen
      if (id === "day-trips") openDayTrips();
      if (setView(id ? viewOf(id) : firstView) && id && !isTop(id)) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    };
    addEventListener("popstate", follow);
    addEventListener("hashchange", follow);
    // Choosing the screen you're on goes back to its top.
    for (const link of document.querySelectorAll(":is(.tab-bar, .choices) a[href^='#']")) link.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab or window
      e.preventDefault();
      if (link.dataset.view === view) return scrollTo({ top: 0 });
      history.pushState(null, "", link.hash);
      if (link.hash === "#day-trips") openDayTrips();
      setView(link.dataset.view);
    });
    markTab();
    // The region pictures sit with the ideas on a wider screen, where the map has the regions too.
    const arrange = () => {
      const regions = document.getElementById("regions");
      if (phone.matches) document.querySelector("#chooser .shared-note").before(regions); else document.getElementById("by-region").append(regions);
    };
    arrange();
    phone.addEventListener("change", () => { arrange(); setView(onThisScreen(view)); });
    // On a wider screen the bar is clear over the cover, then solid.
    new IntersectionObserver(([entry]) => document.body.classList.toggle("is-past-cover", !entry.isIntersecting), { rootMargin: "-53px 0px 0px" }).observe(document.getElementById("cover"));
  }

  // The row of links on the Ideas screen moves down the page, without filling up the back button.
  function setUpJump() {
    for (const link of document.querySelectorAll("#jump a")) {
      const part = document.getElementById(link.hash.slice(1));
      link.hidden = !part || part.hidden;
      link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        history.replaceState(history.state, "", link.hash);
        part.scrollIntoView();
      });
    }
  }

  const regionTrips = (id) => trips.filter((t) => t.region === id);

  function regionPage({ id, name, cover, summary, intro, best, stay, start }) {
    const list = regionTrips(id), { photo } = places.get(cover); // some covers have no free photo yet
    const near = list[0], far = list.filter((t) => !t.flyTo).at(-1) ?? near;
    const howFar = near.flyTo ? driveLabel(near) : near === far ? formatDrive(near.fromStart) : `${formatDrive(near.fromStart)} to ${formatDrive(far.fromStart)}`;
    const rides = ideas.filter((idea) => idea.stops.some(([stop]) => tripById.get(stop).region === id));
    const toMap = el("button", { type: "button", className: "primary", textContent: "See these on the map" });
    toMap.addEventListener("click", async () => {
      await closeGuide();
      clearFilters();
      filter.region = document.getElementById("region-filter").value = id;
      applyFilters();
      goTo("local-map", { block: "center" });
    });
    const told = el("p", { role: "status" });
    const share = el("button", { type: "button", textContent: "Share this region" });
    share.addEventListener("click", () => sendOut(name, summary, `${PAGE_URL}#region-${id}`, (text) => { told.textContent = text; }, "Link copied. Paste it into a message."));
    const row = (className, cards) => el("div", { className }, ...cards);
    const fact = (term, text) => el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text }));
    return [
      el("header", { className: `reader-cover${photo ? "" : " is-plain"}` }, ...(photo ? [coverPhoto(places.get(cover))] : []),
        el("div", { className: "wrap" }, el("h2", { id: "reader-title", tabIndex: -1, textContent: name }), paragraph("", summary))),
      el("div", { className: "wrap region-page" },
        el("dl", { className: "glance" }, fact("Places", list.length), fact(near.flyTo ? "Getting there" : `${ABROAD ? "F" : "Drive f"}rom ${START.name}`, howFar), fact("Where to stay", stay)),
        locator(list, list.length > 1 ? `Where the ${list.length} places are.` : "Where it is."),
        el("p", { className: "reader-actions" }, toMap, share), told,
        el("div", { className: "region-words" }, paragraph("standfirst", intro),
          el("div", { className: "verdicts" }, el("div", {}, heading("Best time"), paragraph("", best)))),
        heading("Start here"),
        row("row region-start", start.map(([trip, why]) => photoButton(tripById.get(trip), why))),
        ...(rides.length ? [heading(rides.length > 1 ? "Ready-made trips" : "A ready-made trip"), row("ideas", rides.map(ideaButton))] : []),
        heading(list.length > 1 ? `All ${list.length}, closest first` : "The place to go"),
        row("row region-all", list.map((t) => photoButton(t, `${driveWords(t)}. ${t.summary}`))),
        ...(photo ? [creditLine(photo)] : [])),
    ];
  }

  function drawRegions() {
    const tile = (href, place, name, count) => el("li", {}, el("a", { className: "region-tile", href }, ...picture(place, "photo", "(max-width: 560px) 45vw, 200px"),
      el("strong", { textContent: name }), el("span", { textContent: plural(count, "place") })));
    document.getElementById("regions").append(...Object.entries(regions).map(([id, { name, cover }]) => {
      const item = tile(`#region-${id}`, places.get(cover), name, regionTrips(id).length);
      item.firstChild.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openPlace(`region-${id}`);
      });
      return item;
    }));
    document.getElementById("region-filter").append(...Object.entries(regions).map(([value, { name }]) => el("option", { value, textContent: name })));
  }

  /* ---------- Which state, and where in it ---------- */

  const theState = ({ name }) => /Territory$/.test(name) ? `the ${name}` : name;

  // Bali and Japan, which have guides like a state's.
  const abroad = Object.entries(window.STATES).filter(([, s]) => s.abroad);
  function countryCards() {
    return el("ul", { className: "countries" }, ...abroad.map(([id, { name, covers, teaser }]) => el("li", {}, el("a", { href: pageOf(id), ariaCurrent: id === STATE.id ? "true" : null },
      el("img", { className: "photo", src: `photos/medium/${covers[0]}.jpg`, srcset: `photos/small/${covers[0]}.jpg 480w, photos/medium/${covers[0]}.jpg 800w`, sizes: "(max-width: 760px) 46vw, 560px", alt: "", loading: "lazy", decoding: "async" }),
      el("strong", { textContent: name }), el("span", { textContent: teaser })))));
  }

  // What Australians need to sort out before flying: visas, money, health and so on.
  function drawPractical() {
    const { BEFORE } = window;
    const practical = window.SITE.practical ?? { checked: BEFORE.checked, facts: [...BEFORE[STATE.id], ...BEFORE.all] };
    document.querySelector("[data-practical-checked]").textContent = practical.checked;
    document.getElementById("practical-facts").append(...practical.facts.map(([title, text, ...links]) => el("details", { open: !phone.matches }, el("summary", { textContent: title }),
      el("p", { textContent: text }), ...(links.length ? [el("p", { className: "practical-links" }, ...links.map(([textContent, href]) => el("a", { href, textContent })))] : []))));
    if (!ABROAD) return;
    Object.assign(document.querySelector(".cover-title h1"), { textContent: STATE.name, className: "country" });
    // The country's own places and rules come first here, and today's weather matters less.
    document.getElementById("features").after(document.getElementById("practical"));
    document.getElementById("state-guide").prepend(document.getElementById("features"));
    document.getElementById("by-region").after(document.getElementById("forecast"));
  }

  // Remembers the city someone lives near, so the plain address opens there next time.
  function setUpHomeCity() {
    for (const button of document.querySelectorAll("[data-home]")) {
      const city = button.dataset.home, here = city === STATE.id;
      button.setAttribute("aria-pressed", here);
      button.addEventListener("click", () => {
        try {
          // A new home city is where the beaches, bushwalks and Big Things pages start from too.
          if (localStorage.getItem("places-ill-go:home") !== city) localStorage.removeItem("places-ill-go:beach-start");
          localStorage.setItem("places-ill-go:home", city);
        } catch { /* private browsing: it just isn't remembered */ }
        if (here) toast(`This page starts from ${START.name}, and will open here next time.`);
        else location.href = pageOf(city);
      });
    }
  }

  function setUpWhereTo() {
    const byId = (id) => document.getElementById(id);
    const states = byId("state-choice"), starts = byId("start-choice");
    const inAustralia = Object.entries(window.STATES).filter(([, s]) => !s.abroad);
    for (const [label, list] of [["Australia", inAustralia], ["Overseas", abroad]]) {
      states.append(el("optgroup", { label }, ...list.map(([value, { name }]) => el("option", { value, textContent: name, selected: value === STATE.id }))));
    }
    states.addEventListener("change", () => { location.href = `${pageOf(states.value)}#where-to`; });

    const inCity = START.usable.filter((t) => t.state === STATE.id && t.city), others = START.usable.filter((t) => t.state === STATE.id && !t.city), border = START.usable.filter((t) => t.state !== STATE.id);
    const group = (label, list) => list.length ? [el("optgroup", { label }, ...list.map((t) => el("option", { value: t.id, textContent: t.state === STATE.id ? t.name : `${t.name}, ${window.STATES[t.state].short}` })))] : [];
    starts.append(...group(inCity[0]?.city, inCity), ...group(inCity.length ? "The rest of the state" : STATE.name, others), ...group("Over the border", border.sort((a, b) => a.name.localeCompare(b.name))));
    starts.value = START.id;
    starts.addEventListener("change", () => START.change(starts.value));

    const close = trips.filter((t) => !isWeekend(t)).length;
    byId("start-note").textContent = `${START.located ? `${START.name} is the closest starting point to you. ` : ""}${ABROAD ? "Travel" : "Drive"} times, day plans and suggestions are worked out from ${START.name}. ${close ? `${plural(close, "place")} ${close === 1 ? "is" : "are"} within two hours` : START.over.some((p) => p.minutes <= DAY_TRIP_LIMIT) ? `Nothing in ${theState(STATE)} is within two hours, but there are day trips over the border below` : "Nothing is within two hours, so these are all trips with a night away"}. ${STATE.timesNote ?? "Times are estimates in light traffic."}`;
    if (START.isLinked) {
      const mine = el("button", { type: "button", className: "text-button", textContent: `Start from ${START.own.name} instead` });
      mine.addEventListener("click", () => START.change(START.own.id));
      byId("start-note").append(" This start came with the link you opened. ", mine);
    }
    const tell = (text) => { byId("locate-status").textContent = text; };
    byId("locate").hidden = !navigator.geolocation;
    byId("locate").addEventListener("click", () => {
      tell("Finding the closest starting point...");
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        const here = { lat: coords.latitude, lon: coords.longitude };
        const [nearest] = START.towns.map((town) => ({ town, km: kmBetween(here, town) })).sort((a, b) => a.km - b.km);
        if (nearest.km > 500) return tell("You're a long way from every starting point here, so choose one from the list.");
        START.change(nearest.town.id, { located: true });
      }, () => tell("Your location isn't available. Check the browser's permission, or choose a town from the list."), { maximumAge: 600000, timeout: 15000 });
    });
    drawOverBorder();

    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 430 372");
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", "Map of the states and territories");
    const x = (lon) => ((lon - 112.6) * 10).toFixed(1), y = (lat) => ((-10.2 - lat) * 11).toFixed(1);
    const add = (parent, tag, attributes, text = "") => {
      const node = document.createElementNS(SVG, tag);
      for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
      node.textContent = text;
      parent.append(node);
      return node;
    };
    for (const [id, state] of inAustralia) {
      const link = add(svg, "a", { href: `${pageOf(id)}#where-to`, "aria-label": `${state.short} ${state.count}: ${state.name}, ${plural(state.count, "place")}`, ...(id === STATE.id && { "aria-current": "true" }) });
      if (id === "tas") add(link, "circle", { class: "reach", cx: x(state.at[1]), cy: y(state.at[0]), r: 26 }); // a finger is bigger than Tasmania
      add(link, "path", { d: window.AUSTRALIA[id].map((ring) => `M${ring.map(([lon, lat]) => `${x(lon)} ${y(lat)}`).join("L")}Z`).join("") });
      if (id === "act") add(link, "circle", { cx: x(152.9), cy: y(-36.6), r: 21 }); // too small to tap where it really is
      const [lat, lon] = { act: [-36.6, 152.9], tas: [-42.1, 151] }[id] ?? state.at; // the two smallest have their names beside them
      add(link, "text", { x: x(lon), y: y(lat), ...(id === "tas" && { class: "beside" }) }, `${state.short} `);
      add(link, "text", { class: id === "tas" ? "count beside" : "count", x: x(lon), y: Number(y(lat)) + 13 }, state.count);
    }
    document.getElementById("australia").append(...(ABROAD ? [countryCards(), svg] : [svg, countryCards()]));
  }

  // The closest places in the next state. They open on that state's page, with the same start.
  function drawOverBorder() {
    if (!START.over.length) return;
    const page = (state) => `./?${state === "vic" ? "" : `state=${state}&`}start=${START.id}`;
    document.getElementById("over-border-title").textContent = `Over the border from ${START.name}`;
    document.getElementById("over-border-list").append(...START.over.map((p) => el("li", {}, el("a", { className: "region-tile", href: `${page(p.state)}#${p.id}` },
      ...(p.photo ? [el("img", { className: "photo", alt: "", loading: "lazy", src: `photos/small/${p.id}.jpg` })] : drawingOf(p, "photo")),
      el("strong", { textContent: p.name }), el("span", { textContent: `${formatDrive(p.minutes)}, ${window.STATES[p.state].short}` })))));
    document.getElementById("over-border-all").append(...[...new Set(START.over.map((p) => p.state))].map((state) =>
      el("a", { className: "button", href: `${page(state)}#chooser`, textContent: `All of ${theState(window.STATES[state])} from ${START.name}` })));
    document.getElementById("over-border").hidden = false;
  }

  const reader = document.getElementById("reader");
  const readerPage = document.getElementById("reader-page");
  const places = new Map([...dayTrips, ...overseas].map((p) => [p.id, p]));
  const regionPages = new Map(Object.entries(regions).map(([id, region]) => [`region-${id}`, { id, ...region }]));
  const getaways = new Map(ABROAD ? [] : window.GETAWAYS.map((g) => [`break-${g.id}`, g]));
  const roadTrips = new Map(ABROAD ? [] : window.ROAD_TRIPS.map((t) => [`drive-${t.id}`, t]));
  const hasPage = (id) => places.has(id) || regionPages.has(id) || getaways.has(id) || roadTrips.has(id);
  let reading = null; // the address of the open page

  // Every open guide is a step in the browser's history, so the phone's back button closes it
  // and a copied address leads back to it. The state counts the steps since the list.
  function openPlace(id) {
    if (!hasPage(id)) return;
    if (location.hash !== `#${id}`) history.pushState({ guides: (history.state?.guides ?? 0) + 1 }, "", `#${id}`);
    showGuide();
  }

  function showGuide() {
    const address = location.hash.slice(1);
    const next = hasPage(address) ? address : null;
    if (next === reading) return;
    if (places.has(next) && !detailsLoaded) return loadDetails().then(showGuide);
    reading = next;
    highlight(reading);
    const place = places.get(reading) ?? regionPages.get(reading) ?? getaways.get(reading) ?? roadTrips.get(reading);
    if (!place) {
      reader.close();
      readerPage.replaceChildren();
      document.title = SITE_TITLE;
      return;
    }
    guideTargets = [];
    readerPage.replaceChildren(...(places.has(reading) ? guide(place) : regionPages.has(reading) ? regionPage(place) : getaways.has(reading) ? getawayPage(place) : roadTripPage(place)));
    document.getElementById("reader-save").replaceChildren(...(place.number ? [saveButton(place)] : []));
    document.getElementById("reader-place").textContent = place.name;
    document.getElementById("reader-share").hidden = !places.has(reading); // regions and breaks have their own button
    document.title = `${place.name} | ${SITE_TITLE}`;
    if (tripById.has(reading)) rememberPlace(place);
    drawButtons();
    drawWeatherLines();
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    document.getElementById("reader-title").focus({ preventScroll: true });
  }

  // Resolves once the address is back to the list, so what comes next can scroll the page.
  function closeGuide() {
    if (!reading) return Promise.resolve();
    const steps = history.state?.guides ?? 0;
    const tidy = () => {
      if (hasPage(location.hash.slice(1))) history.replaceState(null, "", location.pathname + location.search);
      showGuide();
    };
    if (!steps) return Promise.resolve(tidy());
    return new Promise((resolve) => {
      addEventListener("popstate", () => { tidy(); requestAnimationFrame(resolve); }, { once: true });
      history.go(-steps);
    });
  }

  function setUpReader() {
    document.getElementById("reader-close").addEventListener("click", closeGuide);
    reader.addEventListener("cancel", (e) => { e.preventDefault(); closeGuide(); });
    reader.addEventListener("close", () => { if (reading) closeGuide(); });
    // Clear over the photo, solid once the words slide under it.
    const bar = document.querySelector(".reader-bar");
    reader.addEventListener("scroll", () => bar.classList.toggle("is-solid", reader.scrollTop > readerPage.firstChild?.offsetHeight - bar.offsetHeight), { passive: true });
    reader.addEventListener("scroll", markGuidePart, { passive: true });
    document.getElementById("reader-share").addEventListener("click", () => {
      const place = places.get(reading);
      sendOut(place.name, `${place.summary}${place.number ? `\n${driveLabel(place)} from ${START.name}.` : ""}`, `${PAGE_URL}#${place.id}`, toast, "Link copied. Paste it into a message.");
    });
    addEventListener("popstate", showGuide);
    addEventListener("hashchange", showGuide);
  }

  const TOILETS_WITHIN = 3; // km
  function toiletFact(place) {
    const [nearest] = window.TOILETS.map(([lat, lon, wheelchair]) => ({ wheelchair, km: kmBetween(place, { lat, lon }) })).sort((a, b) => a.km - b.km);
    const answer = el("dd");
    if (nearest.km > TOILETS_WITHIN) answer.textContent = `None on the map within ${TOILETS_WITHIN} km of the pin, so stop on the way.`;
    else {
      const far = nearest.km < 1 ? `${Math.max(50, Math.round(nearest.km * 20) * 50)} m` : `${nearest.km.toFixed(1)} km`;
      const show = el("button", { type: "button", className: "text-button", textContent: "See toilets on the map" });
      show.addEventListener("click", () => { showToilets(true); showOnMap(place.id, 14); });
      answer.append(`The closest is about ${far} from the pin${nearest.wheelchair ? ", with wheelchair access" : ""}. `, show);
    }
    return el("div", {}, el("dt", { textContent: "Toilets" }), answer);
  }

  // A place without its own drawing borrows one of the same kind.
  const SPARE_SCENES = [["coast", "torquay"], ["falls", "marysville"], ["history", "williamstown"], ["views", "mount-macedon"], ["food", "yarra-glen"]];

  function drawingOf(place, className) {
    const drawing = window.SCENES[place.id] ?? window.SCENES[place.drawing] ?? window.SCENES[SPARE_SCENES.find(([tag]) => place.tags?.includes(tag))?.[1] ?? "warburton"];
    return drawing ? [el("div", { className, innerHTML: drawing })] : [];
  }

  // A small copy of the trip's photo. Its drawing steps in if there is no photo or it can't load.
  // `sizes` says how wide it will be, for the places where a sharp screen needs a larger photo.
  // A rendered picture only shows where its label fits, so small copies keep the drawing.
  function picture(place, className, sizes, labelled) {
    if (!place.photo || (place.photo.rendered && !labelled)) return drawingOf(place, className);
    const img = el("img", { className, alt: "", loading: "lazy" });
    if (sizes) Object.assign(img, { sizes, srcset: `photos/small/${place.id}.jpg 480w, photos/medium/${place.id}.jpg 800w, photos/${place.id}.jpg 1200w` });
    img.src = `photos/small/${place.id}.jpg`;
    img.style.objectPosition = place.photo.focus ?? "";
    img.addEventListener("error", () => img.replaceWith(...drawingOf(place, className)));
    return [img];
  }

  // `rendered` is set on a picture made on a computer, for a place with no photo we're free to use. Every one says so.
  const RENDERED = "Rendered picture, not a photo";

  function creditLine({ credit, licence, licenceUrl, source, cropped, rendered }, label = "Main photo") {
    if (rendered) return el("p", { className: "credit", textContent: `${RENDERED}. We found no photo of this place that's free to use, so the real one may look different.` });
    return el("p", { className: "credit" }, `${label}: `, el("a", { href: source, textContent: credit }), ", ",
      licenceUrl ? el("a", { href: licenceUrl, textContent: licence }) : licence, cropped ? ", cropped" : "");
  }

  function photoFigure(photo, src, instead) {
    const img = el("img", { alt: photo.alt, loading: "lazy", src });
    img.style.objectPosition = photo.focus ?? "";
    img.addEventListener("error", () => img.parentNode.replaceWith(...instead()));
    return el("figure", {}, img, el("figcaption", {}, creditLine(photo, photo.alt)));
  }

  /* ---------- Hour by hour plans ---------- */

  let leaveAt = 540;

  // The day as rows of [time, what, how long]. A place too far for a day has no drives in it, unless there's a flight to a city nearby.
  function dayRows(trip) {
    const stays = isWeekend(trip) && !trip.flyTo;
    let clock = leaveAt;
    const rows = stays ? [] : [[clock, `Leave ${startOf(trip).name}`, `${formatDrive(trip.plan[0][0])} ${BY}`]];
    trip.plan.forEach(([drive, name, stay], i) => {
      if (i || !stays) clock += drive;
      const next = trip.plan[i + 1]?.[0] ?? (stays ? 0 : trip.driveHome);
      rows.push([clock, name, `${formatDrive(stay)} here${next ? `, then ${formatDrive(next)} ${STATE.byTrain ? "of travel" : "drive"}` : ""}`]);
      clock += stay;
    });
    if (!stays) clock += trip.driveHome;
    return [...rows, [clock, stays ? "Done for the day" : backTo(trip), `${formatDrive(clock - leaveAt)} all up`]];
  }

  function dayPlan(trip) {
    const stays = isWeekend(trip) && !trip.flyTo;
    const steps = el("ol", { className: "timeline" });
    const select = el("select", {}, ...LEAVE_TIMES.map((t) => el("option", { value: t, textContent: formatClock(t) })));
    const draw = () => {
      select.value = leaveAt;
      steps.replaceChildren(...dayRows(trip).map(([clock, text, note]) => el("li", {}, el("time", { textContent: formatClock(clock) }),
        el("span", {}, el("strong", { textContent: text }), note))));
    };
    // The time carries over to the next guide.
    select.addEventListener("change", () => { leaveAt = Number(select.value); draw(); });
    draw();
    return el("div", { className: "plan" },
      el("div", { className: "plan-top" }, heading(stays ? "A day once you're there" : trip.flyTo ? `A day out from ${trip.flyTo.name}` : "A day out, hour by hour"),
        el("label", {}, stays ? "Start at " : "Leave at ", select)),
      steps,
      ...(trip.isLoosePlan ? [paragraph("", "Fill the time with the stops above, starting from the first.")] : []));
  }

  function weekendPlan(trip) {
    return el("div", { className: "plan" },
      heading(trip.plan ? "If you stay longer" : `Day by day, ${lengthOf(trip)}`),
      el("ol", { className: "timeline weekend" }, ...trip.weekend.map(([day, text]) =>
        el("li", {}, el("time", { textContent: day }), el("span", {}, text)))));
  }

  /* ---------- Saved trips and filters ---------- */

  const tripIds = new Set(trips.map((t) => t.id));
  // Beaches, bushwalks and bike rides have their own pages, but their hearts and trip stops are kept with the places.
  const OUTDOOR_PAGES = { beach: "beaches", walk: "walks", ride: "rides" };
  const outdoors = (window.OUTDOOR_STOPS ?? []).map(([id, name, area, lat, lon, stay, nights, near, start, closedUntil, likes, ...best]) => {
    const place = trips.find((t) => t.id === near), [, kind, itsId] = /^(\w+?)-(.+)$/.exec(id), from = place.flyTo ?? START;
    const closed = closedUntil >= localToday() && `Closed until about ${new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${closedUntil}T12:00`))}.`;
    return {
      id, name, area, lat, lon, stay, nights, likes, best, kind, near: place, state: STATE.id, page: OUTDOOR_PAGES[kind], href: `${OUTDOOR_PAGES[kind]}.html#${itsId}`,
      isAway: place.isAway, flyTo: place.flyTo, byPlane: place.byPlane, byBoat: place.byBoat,
      driveMinutes: Number.isFinite(from.lat) ? PLANNER.estimate(from, { lat, lon }, from, place, place.driveMinutes) : place.driveMinutes,
      directionsTo: start || `${name}, ${area}, ${STATE.short}`, mapsTo: start || `${lat},${lon}`, ...(closed && { headsUp: closed }),
    };
  });
  const outdoorIds = new Set(outdoors.map((t) => t.id));
  PLANNER.addStops(outdoors);
  PLANNER.findSpots((id) => trips.find((t) => t.id === id));
  const saved = new Set(loadSaved().filter((id) => tripIds.has(id) || outdoorIds.has(id)));
  const savedPlaces = () => trips.filter((t) => saved.has(t.id)), savedOutdoors = () => outdoors.filter((t) => saved.has(t.id));
  const visits = Object.fromEntries(Object.entries(read(VISITS_KEY) ?? {}).filter(([id]) => tripIds.has(id))); // { olinda: { been, rating, note } }
  const sharedIds = (new URLSearchParams(location.search).get("trips") ?? "").split(",").filter((id) => tripIds.has(id));
  const filter = { words: [], been: BEEN_CHOICES[0][1], drive: DRIVE_CHOICES[0][1], maxDay: Infinity, reach: "all", types: new Set(), region: "", savedOnly: false, shared: sharedIds.length ? new Set(sharedIds) : null };

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }

  function store(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing: keep it for this visit */ }
  }

  function loadSaved() {
    const ids = read(SAVED_KEY);
    return Array.isArray(ids) ? ids : [];
  }

  function saveButton(trip) {
    const button = el("button", { type: "button", className: "save", ariaLabel: `Save ${trip.name}` });
    button.dataset.save = trip.id;
    button.addEventListener("click", () => {
      const isNew = !saved.delete(trip.id);
      if (isNew) saved.add(trip.id);
      store(SAVED_KEY, [...saved]);
      applyFilters();
      if (isNew) toast(`Saved ${trip.name}.`, "See saved", async () => {
        await closeGuide();
        clearFilters();
        filter.savedOnly = true;
        applyFilters();
        goTo("chooser");
      });
    });
    return button;
  }

  /* ---------- Search ---------- */

  const plain = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'\u2019]/g, "");
  const searchable = (points, text) => ({ points, text, words: ` ${plain(text).replace(/[^a-z0-9]+/g, " ")}` });

  // Every place in the other states and countries, so a search from any page finds Uluru. It loads with the first search.
  let everywhere, otherPages, loadingEverywhere;
  const otherNames = (id) => window.ALSO_KNOWN[id] ? [searchable(60, window.ALSO_KNOWN[id])] : [];
  const OTHER_PAGES = { beaches: ["Beach", "beaches swimming surf"], walks: ["Bushwalk", "bushwalks walks hikes tracks trails"], rides: ["Bike ride", "bike rides cycling bicycle cycle rail trails paths mountain biking mtb"], "big-things": ["Big Thing", "big things"] };
  const loadEverywhere = () => loadingEverywhere ??= script("data/search.js").then(() => {
    everywhere = Object.entries(window.SEARCH).filter(([state]) => state !== STATE.id).flatMap(([state, rows]) => rows.map(([id, name, area, summary, things, photo]) => ({
      state, id, name, area, summary, photo,
      fields: [searchable(60, name), ...otherNames(id), searchable(40, area), searchable(35, window.STATES[state].name), searchable(20, things), searchable(10, summary)],
    })));
    // Beaches, bushwalks, bike rides and Big Things have pages of their own.
    otherPages = Object.entries(window.SEARCH_PAGES).flatMap(([page, rows]) => rows.map(([id, name, area, state]) => ({
      page, id, name, area, state, fields: [searchable(60, name), searchable(40, area), searchable(35, window.STATES[state].name), searchable(10, OTHER_PAGES[page][1])],
    })));
  }).catch(() => { loadingEverywhere = undefined; }); // no reception, so try again next time

  // What each trip can be found by, best kind of match first: [points, text]. A match in a name beats one in the story.
  let searchFields, knownWords;
  function buildSearch() {
    searchFields = new Map(trips.map((t) => {
      const { intro, stops, tips } = storyOf(t.id) ?? { intro: [], stops: [], tips: [] };
      return [t.id, [[60, t.name], [60, window.ALSO_KNOWN[t.id] ?? ""], [40, t.area], [25, regions[t.region].name], [25, t.tags.map((tag) => tripTypes[tag]).join(". ")],
        ...(t.things ?? []).map(([name, text]) => [20, `${name}: ${text}`]), ...stops.map(([name, text]) => [15, `${name}: ${text}`]), [15, t.eat],
        ...(t.walks ?? []).map(([name, text]) => [15, `${name}: ${text}`]), [10, t.summary], ...[...intro, ...tips].map((text) => [5, text])]
        .map(([points, text]) => searchable(points, text))];
    }));
    // Names people might misspell.
    knownWords = [...new Set([...(everywhere ?? []).flatMap((p) => [p.name, p.area]), ...(otherPages ?? []).flatMap((p) => [p.name, p.area]), ...Object.values(window.ALSO_KNOWN), ...trips.flatMap((t) => [t.name, t.area, ...(t.things ?? []).map(([name]) => name)])].flatMap((text) => plain(text).split(/[^a-z]+/)).filter((w) => w.length > 3))];
  }
  const found = (word) => [...searchFields.values(), ...[...(everywhere ?? []), ...(otherPages ?? [])].map((p) => p.fields)].some((fields) => fields.some((f) => f.words.includes(` ${word}`)));

  // How many letters to add, drop or change to turn one word into the other.
  function editsBetween(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      row = row.reduce((next, above, j) => [...next, j === 0 ? i : Math.min(above + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]))], []);
    }
    return row[b.length];
  }

  // Words start-match, so "water" finds waterfalls. A word that finds nothing is swapped for the closest known name.
  const SMALL_WORDS = new Set("a an and at best do for friendly in me my near of on places the things to visit".split(" "));
  function readSearch(text) {
    const short = Object.values(window.STATES).find((s) => plain(s.short ?? "") === plain(text).trim()); // "WA" or "Tas"
    const all = plain(short?.name ?? text).split(/[^a-z0-9]+/).filter(Boolean), telling = all.filter((word) => !SMALL_WORDS.has(word));
    return (telling.length ? telling : all).map((typed) => {
      if (typed === "mt") return "mount";
      const word = typed.length > 4 ? typed.replace(/ies$|(?<=[cs]h)es$|(?<!s)s$/, "") : typed; // beaches, bakeries, gardens
      if (word.length < 4 || found(word)) return word;
      const [best] = knownWords.map((known) => ({ known, edits: Math.min(editsBetween(word, known), editsBetween(typed, known)) })).sort((a, b) => a.edits - b.edits);
      return best.edits <= (word.length > 6 ? 2 : 1) ? best.known : word;
    });
  }

  // Zero when any word is missing.
  const searchPoints = (trip) => pointsFor(searchFields.get(trip.id));
  function pointsFor(fields, words = filter.words, phrase = filter.phrase) {
    let total = 0;
    for (const word of words) {
      const points = Math.max(0, ...fields.filter((f) => f.words.includes(` ${word}`)).map((f) => f.points));
      if (!points) return 0;
      total += points;
    }
    // The words side by side, as in "Bells Beach", say more than the same words scattered about.
    if (words.length > 1) total += Math.max(0, ...fields.filter((f) => f.points >= 15 && f.words.includes(phrase)).map((f) => f.points >= 60 ? 100 : 80));
    return total;
  }

  // Matches in the other states and countries. They go above this page's own when they fit the words better.
  const ELSEWHERE_SHOWN = 6;
  const known = ({ state, id }) => window.POPULAR[state]?.includes(id) ? 25 : 0;
  function drawElsewhere(shown) {
    const byId = (id) => document.getElementById(id), box = byId("elsewhere"), list = byId("elsewhere-list");
    const words = filter.words;
    const hits = !words.length || !everywhere ? [] : everywhere.map((p) => ({ p, points: pointsFor(p.fields) })).filter((h) => h.points)
      .sort((a, b) => b.points + known(b.p) - a.points - known(a.p));
    const states = !words.length ? [] : Object.entries(window.STATES).filter(([id, s]) => id !== STATE.id && words.every((word) => ` ${plain(s.name)}`.includes(` ${word}`)));
    box.hidden = !hits.length && !states.length;
    byId("elsewhere-states").replaceChildren();
    if (box.hidden) return false;
    byId("elsewhere-title").textContent = ABROAD ? "In Australia and overseas" : "In other states, Bali and Japan";
    byId("elsewhere-states").replaceChildren(...states.map(([id, s]) => leaving(el("a", { className: "button", href: `${pageOf(id)}#chooser`, textContent: `All ${s.count} places in ${theState(s)}` }))));
    list.replaceChildren(...hits.map(({ p }, i) => el("li", { hidden: i >= ELSEWHERE_SHOWN }, leaving(el("a", { href: `${pageOf(p.state)}#${p.id}` },
      ...picture({ id: p.id, photo: p.photo === 1 && {}, drawing: p.photo }, "photo"),
      el("span", {}, el("strong", { textContent: p.name }), el("span", { className: "in-state", textContent: window.STATES[p.state].name }), el("span", { textContent: p.summary })))))));
    const more = byId("elsewhere-more");
    more.hidden = hits.length <= ELSEWHERE_SHOWN;
    more.textContent = `Show ${hits.length - ELSEWHERE_SHOWN} more`;
    const here = Math.max(0, ...trips.filter((t) => shown.has(t.id)).map(searchPoints));
    byId("day-list")[states.length || Math.max(...hits.map((h) => h.points)) > here ? "before" : "after"](box);
    return true;
  }

  // Matches on the beaches, bushwalks, bike rides and Big Things pages. They go first only when nothing in the guides fits better.
  function drawOtherPages(shown) {
    const byId = (id) => document.getElementById(id), box = byId("other-pages"), more = byId("other-pages-more");
    const scored = (list) => list.map((p) => ({ p, points: pointsFor(p.fields) })).filter((h) => h.points);
    const hits = filter.savedOnly && !filter.words.length ? savedOutdoors().map((t) => ({ p: { ...t, id: t.href.split("#")[1] }, points: 0 })) : !filter.words.length || !otherPages ? [] : scored(otherPages).sort((a, b) => b.points + 10 * (b.p.state === STATE.id) - a.points - 10 * (a.p.state === STATE.id));
    box.hidden = !hits.length;
    if (box.hidden) return false;
    byId("other-pages-list").replaceChildren(...hits.map(({ p }, i) => el("li", { hidden: i >= ELSEWHERE_SHOWN }, leaving(el("a", { href: `${p.page}.html#${p.id}` },
      el("strong", { textContent: p.name }), el("span", { textContent: `${OTHER_PAGES[p.page][0]}, ${p.area}, ${window.STATES[p.state].name}` }))))));
    more.hidden = hits.length <= ELSEWHERE_SHOWN;
    more.textContent = `Show ${hits.length - ELSEWHERE_SHOWN} more`;
    byId("other-pages-title").textContent = filter.words.length ? "Beaches, bushwalks, bike rides and Big Things" : "Beaches, bushwalks and bike rides";
    const guides = Math.max(0, ...trips.filter((t) => shown.has(t.id)).map(searchPoints), ...(filter.words.length ? scored(everywhere) : []).map((h) => h.points));
    if (filter.words.length > 1 && byId("elsewhere-states").childElementCount === 0 && hits[0].points > guides) byId("found").closest(".split > div").prepend(box);
    else byId("empty").before(box);
    return true;
  }

  // Back from a place in another state returns to the same search.
  function leaving(link) {
    link.addEventListener("click", () => sessionStorage.setItem(keyFor("search"), document.getElementById("search").value));
    return link;
  }

  const phraseOf = (typed) => searchable(0, typed.trim()).words.replace(/^ mt /, " mount ");
  const searchReady = () => Promise.all([loadDetails(), loadEverywhere()]).then(() => {
    if (searchFields && (!everywhere || searchFields.everywhere)) return;
    buildSearch();
    searchFields.everywhere = Boolean(everywhere);
  });

  function search() {
    return searchReady().then(() => {
      const typed = document.getElementById("search").value;
      filter.words = readSearch(typed);
      filter.phrase = phraseOf(typed);
      applyFilters();
      scrollTo({ top: 0, behavior: "instant" });
    });
  }

  /* ---------- Suggestions while someone types ---------- */

  const SUGGESTIONS = 7;
  const RECENT_KEY = "places-ill-go:recent", RECENT_KEPT = 6;
  const recent = () => { const list = read(RECENT_KEY); return Array.isArray(list) ? list.filter((p) => p?.id && p.name && window.STATES[p.state]) : []; };
  function rememberPlace({ id, name, photo }) {
    store(RECENT_KEY, [{ state: STATE.id, id, name, photo: photo && !photo.rendered ? 1 : 0 }, ...recent().filter((p) => p.id !== id || p.state !== STATE.id)].slice(0, RECENT_KEPT));
  }

  const hereAs = (trip) => ({ id: trip.id, name: trip.name, line: `${trip.area}, ${driveLabel(trip)}`, href: `#${trip.id}`, photo: trip.photo && !trip.photo.rendered });
  const thereAs = (p, line) => p.state === STATE.id && tripById.has(p.id) ? hereAs(tripById.get(p.id)) : { id: p.id, name: p.name, line, href: `${pageOf(p.state)}#${p.id}`, photo: p.photo === 1 };

  // The best few matches of every kind: places, short breaks, beaches, bushwalks, bike rides, Big Things and whole states.
  function suggestionsFor(typed, placesOnly) {
    const words = readSearch(typed), phrase = phraseOf(typed), start = phrase.trim();
    if (!words.length || !start) return [];
    const near = (name) => { const text = searchable(0, name).words.trim(); return text === start ? 120 : text.startsWith(start) ? 50 : 0; };
    const score = (fields, name, extra) => { const points = pointsFor(fields, words, phrase); return points && points + near(name) + extra; };
    const all = [
      ...trips.map((t) => [score(searchFields.get(t.id), t.name, 12 + 25 * popular.includes(t.id)), () => hereAs(t)]),
      ...(everywhere ?? []).map((p) => [score(p.fields, p.name, known(p)), () => thereAs(p, `${p.area}, ${window.STATES[p.state].name}`)]),
    ];
    if (!placesOnly) all.push(
      ...[...getaways].filter(([, g]) => g.from[STATE.id]).map(([address, g]) => [score([searchable(60, g.name), searchable(20, (g.stops ?? []).map(([id]) => id).join(" "))], g.name, 0),
        () => ({ name: g.name, line: `Short break, ${plural(g.nights, "night")}`, href: `#${address}`, id: g.cover, photo: true })]),
      ...[...roadTrips].map(([address, t]) => [score([searchable(60, t.name), searchable(45, "road trip drive"), searchable(20, t.legs.flatMap((leg) => [leg.title, ...leg.guides.map(([, , name]) => name)]).join(". "))], t.name, 0),
        () => ({ name: t.name, line: `Road trip, ${plural(t.nights, "night")}`, href: `#${address}`, id: t.cover, photo: true })]),
      ...(otherPages ?? []).map((p) => [score(p.fields, p.name, -5), () => ({ name: p.name, line: `${OTHER_PAGES[p.page][0]}, ${p.area}, ${window.STATES[p.state].name}`, href: `${p.page}.html#${p.id}` })]),
      ...Object.entries(window.STATES).map(([id, s]) => [[s.name, s.short ?? s.name].some((name) => plain(name) === start || (start.length > 2 && plain(name).startsWith(start))) ? 400 : 0,
        () => ({ name: s.name, line: `All ${s.count} places`, href: id === STATE.id ? "#chooser" : `${pageOf(id)}#chooser`, id: s.covers?.[0], photo: Boolean(s.covers) })]),
    );
    return all.filter(([points]) => points).sort((a, b) => b[0] - a[0]).slice(0, SUGGESTIONS).map(([, make]) => make());
  }

  // A list under a search box. Arrow keys move through it, Enter opens one, Escape closes it.
  // `pick` may take a suggestion itself. Otherwise its page opens.
  function suggest(box, { placesOnly, pick, all, idle }) {
    const list = el("ul", { className: "suggestions", id: `${box.id}-list`, hidden: true, role: "listbox", ariaLabel: "Suggestions" });
    const heard = el("span", { className: "visually-hidden", role: "status" });
    box.after(list, heard);
    Object.assign(box, { role: "combobox", ariaExpanded: "false", ariaAutoComplete: "list" });
    box.setAttribute("aria-controls", list.id);
    let on = -1, turn = 0, shown = [];
    const close = () => {
      list.hidden = true;
      on = -1;
      box.ariaExpanded = "false";
      box.removeAttribute("aria-activedescendant");
    };
    const open = (item) => {
      close();
      box.blur();
      if (item.all) return all(box.value);
      if (pick?.(item)) return;
      box.value = "";
      if (!item.href.startsWith("#")) return void (location.href = item.href);
      if (hasPage(item.href.slice(1))) openPlace(item.href.slice(1));
      else goTo(item.href.slice(1));
    };
    const mark = (next) => {
      on = next;
      [...list.querySelectorAll("[role=option]")].forEach((option, i) => {
        option.ariaSelected = String(i === on);
        if (i === on) { box.setAttribute("aria-activedescendant", option.id); option.scrollIntoView({ block: "nearest" }); }
      });
      if (on < 0) box.removeAttribute("aria-activedescendant");
    };
    const show = async () => {
      const mine = ++turn, typed = box.value.trim();
      let title = "";
      if (typed) {
        await searchReady();
        if (mine !== turn || document.activeElement !== box) return;
        shown = suggestionsFor(typed, placesOnly);
        if (all) shown.push({ name: `See everything for "${typed}"`, all: true });
      } else {
        ({ title, items: shown } = idle?.() ?? { title: "", items: [] });
      }
      if (!shown.length) return close();
      list.replaceChildren(...(title ? [el("li", { className: "suggestions-title", role: "presentation", textContent: title })] : []), ...shown.map((item, i) => {
        const option = el("li", { id: `${list.id}-${i}`, role: "option", ariaSelected: "false", className: item.all ? "suggestions-all" : "" },
          ...(item.all ? [] : [item.photo ? el("img", { src: `photos/small/${item.id}.jpg`, alt: "", loading: "lazy" }) : el("span", { className: "no-photo" })]),
          el("span", {}, el("strong", { textContent: item.name }), ...(item.line ? [el("span", { textContent: item.line })] : [])));
        option.addEventListener("click", () => open(item));
        return option;
      }));
      on = -1;
      box.removeAttribute("aria-activedescendant");
      list.hidden = false;
      box.ariaExpanded = "true";
      const places = shown.filter((item) => !item.all).length;
      heard.textContent = typed ? (places ? `${plural(places, "suggestion")}. Use the arrow keys.` : "No suggestions.") : "";
    };
    list.addEventListener("mousedown", (e) => e.preventDefault()); // keeps the keyboard where it is until something is chosen
    box.addEventListener("focus", () => {
      searchReady();
      show();
      if (phone.matches) box.scrollIntoView({ block: "start" }); // leaves room for the list above the keyboard
    });
    box.addEventListener("input", show);
    box.addEventListener("blur", close);
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !list.hidden) { e.preventDefault(); return close(); }
      if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      if (list.hidden) return show();
      mark((on + (e.key === "ArrowDown" ? 1 : -1) + 1 + shown.length + 1) % (shown.length + 1) - 1);
    });
    // Enter takes the marked suggestion, or the one whose whole name was typed.
    box.form.addEventListener("submit", (e) => {
      const typed = plain(box.value.trim());
      const item = list.hidden ? null : shown[on] ?? shown.find((s) => !s.all && plain(s.name) === typed);
      turn++;
      if (!item) return close();
      e.preventDefault();
      e.stopImmediatePropagation();
      open(item);
    });
  }

  // Before anything is typed: what someone looked at last, or the best known places.
  function idleSuggestions() {
    const looked = recent();
    if (looked.length) return { title: "Looked at lately", items: looked.slice(0, 5).map((p) => thereAs(p, window.STATES[p.state].name)) };
    return { title: "Best known here", items: popular.slice(0, 5).map((id) => hereAs(tripById.get(id))) };
  }

  function searchFor(text) {
    clearFilters();
    document.getElementById("search").value = text;
    goTo("chooser");
    return search();
  }

  // The part of the guide that matched, when the name doesn't already explain it.
  function whyFound(trip) {
    const fields = searchFields.get(trip.id);
    const has = (f) => filter.words.some((word) => f.words.includes(` ${word}`));
    const [top] = fields.filter(has);
    if (!top || top.points >= 25) return "";
    const sentence = top.text.split(/(?<=[.!?]) /).find((part) => filter.words.some((word) => ` ${plain(part).replace(/[^a-z0-9]+/g, " ")}`.includes(` ${word}`))) ?? top.text;
    return sentence.length > 120 ? `${sentence.slice(0, 117).replace(/\s+\S*$/, "")}...` : sentence;
  }

  // "Day trips" and "Weekends" narrow what you browse. A search, a region, your hearts or a shared list look through everything.
  const reachApplies = () => filter.reach !== "all" && !filter.words.length && !filter.region && !filter.savedOnly && !filter.shared;
  const inReach = (trip) => !reachApplies() || isWeekend(trip) === (filter.reach === "weekend");
  let reachChosen = false;
  function setReach(reach) {
    reachChosen = true;
    filter.reach = reach;
    applyFilters();
  }
  // The first visit shows day trips. After that the screen keeps what you chose.
  function openDayTrips() {
    if (!reachChosen && !ABROAD && trips.some((t) => !isWeekend(t))) setReach("day");
  }

  function matches(trip, types = filter.types) {
    return inReach(trip) && trip.fromStart > filter.drive.over && trip.fromStart <= filter.drive.upTo
      && dayMinutes(trip) <= filter.maxDay
      && [...types].every((type) => trip.tags.includes(type))
      && (!filter.region || trip.region === filter.region)
      && (!filter.words.length || searchPoints(trip) > 0)
      && filter.been(trip)
      && (!filter.savedOnly || saved.has(trip.id))
      && (!filter.shared || filter.shared.has(trip.id));
  }

  /* ---------- Been there ---------- */

  const stars = (n) => "\u2605".repeat(n) + "\u2606".repeat(5 - n);

  function visitLine(trip) {
    const line = el("p", { className: "visit-line" });
    line.dataset.visit = trip.id;
    return line;
  }

  function drawVisit(trip) {
    const { been, rating } = visits[trip.id] ?? {};
    const line = document.querySelector(`[data-visit="${trip.id}"]`);
    line.replaceChildren(...(been ? ["Been there", ...(rating ? [" ", el("span", { role: "img", ariaLabel: `${rating} out of 5 stars`, textContent: stars(rating) })] : [])] : []));
    markers.get(trip.id)?.getElement()?.classList.toggle("is-been", Boolean(been));
  }

  function visitNotes(trip) {
    const visit = () => visits[trip.id] ?? {};
    const save = (change) => {
      const next = { ...visit(), ...change };
      if (next.been || next.note) visits[trip.id] = next; else delete visits[trip.id];
      store(VISITS_KEY, visits);
      drawVisit(trip);
    };
    const been = el("button", { type: "button", textContent: "Been there" });
    const rating = el("fieldset", { className: "stars" }, el("legend", { textContent: "How was it?" }),
      ...[1, 2, 3, 4, 5].map((n) => {
        const input = el("input", { type: "radio", name: `rating-${trip.id}`, value: n, ariaLabel: `${n} star${n > 1 ? "s" : ""}` });
        input.addEventListener("change", () => { save({ rating: n }); draw(); });
        return el("label", {}, input, el("span", { ariaHidden: "true" }));
      }));
    const draw = () => {
      const { been: done, rating: given = 0 } = visit();
      been.ariaPressed = String(Boolean(done));
      rating.hidden = !done;
      rating.querySelectorAll("label").forEach((label, i) => {
        label.firstChild.checked = i + 1 === given;
        label.lastChild.textContent = i < given ? "\u2605" : "\u2606";
      });
    };
    been.addEventListener("click", () => {
      save(visit().been ? { been: false, rating: undefined } : { been: true });
      draw();
      applyFilters();
    });
    const note = el("textarea", { rows: 3, value: visit().note ?? "", placeholder: "Where you parked, what to order, what to skip" });
    note.addEventListener("input", () => save({ note: note.value.trim() ? note.value : undefined }));
    draw();
    return el("div", { className: "visit" }, el("div", { className: "visit-top" }, been, rating),
      el("label", {}, el("strong", { textContent: "Your notes" }), note),
      el("p", { textContent: "Only you can see these. They stay in this browser and aren't shared with your shortlist." }));
  }

  /* ---------- Trip planner ---------- */

  const tripById = new Map([...trips, ...outdoors].map((t) => [t.id, t]));
  const fromHome = (id) => tripById.get(id).driveMinutes;
  const linked = new URLSearchParams(location.search);
  const emptyPlan = () => ({ stops: [], leave: 540, date: "" });
  const readPlan = ({ stops, leave, date, key } = {}) => ({
    stops: PLANNER.decode(typeof stops === "string" ? stops : ""),
    leave: LEAVE_TIMES.includes(Number(leave)) ? Number(leave) : 540,
    date: /^\d{4}-\d\d-\d\d$/.test(date) && date >= localToday() ? date : "",
    ...(typeof key === "string" && { key }),
  });
  const ownPlan = () => readPlan(read(PLAN_KEY) ?? {});
  const sharedPlan = readPlan({ stops: linked.get("plan") ?? "", leave: linked.get("leave") });
  let isShared = sharedPlan.stops.length > 0; // someone else's plan is only a preview until it's kept
  const ownBreak = isShared && window.GETAWAYS?.find((g) => g.id === linked.get("break")); // opened from one of this guide's short breaks
  let plan = isShared ? sharedPlan : ownPlan();
  let route, outdoorPins; // the line on the map, and its beaches, walks and rides

  function savePlan(change = {}) {
    plan = { ...plan, ...change };
    if (!isShared) {
      const kept = { ...plan, stops: PLANNER.encode(plan.stops) };
      store(PLAN_KEY, kept);
      if (plan.key && plan.stops.length) saveMyTrips(myTrips().map((t) => t.key === plan.key ? { ...t, ...kept } : t));
    }
    drawPlan();
  }

  // Named trips, from every state in one list. A plan with a `key` is one of them, and changes to it save there too.
  const TRIPS_KEY = "places-ill-go:trips", OPEN_KEY = "places-ill-go:open-trip";
  const myTrips = () => { const list = read(TRIPS_KEY); return Array.isArray(list) ? list.filter((t) => t?.key && window.STATES[t.state] && typeof t.stops === "string") : []; };
  const saveMyTrips = (list) => store(TRIPS_KEY, list);
  const nameFor = (stops) => {
    const names = [...new Set([stops[0], stops.at(-1)].map(({ id }) => tripById.get(id).name.split(/,| and |:/)[0]))];
    return names.join(" to ");
  };

  function openMyTrip(trip) {
    if (trip.state !== STATE.id) {
      try { sessionStorage.setItem(OPEN_KEY, trip.key); } catch { /* it opens that state's planner, without the trip */ }
      return void (location.href = `${pageOf(trip.state)}#planner`);
    }
    const before = plan;
    isShared = false;
    plan = emptyPlan();
    savePlan(readPlan(trip));
    if (before.stops.length && !before.key) sayWithUndo(`Opened ${trip.name}. `, before);
    goTo("planner");
  }

  function drawMyTrips() {
    const byId = (id) => document.getElementById(id), list = myTrips();
    byId("my-trips").hidden = !list.length;
    byId("my-trips-list").replaceChildren(...list.map((trip) => {
      const here = trip.key === plan.key, stops = trip.stops.split(",").length;
      const open = el("button", { type: "button", className: "my-trip", disabled: here }, el("strong", { textContent: trip.name }),
        el("span", { textContent: `${plural(stops, "stop")}, ${window.STATES[trip.state].name}${here ? ". Open now" : ""}` }));
      open.addEventListener("click", () => openMyTrip(trip));
      const remove = el("button", { type: "button", textContent: "Delete", ariaLabel: `Delete ${trip.name}` });
      remove.addEventListener("click", () => {
        const all = myTrips();
        saveMyTrips(all.filter((t) => t.key !== trip.key));
        drawPlan();
        toast(`Deleted ${trip.name}.`, "Undo", () => { saveMyTrips(all); drawPlan(); });
      });
      return el("li", {}, open, remove);
    }));
  }

  // "Build a trip for me": days, driving and likes in, a whole plan out.
  const LIKES = [["The coast", ["coast"]], ["Food and wine", ["food"]], ["Animals", ["animals"]], ["History and art", ["history", "art"]], ["Big walks", ["walk"]], ["Waterfalls", ["falls"]], ["Big views", ["views"]]]
    .filter(([, tags]) => trips.some((t) => tags.some((tag) => t.tags.includes(tag))));
  const OUTDOOR_LIKES = [["A swim", "beach"], ["A bushwalk", "walk"], ["A bike ride", "ride"]].filter(([, kind]) => outdoors.some((t) => t.kind === kind && t.likes));
  const NEAR_HOME = 75; // minutes
  const BUILD_DAYS = [1, 2, 3, 4, 5, 6, 7, 10, 14];
  const offered = new Set(); // what earlier builds used, so another try finds other places
  let builtPlan = "";

  function buildTrip() {
    const byId = (id) => document.getElementById(id), days = Number(byId("build-days").value);
    const likes = [...byId("build-likes").querySelectorAll("[name=like]:checked")].map((input) => LIKES[input.value][1]);
    const wants = [...byId("build-likes").querySelectorAll("[name=outdoor]:checked")].map((input) => input.value);
    let home;
    try { home = localStorage.getItem("places-ill-go:home"); } catch { /* private browsing */ }
    const atHome = (home ?? "vic") === STATE.id; // someone else is visiting, and sleeps in the city too
    const warned = currentNotices().flatMap((n) => n.places ?? []), month = Number((plan.date || localToday()).slice(5, 7));
    const places = trips.filter((t) => !t.flyTo && !t.byAir && (ABROAD || !t.byPlane) && !warned.includes(t.id) && !t.offSeason?.months.includes(month)).map((t) => {
      const fits = likes.filter((tags) => tags.some((tag) => t.tags.includes(tag))).length;
      let worth = (likes.length ? (fits ? 2 + fits : .4) : 1.6) + 2.2 * popular.includes(t.id) + 3 * saved.has(t.id);
      if (visits[t.id]?.been) worth *= .25;
      if (offered.has(t.id)) worth *= .3;
      // Near home, a few days away should go away: nobody sleeps, or spends their holiday, half an hour from their own bed.
      if (atHome && days > 1 && t.driveMinutes < NEAR_HOME) worth *= .3;
      const bed = atHome && t.driveMinutes < NEAR_HOME ? null : Number(ABROAD || Boolean(window.PRACTICAL?.[t.id]?.stay));
      const { id, stay } = newStop(t.id);
      return { id, stay, worth, bed, nights: isWeekend(t) ? t.nights : 1 };
    });
    // A swim, bushwalk or ride they asked for, as stops between the places. Nobody sleeps at one, so the nights stay at the places.
    const inSeason = ([from, to]) => !from || (from <= to ? month >= from && month <= to : month >= from || month <= to);
    const outside = outdoors.filter((t) => wants.includes(t.kind) && t.likes && !t.headsUp && !t.flyTo && !t.byPlane && !t.byBoat && inSeason(t.best) && !warned.includes(t.near.id)).map((t) => ({
      id: t.id, stay: t.stay, nights: 0, bed: null, kind: t.kind, same: PLANNER.driveBetween(t.id, t.near.id) <= 15 ? t.near.id : undefined, worth: (t.likes === 2 ? 4 : 2.2) * (offered.has(t.id) ? .3 : 1) + 3 * saved.has(t.id),
    }));
    const stops = PLANNER.build({ places: [...places, ...outside], wants, days, pace: byId("build-pace").value, fromHome });
    if (!stops.length) return say(`Nothing fits that from ${START.name}. Try more days, or more travel in a day.`);
    stops.forEach((s) => offered.add(s.id));
    const before = plan;
    builtPlan = PLANNER.encode(stops);
    plan = { ...emptyPlan(), date: before.date };
    savePlan({ stops });
    goTo("planner");
    const nights = stops.reduce((sum, s) => sum + s.nights, 0);
    if (nights < days - 1) say(`There's enough within reach for ${plural(nights + 1, "day")}, so this is a little shorter.`);
  }

  function setUpBuilder() {
    const byId = (id) => document.getElementById(id);
    byId("build-where").append(...Object.entries(window.STATES).map(([id, s]) => el("option", { value: id, textContent: s.name, selected: id === STATE.id })));
    byId("build-where").addEventListener("change", (e) => { location.href = `${pageOf(e.target.value)}#planner`; });
    byId("build-days").append(...BUILD_DAYS.map((n) => el("option", { value: n, textContent: n === 1 ? "A day" : `${n} days`, selected: n === 3 })));
    byId("build-likes").append(...LIKES.map(([label], i) => el("label", {}, el("input", { type: "checkbox", name: "like", value: i }), label)),
      ...OUTDOOR_LIKES.map(([label, kind]) => el("label", {}, el("input", { type: "checkbox", name: "outdoor", value: kind }), label)));
    byId("builder").addEventListener("submit", (e) => { e.preventDefault(); buildTrip(); });
    byId("build-again").addEventListener("click", buildTrip);
    byId("build-change").addEventListener("click", () => { plan = emptyPlan(); savePlan(); byId("build-days").focus(); });
    byId("plan-name").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = byId("plan-title").value.trim() || nameFor(plan.stops), list = myTrips();
      byId("plan-title").blur();
      if (plan.key && list.some((t) => t.key === plan.key)) saveMyTrips(list.map((t) => t.key === plan.key ? { ...t, name } : t));
      else {
        plan.key = Date.now().toString(36);
        saveMyTrips([{ key: plan.key, name, state: STATE.id }, ...list].map((t) => t.key === plan.key ? { ...t, stops: PLANNER.encode(plan.stops) } : t));
      }
      savePlan();
      say(`Saved "${name}" in My trips.`);
    });
    // A trip picked from the list on another state's page.
    let key;
    try { key = sessionStorage.getItem(OPEN_KEY); sessionStorage.removeItem(OPEN_KEY); } catch { /* no session storage */ }
    const asked = key && myTrips().find((t) => t.key === key && t.state === STATE.id);
    if (asked) openMyTrip(asked);
  }

  function newStop(id) {
    const trip = tripById.get(id);
    if (trip.href) return { id, stay: trip.stay, nights: trip.nights };
    const there = isWeekend(trip) ? 180 : trip.plan.reduce((sum, [, , stay]) => sum + stay, 0);
    return { id, stay: STAY_CHOICES.findLast((m) => m <= Math.max(30, Math.min(there, 240))), nights: isWeekend(trip) ? 1 : 0 };
  }

  function planButton(trip) {
    const button = el("button", { type: "button" });
    button.dataset.plan = trip.id;
    button.addEventListener("click", () => {
      const without = plan.stops.filter((s) => s.id !== trip.id);
      if (without.length < plan.stops.length) return savePlan({ stops: without });
      const seeTrip = button.closest("#planner") ? [] : ["See trip", async () => { await closeGuide(); goTo("planner"); }];
      if (without.length >= PLANNER.MAX_STOPS) return toast("That's eight stops already. Remove one to add another.", ...seeTrip);
      savePlan({ stops: [...without, newStop(trip.id)] });
      toast(`${trip.name} is stop ${plan.stops.length} of your trip.`, ...seeTrip);
    });
    return button;
  }

  // A short message over whatever is showing, with one thing to do next. It clears itself.
  let toastTimer;
  function toast(text, label, action) {
    clearTimeout(toastTimer);
    document.getElementById("toast")?.remove();
    const box = el("div", { id: "toast", role: "status" }), hide = () => box.remove();
    (document.querySelector("dialog[open]") ?? document.body).append(box); // an open dialog covers everything outside it
    box.append(el("span", { textContent: text }));
    if (label) {
      const button = el("button", { type: "button", textContent: label });
      button.addEventListener("click", () => { hide(); action(); });
      box.append(button);
    }
    const wait = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hide, 6000); };
    for (const type of ["pointerenter", "focusin"]) box.addEventListener(type, () => clearTimeout(toastTimer));
    for (const type of ["pointerleave", "focusout"]) box.addEventListener(type, wait);
    wait();
  }

  const say = (text) => { document.getElementById("plan-status").textContent = text; };

  // Later days start from wherever you are. The phone browser version of Google Maps takes three stops on the way, so days are split up.
  function routeLinks(day) {
    const names = day.legs.map((leg) => tripById.get(leg.id)).map((trip) => trip.mapsTo ?? trip.directionsTo);
    const links = [];
    const most = STATE.byTrain ? 1 : 4; // Google's train directions take no stops on the way
    for (let i = 0; i < names.length; i += most) {
      const part = names.slice(i, i + most), to = part.pop();
      const origin = i ? `&origin=${encodeURIComponent(names[i - 1])}` : day.from ? "" : originFor(tripById.get(day.legs[0].id));
      links.push(`https://www.google.com/maps/dir/?api=1&travelmode=${TRAVEL_MODE}${origin}&destination=${encodeURIComponent(to)}`
        + (part.length ? `&waypoints=${encodeURIComponent(part.join("|"))}` : ""));
    }
    return links;
  }

  function dateOf(dayNumber) {
    const at = new Date(`${plan.date}T12:00Z`);
    at.setUTCDate(at.getUTCDate() + dayNumber - 1);
    return at;
  }
  const longDate = (at) => new Intl.DateTimeFormat("en-AU", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(at);
  const dayTitle = (day) => plan.date ? longDate(dateOf(day.day)) : `Day ${day.day}`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  // A leg can need a boat or a plane, which depends on both ends.
  function legWords(trip, leg, day) {
    if (!ABROAD) return trip.byBoat ? "including the ferry" : "drive";
    const before = day.legs[day.legs.indexOf(leg) - 1]?.id ?? day.from;
    const how = before ? PLANNER.howBetween(before, trip.id) : trip.byPlane ? "plane" : trip.byBoat ? "boat" : null;
    return how ? `including the ${how === "plane" ? "flight" : "boat"}` : BY;
  }

  function stopRow(leg, day) {
    const trip = tripById.get(leg.id);
    const i = plan.stops.findIndex((s) => s.id === leg.id);
    const change = (what) => savePlan({ stops: plan.stops.map((s, n) => n === i ? { ...s, ...what } : s) });
    const move = (by) => {
      const stops = [...plan.stops];
      [stops[i], stops[i + by]] = [stops[i + by], stops[i]];
      savePlan({ stops });
      document.querySelector(`[data-stop="${leg.id}"] .stop-buttons button:not(:disabled)`)?.focus();
    };
    const choose = (label, value, options, onChange) => {
      const select = el("select", { ariaLabel: `${label} at ${trip.name}` }, ...options.map(([v, text]) => el("option", { value: v, textContent: text })));
      select.value = value;
      select.addEventListener("change", () => { onChange(Number(select.value)); document.querySelector(`[data-stop="${leg.id}"] [aria-label="${select.ariaLabel}"]`)?.focus(); });
      return el("label", {}, `${label} `, select);
    };
    const button = (className, label, disabled, onClick) => {
      const b = el("button", { type: "button", className, ariaLabel: `${label} ${trip.name}`, title: label, disabled });
      b.addEventListener("click", onClick);
      return b;
    };
    const name = trip.href ? el("a", { className: "stop-name", href: trip.href, textContent: trip.name }) : el("button", { type: "button", className: "stop-name", textContent: numbered(trip) });
    if (!trip.href) name.addEventListener("click", () => openPlace(trip.id));
    const f = plan.date && forecast?.find((d) => d.date === dateOf(day.day).toISOString().slice(0, 10))?.byTrip[trip.id];
    const stays = STAY_CHOICES.includes(leg.stay) ? STAY_CHOICES : [...STAY_CHOICES, leg.stay].sort((a, b) => a - b);
    const row = el("li", { className: "stop" }, el("time", { textContent: formatClock(leg.arrive) }),
      el("div", {},
        el("p", { className: "stop-drive", textContent: `${formatDrive(leg.drive)} ${leg.ferry ? "with the Sorrento to Queenscliff car ferry. Check its times and fares" : legWords(trip, leg, day)}` }),
        name,
        ...(f ? [el("p", { className: `weather${window.WEATHER.isRough(f) ? " is-rough" : ""}`, textContent: window.WEATHER.describe(f) })] : []),
        ...(plan.date && !isWeekend(trip) ? [shutNote(trip, dateOf(day.day).toISOString().slice(0, 10))].filter(Boolean).map((text) => el("p", { className: "stop-note", textContent: text })) : []),
        ...(trip.headsUp ? [el("p", { className: "stop-note", textContent: trip.headsUp })] : []),
        el("div", { className: "stop-choices" },
          choose("Time", leg.stay, stays.map((m) => [m, formatDrive(m)]), (stay) => change({ stay })),
          choose("Nights", plan.stops[i].nights, [0, 1, 2, 3].map((n) => [n, n || "None"]), (nights) => change({ nights })))),
      el("div", { className: "stop-buttons" },
        button("up", "Move up", i === 0, () => move(-1)),
        button("down", "Move down", i === plan.stops.length - 1, () => move(1)),
        button("remove", "Remove", false, () => savePlan({ stops: plan.stops.filter((_, n) => n !== i) }))));
    row.dataset.stop = trip.id;
    return row;
  }

  function planDay(day, only) {
    const start = day.from ? `Leave ${tripById.get(day.from).name}` : `Leave ${startOf(tripById.get(day.legs[0].id)).name}`;
    const line = (clock, text, note) => el("li", {}, el("time", { textContent: formatClock(clock) }),
      el("div", {}, el("strong", { textContent: text }), ...(note ? [el("p", { textContent: note })] : [])));
    const last = tripById.get(day.legs.at(-1)?.id ?? day.from);
    const free = day.nights - 1;
    const late = day.end >= LATE ? [el("p", { className: "late", textContent: `This day runs until ${formatClock(day.end)}${day.end >= 1440 ? " the next morning" : ""}. Stay a night along the way, or drop a stop.` })] : [];
    return el("section", { className: "plan-day" },
      ...(only && !plan.date ? [] : [el("h4", { textContent: dayTitle(day) })]),
      ...late,
      el("ol", { className: "stops" }, line(day.leave, start), ...day.legs.map((leg) => stopRow(leg, day)),
        day.home ? line(day.end, backTo(last), `${formatDrive(fromHome(last.id))} ${last.byPlane ? "with a flight" : BY}. ${formatDrive(day.driving)} of ${ABROAD ? "travel" : "driving"} in the day.`)
          : line(day.end, `Stay the night near ${last.name}`, free ? `Then ${free === 1 ? "a full day" : `${free} full days`} to explore.` : "")),
      ...(day.legs.length ? [el("p", { className: "actions" }, ...routeLinks(day).map((href, i, all) =>
        el("a", { className: "button", href, textContent: `Directions${only ? "" : ` for ${plan.date ? longDate(dateOf(day.day)).split(" ")[0].replace(",", "") : `day ${day.day}`}`}${all.length > 1 ? `, part ${i + 1}` : ""}` })))] : []));
  }

  const planDays = () => PLANNER.schedule(plan.stops, plan.leave, fromHome);

  function drawPlan() {
    const byId = (id) => document.getElementById(id);
    const days = planDays(), any = plan.stops.length > 0;
    byId("plan").hidden = !any;
    byId("ideas").hidden = byId("plan-starters").hidden = byId("plan-intro").hidden = any;
    byId("builder").hidden = any;
    byId("plan-add").hidden = plan.stops.length >= PLANNER.MAX_STOPS;
    byId("built").hidden = !any || PLANNER.encode(plan.stops) !== builtPlan;
    const mine = plan.key && myTrips().find((t) => t.key === plan.key);
    if (plan.key && !mine) delete plan.key; // deleted since
    byId("plan-name").hidden = isShared;
    if (any) byId("plan-title").value = mine ? mine.name : nameFor(plan.stops);
    byId("plan-save").textContent = mine ? "Rename" : "Save trip";
    drawMyTrips();
    byId(any ? "plan" : "plan-status").after(byId("my-trips"));
    if (any && byId("choice-plan")) byId("choice-plan").textContent = `Carry on with your trip. ${plural(plan.stops.length, "stop")} so far.`;
    byId("plan-shared").hidden = !isShared;
    byId("plan-from").textContent = ownBreak ? `This is the plan for "${ownBreak.name}".` : "Someone shared this plan with you.";
    byId("plan-date").value = plan.date;
    byId("plan-leave").value = plan.leave;
    byId("plan-order").disabled = plan.stops.length < 2;
    const lastDate = plan.date && new Date(Date.parse(plan.date) + (days.length - 1) * 864e5).toISOString().slice(0, 10);
    const warnings = plan.date ? notices.filter((n) => n.day >= plan.date && n.day <= lastDate) : [];
    byId("plan-days").replaceChildren(...warnings.map(noticeBox), ...days.map((d) => planDay(d, days.length === 1)));
    if (any) {
      const nights = plan.stops.reduce((sum, s) => sum + s.nights, 0);
      byId("plan-total").textContent = `${plural(plan.stops.length, "stop")}, ${nights ? `${plural(nights, "night")} away, ` : ""}about ${formatDrive(days.reduce((sum, d) => sum + d.driving, 0))} of ${ABROAD ? "travel" : "driving in light traffic"}.`;
    }
    drawPlanNear();
    byId("bar-plan").textContent = any ? `Trip (${plan.stops.length})` : "Plan trip";
    drawButtons();
    say("");
    if (!route) return;
    route.setLatLngs(plan.stops.map((s) => latLng(tripById.get(s.id))));
    outdoorPins.clearLayers();
    for (const trip of plan.stops.map((s) => tripById.get(s.id)).filter((t) => t.href)) {
      L.circleMarker(latLng(trip), { radius: 9, color: "#fff", weight: 2, fillColor: "#a3361f", fillOpacity: 1 }).bindTooltip(trip.name, { permanent: true, direction: "right", offset: [8, 0] })
        .on("click", () => { location.href = trip.href; }).addTo(outdoorPins);
    }
    if (view === "trip") homeMap();
  }

  // Places close to the stops so far, ready to add.
  const CLOSE_TO_STOP = 45; // minutes
  function drawPlanNear() {
    const box = document.getElementById("plan-near"), stops = plan.stops.map((s) => tripById.get(s.id));
    box.replaceChildren();
    if (!stops.length || stops.length >= PLANNER.MAX_STOPS) return;
    const near = trips.filter((t) => !stops.includes(t)).flatMap((trip) => {
      const [best] = stops.map((stop) => ({ trip, stop, drive: PLANNER.driveBetween(stop.id, trip.id) })).filter(({ drive }) => drive !== null && drive <= CLOSE_TO_STOP).sort((a, b) => a.drive - b.drive);
      return best ? [best] : [];
    }).sort((a, b) => a.drive - b.drive).slice(0, 4);
    const all = el("button", { type: "button", textContent: "Browse every place" });
    all.addEventListener("click", () => goTo("chooser"));
    box.append(heading(near.length ? "Close to your stops" : "Add another stop"), el("ul", {}, ...near.map(({ trip, stop, drive }) => {
      const add = planButton(trip);
      add.ariaLabel = `Add ${trip.name} to my trip`;
      return el("li", {}, photoButton(trip, `${formatDrive(drive)} from ${stop.name}`), add);
    })), all);
  }

  // Hearts and "Add to trip", wherever they are on screen.
  function drawButtons() {
    for (const button of document.querySelectorAll("[data-save]")) button.ariaPressed = String(saved.has(button.dataset.save));
    const chosen = new Set(plan.stops.map((s) => s.id));
    for (const button of document.querySelectorAll("[data-plan]")) {
      const inPlan = chosen.has(button.dataset.plan);
      button.ariaPressed = String(inPlan);
      button.textContent = inPlan ? "In your trip" : button.closest("#plan-near") ? "Add" : "Add to trip";
    }
  }

  function planText() {
    return planDays().map((day) => [dayTitle(day), ...(day.from ? [] : [`${formatClock(day.leave)} Leave ${startOf(tripById.get(day.legs[0].id)).name}`]), ...day.legs.map((leg) => `${formatClock(leg.arrive)} ${tripById.get(leg.id).name}, ${formatDrive(leg.stay)}`),
      day.home ? `${formatClock(day.end)} ${backTo(tripById.get(day.legs.at(-1)?.id ?? day.from))}` : `Stay the night near ${tripById.get(day.legs.at(-1)?.id ?? day.from).name}`].join("\n")).join("\n\n");
  }

  async function sharePlan() {
    const url = `${PAGE_URL}${PAGE_JOIN}plan=${PLANNER.encode(plan.stops)}&leave=${plan.leave}&start=${START.id}`;
    await sendOut("Trip plan", planText(), url, say, "Plan copied. Paste it into a message.");
  }

  const fileDate = () => { const [y, m, d] = localToday().split("-"); return y.slice(2) + m + d; };
  function download(name, type, text) {
    const link = el("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  function saveCalendar() {
    if (!plan.date) {
      say("Choose a date first, then add it to your calendar.");
      document.getElementById("plan-date").focus();
      return;
    }
    download(`Trip-Plan-${fileDate()}a.ics`, "text/calendar", PLANNER.calendar(planDays(), plan.date, (leg) => {
      const trip = tripById.get(leg.id);
      return { name: trip.name, place: trip.directionsTo, notes: [`${formatDrive(leg.drive)} drive to get here.`, trip.eat && `Eat: ${trip.eat}`, trip.headsUp && `Heads up: ${trip.headsUp}`, trip.href ? new URL(trip.href, location.href).href : `${PAGE_URL}#${trip.id}`].filter(Boolean).join("\n") };
    }));
    say("Calendar file saved. Open it to add the stops.");
  }

  // Starts a trip from a ready-made one. Any trip already there can come back with Undo.
  function ideaButton({ name, stops }) {
    const nights = stops.reduce((sum, [, , n = 0]) => sum + n, 0);
    const button = el("button", { type: "button" }, el("strong", { textContent: name }),
      `${stops.map(([id]) => tripById.get(id).name).join(", ")}. ${nights ? plural(nights, "night") : "One day"}.`);
    button.addEventListener("click", async () => {
      await closeGuide();
      const before = plan;
      plan = emptyPlan();
      savePlan({ date: before.date, stops: stops.map(([id, stay, n = 0]) => ({ id, stay, nights: n })) });
      if (before.stops.length) sayWithUndo("This replaced the trip you had. ", before);
      goTo("planner");
    });
    return button;
  }

  function sayWithUndo(text, before) {
    const undo = el("button", { type: "button", textContent: "Undo" });
    undo.addEventListener("click", () => savePlan(before));
    document.getElementById("plan-status").replaceChildren(text, undo);
  }

  function setUpPlanner() {
    const byId = (id) => document.getElementById(id);
    byId("plan-leave").append(...LEAVE_TIMES.map((t) => el("option", { value: t, textContent: formatClock(t) })));
    byId("plan-leave").addEventListener("change", (e) => savePlan({ leave: Number(e.target.value) }));
    byId("plan-date").min = localToday();
    byId("plan-date").addEventListener("change", (e) => savePlan({ date: e.target.value }));
    byId("ideas").append(...[...ideas].sort((a, b) => START.isStandard ? 0 : tripById.get(a.stops[0][0]).fromStart - tripById.get(b.stops[0][0]).fromStart).map(ideaButton)); // the closest first
    byId("ideas-title").hidden = !ideas.length;
    suggest(byId("plan-place"), { placesOnly: true, pick: ({ id, href }) => {
      if (!href.startsWith("#")) return false; // another state has its own planner, so its guide opens there
      addToPlan(tripById.get(id));
      return true;
    } });
    const addToPlan = (trip) => {
      byId("plan-place").value = "";
      if (plan.stops.some((stop) => stop.id === trip.id)) return say(`${trip.name} is already in your trip.`);
      savePlan({ stops: [...plan.stops, newStop(trip.id)] });
      say(`Added ${trip.name}.`);
    };
    byId("plan-add").addEventListener("submit", (e) => {
      e.preventDefault();
      const box = byId("plan-place"), typed = plain(box.value.trim());
      if (!typed) return box.focus();
      const names = trips.map((t) => [t, plain(t.name)]);
      const [trip] = names.find(([, name]) => name === typed) ?? names.find(([, name]) => name.startsWith(typed)) ?? names.find(([, name]) => name.includes(typed)) ?? [];
      if (!trip) return say(`There's no "${box.value.trim()}" in ${theState(STATE)}. Try another name, or pick from the list.`);
      addToPlan(trip);
    });
    byId("plan-order").addEventListener("click", () => {
      const best = PLANNER.bestOrder(plan.stops, fromHome);
      const same = best.every((s, i) => s.id === plan.stops[i].id);
      savePlan({ stops: best });
      say(same ? "This is already the quickest order." : `Reordered for the least ${ABROAD ? "travel" : "driving"}.`);
    });
    byId("plan-saved").addEventListener("click", () => {
      const picks = [...savedPlaces(), ...savedOutdoors()].sort((a, b) => a.driveMinutes - b.driveMinutes).slice(0, PLANNER.MAX_STOPS).map((t) => plan.stops.find((s) => s.id === t.id) ?? newStop(t.id));
      savePlan({ stops: PLANNER.bestOrder(picks, fromHome) });
      if (saved.size > picks.length) say("A trip holds eight stops, so this uses your eight closest hearts.");
      goTo("planner");
    });
    byId("plan-share").addEventListener("click", sharePlan);
    byId("plan-calendar").addEventListener("click", saveCalendar);
    byId("plan-map").addEventListener("click", () => {
      goTo("local-map", { block: "center" });
      fitPlan();
    });
    byId("plan-clear").addEventListener("click", () => {
      const before = plan;
      plan = emptyPlan(); // a trip in My trips stays there
      savePlan();
      sayWithUndo(before.key ? "Your trip is still in My trips. " : "Plan cleared. ", before);
    });
    const leaveShared = (next) => {
      isShared = false;
      history.replaceState(null, "", PAGE_URL + location.hash);
      savePlan(next);
    };
    byId("plan-keep").addEventListener("click", () => leaveShared({}));
    byId("plan-back").addEventListener("click", () => leaveShared(ownPlan()));
    route = L.polyline([], { color: "#a3361f", weight: 3, dashArray: "6 7", interactive: false }).addTo(tripMap);
    outdoorPins = L.layerGroup().addTo(tripMap);
    drawPlan();
    setUpBuilder();
  }

  function nearby(place) {
    const near = trips.filter((t) => t !== place).map((trip) => ({ trip, drive: PLANNER.driveBetween(place.id, trip.id) }))
      .filter(({ drive }) => drive !== null && drive <= 75).sort((a, b) => a.drive - b.drive).slice(0, 4);
    const region = el("button", { type: "button", textContent: `More in ${regions[place.region].name}` });
    region.addEventListener("click", () => openPlace(`region-${place.region}`));
    return el("section", { className: "nearby" }, ...(near.length ? [heading("Also close by"), el("div", { className: "row" },
      ...near.map(({ trip, drive }) => photoButton(trip, `${formatDrive(drive)} from here`)))] : []),
    el("p", { className: "actions" }, region, ...[...roadTrips].filter(([, t]) => t.legs.some((leg) => leg.guides.some(([state, id]) => state === STATE.id && id === place.id))).map(([address, t]) => {
      const drive = el("button", { type: "button", textContent: `Road trip: ${t.name}` });
      drive.addEventListener("click", () => openPlace(address));
      return drive;
    }), el("a", { className: "button", href: "#practical", textContent: `Before you go to ${theState(STATE)}` })));
  }

  // A photo with a name under it that opens the guide.
  function photoButton(trip, note, ...more) {
    const open = el("button", { type: "button", className: "photo-button" }, ...picture(trip, "photo", "(max-width: 560px) 80vw, 420px", true),
      ...(trip.photo?.rendered ? [el("span", { className: "rendered", textContent: RENDERED })] : []),
      el("strong", { textContent: numbered(trip) }), el("span", { textContent: note }), ...more);
    open.addEventListener("click", () => openPlace(trip.id));
    return open;
  }

  /* ---------- The front page ---------- */

  // The same all day, different tomorrow.
  const luck = (id) => [...(localToday() + id)].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7);

  // The best known places in the whole country, on every state's front page.
  function drawBigNames() {
    if (ABROAD) return document.getElementById("big-names").remove();
    const section = document.getElementById("big-names"), list = document.getElementById("big-names-list");
    const items = window.BIG_NAMES.map(({ state, id, name, why }) => {
      const here = state === STATE.id;
      const link = el("a", { href: here ? `#${id}` : `${pageOf(state)}#${id}` },
        el("img", { className: "photo", src: `photos/medium/${id}.jpg`, srcset: `photos/small/${id}.jpg 480w, photos/medium/${id}.jpg 800w`, sizes: "(max-width: 560px) 46vw, 300px", alt: "", loading: "lazy", decoding: "async" }),
        el("strong", { textContent: name }), el("span", { className: "in-state", textContent: window.STATES[state].name }), el("span", { textContent: why }), ...(STATE.isFront ? [el("span", { className: "getting" })] : []));
      if (here) link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openPlace(id);
      });
      return el("li", {}, link);
    });
    items.slice(BIG_NAMES_SHOWN).forEach((item) => { item.hidden = true; });
    list.append(...items);
    const more = document.getElementById("big-names-all");
    more.textContent = `Show all ${items.length}`;
    more.addEventListener("click", () => {
      items.forEach((item) => { item.hidden = false; });
      more.remove();
      items[BIG_NAMES_SHOWN].querySelector("a").focus({ preventScroll: true });
    });
    if (STATE.isFront) {
      const choice = document.getElementById("getting-there");
      const show = (city) => window.BIG_NAMES.forEach(({ getThere }, i) => { items[i].querySelector(".getting").textContent = getThere[city]; });
      choice.append(...Object.entries(window.HOME_CITIES).map(([city, { name }]) => {
        const input = el("input", { type: "radio", name: "getting-there", checked: city === STATE.id });
        input.addEventListener("change", () => show(city));
        return el("label", {}, input, name);
      }));
      show(STATE.id);
      choice.hidden = document.getElementById("getting-there-note").hidden = false;
    }
    if (!STATE.isFront) document.getElementById("features").after(section); // someone on a state's page has already chosen it
  }

  /* ---------- Weekends and short breaks ---------- */

  const HOW = { car: "By car", train: "By train", boat: "By boat", plane: "By plane" };
  const GETAWAYS_SHOWN = 4;

  function drawGetaways() {
    const section = document.getElementById("getaways");
    if (!STATE.isFront) {
      document.querySelector('#plan-starters [href="#getaways"]')?.remove();
      return section.remove();
    }
    document.getElementById("getaways-title").textContent = `Weekends and short breaks from ${window.HOME_CITIES[STATE.id].name}`;
    const list = document.getElementById("getaways-list"), all = document.getElementById("getaways-all");
    const first = window.GETAWAYS_FIRST[STATE.id], rank = ({ id }) => first.includes(id) ? first.indexOf(id) : first.length;
    const mine = window.GETAWAYS.filter((g) => g.from[STATE.id]).sort((a, b) => rank(a) - rank(b));
    const card = (g) => {
      const link = el("a", { href: `#break-${g.id}` },
        el("img", { className: "photo", src: `photos/medium/${g.cover}.jpg`, srcset: `photos/small/${g.cover}.jpg 480w, photos/medium/${g.cover}.jpg 800w`, sizes: "(max-width: 560px) 46vw, 300px", alt: "", loading: "lazy", decoding: "async" }),
        el("strong", { textContent: g.name }), el("span", { className: "nights", textContent: `${plural(g.nights, "night")}, ${HOW[g.from[STATE.id][0]].toLowerCase()}` }), el("span", { textContent: g.why }));
      link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openPlace(`break-${g.id}`);
      });
      return el("li", {}, link);
    };
    let shown = mine;
    const show = (how, everything) => {
      shown = mine.filter((g) => !how || g.from[STATE.id][0] === how);
      list.replaceChildren(...(everything ? shown : shown.slice(0, GETAWAYS_SHOWN)).map(card));
      all.textContent = `Show all ${shown.length}`;
      all.hidden = everything || shown.length <= GETAWAYS_SHOWN;
    };
    let how = "";
    document.getElementById("getaways-how").append(...[["", "Any way"], ...Object.entries(HOW).filter(([way]) => mine.some((g) => g.from[STATE.id][0] === way))].map(([value, name]) => {
      const input = el("input", { type: "radio", name: "getaways-how", value, checked: !value });
      input.addEventListener("change", () => show(how = value));
      return el("label", {}, input, name);
    }));
    all.addEventListener("click", () => {
      show(how, true);
      list.children[GETAWAYS_SHOWN].firstChild.focus({ preventScroll: true });
    });
    show("");
    section.hidden = false;
  }

  function getawayPage({ id, name, nights, state, cover, from, why, best, days, book, stops, start, guides, photo }) {
    const fact = (term, text) => el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text }));
    const told = el("p", { role: "status" });
    const share = el("button", { type: "button", textContent: "Share this break" });
    share.addEventListener("click", () => sendOut(name, `${plural(nights, "night")}. ${why}`, `${PAGE_URL}#break-${id}`, (text) => { told.textContent = text; }, "Link copied. Paste it into a message."));
    // Plans from the town someone picked, if it's in the same state.
    const leaveFrom = start ?? (state === STATE.id ? START.id : window.HOME_CITIES[state]?.start);
    const plan = stops && el("a", { className: "button primary", textContent: "Open in the trip planner", href: `${pageOf(state)}&plan=${PLANNER.encode(stops.map(([stop, stay, stayNights = 0]) => ({ id: stop, stay, nights: stayNights })))}&leave=540&start=${leaveFrom}&break=${id}` });
    const cities = Object.keys(from).sort((a, b) => (b === STATE.id) - (a === STATE.id));
    return [
      el("header", { className: "reader-cover" }, coverPhoto({ id: cover, photo }),
        el("div", { className: "wrap" }, el("h2", { id: "reader-title", tabIndex: -1, textContent: name }), paragraph("", why))),
      el("div", { className: "wrap region-page" },
        el("dl", { className: "glance" }, fact("How long", plural(nights, "night")), fact("Getting there", HOW[from[cities[0]][0]]), fact("Best time", best)),
        el("p", { className: "reader-actions" }, ...(plan ? [plan] : []), share), told,
        heading("Getting there"),
        ...cities.map((city) => el("p", { className: "getaway-words" }, el("strong", { textContent: `From ${window.HOME_CITIES[city].name}: ` }), from[city][1])),
        heading("Day by day"),
        el("ol", { className: "getaway-days" }, ...days.map(([title, text], i) => el("li", {}, el("span", { textContent: `Day ${i + 1}` }), el("div", {}, el("h4", { textContent: title }), paragraph("", text))))),
        heading("Before you go"),
        el("ul", { className: "getaway-words" }, ...book.map((textContent) => el("li", { textContent }))),
        heading("Full guides"),
        guideLinks(guides),
        paragraph("events-note", `Prices, hours and routes were checked up to ${window.GETAWAYS_CHECKED}. Travel times are estimates.`),
        creditLine(photo)),
    ];
  }

  // Buttons to guides, which may be in another state.
  function guideLinks(guides) {
    return el("ul", { className: "getaway-links" }, ...guides.map(([where, place, textContent]) => {
      const here = where === STATE.id;
      const link = el("a", { className: "button", textContent, href: here ? `#${place}` : `${pageOf(where)}#${place}` });
      if (here) link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openPlace(place);
      });
      return el("li", {}, link);
    }));
  }

  /* ---------- Road trips ---------- */

  // The states a drive crosses, with its line and a dot for each night's stop. Names go where they fit.
  function routeMap({ name, from, to, legs, states }) {
    const line = [from, ...legs.map(({ title, at }) => [title, ...at]), to];
    const lons = line.map((p) => p[1]), lats = line.map((p) => p[2]), pad = Math.max(1, (Math.max(...lons) - Math.min(...lons)) * .12, (Math.max(...lats) - Math.min(...lats)) * .12);
    const [west, east, south, north] = [Math.min(...lons) - pad, Math.max(...lons) + pad, Math.min(...lats) - pad, Math.max(...lats) + pad];
    const squash = Math.cos((south + north) / 2 * Math.PI / 180), scale = Math.min(620 / ((east - west) * squash), 440 / (north - south));
    const width = Math.max(300, (east - west) * squash * scale), height = Math.max(200, (north - south) * scale);
    const x = (lon) => width / 2 + (lon - (west + east) / 2) * squash * scale, y = (lat) => height / 2 - (lat - (south + north) / 2) * scale;
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", `0 0 ${Math.round(width)} ${Math.round(height)}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `Map of ${name}: ${[...new Set(line.map(([title]) => title))].join(", ")}`);
    const add = (tag, attributes, text = "") => {
      const node = document.createElementNS(SVG, tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      node.textContent = text;
      svg.append(node);
      return node;
    };
    for (const [state, rings] of Object.entries(window.AUSTRALIA)) add("path", { class: states.includes(state) ? "land crossed" : "land", d: rings.map((ring) => `M${ring.map(([lon, lat]) => `${x(lon).toFixed(1)} ${y(lat).toFixed(1)}`).join("L")}Z`).join("") });
    add("polyline", { class: "route", points: line.map(([, lon, lat]) => `${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(" ") });
    const taken = line.map(([, lon, lat]) => ({ x: x(lon) - 7, y: y(lat) - 7, w: 14, h: 14 })), named = new Set();
    line.forEach(([title, lon, lat], i) => {
      const end = i === 0 || i === line.length - 1;
      add("circle", { class: end ? "end" : "", cx: x(lon).toFixed(1), cy: y(lat).toFixed(1), r: end ? 7 : 5 });
      const text = title.replace(/^The /, ""), w = text.length * 7.6 + 4;
      if (named.has(text) || line.some(([other, a, b], n) => n < i && named.has(other.replace(/^The /, "")) && Math.hypot(x(a) - x(lon), y(b) - y(lat)) < 12)) return;
      const spots = [[10, 5, "start"], [-10, 5, "end"], [0, -12, "middle"], [0, 21, "middle"]].map(([dx, dy, anchor]) => {
        const left = x(lon) + dx - (anchor === "end" ? w : anchor === "middle" ? w / 2 : 0);
        return { dx, dy, anchor, box: { x: left, y: y(lat) + dy - 13, w, h: 17 } };
      });
      const free = spots.find(({ box: b }) => b.x > 2 && b.x + b.w < width - 2 && b.y > 2 && b.y + b.h < height - 2 && !taken.some((t) => b.x < t.x + t.w && b.x + b.w > t.x && b.y < t.y + t.h && b.y + b.h > t.y));
      if (!free) return;
      named.add(text);
      taken.push(free.box);
      add("text", { x: (x(lon) + free.dx).toFixed(1), y: (y(lat) + free.dy).toFixed(1), "text-anchor": free.anchor }, text);
    });
    return el("figure", { className: "route-map" }, svg);
  }

  function roadTripPage({ id, name, cover, photo, why, best, km, car, nights, from, to, home, legs, book }) {
    const fact = (term, text) => el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text }));
    const told = el("p", { role: "status" });
    const share = el("button", { type: "button", className: "primary", textContent: "Share this road trip" });
    share.addEventListener("click", () => sendOut(name, `${plural(nights, "night")}, about ${km.toLocaleString("en-AU")} km. ${why}`, `${PAGE_URL}#drive-${id}`, (text) => { told.textContent = text; }, "Link copied. Paste it into a message."));
    let day = 1;
    const rows = legs.map(({ title, drive, nights: stay, text, guides }) => {
      const first = day;
      day += stay;
      return el("li", {}, el("span", { textContent: stay > 1 ? `Days ${first} to ${day - 1}` : `Day ${first}` }),
        el("div", {}, el("h4", { textContent: title }), paragraph("leg-facts", `${drive ? `${formatDrive(drive)} drive, then ` : ""}${plural(stay, "night")}`), paragraph("", text), guideLinks(guides)));
    });
    if (home) rows.push(el("li", {}, el("span", { textContent: `Day ${day}` }), el("div", {}, el("h4", { textContent: from[0] === to[0] ? `Back to ${to[0]}` : `On to ${to[0]}` }), paragraph("leg-facts", `${formatDrive(home)} drive`))));
    return [
      el("header", { className: "reader-cover" }, coverPhoto({ id: cover, photo }),
        el("div", { className: "wrap" }, el("h2", { id: "reader-title", tabIndex: -1, textContent: name }), paragraph("", why))),
      el("div", { className: "wrap region-page road-trip" },
        el("dl", { className: "glance" }, fact("How long", plural(nights, "night")), fact("Distance", `About ${km.toLocaleString("en-AU")} km`), fact("What to drive", car)),
        paragraph("getaway-words", `Best time: ${best}`),
        el("p", { className: "reader-actions" }, share), told,
        routeMap({ name, from, to, legs, states: roadTrips.get(`drive-${id}`).states }),
        heading("Stop by stop"),
        el("ol", { className: "getaway-days" }, ...rows),
        heading("Book and check first"),
        el("ul", { className: "getaway-words" }, ...book.map((textContent) => el("li", { textContent }))),
        paragraph("events-note", `Checked ${window.ROAD_TRIPS_CHECKED}. Drive times are estimates without stops, so add some for lunch, fuel and a walk.`),
        creditLine(photo)),
    ];
  }

  const ROAD_TRIPS_SHOWN = 4;
  function drawRoadTrips() {
    if (ABROAD) return document.getElementById("road-trips")?.remove();
    const list = document.getElementById("road-trips-list"), all = document.getElementById("road-trips-all");
    const city = window.HOME_CITIES[STATE.id]?.name ?? "";
    // The ones that leave from here come first, then the ones that pass through.
    const rank = (t) => (t.from[0] === city ? 0 : t.states[0] === STATE.id ? 1 : t.states.includes(STATE.id) ? 2 : 3);
    const sorted = [...window.ROAD_TRIPS].sort((a, b) => rank(a) - rank(b));
    list.append(...sorted.map((t, i) => {
      const link = el("a", { href: `#drive-${t.id}` },
        el("img", { className: "photo", src: `photos/medium/${t.cover}.jpg`, srcset: `photos/small/${t.cover}.jpg 480w, photos/medium/${t.cover}.jpg 800w`, sizes: "(max-width: 560px) 46vw, 300px", alt: "", loading: "lazy", decoding: "async" }),
        el("strong", { textContent: t.name }), el("span", { className: "nights", textContent: `${plural(t.nights, "night")}, about ${t.km.toLocaleString("en-AU")} km` }), el("span", { textContent: t.why }));
      link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openPlace(`drive-${t.id}`);
      });
      return el("li", { hidden: i >= ROAD_TRIPS_SHOWN }, link);
    }));
    all.textContent = `Show all ${sorted.length}`;
    all.addEventListener("click", () => {
      for (const item of list.children) item.hidden = false;
      all.hidden = true;
      list.children[ROAD_TRIPS_SHOWN].querySelector("a").focus({ preventScroll: true });
    });
  }

  function drawFeatures() {
    const all = [...trips].sort((a, b) => luck(a.id) - luck(b.id));
    const known = popular.slice(0, FEATURED).map((id) => tripById.get(id));
    const show = (list) => document.getElementById("features-list").replaceChildren(...list.map((trip) => photoButton(trip, trip.summary)));
    const today = all.slice(0, FEATURED);
    show(known);
    for (const [name, list] of [["Best known", known], ["Today's five", today], ...collections.map(([title, ids]) => [title, ids.map((id) => tripById.get(id))])]) {
      const input = el("input", { type: "radio", name: "collection", checked: list === known });
      input.addEventListener("change", () => show(list));
      document.getElementById("collections").append(el("label", {}, input, name));
    }
    const more = document.getElementById("features-all");
    more.textContent = `Browse all ${all.length} places`;
    more.addEventListener("click", () => {
      clearFilters();
      applyFilters();
      goTo("chooser");
    });
    const cover = places.get(document.getElementById("cover").dataset.place);
    const link = document.getElementById("cover-link");
    link.textContent = `On the cover: ${cover.name}`;
    link.addEventListener("click", () => openPlace(cover.id));
    document.getElementById("cover-credit").replaceWith(creditLine(cover.photo, "Cover photo"));
  }

  /* ---------- Backup ---------- */

  // Adds a backup to what's kept for one state. Where both have notes for a place, both are kept.
  // Places this state doesn't have are ignored when its page opens.
  function restoreState(state, theirs) {
    if (typeof theirs !== "object" || !theirs) return;
    const isId = (id) => typeof id === "string" && /^[a-z0-9-]+$/.test(id);
    const hearts = Array.isArray(theirs.saved) ? theirs.saved.filter(isId) : [];
    const merged = { ...read(keyFor("visits", state)) };
    for (const [id, visit] of Object.entries(theirs.visits ?? {})) {
      if (!isId(id) || typeof visit !== "object" || !visit) continue;
      const ours = merged[id] ?? {};
      const note = [...new Set([ours.note, typeof visit.note === "string" ? visit.note : ""].filter(Boolean))];
      const rating = [1, 2, 3, 4, 5].includes(visit.rating) ? visit.rating : ours.rating;
      merged[id] = { been: Boolean(ours.been || visit.been), rating, note: note.length === 2 && note[0].includes(note[1]) ? note[0] : note.join("\n") || undefined };
    }
    const ourHearts = read(keyFor("saved", state)) ?? [];
    if (hearts.length) store(keyFor("saved", state), [...new Set([...ourHearts, ...hearts])]);
    if (Object.keys(merged).length) store(keyFor("visits", state), merged);
    if (!read(keyFor("plan", state))?.stops && typeof theirs.plan?.stops === "string" && theirs.plan.stops) {
      const { stops, leave, date } = theirs.plan;
      store(keyFor("plan", state), { stops, leave, date });
    }
  }

  function setUpBackup() {
    const byId = (id) => document.getElementById(id);
    const tell = (text) => { byId("backup-status").textContent = text; };
    byId("backup").addEventListener("click", () => {
      // Every state goes in. Victoria's sits at the top, as it did before there were others.
      const kept = (id) => ({ saved: read(keyFor("saved", id)) ?? [], visits: read(keyFor("visits", id)) ?? {}, plan: read(keyFor("plan", id)) ?? {} });
      const states = Object.fromEntries(Object.keys(window.STATES).filter((id) => id !== "vic").map((id) => [id, kept(id)]));
      download(`Travel-Guide-Backup-${fileDate()}a.json`, "application/json", JSON.stringify({ site: "places-ill-go", version: 2, ...kept("vic"), states, trips: myTrips() }, null, 2));
      tell("Backup saved. Send the file to your other device, open this page there and choose Restore a backup.");
    });
    byId("restore").addEventListener("click", () => byId("restore-file").click());
    byId("restore-file").addEventListener("change", async (e) => {
      const [file] = e.target.files;
      e.target.value = "";
      if (!file) return;
      let data;
      try { data = JSON.parse(await file.text()); } catch { /* handled below */ }
      if (data?.site !== "places-ill-go") return tell("That file isn't a backup from this site, so nothing changed.");
      restoreState("vic", data);
      for (const [id, theirs] of Object.entries(data.states ?? {})) if (Object.hasOwn(window.STATES, id) && id !== "vic") restoreState(id, theirs);
      if (Array.isArray(data.trips)) saveMyTrips([...myTrips(), ...data.trips.filter((t) => t?.key && !myTrips().some((mine) => mine.key === t.key))]);
      try { sessionStorage.setItem("places-ill-go:restored", "1"); } catch { /* only loses the message */ }
      location.reload();
    });
    try {
      if (sessionStorage.getItem("places-ill-go:restored")) {
        sessionStorage.removeItem("places-ill-go:restored");
        tell("Backup restored.");
        byId("backup-status").scrollIntoView({ block: "center" });
      }
    } catch { /* no session storage */ }
  }

  /* ---------- Good right now ---------- */

  const currentNotices = () => notices.filter((n) => n.until >= localToday() && !(n.from > localToday()));

  function noticeBox({ title, text, link: [name, url] }) {
    return el("div", { className: "notice", role: "note" }, el("strong", { textContent: title }),
      el("p", {}, `${text} `, el("a", { href: url, textContent: name })));
  }

  // On a phone the front page shows each warning's title, and a tap opens the rest.
  function foldedNotice({ title, text, link: [name, url] }) {
    return el("details", { className: "notice", open: !phone.matches }, el("summary", { textContent: title }),
      el("p", {}, `${text} `, el("a", { href: url, textContent: name })));
  }

  // Outside Victoria, each place says which months it's good in and why: `good: [[months], text]`, once or more.
  const inSeason = (month) => trips.flatMap((t) => (t.good ?? []).filter(([when]) => when.includes(month)).map(([when, text]) => [t.id, text, when.length]))
    // The shortest seasons first, then the ones with a photo to match, then the best known.
    .sort((a, b) => a[2] - b[2] || !madeFor(a[0], month) - !madeFor(b[0], month) || popular.includes(b[0]) - popular.includes(a[0])).slice(0, 5);

  // A photo that shows what the month is good for: one made for the season, the guide's second photo, or its main one.
  // Each seasonal photo shows once in a row.
  const madeFor = (id, month) => Object.entries(window.SEASON_PHOTOS).find(([, photo]) => photo.places[id]?.includes(month));
  function seasonPhoto(id, month, used) {
    const made = madeFor(id, month);
    if (made && !used.has(`photos/season/${made[0]}.jpg`)) return [`photos/season/${made[0]}.jpg`, made[1]];
    return [`photos/small/${id}${window.SECOND_PHOTO_MONTHS[id]?.includes(month) ? "-2" : ""}.jpg`];
  }

  function drawSeason() {
    const thisMonth = Number(localToday().slice(5, 7));
    const select = document.getElementById("season-month"), list = document.getElementById("season-picks");
    const monthName = (m) => new Intl.DateTimeFormat("en-AU", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m - 1, 1)));
    // Starts at this month and runs through the year ahead.
    select.append(...Array.from({ length: 12 }, (_, i) => (thisMonth - 1 + i) % 12 + 1).map((m) => el("option", { value: m, textContent: monthName(m) })));
    // In a month's last days, people are planning the next one.
    const nextMonth = thisMonth % 12 + 1, nextStarts = `${Number(localToday().slice(0, 4)) + (thisMonth === 12)}-${String(nextMonth).padStart(2, "0")}-01`;
    if (Number(localToday().slice(8)) > 28) select.value = nextMonth;
    // Victoria's and New South Wales's pages are the front doors, so they start with everywhere. The others start with their own places.
    const where = document.getElementById("season-where");
    where.append(el("option", { value: "all", textContent: "around Australia, Bali and Japan" }), el("option", { value: "here", textContent: `in ${STATE.name}` }));
    where.value = STATE.isFront ? "all" : "here";
    const credits = document.getElementById("season-credits");
    const everywhere = (month) => window.BEST_MONTHS[month].map(([state, id, name, text]) => ({ state, id, name, text, small: window.STATES[state].name }));
    const here = (month) => {
      const from = { [thisMonth]: localToday(), [nextMonth]: nextStarts }[month];
      const dated = from ? season.picks.filter((p) => p.until >= from) : [];
      const usual = (months?.[month] ?? inSeason(month)).filter(([id]) => !dated.some((p) => p.id === id)).map(([id, text]) => ({ id, text }));
      return [...dated, ...usual].map(({ id, name, text }) => ({ state: STATE.id, id, name: name ?? tripById.get(id).name, text, small: name && numbered(tripById.get(id)) }));
    };
    const draw = () => {
      const month = Number(select.value), used = new Map();
      list.replaceChildren(...(where.value === "all" ? everywhere : here)(month).map(({ state, id, name, text, small }) => {
        const trip = state === STATE.id ? tripById.get(id) : null;
        const [src, photo] = seasonPhoto(id, month, used);
        if (photo) used.set(src, photo);
        const img = el("img", { className: "photo", alt: "", loading: "lazy", src });
        img.style.objectPosition = photo ? photo.focus ?? "" : trip?.photo?.focus ?? "";
        img.addEventListener("error", () => img.replaceWith(...(trip ? drawingOf(trip, "photo") : [])));
        const face = trip && (!trip.photo || trip.photo.rendered) && !photo ? drawingOf(trip, "photo") : [img];
        const open = el(trip ? "button" : "a", { className: "season-card", ...(trip ? { type: "button" } : { href: `./?state=${state}#${id}` }) }, ...face,
          el("strong", { textContent: name }), el("span", { textContent: text }), ...(small ? [el("small", { textContent: small })] : []));
        if (trip) open.addEventListener("click", () => openPlace(id));
        return el("li", {}, open);
      }));
      // Other photos are credited in their own guides.
      credits.replaceChildren(...[...used.values()].flatMap((photo, i) => [i ? ". " : "Photos: ", ...creditLine(photo, photo.alt).childNodes]));
      list.scrollLeft = 0;
    };
    select.addEventListener("change", draw);
    where.addEventListener("change", draw);
    draw();
    document.getElementById("season").hidden = false;
  }

  /* ---------- What's on ---------- */

  const NEAR_EVENT = 250; // kilometres from the start
  const FIRST_EVENTS = 5;

  // "Thu 31 Dec", "Fri 8 to Sun 10 Jan", or "Until Sun 3 Jan" once it has started.
  function eventDates({ from, until }) {
    const day = (date, month = true) => new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", ...(month && { month: "short" }), timeZone: "UTC" })
      .format(new Date(`${date}T12:00Z`)).replaceAll(",", "");
    if (!until) return day(from);
    if (from < localToday()) return `Until ${day(until)}`;
    return `${day(from, from.slice(0, 7) !== until.slice(0, 7))} to ${day(until)}`;
  }

  function eventRow(event) {
    const { name, where, text, link, guide: [state, id], km } = event;
    const guideName = state === STATE.id ? tripById.get(id)?.name : null;
    const open = guideName
      ? el("button", { type: "button", textContent: `Guide: ${guideName}` })
      : el("a", { href: `${state === "vic" ? "./" : `./?state=${state}`}#${id}`, textContent: "Guide to the area" });
    if (guideName) open.addEventListener("click", () => openPlace(id));
    return el("li", {}, el("p", { className: "event-dates", textContent: eventDates(event) }),
      el("div", {}, el("strong", { textContent: name }), el("p", { className: "event-where", textContent: `${where}, ${window.STATES[state].short}. ${km < 10 ? `Close to ${START.name}` : `About ${formatKm(km)} away`}` }),
        el("p", { textContent: text }), el("p", { className: "event-links" }, el("a", { href: link, textContent: "Dates and details" }), open)));
  }

  function drawEvents() {
    if (ABROAD) return;
    const today = localToday(), starts = (e) => e.from < today ? today : e.from;
    const coming = (window.EVENTS ?? []).filter((e) => (e.until ?? e.from) >= today).map((e) => ({ ...e, km: kmFromStart(e) }));
    if (!coming.length) return;
    const near = coming.filter((e) => e.km <= NEAR_EVENT).sort((a, b) => starts(a).localeCompare(starts(b)) || a.km - b.km);
    const far = coming.filter((e) => e.km > NEAR_EVENT).sort((a, b) => a.km - b.km);
    const title = document.getElementById("events-title"), list = document.getElementById("events-list"), all = document.getElementById("events-all");
    title.textContent = near.length ? `What's on near ${START.name}` : `What's on, closest to ${START.name} first`;
    const listOf = (events) => el("ul", {}, ...events.map(eventRow));
    let open = false;
    // The short list takes two from any one day, so New Year's Eve doesn't fill it.
    const first = (near.length ? near : far).filter((e, i, from) => from.slice(0, i).filter((o) => starts(o) === starts(e)).length < 2).slice(0, FIRST_EVENTS);
    const draw = () => {
      list.replaceChildren(...(open ? [...(near.length ? [listOf(near), ...(far.length ? [el("h4", { textContent: "Further away, closest first" })] : [])] : []), ...(far.length ? [listOf(far)] : [])] : [listOf(first)]));
      all.textContent = open ? "Show fewer" : `Show all ${coming.length} across Australia`;
      all.setAttribute("aria-expanded", open);
      all.hidden = coming.length <= first.length;
    };
    all.addEventListener("click", () => {
      open = !open;
      draw();
      if (!open) title.scrollIntoView({ block: "center" });
    });
    draw();
    document.getElementById("events").hidden = false;
  }

  /* ---------- Long weekends and school holidays ---------- */

  const FIRST_BREAKS = 3;
  const WEEKEND_DRIVE = 300; // minutes, for a long weekend
  const BREAK_PLACES = 3;

  function drawBreaks() {
    if (ABROAD) return;
    const byId = (id) => document.getElementById(id);
    const { longWeekends, school, checked: breaksChecked } = window.BREAKS;
    const select = byId("breaks-state"), list = byId("breaks-list"), all = byId("breaks-all");
    select.append(...Object.keys(school).map((id) => el("option", { value: id, textContent: window.STATES[id].name })));
    select.value = START.state;
    const daysIn = (from, until) => Math.round((Date.parse(until) - Date.parse(from)) / 864e5) + 1;
    const monthOf = (date) => Number(date.slice(5, 7));

    // For a long weekend: places good that month within a drive of the start, the ones worth a night first.
    // The same few would win every time, so ones already suggested wait their turn.
    function nearby(month, used, occasion) {
      const good = new Map([...(months?.[month] ?? []), ...trips.flatMap((t) => (t.good ?? []).filter(([when]) => when.includes(month)).map(([, text]) => [t.id, text]))]
        .filter(([, text]) => ["Easter", "Anzac Day"].every((day) => day === occasion || !text.includes(day))));
      const inReach = [
        ...trips.filter((t) => !t.flyTo && t.fromStart <= WEEKEND_DRIVE && !t.offSeason?.months.includes(month)),
        ...START.over.filter((p) => p.minutes <= WEEKEND_DRIVE).map((p) => ({ ...p, fromStart: p.minutes, isAway: p.minutes > DAY_TRIP_LIMIT, isOver: true })),
      ];
      const score = (t) => 4 * good.has(t.id) + 6 * t.isAway + popular.includes(t.id) - 7 * used.has(t.id);
      return inReach.sort((a, b) => score(b) - score(a) || a.fromStart - b.fromStart).slice(0, BREAK_PLACES)
        .map((t) => t.isOver
          ? { state: t.state, id: t.id, name: t.name, small: `${formatDrive(t.minutes)} drive`, text: `${t.area}, ${window.STATES[t.state].name}.` }
          : { state: STATE.id, id: t.id, name: t.name, small: driveWords(t), text: good.get(t.id) ?? t.summary });
    }
    // For school holidays there's time to go further.
    const further = (month) => window.BEST_MONTHS[month].slice(0, BREAK_PLACES)
      .map(([state, id, name, text]) => ({ state, id, name, small: window.STATES[state].name, text }));

    function row(item, used) {
      const places = item.isSchool ? further(item.month) : nearby(item.month, used, item.name);
      places.forEach(({ id }) => used.add(id));
      const link = ({ state, id, name, small }) => {
        const open = el(state === STATE.id ? "button" : "a", { textContent: `${name}, ${small}`, ...(state === STATE.id ? { type: "button" } : { href: `./?${state === "vic" ? "" : `state=${state}&`}${START.over.some((p) => p.id === id) ? `start=${START.id}` : ""}#${id}` }) });
        if (state === STATE.id) open.addEventListener("click", () => openPlace(id));
        return open;
      };
      const useDates = el("button", { type: "button", textContent: "Plan a trip for these dates" });
      const leave = item.from < localToday() ? localToday() : item.from;
      useDates.addEventListener("click", () => {
        savePlan({ date: leave });
        goTo("planner");
        if (!plan.stops.length) toast(`Your trip leaves ${eventDates({ from: leave })}. Pick a ready-made trip, or add places.`);
      });
      return el("li", {}, el("p", { className: "event-dates", textContent: eventDates(item) }),
        el("div", {}, el("strong", { textContent: item.name }), el("p", { className: "event-where", textContent: item.size }),
          ...(item.note ? [el("p", { textContent: item.note })] : []),
          el("ul", { className: "break-places" }, ...places.map((place) => el("li", {}, link(place), el("span", { textContent: place.text })))),
          el("p", { className: "event-links" }, useDates)));
    }

    let open = false;
    const draw = () => {
      const state = select.value, today = localToday();
      const items = [
        ...longWeekends.filter((b) => b.states.includes(state)).map((b) => ({ ...b, name: b.name[state] ?? b.name, size: `${daysIn(b.from, b.until)} days${b.bridge ? ", with one day of leave" : " off"}`, month: monthOf(b.from) })),
        ...school[state].map(([season, from, until]) => {
          // Suggest for the month that most of what's left falls in.
          const left = from < today ? today : from;
          const middle = new Date((Date.parse(left) + Date.parse(until)) / 2).toISOString();
          return { name: `${season} school holidays`, from, until, size: `${daysIn(left, until)} days${from < today ? " left" : ""}`, month: monthOf(middle), isSchool: true };
        }),
      ].filter((b) => b.until >= today).sort((a, b) => a.from.localeCompare(b.from) || a.until.localeCompare(b.until));
      const used = new Set();
      list.replaceChildren(el("ul", {}, ...(open ? items : items.slice(0, FIRST_BREAKS)).map((b) => row(b, used))));
      all.textContent = open ? "Show fewer" : `Show all ${items.length} until the end of 2027`;
      all.setAttribute("aria-expanded", open);
      all.hidden = items.length <= FIRST_BREAKS;
      byId("breaks-note").textContent = `${state === "vic" ? "Victoria also gets the Friday before the AFL Grand Final, once its date is set. " : ""}School dates are for government schools, so check with yours before you book. Checked ${breaksChecked}. Weekend ideas are within five hours of ${START.name}.`;
    };
    select.addEventListener("change", draw);
    all.addEventListener("click", () => {
      open = !open;
      draw();
      if (!open) byId("breaks").scrollIntoView();
    });
    draw();
    byId("breaks").hidden = false;
  }

  /* ---------- One page to print ---------- */

  // The page is drawn just before printing, from the open guide or the trip plan, so Ctrl+P works as well as the buttons.
  let printPlan = false;

  function printButton(onClick) {
    const button = el("button", { type: "button", textContent: "Print or save as PDF" });
    button.addEventListener("click", onClick);
    return button;
  }

  const sheetPart = (title, ...content) => el("section", {}, el("h2", { textContent: title }), ...content);
  const sheetList = (rows) => el("ul", {}, ...rows.map(([name, text]) => el("li", {}, el("strong", { textContent: `${name}:` }), ` ${text}`)));
  const sheetWarnings = (place) => [...currentNotices().filter((n) => n.places?.includes(place.id)).map((n) => n.text), offSeasonNow(place) && place.offSeason.why, place.headsUp].filter(Boolean);

  function placeSheet(place) {
    const story = storyOf(place.id);
    const times = place.plan ? dayRows(place).map(([clock, text]) => [formatClock(clock), text]) : [];
    const facts = [["When", place.when], ["Eat", place.eat], ["Cost", place.cost], ["Parking", place.parking], ["Getting around", place.gettingAround], ["Dogs", place.dogs]].filter(([, text]) => text);
    return [
      el("h1", { textContent: place.name }),
      el("p", { className: "sheet-line", textContent: [place.number && `Trip ${place.number}`, place.area, place.number && (place.flyTo ? driveLabel(place) : `${driveWords(place)} from ${START.name}`)].filter(Boolean).join(", ") }),
      ...sheetWarnings(place).map((text) => el("p", { className: "sheet-warning", textContent: text })),
      el("div", { className: "sheet-columns" },
        story ? sheetPart("What to see, in order", el("ol", {}, ...story.stops.map(([name, text]) => el("li", {}, el("strong", { textContent: `${name}:` }), ` ${text}`)))) : sheetPart("What to see", sheetList(place.things)),
        ...(times.length ? [sheetPart("The day", sheetList(times))] : []),
        ...(place.weekend ? [sheetPart(place.plan ? "If you stay longer" : "Day by day", sheetList(place.weekend))] : []),
        ...(place.walks ? [sheetPart("Walks", sheetList(place.walks))] : []),
        sheetPart("Good to know", sheetList(facts), ...(story ? [el("ul", {}, ...story.tips.map((textContent) => el("li", { textContent })))] : []))),
      sheetFooter([place], Boolean(place.number)),
    ];
  }

  function planSheet() {
    const days = planDays(), stops = plan.stops.map((s) => tripById.get(s.id));
    return [
      el("h1", { textContent: "Trip plan" }),
      el("p", { className: "sheet-line", textContent: stops.map((t) => t.name).join(", ") }),
      el("div", { className: "sheet-columns" },
        ...days.map((day) => sheetPart(dayTitle(day), sheetList([
          [formatClock(day.leave), `Leave ${day.from ? tripById.get(day.from).name : startOf(tripById.get(day.legs[0].id)).name}`],
          ...day.legs.map((leg) => [formatClock(leg.arrive), `${tripById.get(leg.id).name}, ${formatDrive(leg.stay)}`]),
          [formatClock(day.end), day.home ? backTo(tripById.get(day.legs.at(-1)?.id ?? day.from)) : `Stay the night near ${tripById.get(day.legs.at(-1)?.id ?? day.from).name}`]]))),
        ...stops.map((t) => sheetPart(t.name, sheetList([["Eat", t.eat], ["Parking", t.parking], ["Heads up", sheetWarnings(t).join(" ")]].filter(([, text]) => text))))),
      sheetFooter(stops, true),
    ];
  }

  function sheetFooter(list, local) {
    const goingTo = list.filter((p) => p.directionsTo).map((p) => `${list.length > 1 ? `${p.name}: ` : ""}${p.directionsTo}`);
    return el("footer", {},
      ...(goingTo.length ? [el("p", { textContent: `${ABROAD ? "Go" : "Drive"} to ${goingTo.join("; ")}.` })] : []),
      el("p", { textContent: `${local ? `${STATE.emergency ?? `Emergency 000. ${STATE.hotline}`} ` : ""}${ABROAD ? "Travel" : "Drive"} times are estimates. Details checked ${checked}, so confirm hours and closures before you leave.` }));
  }

  function fillSheet() {
    const open = document.getElementById("reader").open && places.get(location.hash.slice(1));
    const sheet = document.getElementById("sheet");
    sheet.replaceChildren(...(printPlan && plan.stops.length ? planSheet() : open ? placeSheet(open) : []));
    document.body.classList.toggle("has-sheet", sheet.childElementCount > 0);
    printPlan = false;
  }
  addEventListener("beforeprint", fillSheet);
  document.getElementById("plan-print").addEventListener("click", () => { printPlan = true; print(); });

  /* ---------- Forecast ---------- */

  const GOOD_MATCH = 55;
  let forecast; // one entry a day, once it loads
  let weatherDay = 0;

  const forecastFor = (trip) => forecast?.[weatherDay].byTrip[trip.id];
  const dayName = (i, options = { weekday: "long", day: "numeric", month: "long" }) =>
    new Intl.DateTimeFormat("en-AU", { ...options, timeZone: "UTC" }).format(new Date(`${forecast[i].date}T12:00Z`));
  const shortDay = (i) => dayName(i, { weekday: "short" });

  function weatherLine(trip, withDay = true) {
    const line = el("p", { className: "weather" });
    line.dataset.day = withDay ? "yes" : "";
    line.dataset.weather = trip.id;
    return line;
  }

  async function setUpForecast() {
    const byId = (id) => document.getElementById(id);
    try {
      forecast = await window.WEATHER.load(trips);
    } catch {
      noForecast = true;
      drawForecast();
      return;
    }
    // From mid-afternoon, most people are planning the next day.
    const hour = Number(new Intl.DateTimeFormat("en-AU", { hour: "numeric", hourCycle: "h23", timeZone: STATE.timeZone }).format(new Date()));
    weatherDay = hour >= 15 && forecast.length > 1 ? 1 : 0;
    const select = byId("weather-day");
    select.append(...forecast.map((_, i) => el("option", { value: i, textContent: dayName(i, { weekday: "short", day: "numeric", month: "short" }) + (["  (today)", "  (tomorrow)"][i] ?? "") })));
    select.prepend(el("option", { value: "any", textContent: "Any day, not sure yet" }));
    select.value = wish.anyDay ? "any" : weatherDay;
    select.addEventListener("change", () => {
      wish.anyDay = select.value === "any";
      if (!wish.anyDay) weatherDay = Number(select.value);
      wish.page = 0;
      drawForecast();
    });
    byId("day-choice").hidden = false;
    drawForecast();
    if (plan.date) drawPlan();
  }

  const TIMES = [["Half a day", (t) => dayMinutes(t) <= 300], ["A full day", (t) => !isWeekend(t)], ["A night or more", isWeekend]];
  const MOODS = [["Anything", []], ["An easy wander", ["easy"]], ["A big walk", ["walk"]], ["Somewhere cool", ["hot"]], ["The coast", ["coast"]], ["Waterfalls", ["falls"]],
    ["Animals", ["animals"]], ["Food and wine", ["food"]], ["History and art", ["history", "art"]], ["A day with the dog", ["dogs"]]].filter(([, tags]) => !tags.length || trips.some((t) => tags.some((tag) => t.tags.includes(tag))));
  const PICKS = 3;
  const wish = { time: TIMES[1][1], mood: MOODS[0][1], page: 0, anyDay: ABROAD }; // few people fly out this week

  // What fits the time and mood. Places already visited drop out while there is somewhere new to go,
  // and places with a current warning drop out until it ends.
  function candidates() {
    const warned = currentNotices().flatMap((n) => n.places ?? []);
    const fits = trips.filter((t) => !warned.includes(t.id) && !offSeasonNow(t) && wish.time(t) && (!wish.mood.length || wish.mood.some((tag) => t.tags.includes(tag))));
    const fresh = fits.filter((t) => !visits[t.id]?.been);
    return { list: fresh.length ? fresh : fits, skipped: fresh.length ? fits.length - fresh.length : 0, allBeen: fits.length > 0 && !fresh.length };
  }

  // The warning for a forecast day, or for the second day of a weekend.
  function dangerOn(day) {
    const dates = [forecast[day], ...(wish.time === TIMES[2][1] && forecast[day + 1] ? [forecast[day + 1]] : [])].map((d) => d.date);
    return notices.find((n) => dates.includes(n.day));
  }

  function rankedFor(day) {
    const calm = dangerOn(day)?.calmRegions;
    const list = candidates().list.filter((t) => !calm || (calm.includes(t.region) && !t.tags.includes("walk") && !t.tags.includes("falls")));
    return list.map((trip) => {
      // A weekend needs its second day to be good too.
      const days = [forecast[day], ...(isWeekend(trip) && forecast[day + 1] ? [forecast[day + 1]] : [])].map((d) => d.byTrip[trip.id]);
      return { trip, points: Math.min(...days.map((f) => window.WEATHER.score(trip, f))), rough: days.some(window.WEATHER.isRough) };
    }).sort((a, b) => a.rough - b.rough || b.points - a.points);
  }
  const isGood = ({ points, rough }) => points >= GOOD_MATCH && !rough;

  // Shows three at a time, starting again after the last.
  function drawPicks(pool) {
    const pages = Math.max(1, Math.ceil(pool.length / PICKS));
    const start = (wish.page % pages) * PICKS;
    const picks = pool.slice(start, start + PICKS);
    document.getElementById("picks").replaceChildren(...picks.map((trip) => {
      const shut = forecast && !wish.anyDay && !isWeekend(trip) ? shutNote(trip, forecast[weatherDay].date) : "";
      return el("li", {}, photoButton(trip, trip.summary,
        el("span", { className: "pick-facts", textContent: `${forecast && !wish.anyDay ? `${window.WEATHER.describe(forecastFor(trip))}. ` : ""}${driveWords(trip)}, ${lengthOf(trip)}.` }),
        ...(shut ? [el("span", { className: "pick-shut", textContent: shut })] : [])));
    }));
    document.getElementById("more-picks").hidden = pages < 2;
    return picks;
  }

  // For a trip further ahead: the best known places that fit, then the rest.
  function drawAnyDay() {
    const { list } = candidates(), rank = (t) => popular.includes(t.id) ? popular.indexOf(t.id) : popular.length + luck(t.id);
    drawPicks([...list].sort((a, b) => rank(a) - rank(b)));
    const note = document.getElementById("weather-note");
    note.classList.remove("is-rough");
    note.textContent = list.length ? `Best known places first.${forecast ? " Choose a day this week to match them to the forecast." : ""}` : `Nothing within reach of ${START.name} fits both of those. Try another mood, or more time.`;
  }

  // For when there is no forecast to rank by: the same suggestions all day, different ones tomorrow.
  function drawWithoutForecast() {
    drawPicks([...candidates().list].sort((a, b) => luck(a.id) - luck(b.id)));
    document.getElementById("weather-note").textContent = "The forecast isn't loading right now, so these don't allow for the weather.";
  }

  function setUpPicker() {
    const byId = (id) => document.getElementById(id);
    for (const [key, choices, start] of [["time", TIMES, 1], ["mood", MOODS, 0]]) {
      byId(`pick-${key}`).append(...choices.map(([label, value], i) => {
        const input = el("input", { type: "radio", name: `pick-${key}`, checked: i === start });
        input.addEventListener("change", () => { wish[key] = value; wish.page = 0; drawForecast(); });
        return el("label", {}, input, label);
      }));
    }
    byId("more-picks").addEventListener("click", () => { wish.page++; drawForecast(); });
  }

  let noForecast = false;

  function drawWeatherLines() {
    if (!forecast) return;
    const { describe, isRough } = window.WEATHER;
    for (const line of document.querySelectorAll("[data-weather]")) {
      const f = forecast[weatherDay].byTrip[line.dataset.weather];
      line.textContent = `${line.dataset.day ? `${shortDay(weatherDay)}: ` : ""}${describe(f)}`;
      line.classList.toggle("is-rough", isRough(f));
    }
  }

  function drawForecast() {
    if (wish.anyDay) {
      drawWeatherLines();
      return drawAnyDay();
    }
    if (noForecast) return drawWithoutForecast();
    if (!forecast) return;
    const byId = (id) => document.getElementById(id);
    drawWeatherLines();

    const ranked = rankedFor(weatherDay);
    const best = ranked.filter(isGood);
    const unsettled = ABROAD && !best.length && ranked.length > 0; // most days in the wet season or the snow
    const good = unsettled ? ranked : best;
    const picks = drawPicks(good.map((r) => r.trip));
    const { savedAt } = window.WEATHER;
    byId("forecast-age").hidden = !savedAt;
    if (savedAt) byId("forecast-age").textContent = `This forecast was saved on ${new Intl.DateTimeFormat("en-AU", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(savedAt)}, so check again when you have reception.`;
    const mostlyRough = ranked.filter((r) => r.rough).length > ranked.length / 2;
    const day = dayName(weatherDay);
    const note = byId("weather-note");
    note.classList.toggle("is-rough", mostlyRough);
    const danger = dangerOn(weatherDay);
    if (danger) note.classList.add("is-rough");
    if (danger && picks.length) note.textContent = `${danger.title}. ${picks.length > 1 ? "These are" : "This one is"} in town or by the bay, but check the links below before you leave.`;
    else if (danger) note.textContent = `${danger.title}. It's a day to stay close to home or pick another date.`;
    else if (!ranked.length) note.textContent = `Nothing within reach of ${START.name} fits both of those. Try another mood, or more time.`;
    else if (unsettled) note.textContent = `${day} looks wet, stormy or cold in most places, so start with these and keep an indoor plan. Showers here often pass quickly.`;
    else if (picks.length && mostlyRough) note.textContent = `${day} looks hot and windy, or stormy, in most places, and parks can close. ${picks.length > 1 ? "These look" : "This one looks"} calmer, but check the links below first.`;
    else if (picks.length) note.textContent = `${picks.length > 1 ? "These suit" : "This one suits"} the forecast for ${day}.`;
    else {
      const days = forecast.map((_, i) => ({ i, ...rankedFor(i)[0] })).filter(isGood);
      const better = days.sort((a, b) => b.points - a.points)[0];
      note.textContent = `Nothing like that suits the forecast for ${day}.${mostlyRough ? " It looks hot and windy, or stormy, and parks can close." : ""}`;
      if (better) {
        const go = el("button", { type: "button", textContent: `See ${dayName(better.i, { weekday: "long" })} instead` });
        go.addEventListener("click", () => {
          weatherDay = better.i;
          wish.page = 0;
          byId("weather-day").value = weatherDay;
          drawForecast();
        });
        note.append(" ", go);
      }
    }
    const { skipped, allBeen } = candidates();
    if (skipped) note.append(` Leaves out ${plural(skipped, "place")} you've been to.`);
    if (allBeen) note.append(" You've been to all of these.");
  }

  let lastShowing;

  function applyFilters() {
    const shown = new Set(trips.filter((t) => matches(t)).map((t) => t.id));
    const byId = (id) => document.getElementById(id);
    for (const trip of trips) byId(trip.id).hidden = !shown.has(trip.id);
    drawFound(shown);
    const total = trips.filter(inReach).length, reach = reachApplies() ? filter.reach : "all";
    byId("chooser-title").textContent = { day: `${plural(total, "day trip")} from ${START.name}`, weekend: `${plural(total, "weekend trip")} from ${START.name}`, all: `All ${total} places` }[reach];
    for (const button of document.querySelectorAll("[data-reach]")) button.ariaPressed = String(button.dataset.reach === reach);
    for (const band of document.querySelectorAll("#day-list .band:not(#found)")) {
      band.hidden = !band.querySelector(".place:not([hidden])");
    }
    drawForecast();
    // Only move the map when a different set of trips is showing.
    const showing = [...shown].join();
    if (showing !== lastShowing) {
      placePins();
      if (lastShowing !== undefined) fitShown();
      lastShowing = showing;
    }
    drawButtons();
    for (const button of document.querySelectorAll("[data-type]")) {
      const { type } = button.dataset;
      button.ariaPressed = String(filter.types.has(type));
      // Grey out kinds that would leave nothing to show.
      button.disabled = !filter.types.has(type) && !trips.some((t) => matches(t, new Set([...filter.types, type])));
    }
    byId("saved-only").textContent = `Saved (${saved.size})`;
    byId("saved-only").ariaPressed = String(filter.savedOnly);
    byId("share").hidden = byId("plan-saved").hidden = !saved.size;
    byId("compare").hidden = savedPlaces().length < 2;
    if (byId("home-saved")) {
      byId("home-saved").hidden = !saved.size;
      byId("home-saved").firstChild.textContent = `Saved (${saved.size})`;
    }
    byId("compare-shared").hidden = filter.shared?.size < 2;
    const elsewhere = drawElsewhere(shown);
    const onOtherPages = drawOtherPages(shown);
    byId("empty").hidden = shown.size > 0 || elsewhere || onOtherPages;
    byId("empty").textContent = filter.savedOnly && !saved.size ? "Nothing saved yet. Tap the heart on a place, beach, walk or ride to keep it here." : "No trips match. Try a different word, or clear the filters to see them all.";
    byId("chooser").classList.toggle("is-narrowed", shown.size < total);
    byId("chooser").classList.toggle("is-saved", filter.savedOnly);
    byId("filters-done").textContent = shown.size ? `Show ${plural(shown.size, "place")}` : "No places match";
    byId("map-show-all").hidden = shown.size === trips.length;
    byId("map-show-all").textContent = `Showing ${shown.size} of ${trips.length}. Show them all`;
    byId("day-list").classList.toggle("is-narrowed", shown.size < total);
    byId("shared-note").hidden = !filter.shared;
    byId("clear").hidden = !(filter.types.size || filter.savedOnly || filter.words.length || filter.region || filter.been !== BEEN_CHOICES[0][1] || filter.drive !== DRIVE_CHOICES[0][1] || filter.maxDay !== Infinity);
    const narrowed = filter.types.size + Boolean(filter.region) + (filter.been !== BEEN_CHOICES[0][1]) + (filter.drive !== DRIVE_CHOICES[0][1]) + (filter.maxDay !== Infinity);
    byId("filter-toggle").textContent = narrowed ? `Filters (${narrowed})` : "Filters";
    byId("send-list").hidden = !shown.size;
    byId("send-list").textContent = shown.size === 1 ? "Send this place" : `Send ${shown.size === trips.length ? "all" : "these"} ${shown.size} as a list`;
    byId("status").textContent = shown.size === total || (filter.savedOnly && !filter.words.length && !shown.size) ? "" : elsewhere || onOtherPages ? shown.size ? `${shown.size} in ${theState(STATE)}, more elsewhere` : `Not in ${theState(STATE)}, but found elsewhere` : `Showing ${shown.size} of ${total}`;
  }

  // A search lists its best matches first, so cards move out of their distance groups and back again afterwards.
  const homeBands = new Map(); // trip id to its card's band
  function drawFound(shown) {
    const box = document.getElementById("found"), searching = filter.words.length > 0;
    const card = (trip) => document.getElementById(trip.id);
    if (!searching && box.hidden) return;
    for (const trip of trips) card(trip).querySelector(".why").textContent = searching && shown.has(trip.id) ? whyFound(trip) : "";
    if (searching) {
      const best = trips.filter((t) => shown.has(t.id)).map((t) => [t, searchPoints(t)]).sort((a, b) => b[1] - a[1]);
      for (const trip of trips) if (!shown.has(trip.id)) putBack(trip);
      box.append(...best.map(([t]) => card(t)));
    } else bestKnownFirst.forEach(putBack);
    box.hidden = !searching;
  }
  function putBack(trip) {
    const card = document.getElementById(trip.id), band = homeBands.get(trip.id);
    if (card.parentNode === band) return;
    const after = [...band.querySelectorAll(".place")].find((other) => bestKnownFirst.indexOf(tripById.get(other.id)) > bestKnownFirst.indexOf(trip));
    band.insertBefore(card, after ?? band.querySelector(".band-more"));
  }

  // Each distance group starts with its first few places, so the page isn't endless. Any filter shows every match.
  const BAND_START = 6;

  function drawBand(title, cards) {
    const band = el("div", { className: "band is-short" }, el("p", { className: "band-title", textContent: title }), ...cards);
    cards.slice(BAND_START).forEach((card) => card.classList.add("is-extra"));
    if (cards.length > BAND_START) {
      const more = el("button", { type: "button", className: "band-more", textContent: `Show ${cards.length - BAND_START} more` });
      more.addEventListener("click", () => {
        band.classList.remove("is-short");
        more.remove();
        cards[BAND_START].querySelector("a").focus({ preventScroll: true });
      });
      band.append(more);
    }
    return band;
  }

  function clearFilters() {
    filter.reach = "all";
    filter.types.clear();
    filter.savedOnly = false;
    filter.words = [];
    filter.region = document.getElementById("region-filter").value = "";
    filter.been = BEEN_CHOICES[0][1];
    filter.drive = DRIVE_CHOICES[0][1];
    filter.maxDay = Infinity;
    filter.shared = null;
    document.getElementById("search").value = "";
    for (const id of ["drive-filter", "day-filter", "been-filter"]) document.getElementById(id).querySelector("input").checked = true;
  }

  function setUpFilters() {
    const byId = (id) => document.getElementById(id);
    for (const [name, key, choices] of [["drive", "drive", DRIVE_CHOICES], ["day", "maxDay", DAY_CHOICES], ["been", "been", BEEN_CHOICES]]) {
      choices.forEach(([label, limit], i) => {
        const input = el("input", { type: "radio", name, checked: i === 0 });
        input.addEventListener("change", () => {
          filter[key] = limit;
          if (key === "drive") filter.reach = "all"; // a distance says more than "day trips"
          applyFilters();
        });
        byId(`${name}-filter`).append(el("label", {}, input, label));
      });
    }
    for (const [type, label] of Object.entries(tripTypes)) {
      const button = el("button", { type: "button", textContent: label });
      button.dataset.type = type;
      button.addEventListener("click", () => {
        if (!filter.types.delete(type)) filter.types.add(type);
        applyFilters();
      });
      byId("type-filter").append(button);
    }
    let typing;
    byId("search").addEventListener("input", (e) => {
      clearTimeout(typing);
      typing = setTimeout(() => {
        search();
      }, 250);
    });
    byId("search").addEventListener("focus", loadEverywhere, { once: true });
    suggest(byId("anywhere"), { all: searchFor, idle: idleSuggestions });
    byId("cover-search").addEventListener("submit", (e) => {
      e.preventDefault();
      byId("anywhere").blur(); // puts the phone keyboard away
      if (byId("anywhere").value.trim()) searchFor(byId("anywhere").value);
    });
    for (const name of ["elsewhere", "other-pages"]) byId(`${name}-more`).addEventListener("click", () => {
      const items = [...byId(`${name}-list`).children];
      items.forEach((item) => { item.hidden = false; });
      byId(`${name}-more`).hidden = true;
      items[ELSEWHERE_SHOWN].querySelector("a").focus({ preventScroll: true });
    });
    const left = sessionStorage.getItem(keyFor("search"));
    sessionStorage.removeItem(keyFor("search"));
    if (left && performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
      byId("search").value = left;
      search();
    }
    byId("search").addEventListener("keydown", (e) => {
      if (e.key === "Enter") e.target.blur(); // puts the phone keyboard away
    });
    const showFilters = (open) => {
      byId("filters").classList.toggle("is-open", open);
      byId("filter-toggle").ariaExpanded = String(open);
    };
    byId("filter-toggle").addEventListener("click", () => {
      // Search and Filters stay on screen, so the filters can open from far down the list.
      const open = !byId("filters").classList.contains("is-open") || scrollY > byId("filters").offsetHeight;
      showFilters(open);
      if (open) scrollTo({ top: 0, behavior: "instant" });
    });
    byId("filters-done").addEventListener("click", () => {
      showFilters(false);
      scrollTo({ top: 0, behavior: "instant" });
      byId("filter-toggle").focus({ preventScroll: true });
    });
    byId("map-show-all").addEventListener("click", () => { clearFilters(); applyFilters(); });
    byId("region-filter").addEventListener("change", (e) => { filter.region = e.target.value; applyFilters(); });
    byId("saved-only").addEventListener("click", () => { filter.savedOnly = !filter.savedOnly; applyFilters(); });
    byId("show-all").addEventListener("click", () => { filter.shared = null; applyFilters(); });
    byId("clear").addEventListener("click", () => {
      const { reach } = filter;
      clearFilters();
      filter.reach = reach;
      applyFilters();
    });
    for (const button of document.querySelectorAll("[data-reach]")) {
      button.hidden = button.dataset.reach !== "all" && !trips.some((t) => isWeekend(t) === (button.dataset.reach === "weekend"));
      button.addEventListener("click", () => {
        if (filter.words.length || filter.region || filter.savedOnly || filter.shared) clearFilters(); // those look through everything
        setReach(button.dataset.reach);
      });
    }
    byId("home-saved")?.firstElementChild.addEventListener("click", () => {
      clearFilters();
      filter.savedOnly = true;
      applyFilters();
      goTo("chooser");
    });
    byId("share").addEventListener("click", shareSaved);
    byId("send-list").addEventListener("click", sendList);
    byId("compare").addEventListener("click", () => compare(saved));
    byId("compare-shared").addEventListener("click", () => compare(filter.shared));
    byId("comparison-close").addEventListener("click", () => byId("comparison").close());
  }

  /* ---------- Side by side ---------- */

  async function compare(ids) {
    await loadDetails(); // the longer guides name the things to see
    const dialog = document.getElementById("comparison");
    const picks = trips.filter((t) => ids.has(t.id));
    const heading = (trip) => {
      const open = el("button", { type: "button", className: "primary", textContent: "See the plan" });
      open.addEventListener("click", () => { dialog.close(); openPlace(trip.id); });
      return el("th", { scope: "col" }, ...picture(trip, "compare-picture"),
        el("span", { className: "compare-name", textContent: numbered(trip) }), open);
    };
    const rows = [
      [`From ${START.name}`, driveLabel],
      ["How long", lengthOf],
      [`Back if you leave at ${formatClock(leaveAt)}`, (t) => isWeekend(t) ? "Stay the night" : formatClock(leaveAt + dayMinutes(t))],
      ...(forecast ? [[`Forecast for ${dayName(weatherDay)}`, (t) => window.WEATHER.describe(forecastFor(t))]] : []),
      ["Kind of day", (t) => t.tags.map((tag) => tripTypes[tag]).join(", ")],
      ["Things to do", (t) => (t.things ?? storyOf(t.id)?.stops ?? []).map(([name]) => name).join(", ")],
      ["Eat", (t) => t.eat],
      ["Cost", (t) => t.cost ?? "Not noted"],
      ["Parking", (t) => t.parking ?? "Not noted"],
      ["Dogs", (t) => t.dogs ?? "Not noted, so check first"],
      ["If it rains", (t) => t.wetDay ?? "Not noted"],
      ["Heads up", (t) => t.headsUp ?? "Nothing noted"],
    ];
    dialog.querySelector(".comparison-scroll").replaceChildren(el("table", {},
      el("thead", {}, el("tr", {}, el("td"), ...picks.map(heading))),
      el("tbody", {}, ...rows.map(([label, value]) => el("tr", {}, el("th", { scope: "row", textContent: label }),
        ...picks.map((t) => el("td", { textContent: value(t) })))))));
    dialog.showModal();
  }

  const listText = (list) => [`Times are from ${START.name}.`, ...list.map((t) => `${numbered(t)} (${driveLabel(t)}): ${t.summary}`)].join("\n");

  async function shareSaved() {
    const picks = savedPlaces(), more = savedOutdoors().map((t) => `${t.name}, ${t.area}: ${new URL(t.href, location.href).href}`);
    const url = `${PAGE_URL}${PAGE_JOIN}trips=${picks.map((t) => t.id).join(",")}&start=${START.id}`;
    await sendOut("Trip shortlist", [...(picks.length ? [listText(picks)] : []), ...more].join("\n"), url, (text) => { document.getElementById("status").textContent = text; }, "Shortlist copied. Paste it into a message.");
  }

  // The places showing now as plain numbered text, for someone to answer with a number.
  async function sendList() {
    const shown = shownTrips();
    const url = `${PAGE_URL}${PAGE_JOIN}${shown.length > 30 ? "" : `trips=${shown.map((t) => t.id).join(",")}&`}start=${START.id}`;
    await sendOut("Pick a number", listText(shown), url, (text) => { document.getElementById("status").textContent = text; }, "List copied. Paste it into a message.");
  }

  // The phone's share sheet where there is one, otherwise the clipboard.
  async function sendOut(title, body, url, tell, copied) {
    if (navigator.share) {
      try { return await navigator.share({ title, text: `${title}\n\n${body}`, url }); }
      catch (error) { if (error.name === "AbortError") return; } // closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(`${title}\n\n${body}\n\n${url}`);
      tell(copied);
    } catch {
      tell("This browser blocked copying. Open the site in your usual browser to share.");
    }
  }

  // Pointing at a place in the list or on the map lights up its pin and flight line.
  function linkHighlight(node, id) {
    for (const type of ["pointerenter", "focusin"]) node.addEventListener(type, () => highlight(id));
    for (const type of ["pointerleave", "focusout"]) node.addEventListener(type, () => highlight(null));
  }

  function highlight(id) {
    for (const node of document.querySelectorAll("[data-place]")) {
      node.classList.toggle("is-on", node.dataset.place === id);
    }
  }

  /* ---------- Maps ---------- */

  // Lines and land are SVG. Pins are HTML links on top, so labels stay readable at any size.
  function drawMap(box, { projection, land, lines, pins, homeLabel }) {
    const { width, height } = box.getBoundingClientRect();
    const path = geo.geoPath(projection);
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("aria-hidden", "true");

    const addPath = (shape, className, placeId) => {
      const node = document.createElementNS(SVG, "path");
      node.setAttribute("d", path(shape) ?? "");
      node.setAttribute("class", className);
      if (placeId) node.dataset.place = placeId;
      svg.append(node);
    };
    addPath(land, "land");
    for (const line of lines) addPath(line.shape, line.className, line.id);
    const at = (node, point) => {
      node.style.left = `${point[0]}px`;
      node.style.top = `${point[1]}px`;
      return node;
    };
    const links = pins.map((p) => {
      const link = el("a", { className: `pin label-${p.label ?? "right"}`, href: p.href ?? `#${p.id}` });
      link.append(el("span", { textContent: p.name }));
      link.dataset.place = p.id;
      linkHighlight(link, p.id);
      return at(link, projection(lonLat(p)));
    });
    const homePin = at(el("span", { className: `pin home label-${homeLabel}` },
      el("span", { textContent: START.city ?? START.name })), projection(lonLat(START)));

    box.replaceChildren(svg, homePin, ...links);
  }

  function drawWorld() {
    const box = document.getElementById("world-map");
    const { width, height } = box.getBoundingClientRect();
    if (!width) return; // on a phone screen that isn't showing
    // Centred on the Pacific side so Australia is in the middle and flight lines stay whole.
    const projection = geo.geoNaturalEarth1().rotate([-(START.lon + 5), 0]);
    // Frame the inhabited latitudes, leaving out most of Antarctica.
    const frame = { type: "MultiPoint", coordinates: [] };
    for (let lon = -180; lon < 180; lon += 10) frame.coordinates.push([lon, 74], [lon, 0], [lon, -52]);
    projection.fitExtent([[8, 8], [width - 8, height - 8]], frame);

    const sights = [...overseas, ...abroad.map(([id, { name, at: [lat, lon] }]) => ({ id, name, lat, lon, href: pageOf(id) }))];
    drawMap(box, {
      projection,
      land: window.WORLD,
      homeLabel: "left",
      pins: sights,
      lines: [
        { shape: geo.geoGraticule10(), className: "graticule" },
        ...sights.map((p) => ({
          shape: { type: "LineString", coordinates: [lonLat(START), lonLat(p)] },
          className: "flight",
          id: p.id,
        })),
      ],
    });
  }

  /* ---------- The state's map: drag, zoom, tap a pin ---------- */

  const latLng = (p) => [p.lat, p.lon];
  const tripBounds = (list) => L.latLngBounds(list.map(latLng));
  const FIT = { padding: [34, 34], maxZoom: 12 }, FIT_STATE = { padding: [16, 16] };
  let tripMap;
  const markers = new Map(); // trip id to its pin
  const leaders = new Map(); // trip id to the line back to its real spot

  function setUpTripMap() {
    const box = document.getElementById("local-map");
    tripMap = L.map(box, { zoomControl: false, scrollWheelZoom: false, minZoom: 5, maxZoom: 18, zoomSnap: 0.25 });
    // The wheel scrolls the page until someone starts using the map.
    tripMap.on("click focus popupopen dragstart", () => tripMap.scrollWheelZoom.enable());
    box.addEventListener("pointerleave", () => tripMap.scrollWheelZoom.disable());

    tripMap.attributionControl.setPrefix(false);

    // A plain outline sits underneath, so the pins still make sense when street tiles can't load.
    tripMap.createPane("outline").style.zIndex = 150;
    if (window.COAST) L.geoJSON(window.COAST, { pane: "outline", interactive: false, style: { stroke: false, fillColor: "#2a4460", fillOpacity: 1 } }).addTo(tripMap);
    // OpenStreetMap needs to see which site is asking, which a page opened from disk can't tell it.
    if (location.protocol !== "file:") {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(tripMap);
    }

    tripMap.createPane("state").style.zIndex = 250; // over the streets, under the pins
    L.polygon(window.OUTLINE.map((ring) => [ring.map(([lon, lat]) => [lat, lon])]), { pane: "state", interactive: false, color: "#0d1b2a", weight: 2, opacity: .55, fill: false }).addTo(tripMap);
    if (!window.COAST) L.polygon(window.OUTLINE.map((ring) => [ring.map(([lon, lat]) => [lat, lon])]), { pane: "outline", interactive: false, stroke: false, fillColor: "#2a4460", fillOpacity: 1 }).addTo(tripMap);

    trips.forEach((trip) => {
      const icon = L.divIcon({ className: "trip-pin", html: `${trip.number}<span class="pin-name">${trip.name}</span>`, iconSize: [28, 28] });
      const marker = L.marker(latLng(trip), { icon, title: numbered(trip), alt: numbered(trip), riseOnHover: true });
      marker.bindPopup(() => pinCard(trip), { minWidth: 230, maxWidth: 260, autoPanPadding: [12, 12] });
      marker.on("add", () => {
        marker.getElement().dataset.place = trip.id;
        marker.getElement().style.setProperty("--region", regions[trip.region].colour);
        linkHighlight(marker.getElement(), trip.id);
      });
      markers.set(trip.id, marker);
      leaders.set(trip.id, L.polyline([], { color: "#0d1b2a", weight: 1.5, interactive: false }));
    });

    const startPin = L.marker(latLng(START), { icon: L.divIcon({ className: "start-pin", html: `<span>${START.name}</span>`, iconSize: [18, 18] }), interactive: false, keyboard: false, zIndexOffset: 500 }).addTo(tripMap);
    // The name sits left of its pin, or right of it where the map's edge would cut it off.
    tripMap.on("moveend resize", () => {
      const pin = startPin.getElement(), { x } = tripMap.latLngToContainerPoint(latLng(START));
      pin?.classList.toggle("is-at-edge", x > 0 && x < pin.firstChild.offsetWidth + 20);
    });
    for (const [id, { short, label }] of Object.entries(regions)) {
      const icon = L.divIcon({ className: "region-label", html: `<span>${short}</span>`, iconSize: [0, 0] });
      regionLabels.set(id, L.marker(label, { icon, keyboard: false, zIndexOffset: -500 }).on("click", () => chooseRegion(id)));
    }
    setUpRegionButtons();
    setUpBigMap();
    if (!ABROAD) setUpToilets();
    // Controls stay at the bottom because pin cards open upwards.
    L.control.zoom({ position: "bottomright" }).addTo(tripMap);
    tripMap.setView(tripBounds(trips).getCenter(), 6);
    fitShown(false); // the whole state first
    tripMap.on("resize", () => { if (needsFit) fitShown(false); });
    tripMap.on("moveend resize", placePins);
  }

  const regionLabels = new Map(); // region id to its name on the map

  // Zooms to one region, or to the whole state.
  function zoomToRegion(id) {
    const inRegion = () => shownTrips().filter((t) => !id || t.region === id);
    if (!inRegion().length) { // the filters are hiding all of it
      clearFilters();
      applyFilters();
    }
    tripMap.closePopup();
    pressRegion(id);
    tripMap.fitBounds(tripBounds(inRegion()), { ...(id ? FIT : FIT_STATE), animate: !REDUCED_MOTION });
    placePins(); // even when the map didn't need to move
  }

  // With the list beside the map, choosing a region narrows both.
  function chooseRegion(id) {
    if (!phone.matches && !document.getElementById("big-map").open && view === "places") {
      filter.region = document.getElementById("region-filter").value = id;
      applyFilters();
    }
    zoomToRegion(id);
  }

  // The map sits beside the list, or beside a trip's stops on a wide screen.
  const besidePlan = matchMedia("(min-width: 1001px)"); // the same width as in style.css
  const mapHome = () => document.getElementById(besidePlan.matches && view === "trip" && plan.stops.length ? "plan-map-home" : "map-home");
  function homeMap() {
    if (!tripMap || document.getElementById("big-map").open) return;
    const tools = document.getElementById("map-tools"), home = mapHome(), moved = tools.parentNode !== home;
    if (moved) home.append(tools);
    if (!isMapShowing()) return;
    tripMap.invalidateSize({ animate: false });
    if (home.id === "plan-map-home") fitPlan(false);
    else if (moved) fitShown(false);
    placePins(); // even when the map didn't need to move
  }
  function fitPlan(animate = !REDUCED_MOTION) {
    tripMap.closePopup();
    pressRegion("");
    tripMap.fitBounds(tripBounds(plan.stops.map((s) => tripById.get(s.id))), { ...FIT, maxZoom: 11, animate });
  }

  let mapRegion = ""; // the region whose places are named, however far out the map is
  function pressRegion(id) {
    mapRegion = id;
    for (const button of document.querySelectorAll("#map-regions button")) button.ariaPressed = String(button.dataset.region === id);
  }

  function setUpRegionButtons() {
    const add = (id, name, colour) => {
      const button = el("button", { type: "button", ariaPressed: String(!id) }, ...(colour ? [el("i")] : []), name);
      button.dataset.region = id;
      if (colour) button.style.setProperty("--region", colour);
      button.addEventListener("click", () => chooseRegion(id));
      document.getElementById("map-regions").append(button);
    };
    add("", STATE.isHome ? "All Victoria" : `All ${STATE.short}`);
    for (const [id, { short, colour }] of Object.entries(regions)) add(id, short, colour);
  }

  // The same map over the whole screen. It moves into the dialog and back, so it keeps its place.
  function setUpBigMap() {
    const dialog = document.getElementById("big-map"), tools = document.getElementById("map-tools");
    const inFocus = () => shownTrips().filter((t) => !mapRegion || t.region === mapRegion);
    // Only refit a map that is showing the whole state or region. One that has been moved keeps its spot.
    const isFitted = () => inFocus().every((t) => tripMap.getBounds().contains(latLng(t)));
    const settle = (fitted) => {
      tripMap.invalidateSize({ animate: false });
      if (fitted && inFocus().length) tripMap.fitBounds(tripBounds(inFocus()), { ...(mapRegion ? FIT : FIT_STATE), animate: false });
    };
    let button;
    L.Control.Big = L.Control.extend({
      onAdd() {
        button = el("button", { type: "button", className: "map-reset map-expand", textContent: "Full screen" });
        L.DomEvent.disableClickPropagation(button);
        button.addEventListener("click", () => {
          if (dialog.open) return dialog.close();
          const fitted = isFitted();
          tools.parentNode.style.minHeight = `${tools.offsetHeight}px`; // the page behind stays put
          dialog.append(tools);
          dialog.showModal();
          button.textContent = "Close map";
          button.focus();
          settle(fitted);
        });
        return button;
      },
    });
    new L.Control.Big({ position: "topleft" }).addTo(tripMap);
    dialog.addEventListener("close", () => {
      const fitted = isFitted(), homeBox = mapHome();
      homeBox.append(tools);
      for (const id of ["map-home", "plan-map-home"]) document.getElementById(id).style.minHeight = "";
      button.textContent = "Full screen";
      button.focus({ preventScroll: true });
      settle(fitted);
    });
  }

  const TOILETS_FROM_ZOOM = 10; // further out they'd cover the map
  let toiletLayer, toiletButton;

  function setUpToilets() {
    toiletLayer = L.layerGroup();
    L.Control.Toilets = L.Control.extend({
      onAdd() {
        toiletButton = el("button", { type: "button", className: "map-reset", ariaPressed: "false" });
        L.DomEvent.disableClickPropagation(toiletButton);
        toiletButton.addEventListener("click", () => showToilets(toiletButton.ariaPressed !== "true"));
        return toiletButton;
      },
    });
    new L.Control.Toilets({ position: "topright" }).addTo(tripMap);
    tripMap.on("zoomend", drawToilets);
    drawToilets();
  }

  function addToilets() {
    const renderer = L.canvas({ tolerance: 12 });
    for (const [lat, lon, wheelchair] of window.TOILETS) {
      L.circleMarker([lat, lon], { renderer, radius: 7, color: "#fff", weight: 2, fillColor: "#1f6f8b", fillOpacity: 1 })
        .bindPopup(() => el("div", {}, el("strong", { textContent: "Public toilet" }), el("br"), wheelchair ? "Wheelchair access. " : "",
          el("a", { href: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`, textContent: "Directions" })))
        .addTo(toiletLayer);
    }
  }

  async function showToilets(on) {
    toiletButton.ariaPressed = String(on);
    await loadDetails();
    if (window.TOILETS && !toiletLayer.getLayers().length) addToilets();
    drawToilets();
  }

  function drawToilets() {
    const on = toiletButton.ariaPressed === "true", close = tripMap.getZoom() >= TOILETS_FROM_ZOOM;
    if (on && close) toiletLayer.addTo(tripMap); else toiletLayer.remove();
    toiletButton.textContent = on && !close ? "Zoom in for toilets" : "Toilets";
  }

  function pinCard(trip) {
    const open = el("button", { type: "button", className: "primary", textContent: "See the plan" });
    open.addEventListener("click", () => openPlace(trip.id));
    const card = el("div", { className: "pin-card" },
      ...picture(trip, "pin-picture"),
      el("strong", { textContent: trip.name }),
      el("span", { className: "pin-drive", textContent: `${driveWords(trip)}, ${lengthOf(trip)}` }),
      el("p", { textContent: trip.summary }),
      ...(forecast ? [el("p", { textContent: `${shortDay(weatherDay)}: ${window.WEATHER.describe(forecastFor(trip))}` })] : []),
      el("div", { className: "pin-actions" }, open, saveButton(trip)));
    card.querySelector("[data-save]").ariaPressed = String(saved.has(trip.id));
    return card;
  }

  const isBesidePlan = () => document.getElementById("plan-map-home").contains(document.getElementById("map-tools"));
  // Beside a trip, the map shows only its stops.
  const shownTrips = () => trips.filter((t) => isBesidePlan() ? plan.stops.some((s) => s.id === t.id) : matches(t));

  const isMapShowing = () => tripMap.getContainer().clientWidth > 0;
  let needsFit = false; // the map was on a hidden screen when its places changed
  function fitShown(animate = !REDUCED_MOTION) {
    needsFit = !isMapShowing();
    if (needsFit) return pressRegion(filter.region);
    const shown = shownTrips();
    tripMap.closePopup();
    pressRegion(filter.region);
    if (shown.length) tripMap.fitBounds(tripBounds(shown), { ...(shown.length === trips.length ? FIT_STATE : FIT), animate });
  }

  // Far out, every place is a dot on its exact spot. Closer in, places get numbers and names,
  // and pins that would sit on top of each other step aside, with a line back to the real spot.
  function placePins() {
    if (!isMapShowing()) return;
    const shown = shownTrips();
    const { x: width, y: height } = tripMap.getSize();
    const inView = shown.filter((t) => tripMap.getBounds().contains(latLng(t)));
    const crowded = inView.length > Math.min(MOST_PINS, width * height / ROOM_PER_PIN);
    const isDot = (trip) => crowded && trip.region !== mapRegion;
    const real = shown.map((t) => tripMap.latLngToLayerPoint(latLng(t)));
    const spots = real.map((p) => [p.x, p.y]);
    const numberedPins = shown.flatMap((t, i) => isDot(t) ? [] : [i]);
    spreadApart(numberedPins.map((i) => spots[i])).forEach((spot, n) => { spots[numberedPins[n]] = spot; });
    const visible = new Set(shown.map((t) => t.id));
    for (const [id, marker] of markers) {
      if (visible.has(id)) continue;
      marker.remove();
      leaders.get(id).remove();
    }
    shown.forEach((trip, i) => {
      const spot = isDot(trip) ? latLng(trip) : tripMap.layerPointToLatLng(spots[i]);
      const marker = markers.get(trip.id).setLatLng(spot);
      if (!tripMap.hasLayer(marker)) marker.addTo(tripMap);
      marker.getElement().classList.toggle("is-dot", isDot(trip));
      marker.setZIndexOffset(isDot(trip) ? -300 : 0);
      marker.getElement().classList.toggle("is-been", Boolean(visits[trip.id]?.been));
      const leader = leaders.get(trip.id).setLatLngs([latLng(trip), spot]);
      if (real[i].distanceTo(L.point(spots[i])) > 6) leader.addTo(tripMap); else leader.remove();
    });
    const pins = shown.map((trip, i) => ({ trip, dot: isDot(trip), ...tripMap.layerPointToContainerPoint(spots[i]) }));
    const taken = [...controlBoxes(), ...pins.map(({ x, y, dot }) => dot ? [x - 7, y - 7, x + 7, y + 7] : [x - 14, y - 14, x + 14, y + 14])];
    nameRegions(crowded && !mapRegion && shown.length === trips.length, taken);
    namePins(pins, taken);
    drawKey(mapRegion ? shown.filter((t) => t.region === mapRegion) : crowded ? [] : inView);
  }

  const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const within = (box, { x, y }) => box[0] >= 0 && box[1] >= 0 && box[2] <= x && box[3] <= y;
  // Where the buttons on the map are, so names keep out from under them.
  function controlBoxes() {
    const frame = tripMap.getContainer().getBoundingClientRect();
    return [...tripMap.getContainer().querySelectorAll(".leaflet-control")].map((node) => {
      const box = node.getBoundingClientRect();
      return [box.left - frame.left, box.top - frame.top, box.right - frame.left, box.bottom - frame.top];
    });
  }

  // Region names go on the closest clear spot to where they belong, or are left off if there is none.
  const NUDGES = [[0, 0]];
  for (const far of [16, 32, 48, 64]) for (let turn = 0; turn < 12; turn++) NUDGES.push([far * 1.5 * Math.cos(turn * Math.PI / 6), far * Math.sin(turn * Math.PI / 6)]);

  function nameRegions(on, taken) {
    for (const [id, marker] of regionLabels) {
      marker.remove();
      if (!on) continue;
      const { x, y } = tripMap.latLngToContainerPoint(regions[id].label), half = textWidth(regions[id].short) / 2 + 8;
      const boxAt = ([dx, dy]) => [x + dx - half, y + dy - 13, x + dx + half, y + dy + 13];
      const nudge = NUDGES.find((by) => within(boxAt(by), tripMap.getSize()) && !taken.some((other) => overlap(boxAt(by), other)));
      if (!nudge) continue;
      taken.push(boxAt(nudge));
      marker.setLatLng(tripMap.containerPointToLatLng([x + nudge[0], y + nudge[1]])).addTo(tripMap).getElement().style.setProperty("--region", regions[id].colour);
    }
  }

  // Each name goes on whichever side of its pin is clear, or stays in the list below when none is.
  function namePins(pins, taken) {
    const size = tripMap.getSize();
    for (const { trip } of pins) delete markers.get(trip.id).getElement().dataset.side;
    for (const { trip, dot, x, y } of [...pins].sort((a, b) => a.dot - b.dot)) {
      if (dot && (mapRegion || size.x < NAME_DOTS_FROM)) continue;
      const wide = textWidth(trip.name) + 10, gap = dot ? 9 : 16;
      const sides = {
        right: [x + gap, y - 11, x + gap + wide, y + 11],
        left: [x - gap - wide, y - 11, x - gap, y + 11],
        below: [x - wide / 2, y + gap, x + wide / 2, y + gap + 22],
        above: [x - wide / 2, y - gap - 22, x + wide / 2, y - gap],
      };
      const side = Object.keys(sides).find((name) => within(sides[name], size) && !taken.some((other) => overlap(sides[name], other)));
      if (!side) continue;
      taken.push(sides[side]);
      markers.get(trip.id).getElement().dataset.side = side;
    }
  }

  let ruler;
  function textWidth(text) {
    ruler ??= document.createElement("canvas").getContext("2d");
    ruler.font = "600 13px Inter, sans-serif";
    return ruler.measureText(text).width;
  }

  function drawKey(list) {
    document.getElementById("map-key").replaceChildren(...[...list].sort((a, b) => a.number - b.number).map((trip) => {
      const button = el("button", { type: "button" }, el("b", { textContent: trip.number }), trip.name);
      button.style.setProperty("--region", regions[trip.region].colour);
      button.dataset.place = trip.id;
      button.addEventListener("click", () => {
        markers.get(trip.id).openPopup();
        scrollToPart("local-map", { block: "nearest" });
      });
      linkHighlight(button, trip.id);
      return el("li", {}, button);
    }));
  }

  async function showOnMap(id, zoom = 11) {
    const trip = trips.find((t) => t.id === id);
    await closeGuide();
    if (!matches(trip)) { // the filters are hiding its pin
      clearFilters();
      applyFilters();
    }
    goTo("local-map", { block: "center" });
    if (mapRegion !== trip.region) pressRegion("");
    // A card would cover what's around the place when it's shown close up. A long jump lands at once, so listen first.
    if (zoom <= 11) tripMap.once("moveend", () => markers.get(id).openPopup());
    tripMap.setView(latLng(trip), zoom, { animate: !REDUCED_MOTION });
  }

  function spreadApart(points) {
    const spots = points.map((p) => [...p]);
    for (let round = 0; round < 300; round++) {
      // Pull back towards the real spot first, then finish on rounds that only separate.
      if (round < 200) spots.forEach((s, i) => {
        s[0] += (points[i][0] - s[0]) * 0.05;
        s[1] += (points[i][1] - s[1]) * 0.05;
      });
      for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) {
        const a = spots[i], b = spots[j];
        const dx = a[0] - b[0] || 0.01, dy = a[1] - b[1];
        const distance = Math.hypot(dx, dy);
        if (distance >= PIN_GAP) continue;
        const move = (PIN_GAP - distance) / distance / 2;
        a[0] += dx * move; a[1] += dy * move;
        b[0] -= dx * move; b[1] -= dy * move;
      }
    }
    return spots;
  }

  /* ---------- Start ---------- */

  for (const node of document.querySelectorAll("[data-start]")) node.textContent = START.name;
  if (ABROAD) {
    document.getElementById("bar-places").textContent = "Places";
    document.querySelector('.tab-bar [data-view="places"]').hash = "#chooser";
    document.querySelector(".bar-home").href = "./";
  } else {
    const close = trips.filter((t) => !isWeekend(t)).length;
    const nearby = trips.find((t) => !isWeekend(t) && t.photo && !t.photo.rendered && t.id !== document.getElementById("cover").dataset.place && popular.includes(t.id));
    if (nearby) document.querySelector(".choices [data-view='places'] img").src = `photos/medium/${nearby.id}.jpg`;
    if (close) document.getElementById("choice-day").textContent = `${plural(close, "place")} within two hours of ${START.name}.`;
  }
  document.querySelector("[data-state-line]").textContent = STATE.line;
  for (const node of document.querySelectorAll("[data-state]")) node.textContent = STATE.isHome ? STATE.name : theState(STATE);
  if (!STATE.isHome) for (const node of document.querySelectorAll("[data-home-only]")) node.remove();
  for (const node of document.querySelectorAll(ABROAD ? "[data-australia]" : "[data-abroad]")) node.remove();
  for (const node of document.querySelectorAll("[data-times-note]")) node.textContent = STATE.timesNote;
  for (const list of document.querySelectorAll("ul.countries")) list.replaceWith(countryCards());
  const checkLink = ([textContent, href]) => el("a", { href, textContent });
  document.getElementById("checks").append(...STATE.checks.flatMap((link, i) => [i ? ", " : "", checkLink(link)]));
  document.querySelector("#footer-check a")?.replaceWith(checkLink(STATE.checks.at(STATE.isHome ? -1 : 0)));
  document.querySelector("[data-checked]").textContent = checked;

  document.getElementById("overseas-list")?.append(
    ...[...overseas].sort((a, b) => kmFromStart(a) - kmFromStart(b))
      .map((p) => placeCard(p, formatKm(kmFromStart(p)))));
  document.getElementById("day-list").append(...DRIVE_BANDS.flatMap(({ title, over, upTo }) => {
    const cards = bestKnownFirst.flatMap((p) =>
      p.fromStart > over && p.fromStart <= upTo ? [placeCard(p, driveLabel(p), p.number)] : []);
    if (!cards.length) return [];
    const band = drawBand(title, cards);
    for (const card of cards) homeBands.set(card.id, band);
    return [band];
  }));
  trips.forEach(drawVisit);
  setUpReader();
  setUpScreens();
  drawFeatures();
  drawBigNames();
  drawGetaways();
  drawPractical();
  document.getElementById("notices").append(...currentNotices().map(foldedNotice));
  drawSeason();
  drawEvents();
  drawBreaks();
  drawRoadTrips();
  setUpJump();
  drawRegions();
  setUpWhereTo();
  setUpHomeCity();
  setUpFilters();
  setUpPicker();
  setUpTripMap();
  applyFilters();
  setUpPlanner();
  setUpBackup();
  const forecastReady = setUpForecast();

  // The world map is far down the page and heavy, so it waits until someone scrolls towards it.
  const worldMap = document.getElementById("world-map");
  const nearWorld = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    nearWorld.disconnect();
    try { await Promise.all([script("assets/d3-geo.js"), script("assets/world.js")]); } catch { return; } // the list below still works
    geo = window.d3geo;
    new ResizeObserver(drawWorld).observe(worldMap);
  }, { rootMargin: "1200px" });
  if (worldMap) nearWorld.observe(worldMap);

  // A link to a place, shortlist or plan lands there at once. The suggestions above grow when the forecast
  // arrives, so it lands again then, unless the reader has already moved.
  function arrive() {
    const target = document.getElementById(location.hash.slice(1)) ?? (filter.shared ? document.getElementById("chooser") : isShared ? document.getElementById("planner") : null);
    if (!target) return;
    if (target.id === "day-trips") openDayTrips();
    setView(viewOf(target.id));
    scrollToPart(target.id, { behavior: "instant" });
  }
  let moved = false;
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(type, () => { moved = true; }, { once: true, passive: true });
  showGuide();
  arrive();
  firstView = view;
  besidePlan.addEventListener("change", homeMap);
  forecastReady.then(() => { if (!moved) arrive(); });
  if (document.readyState === "complete") loadDetails(); else addEventListener("load", loadDetails);

  // Android and desktop browsers say when the guide can be added to the home screen.
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    document.getElementById("install").hidden = false;
    document.getElementById("install-button").onclick = async () => {
      await e.prompt();
      document.getElementById("install").hidden = true;
    };
  });

  /* ---------- Without reception ---------- */

  const showOffline = () => { document.getElementById("offline").hidden = navigator.onLine; };
  addEventListener("online", showOffline);
  addEventListener("offline", showOffline);
  showOffline();
  // Keeps a copy of the guides for places with no reception. See sw.js.
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { /* the site works without it */ }));
    // Victoria's small photos are saved from the start. Another state's are saved once it has been opened.
    if (!STATE.isHome && !navigator.connection?.saveData) navigator.serviceWorker.ready.then(({ active }) => active.postMessage({ keep: trips.filter((t) => t.photo).map((t) => `photos/small/${t.id}.jpg`) }));
  }
}
