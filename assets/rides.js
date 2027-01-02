// The bike rides page: suggests rides from data/rides.js near where the visitor starts, filters them, draws their routes
// from data/ride-lines.js and opens a page for each one.
(() => {
  const { RIDES, START_TOWNS } = window;
  const $ = (id) => document.getElementById(id);
  const STATES = { nsw: "New South Wales", vic: "Victoria", qld: "Queensland", sa: "South Australia", wa: "Western Australia", tas: "Tasmania", nt: "Northern Territory", act: "ACT" };
  const SHORT = { nsw: "NSW", qld: "Qld", vic: "Vic", sa: "SA", wa: "WA", tas: "Tas", nt: "NT", act: "ACT" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const GRADES = ["", "flat and smooth", "easy", "moderate", "hard", "very hard"];
  const COLOURS = ["", "low", "low", "moderate", "high", "extreme"];
  const KINDS = { rail: ["Rail trail", "#b4452f"], path: ["Shared path", "#1668a8"], mtb: ["Mountain bike trails", "#2d6a45"], tour: ["Long distance", "#6d3f8f"] };
  const NEEDS = { all: "Anything", rail: "Rail trails", path: "Paths", mtb: "Mountain biking", kids: "Good with kids", coast: "By the sea", river: "By water", food: "Food and wine", train: "No car needed" };
  const BIKES = { any: "Any bike", gravel: "Gravel bike, hybrid or mountain bike", mountain: "Mountain bike" };
  // Each suggestion sets the finder. `pick` is the same test, used to name the nearest ride that fits.
  const IDEAS = [
    ["First ride with the kids", "Flat, smooth and away from cars", { need: "kids", hard: "1" }],
    ["A long lunch on the way", "Cafes, pubs and cellar doors by the trail", { need: "food" }],
    ["Leave the car at home", "Start from a train, tram or ferry", { need: "train" }],
    ["Ride by the sea", "Coast paths with a swim at the end", { need: "coast" }],
    ["Old railways", "Gentle hills, tunnels and timber bridges", { need: "rail" }],
    ["Learn to mountain bike", "Trail parks with easy runs", { need: "mtb", kids: true, hard: "3" }],
    ["A weekend away", "Long enough for two days or more", { long: "days" }],
    ["The famous ones", "The rides people travel for", { order: "known", top: true }],
  ];
  const FIRST = 12; // cards shown before "Show more"
  const START_KEY = "places-ill-go:beach-start"; // shared with the beaches page
  const byId = new Map(RIDES.map((w) => [w.id, w]));

  const { el, svg, routeOf, makeMap, drawRoute, heights, saveRoute } = window.OUTDOORS;
  const link = (textContent, href) => el("a", { textContent, href });
  const upper = (text) => text[0].toUpperCase() + text.slice(1);

  // ---- Today: seasons and dated closures
  const now = new Date();
  const passed = (iso) => now > new Date(`${iso}T23:59`);
  const closed = (w) => Boolean(w.closedUntil) && !passed(w.closedUntil);
  function inSeason(w) {
    if (!w.best) return true;
    const [from, to] = w.best;
    const month = now.getMonth() + 1;
    return from <= to ? month >= from && month <= to : month >= from || month <= to;
  }
  const season = (w) => (w.best ? `${MONTHS[w.best[0] - 1]} to ${MONTHS[w.best[1] - 1]}` : "");
  const notes = (w) => (w.know && !(w.knowUntil && passed(w.knowUntil)) ? w.know : "");
  const longDate = (iso) => new Date(`${iso}T12:00`).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

  // ---- Where they start
  const towns = Object.entries(START_TOWNS).filter(([state]) => STATES[state]).flatMap(([state, list]) => list.map((t) => ({ ...t, state })));
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } };
  let start = towns.find((t) => t.id === (read(START_KEY) ?? window.homeStart()));
  function km(w, from = start) {
    const rad = Math.PI / 180;
    const h = Math.sin((w.lat - from.lat) * rad / 2) ** 2 + Math.cos(w.lat * rad) * Math.cos(from.lat * rad) * Math.sin((w.lon - from.lon) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  const kmText = (w, from) => { const d = km(w, from); return `${(d < 20 ? Math.max(1, Math.round(d)) : d < 100 ? Math.round(d / 5) * 5 : Math.round(d / 10) * 10).toLocaleString("en-AU")} km away`; };

  // ---- The list
  const EMPTY = { need: "all", far: "", long: "", hard: "", bike: "", state: "", order: "near", now: false, kids: false, top: false };
  const choice = { ...EMPTY, all: false };
  const network = (w) => w.way === "network";
  function rightLength(w, long) {
    if (!long) return true;
    if (long === "days") return w.tags.includes("days");
    if (network(w)) return true; // you choose how far to ride
    const [from, to] = long.split("-").map(Number);
    return w.km > from && w.km <= to;
  }
  const SUITS = { any: ["any"], gravel: ["any", "gravel"], mountain: ["any", "gravel", "mountain"] };
  const ORDERS = {
    near: (a, b) => km(a) - km(b),
    known: (a, b) => b.tags.includes("top") - a.tags.includes("top") || km(a) - km(b),
    short: (a, b) => a.km - b.km,
  };
  const fits = (w, c) => (c.need === "all" || w.kind === c.need || w.tags.includes(c.need)) && (!c.state || w.state === c.state) && (!c.far || km(w) <= Number(c.far))
    && rightLength(w, c.long) && (!c.hard || w.grade <= Number(c.hard)) && (!c.bike || SUITS[c.bike].includes(w.bike)) && (!c.kids || w.tags.includes("kids")) && (!c.top || w.tags.includes("top"))
    && (!c.now || (inSeason(w) && !closed(w)));
  const found = () => RIDES.filter((w) => fits(w, choice)).sort(ORDERS[choice.order]);

  const gradeText = (w) => upper(GRADES[w.grade]);
  const gradeBadge = (w) => el("span", { className: `hazard hazard-${COLOURS[w.grade]}`, textContent: gradeText(w) });
  const distance = (w) => (w.noKm ? (network(w) ? "Trails of several lengths" : "Ride as much as you like") : network(w) ? `${w.km} km of trails` : `${w.km.toLocaleString("en-AU")} km ${w.way}`);
  const size = (w) => `${distance(w)}. ${w.surface}`;
  const seasonText = (w) => (w.best ? `Best ${season(w)}${inSeason(w) ? "" : ". Not a good time now"}.` : "Good all year. In summer, start early.");
  const closedNote = (w) => closed(w) && el("p", { className: "heads-up closed-now", textContent: `Closed now, until about ${longDate(w.closedUntil)}.` });

  // `rendered` is set on a picture made on a computer. Every one says so.
  const RENDERED = "Rendered picture, not a photo";

  const kindTag = (w) => { const tag = el("span", { className: "ride-kind", textContent: KINDS[w.kind][0] }); tag.style.setProperty("--ride", KINDS[w.kind][1]); return tag; };

  // A ride without a photo shows the shape of its route, or its name until the lines have loaded.
  function shape(w) {
    const box = el("div", { className: "walk-no-photo ride-shape", ariaHidden: "true" });
    if (!route(w)) { box.textContent = w.name; return box; }
    const squash = Math.cos(w.lat * Math.PI / 180);
    const points = route(w).map((part) => part.map(([lat, lon]) => [lon * squash, -lat]));
    const xs = points.flat().map((p) => p[0]), ys = points.flat().map((p) => p[1]);
    const left = Math.min(...xs), top = Math.min(...ys), wide = Math.max(...xs) - left, high = Math.max(...ys) - top;
    const scale = Math.min(252 / wide, 152 / high);
    const at = ([x, y]) => `${(150 + (x - left - wide / 2) * scale).toFixed(1)},${(100 + (y - top - high / 2) * scale).toFixed(1)}`;
    box.append(svg("svg", { viewBox: "0 0 300 200" }, svg("path", { d: points.map((part) => `M${part.map(at).join("L")}`).join("") })));
    return box;
  }

  function card(w) {
    return el("li", { className: "beach-card" },
      w.photo ? el("img", { className: "photo", src: `photos/medium/${w.photo.use}.jpg`, alt: w.photo.alt, loading: "lazy" }) : shape(w),
      el("div", { className: "beach-card-body" },
        kindTag(w),
        w.photo?.rendered && el("span", { className: "rendered", textContent: RENDERED }),
        el("div", {}, el("h3", {}, el("button", { type: "button", textContent: w.name, onclick: () => show(w.id) })),
          el("p", { className: "beach-where", textContent: `${w.place}, ${SHORT[w.state]}. ${kmText(w)}` })),
        el("div", { className: "walk-size" }, gradeBadge(w), el("span", { textContent: size(w) })),
        el("p", { className: "beach-why", textContent: w.see }),
        closedNote(w),
        el("p", { className: "walk-known", textContent: seasonText(w) })));
  }
  function render() {
    const list = found();
    const shown = choice.all ? list : list.slice(0, FIRST);
    $("none").hidden = list.length > 0;
    $("list").replaceChildren(...shown.map(card));
    $("more").hidden = shown.length === list.length;
    $("more").textContent = `Show all ${list.length} rides`;
    const order = { near: `nearest to ${start.name} first`, known: "best known first", short: "shortest first" }[choice.order];
    $("result-line").textContent = list.length ? `${list.length} ${list.length === 1 ? "ride" : "rides"}${choice.state ? ` in ${STATES[choice.state]}` : ""}, ${order}.` : "";
    pins(list);
  }
  const ideaList = ([, , set]) => RIDES.filter((w) => fits(w, { ...EMPTY, ...set })).sort(ORDERS.near);
  function ideas() {
    const named = new Set(); // a different ride for each suggestion
    $("ideas").replaceChildren(...IDEAS.map((idea) => {
      const [name, text, set] = idea;
      const near = ideaList(idea).find((w) => !w.patchy && !closed(w) && !named.has(w));
      named.add(near);
      return el("div", { className: "idea" },
        el("h3", {}, el("button", { type: "button", textContent: name, onclick: () => { choose(set); $("find").scrollIntoView(); } })),
        el("p", { textContent: text }),
        el("p", { className: "idea-near" }, "Nearest: ", el("button", { type: "button", textContent: near.name, onclick: () => show(near.id) }), `, ${kmText(near)}`));
    }));
  }
  // Puts a set of choices into the finder, clearing the rest.
  function choose(set) {
    Object.assign(choice, EMPTY, set, { all: false });
    for (const id of ["far", "long", "hard", "bike", "state", "order"]) $(id).value = choice[id];
    $("now").checked = choice.now;
    document.querySelector(`[name="need"][value="${choice.need}"]`).checked = true;
    render();
  }

  // ---- Map
  let map, layer, lines;
  const line = (w) => window.RIDE_LINES?.[w.id];
  const route = (w) => routeOf(line(w));
  function setUpMap() {
    if (!window.L) return;
    map = makeMap("beach-map");
    lines = L.layerGroup().addTo(map);
    layer = L.layerGroup().addTo(map);
  }
  function pins(list) {
    if (!map) return;
    layer.clearLayers();
    lines.clearLayers();
    for (const w of list) if (route(w)) L.polyline(route(w), { color: KINDS[w.kind][1], weight: 4, opacity: 0.85 }).on("click", () => show(w.id)).addTo(lines);
    list.forEach((w, i) => {
      const icon = L.divIcon({ className: `beach-pin ride-${w.kind}`, html: String(i + 1), iconSize: [28, 28] });
      // Rides nearer the top of the list sit on top where pins overlap.
      L.marker([w.lat, w.lon], { icon, title: w.name, alt: w.name, zIndexOffset: (list.length - i) * 100 }).on("click", () => show(w.id)).addTo(layer);
    });
    if (list.length) map.fitBounds(list.map((w) => [w.lat, w.lon]), { padding: [36, 36], maxZoom: 12, animate: false });
  }

  // ---- One ride
  function nearby(w) {
    const others = RIDES.filter((o) => o !== w && !closed(o) && km(o, w) <= 100).sort((a, b) => km(a, w) - km(b, w)).slice(0, 3);
    return others.length > 0 && el("div", { className: "nearby" }, el("h3", { textContent: "Other rides close by" }),
      el("ul", {}, ...others.map((o) => el("li", {},
        el("button", { type: "button", textContent: o.name, onclick: () => show(o.id) }),
        el("span", { textContent: `${upper(kmText(o, w))}. ${distance(o)}. ${gradeText(o)}.` })))));
  }
  function hours(h) {
    if (h < 0.9) return `${Math.max(10, Math.round(h * 12) * 5)} minutes`;
    const half = Math.round(h * 2) / 2;
    return `${half === 1 ? "1 hour" : `${Math.floor(half)}${half % 1 ? "½" : ""} hours`}`;
  }
  function time(w) {
    if (w.noKm || network(w)) return "";
    if (w.km > 70) return `About ${Math.max(2, Math.round(w.km / 50))} days at 50 km a day.`;
    const slow = w.bike === "mountain" && w.grade > 2;
    const [kids, easy, keen] = slow ? [5, 8, 13] : [8, 13, 20]; // km/h, moving
    return `${w.grade < 3 ? `${upper(hours(w.km / kids))} with children, ` : ""}${hours(w.km / easy)} at an easy pace, ${hours(w.km / keen)} if you're keen. Add time for stops.`;
  }
  function page(w) {
    const facts = el("dl", { className: "beach-facts" });
    const fact = (label, ...value) => facts.append(el("div", {}, el("dt", { textContent: label }), el("dd", {}, ...value)));
    fact("Distance", distance(w));
    if (time(w)) fact("Riding time", time(w));
    fact("How hard", gradeBadge(w));
    fact("Surface", w.surface);
    fact("Your bike", BIKES[w.bike]);
    fact("Season", seasonText(w));
    fact("Start", w.start);
    if (w.back) fact("Getting back", w.back);
    else if (w.tags.includes("train")) fact("No car", "Trains, trams or buses stop near the start. Check if bikes can go on board.");
    if (w.hire) fact("Bike hire", `${w.hire}. Ring ahead to check.`);
    fact("Closures", link(`Check ${new URL(w.link).host.replace("www.", "")} before you go`, w.link));
    const { photo } = w;
    const has = window.L && line(w);
    return [
      photo ? el("img", { src: `photos/${photo.use}.jpg`, alt: photo.alt }) : shape(w),
      el("div", { className: "beach-body" },
        kindTag(w),
        el("h2", { id: "ride-name", tabIndex: -1, textContent: w.name }),
        el("p", { className: "beach-where", textContent: `${w.place}, ${STATES[w.state]}. ${kmText(w)} from ${start.name}, in a straight line.` }),
        el("p", { textContent: w.see }),
        closedNote(w),
        notes(w) && el("p", { className: "heads-up", textContent: notes(w) }),
        w.short && el("p", {}, el("strong", { textContent: "Short on time? " }), w.short),
        w.more && el("p", { textContent: w.more }),
        has && el("h3", { textContent: "The route" }),
        has && el("div", { className: "map ride-map", id: "ride-map" }),
        has && el("p", { className: "ride-map-note" },
          line(w).part ? "Only part of this route is on the map, so follow the signs. " : network(w) ? "Named trails near the start. Check the signs for which ones are for bikes. " : "A simplified line, so follow the signs. ",
          el("button", { type: "button", className: "text-button", textContent: "Save the route for your bike computer (GPX)", onclick: () => saveRoute(w, line(w)) })),
        heights(line(w)),
        facts,
        nearby(w),
        el("p", { className: "actions" },
          el("a", { className: "button primary", textContent: "Get directions", href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(w.start)}` }),
          w.guide && link("Plan a day around it", `./${w.state === "vic" ? "" : `?state=${w.state}`}#${w.guide}`)),
        photo && el("p", { className: "credit" }, `${photo.alt}${photo.near ? ", near the ride" : ""}. Photo: `, link(photo.credit, photo.source), ", ", link(photo.licence, photo.licenceUrl), photo.cropped ? ", cropped" : "")),
    ];
  }
  const current = () => byId.get(location.hash.slice(1));
  function show(id) { if (location.hash !== `#${id}`) location.hash = id; else follow(); }
  let opened = false; // whether a ride was opened from this page, so Back can step back to it
  function follow() {
    const w = current();
    const box = $("beach");
    if (!w) { if (box.open) box.close(); return; }
    $("beach-page").replaceChildren(...page(w));
    $("ride-share").textContent = "Share";
    if (!box.open) box.showModal();
    $("beach-page").scrollTop = 0;
    $("ride-name").focus();
    drawRoute("ride-map", w, line(w), { colour: KINDS[w.kind][1], className: `ride-${w.kind}` });
  }
  function closeRide() {
    if (!current()) return;
    if (opened) return history.back();
    history.replaceState(null, "", location.pathname + location.search);
    follow(); // replaceState sends no hashchange
  }

  // ---- Set up
  for (const node of document.querySelectorAll("[data-count]")) node.textContent = RIDES.length;
  for (const [id, label] of Object.entries(NEEDS)) {
    const input = el("input", { type: "radio", name: "need", value: id, checked: id === choice.need });
    input.addEventListener("change", () => { Object.assign(choice, { need: id, all: false, kids: false, top: false }); render(); });
    $("needs").append(el("label", {}, input, label));
  }
  for (const state of Object.keys(START_TOWNS)) if (STATES[state]) {
    $("start").append(Object.assign(el("optgroup", {}, ...START_TOWNS[state].map((t) => el("option", { value: t.id, textContent: t.name }))), { label: STATES[state] }));
  }
  $("start").value = start.id;
  function startFrom(town) { start = town; $("start").value = town.id; write(START_KEY, town.id); ideas(); render(); }
  $("start").addEventListener("change", (e) => startFrom(towns.find((t) => t.id === e.target.value)));
  for (const [id, name] of Object.entries(STATES)) $("state").append(el("option", { value: id, textContent: name }));
  for (const id of ["far", "long", "hard", "bike", "state", "order"]) $(id).addEventListener("change", (e) => { choice[id] = e.target.value; Object.assign(choice, { all: false, kids: false, top: false }); render(); });
  $("now").addEventListener("change", (e) => { choice.now = e.target.checked; choice.all = false; render(); });
  $("more").addEventListener("click", () => { choice.all = true; render(); $("list").children[FIRST]?.querySelector("button").focus(); });
  $("reset").addEventListener("click", () => choose({}));
  $("locate").addEventListener("click", () => {
    const fail = (text) => { $("locate").disabled = false; $("result-line").textContent = text; };
    if (!navigator.geolocation) return fail("This browser can't share your location. Choose a town instead.");
    $("locate").disabled = true;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      // Stays in this page: only the nearest town is remembered.
      const here = { lat: coords.latitude, lon: coords.longitude };
      $("locate").disabled = false;
      startFrom([...towns].sort((a, b) => km(a, here) - km(b, here))[0]);
    }, () => fail("Your location wasn't shared. Choose a town instead."), { timeout: 10000, maximumAge: 6e5 });
  });
  $("ride-share").addEventListener("click", async () => {
    const w = current();
    try {
      if (navigator.share) await navigator.share({ title: w.name, text: `${w.name}, ${w.place}. ${distance(w)}.`, url: location.href });
      else { await navigator.clipboard.writeText(location.href); $("ride-share").textContent = "Link copied"; }
    } catch (error) { if (error.name !== "AbortError") $("ride-share").textContent = "Copy the address above"; }
  });
  $("ride-close").addEventListener("click", closeRide);
  $("beach").addEventListener("cancel", (e) => { e.preventDefault(); closeRide(); });
  $("beach").addEventListener("click", (e) => { if (e.target === $("beach")) closeRide(); });
  addEventListener("hashchange", (e) => { opened = byId.has(new URL(e.newURL).hash.slice(1)); follow(); });
  $("key").append(...Object.values(KINDS).map(([name, colour]) => { const item = el("li", { textContent: name }); item.style.setProperty("--ride", colour); return item; }));
  setUpMap();
  ideas();
  render();
  follow();
  // The route lines are the biggest file here, so they come last and the page doesn't wait for them.
  const routes = el("script", { src: "data/ride-lines.js" });
  routes.addEventListener("load", () => { render(); follow(); });
  document.body.append(routes);
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
