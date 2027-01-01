// The Big Things page: filters data/big-things.js by kind, place and distance, remembers which ones you've seen, and opens a page for each.
(() => {
  const { BIG_THINGS, BIG_GONE, START_TOWNS } = window;
  const $ = (id) => document.getElementById(id);
  const STATES = { nsw: "New South Wales", vic: "Victoria", qld: "Queensland", sa: "South Australia", wa: "Western Australia", tas: "Tasmania", nt: "Northern Territory", act: "ACT" };
  const SHORT = { nsw: "NSW", qld: "Qld", vic: "Vic", sa: "SA", wa: "WA", tas: "Tas", nt: "NT", act: "ACT" };
  const KINDS = { animal: "Animals", food: "Food and drink", person: "People", thing: "Everyday things" };
  const NEEDS = { all: "Anything", ...KINDS, inside: "Climb or go inside", fresh: "New since 2024" };
  const FIRST = 24; // cards shown before "Show more"
  const MAX_STOPS = 9; // the most stops a Google Maps link can hold
  const TRIP_KEY = "places-ill-go:big-trip";
  const TO_KEY = "places-ill-go:big-to";
  const START_KEY = "places-ill-go:beach-start"; // shared with the beaches and walks pages
  const SEEN_KEY = "places-ill-go:big-seen";
  const byId = new Map(BIG_THINGS.map((b) => [b.id, b]));

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter((c) => c != null && c !== false && c !== ""));
    return node;
  };
  const link = (textContent, href) => el("a", { textContent, href });
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } };

  // ---- Where they start
  const towns = Object.entries(START_TOWNS).filter(([state]) => STATES[state]).flatMap(([state, list]) => list.map((t) => ({ ...t, state })));
  let start = towns.find((t) => t.id === (read(START_KEY) ?? read("places-ill-go:start")?.id)) ?? towns[0];
  function km(b, from = start) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - from.lat) * rad / 2) ** 2 + Math.cos(b.lat * rad) * Math.cos(from.lat * rad) * Math.sin((b.lon - from.lon) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  const kmText = (b, from) => { const d = km(b, from); return `${(d < 20 ? Math.max(1, Math.round(d)) : d < 100 ? Math.round(d / 5) * 5 : Math.round(d / 10) * 10).toLocaleString("en-AU")} km away`; };

  // ---- Driving somewhere: what's beside the straight line from the start to there
  let dest = null;
  const reach = () => Math.min(60, Math.max(20, km(dest) * 0.12)); // how far off the line still counts, in km
  function beside(b) {
    const k = Math.cos((start.lat + dest.lat) / 2 * Math.PI / 180) * 111.2;
    const dx = (dest.lon - start.lon) * k, dy = (dest.lat - start.lat) * 111.2;
    const px = (b.lon - start.lon) * k, py = (b.lat - start.lat) * 111.2;
    const along = (px * dx + py * dy) / (dx * dx + dy * dy || 1);
    return { along, off: Math.hypot(px - along * dx, py - along * dy) };
  }
  // The strip narrows near each end, so a drive isn't swamped by the far side of a city.
  function onTheWay(b) {
    const { along, off } = beside(b);
    return along > -0.01 && along < 1.01 && off <= Math.min(reach(), 10 + Math.min(km(b), km(b, dest)) / 2);
  }

  // ---- The trip: stops chosen from the list, in driving order
  const savedTrip = read(TRIP_KEY);
  let trip = Array.isArray(savedTrip) ? savedTrip.filter((id) => byId.has(id)).slice(0, MAX_STOPS) : [];
  function inOrder() {
    const left = trip.map((id) => byId.get(id));
    if (dest) return left.sort((a, b) => beside(a).along - beside(b).along);
    // Without a destination, go to whichever stop is nearest next.
    const order = [];
    for (let at = start; left.length; at = order.at(-1)) order.push(...left.splice(left.indexOf(left.reduce((a, b) => (km(b, at) < km(a, at) ? b : a))), 1));
    return order;
  }
  // A pin that only marks the town isn't good enough to drive to, so those search for the name.
  const spot = (b) => (b.near ? `${b.name}, ${b.town} ${SHORT[b.state]}` : `${b.lat},${b.lon}`);
  function setTrip(ids) {
    trip = ids;
    write(TRIP_KEY, trip);
    for (const button of document.querySelectorAll(".add")) mark(button);
    renderTrip();
  }
  function mark(button) {
    const on = trip.includes(button.value);
    button.ariaPressed = String(on);
    button.disabled = !on && trip.length >= MAX_STOPS;
    button.textContent = on ? "In my trip" : button.disabled ? "Trip is full" : "Add to trip";
  }
  function tripButton(b) {
    const button = el("button", { type: "button", className: "seen add", value: b.id });
    button.addEventListener("click", () => setTrip(trip.includes(b.id) ? trip.filter((id) => id !== b.id) : [...trip, b.id]));
    mark(button);
    return button;
  }
  function renderTrip() {
    $("trip").hidden = !trip.length;
    drawRoute();
    if (!trip.length) return;
    const stops = inOrder();
    const points = [start, ...stops, ...(dest ? [dest] : [])];
    const total = points.slice(1).reduce((sum, p, i) => sum + km(p, points[i]), 0);
    $("trip-line").textContent = `${stops.length} ${stops.length === 1 ? "stop" : "stops"} from ${start.name}${dest ? ` to ${dest.name}` : ""}, at least ${(Math.round(total / 10) * 10).toLocaleString("en-AU")} km one way.`;
    $("trip-stops").replaceChildren(...stops.map((b) => el("li", {},
      el("button", { type: "button", textContent: b.name, onclick: () => show(b.id) }), ` ${b.town}, ${SHORT[b.state]} `,
      el("button", { type: "button", className: "trip-out", textContent: "Remove", ariaLabel: `Remove ${b.name}, ${b.town}`, onclick: () => { setTrip(trip.filter((id) => id !== b.id)); ($("trip-stops").querySelector(".trip-out") ?? $("list").querySelector("button"))?.focus(); } }))));
    const way = stops.map(spot);
    const end = dest ? `${dest.lat},${dest.lon}` : way.pop();
    $("trip-go").href = `https://www.google.com/maps/dir/?${new URLSearchParams({ api: 1, origin: `${start.lat},${start.lon}`, destination: end, ...(way.length && { waypoints: way.join("|") }), travelmode: "driving" })}`;
    const unsure = stops.filter((b) => b.unsure).map((b) => b.name);
    $("trip-note").textContent = [`You can add up to ${MAX_STOPS}. On a phone, open it in the Google Maps app, because Google's website there only takes a few stops.`, unsure.length && `Not confirmed lately: ${unsure.join(", ")}.`].filter(Boolean).join(" ");
  }

  // ---- Seen it
  const saved = read(SEEN_KEY);
  const seen = new Set(Array.isArray(saved) ? saved.filter((id) => byId.has(id)) : []);
  function seenButton(b) {
    const button = el("button", { type: "button", className: "seen", textContent: "Seen it", ariaPressed: String(seen.has(b.id)), ariaLabel: `Seen it: ${b.name}, ${b.town}` });
    button.addEventListener("click", () => {
      seen.has(b.id) ? seen.delete(b.id) : seen.add(b.id);
      write(SEEN_KEY, [...seen]);
      // Cards stay put until the next change of choices, so a mistaken tap can be undone.
      for (const other of document.querySelectorAll(`[data-big="${b.id}"] .seen`)) other.ariaPressed = String(seen.has(b.id));
      tally();
    });
    return button;
  }
  const tally = () => { $("seen-line").textContent = seen.size ? `You've seen ${seen.size} of ${BIG_THINGS.length}. This is saved in this browser only.` : ""; };

  // ---- The list
  const choice = { need: "all", far: "", state: "", order: "known", sure: false, unseen: false, all: false };
  const year = (b) => Number(b.built?.slice(0, 4)) || 0;
  const fits = (b) => choice.need === "all" || b.kind === choice.need || (choice.need === "inside" && b.inside) || (choice.need === "fresh" && year(b) >= 2024);
  const near = (a, b) => km(a) - km(b);
  const ORDERS = {
    near,
    known: (a, b) => Boolean(b.top) - Boolean(a.top) || near(a, b),
    old: (a, b) => (year(a) || 9999) - (year(b) || 9999) || near(a, b),
    new: (a, b) => year(b) - year(a) || near(a, b),
  };
  const found = () => BIG_THINGS
    .filter((b) => fits(b) && (!choice.state || b.state === choice.state) && (dest ? onTheWay(b) : !choice.far || km(b) <= Number(choice.far)) && !(choice.sure && b.unsure) && !(choice.unseen && seen.has(b.id)))
    .sort(dest && choice.order === "near" ? (a, b) => beside(a).along - beside(b).along : ORDERS[choice.order]);

  const facts = (b) => [b.size, b.built && `built ${b.built}`].filter(Boolean).join(", ");
  const upper = (text) => text && text[0].toUpperCase() + text.slice(1);
  // A made-up picture must never pass for a photo, so the label sits on it.
  const badge = (b, img) => b.photo.render ? el("div", { className: "rendered" }, img, el("span", { textContent: "Rendered picture, not a photo" })) : img;
  function picture(b) {
    if (b.photo) return badge(b, el("img", { className: "photo", src: `photos/medium/big/${b.id}.jpg`, alt: b.photo.alt, loading: "lazy" }));
    const [, first, rest] = /^(?:(Big|Giant) )?(.*)$/.exec(b.name);
    return el("div", { className: `big-word is-${b.kind}`, ariaHidden: "true" }, first && el("span", { textContent: first }), rest);
  }
  function card(b) {
    const node = el("li", { className: "beach-card" }, picture(b),
      el("div", { className: "beach-card-body" },
        el("div", {}, el("h3", {}, el("button", { type: "button", textContent: b.name, onclick: () => show(b.id) })),
          el("p", { className: "beach-where", textContent: `${b.town}, ${SHORT[b.state]}. ${kmText(b)}` })),
        facts(b) && el("p", { className: "big-size", textContent: upper(facts(b)) }),
        el("p", { className: "beach-why", textContent: b.see }),
        b.unsure && el("p", { className: "not-sure", textContent: "Not confirmed lately" }),
        el("div", { className: "card-buttons" }, tripButton(b), seenButton(b))));
    node.dataset.big = b.id;
    return node;
  }
  function render() {
    const list = found();
    const shown = choice.all ? list : list.slice(0, FIRST);
    $("none").hidden = list.length > 0;
    $("list").replaceChildren(...shown.map(card));
    $("more").hidden = shown.length === list.length;
    $("more").textContent = `Show all ${list.length}`;
    const order = { near: dest ? "in the order you'd pass them" : `nearest to ${start.name} first`, known: `best known first, then nearest to ${start.name}`, old: "oldest first", new: "newest first" }[choice.order];
    $("result-line").textContent = list.length ? `${list.length} big ${list.length === 1 ? "thing" : "things"}${choice.state ? ` in ${STATES[choice.state]}` : ""}${dest ? ` within ${Math.round(reach())} km of a straight line from ${start.name} to ${dest.name}` : ""}, ${order}.` : "";
    pins(list);
  }

  // ---- Map
  let map, layer, route;
  function setUpMap() {
    if (!window.L) return;
    map = L.map("beach-map", { scrollWheelZoom: false, minZoom: 3, maxZoom: 17, zoomSnap: 0.25 });
    map.attributionControl.setPrefix(false);
    map.on("click focus dragstart", () => map.scrollWheelZoom.enable());
    map.createPane("outline").style.zIndex = 150; // shows when street tiles can't load
    for (const rings of Object.values(window.AUSTRALIA)) for (const ring of rings) {
      L.polygon(ring.map(([lon, lat]) => [lat, lon]), { pane: "outline", interactive: false, stroke: false, fillColor: "#2a4460", fillOpacity: 1 }).addTo(map);
    }
    if (location.protocol !== "file:") L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    route = L.layerGroup().addTo(map);
    layer = L.layerGroup().addTo(map);
    const zoomed = () => map.getContainer().classList.toggle("far-out", map.getZoom() < 6);
    map.on("zoomend", zoomed);
    $("map-key").append(...Object.entries(KINDS).map(([kind, label]) => el("li", { className: `is-${kind}`, textContent: label })));
  }
  function pins(list) {
    if (!map) return;
    layer.clearLayers();
    for (const b of list) {
      const icon = L.divIcon({ className: `big-pin is-${b.kind}${b.top ? " is-top" : ""}${b.near ? " is-near" : ""}`, iconSize: [28, 28] });
      const name = `${b.name}, ${b.town}`;
      L.marker([b.lat, b.lon], { icon, title: name, alt: name, zIndexOffset: b.top ? 1000 : 0 }).on("click", () => show(b.id)).addTo(layer);
    }
    const ends = dest ? [start, dest] : [];
    if (list.length + ends.length) map.fitBounds([...list, ...ends].map((b) => [b.lat, b.lon]), { padding: dest ? [48, 48] : [24, 24], maxZoom: 12, animate: false });
  }

  function drawRoute() {
    if (!map) return;
    route.clearLayers();
    const points = [start, ...inOrder(), ...(dest ? [dest] : [])];
    if (points.length < 2) return;
    L.polyline(points.map((p) => [p.lat, p.lon]), { color: "#0d1b2a", weight: 3, dashArray: "6 8", interactive: false }).addTo(route);
    for (const p of dest ? [start, dest] : [start]) L.circleMarker([p.lat, p.lon], { radius: 8, color: "#0d1b2a", weight: 3, fillColor: "#fff", fillOpacity: 1 }).bindTooltip(p.name, { permanent: Boolean(dest), direction: "top", offset: [0, -8] }).addTo(route);
  }
  function saveMap() {
    const safe = (text) => text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    const places = found().map((b) => `<Placemark><name>${safe(`${b.name}, ${b.town}`)}</name><description>${safe([b.see, upper(facts(b)) && `${upper(facts(b))}.`, b.near && "The position is approximate.", b.unsure && "Not confirmed lately, so look it up first."].filter(Boolean).join(" "))}</description><Point><coordinates>${b.lon},${b.lat}</coordinates></Point></Placemark>`);
    const now = new Date();
    const stamp = [now.getFullYear() % 100, now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("");
    const href = URL.createObjectURL(new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Big Things</name>\n${places.join("\n")}\n</Document></kml>\n`], { type: "application/vnd.google-earth.kml+xml" }));
    const a = el("a", { href, download: `Big-Things-${stamp}a.kml` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 10000);
  }

  // ---- One big thing
  function nearby(b) {
    const others = BIG_THINGS.filter((o) => o !== b && km(o, b) <= 100).sort((x, y) => km(x, b) - km(y, b)).slice(0, 4);
    return others.length > 0 && el("div", { className: "nearby" }, el("h3", { textContent: "More big things close by" }),
      el("ul", {}, ...others.map((o) => el("li", {},
        el("button", { type: "button", textContent: o.name, onclick: () => show(o.id) }),
        el("span", { textContent: `${o.town}. ${kmText(o, b)}.` })))));
  }
  function page(b) {
    const list = el("dl", { className: "beach-facts" });
    const fact = (label, ...value) => list.append(el("div", {}, el("dt", { textContent: label }), el("dd", {}, ...value)));
    if (b.size) fact("How big", b.size);
    if (b.built) fact("Built", b.built);
    if (b.inside) fact("Inside", "You can climb it or go in. Check opening hours first.");
    if (b.guide) fact("While you're there", link(b.guideName, `./${b.state === "vic" ? "" : `?state=${b.state}`}#${b.guide}`), `, a guide to a place ${b.guideKm < 3 ? "right by it" : `about ${b.guideKm} km from it`}`);
    if (b.link) fact("More about it", link(new URL(b.link).host.replace("www.", ""), b.link));
    const { photo } = b;
    const body = el("div", { className: "beach-body" },
      el("h2", { id: "big-name", tabIndex: -1, textContent: b.name }),
      el("p", { className: "beach-where", textContent: `${b.town}, ${STATES[b.state]}. ${kmText(b)} from ${start.name}, in a straight line.` }),
      el("p", { textContent: b.see }),
      b.know && el("p", { className: "heads-up", textContent: b.know }),
      b.unsure && el("p", { className: "heads-up", textContent: "Not confirmed lately. We found it on a list, but no recent proof that it's still there. Look it up before you drive a long way." }),
      list,
      el("p", { className: "actions" }, el("a", { className: "button primary", textContent: "Get directions", href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(spot(b))}` }), tripButton(b), seenButton(b)),
      b.near && el("p", { className: "beach-where", textContent: "The pin on our map is approximate." }),
      nearby(b),
      photo?.render && el("p", { className: "credit" }, `Rendered picture, not a photo. We made it from a description because we found no photo free to use. We guessed ${photo.guess}, so the real one may look different.`),
      photo && !photo.render && el("p", { className: "credit" }, `${photo.alt}. Photo: `, link(photo.credit, photo.source), ", ", photo.licenceUrl ? link(photo.licence, photo.licenceUrl) : photo.licence, photo.cropped && ", cropped"));
    return [photo ? badge(b, el("img", { src: `photos/big/${b.id}.jpg`, alt: photo.alt })) : el("div", { className: "no-photo" }), body];
  }
  const current = () => byId.get(location.hash.slice(1));
  function show(id) { if (location.hash !== `#${id}`) location.hash = id; else follow(); }
  let opened = false; // whether one was opened from this page, so Back can step back to it
  function follow() {
    const b = current();
    const box = $("beach");
    if (!b) { if (box.open) box.close(); return; }
    $("beach-page").dataset.big = b.id;
    $("beach-page").replaceChildren(...page(b));
    $("big-share").textContent = "Share";
    if (!box.open) box.showModal();
    $("beach-page").scrollTop = 0;
    $("big-name").focus();
  }
  function closeBig() {
    if (!current()) return;
    if (opened) return history.back();
    history.replaceState(null, "", location.pathname + location.search);
    follow(); // replaceState sends no hashchange
  }

  // ---- Set up
  for (const node of document.querySelectorAll("[data-count]")) node.textContent = BIG_THINGS.length;
  $("gone-list").append(...BIG_GONE.map(([name, what]) => el("li", {}, el("strong", { textContent: name }), `. ${what}`)));
  for (const [id, label] of Object.entries(NEEDS)) {
    const input = el("input", { type: "radio", name: "need", value: id, checked: id === choice.need });
    input.addEventListener("change", () => { choice.need = id; choice.all = false; render(); });
    $("needs").append(el("label", {}, input, label));
  }
  for (const state of Object.keys(START_TOWNS)) if (STATES[state]) {
    $("start").append(Object.assign(el("optgroup", {}, ...START_TOWNS[state].map((t) => el("option", { value: t.id, textContent: t.name }))), { label: STATES[state] }));
  }
  $("start").value = start.id;
  $("to").append(...[...$("start").children].map((group) => group.cloneNode(true)));
  function driveTo(id) {
    dest = towns.find((t) => t.id === id) ?? null;
    write(TO_KEY, dest?.id ?? null);
    $("to").value = dest?.id ?? "";
    $("far-label").hidden = Boolean(dest); // a drive has its own limit
    choice.order = $("order").value = dest ? "near" : "known";
    $("order").querySelector('[value="near"]').textContent = dest ? "Along the drive" : "Nearest first";
    choice.all = false;
    render();
    renderTrip();
  }
  $("to").addEventListener("change", (e) => driveTo(e.target.value));
  $("trip-clear").addEventListener("click", () => { setTrip([]); $("find").scrollIntoView(); });
  $("save-map").addEventListener("click", saveMap);
  function startFrom(town) { start = town; $("start").value = town.id; write(START_KEY, town.id); render(); renderTrip(); }
  $("start").addEventListener("change", (e) => startFrom(towns.find((t) => t.id === e.target.value)));
  for (const [id, name] of Object.entries(STATES)) $("state").append(el("option", { value: id, textContent: name }));
  for (const id of ["far", "state", "order"]) $(id).addEventListener("change", (e) => { choice[id] = e.target.value; choice.all = false; render(); });
  for (const id of ["sure", "unseen"]) $(id).addEventListener("change", (e) => { choice[id] = e.target.checked; choice.all = false; render(); });
  $("more").addEventListener("click", () => { choice.all = true; render(); $("list").children[FIRST]?.querySelector("button").focus(); });
  $("reset").addEventListener("click", () => {
    Object.assign(choice, { need: "all", far: "", state: "", sure: false, unseen: false });
    for (const id of ["far", "state"]) $(id).value = "";
    for (const id of ["sure", "unseen"]) $(id).checked = false;
    document.querySelector('[name="need"][value="all"]').checked = true;
    driveTo("");
  });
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
  $("big-share").addEventListener("click", async () => {
    const b = current();
    try {
      if (navigator.share) await navigator.share({ title: b.name, text: `${b.name}, ${b.town} ${SHORT[b.state]}.`, url: location.href });
      else { await navigator.clipboard.writeText(location.href); $("big-share").textContent = "Link copied"; }
    } catch (error) { if (error.name !== "AbortError") $("big-share").textContent = "Copy the address above"; }
  });
  $("big-close").addEventListener("click", closeBig);
  $("beach").addEventListener("cancel", (e) => { e.preventDefault(); closeBig(); });
  $("beach").addEventListener("click", (e) => { if (e.target === $("beach")) closeBig(); });
  addEventListener("hashchange", (e) => { opened = byId.has(new URL(e.newURL).hash.slice(1)); follow(); });
  setUpMap();
  driveTo(trip.length ? read(TO_KEY) : null); // a drive is only kept while it has stops
  tally();
  follow();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
