// The bushwalks page: filters data/walks.js by what the visitor wants and where they start, and opens a page for each walk.
(() => {
  const { WALKS } = window;
  const $ = (id) => document.getElementById(id);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const GRADES = ["", "easy", "easy", "moderate", "hard", "very hard"];
  const COLOURS = ["", "low", "low", "moderate", "high", "extreme"];
  const NEEDS = { all: "Anything", falls: "Waterfalls", coast: "The coast", views: "Big views", forest: "Forest", kids: "Good with kids", dogs: "Dogs allowed", train: "No car needed", saved: "Saved" };
  const FIRST = 12; // cards shown before "Show more"
  const byId = new Map(WALKS.map((w) => [w.id, w]));

  const OUTDOORS = window.OUTDOORS;
  const { el, upper, STATES, SHORT, startOptions, kmBetween, kmWords, saveButton, tripButton, dayOut, suitLine, routeOf, makeMap, drawRoute, heights, saveRoute } = OUTDOORS;
  const link = (textContent, href) => el("a", { textContent, href });

  // ---- Today: seasons and dated closures
  const now = new Date();
  const passed = (iso) => now > new Date(`${iso}T23:59`);
  const closed = (w) => OUTDOORS.closed(w, when.day?.iso);
  const inSeason = (w) => OUTDOORS.inSeason(w, when.day?.iso);
  const season = (w) => (w.best ? `${MONTHS[w.best[0] - 1]} to ${MONTHS[w.best[1] - 1]}` : "");
  const notes = (w) => (w.know && !(w.knowUntil && passed(w.knowUntil)) ? w.know : "");
  const longDate = (iso) => new Date(`${iso}T12:00`).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

  // ---- Where they start
  let start = OUTDOORS.findStart();
  const km = (w, from = start) => kmBetween(w, from);
  const kmText = (w, from) => kmWords(km(w, from));

  // ---- The day they're going, once they pick one
  const when = OUTDOORS.dayPicker({ kind: "walk", select: $("day"), status: $("day-line"), spots: () => [...(current() ? [current()] : []), ...found().sort(ORDERS.near)], redraw: () => { render(); if (current()) follow(); } });

  // ---- The list
  const choice = { need: "all", far: "", long: "", hard: "", state: "", order: "near", now: false, all: false };
  function rightLength(w) {
    if (!choice.long) return true;
    if (choice.long === "overnight") return w.tags.includes("overnight");
    const [from, to] = choice.long.split("-").map(Number);
    return w.km > from && w.km <= to && !/days/.test(w.time);
  }
  const ORDERS = {
    near: (a, b) => km(a) - km(b),
    known: (a, b) => b.tags.includes("top") - a.tags.includes("top") || km(a) - km(b),
    short: (a, b) => a.km - b.km,
  };
  const found = () => WALKS
    .filter((w) => (choice.need === "all" || (choice.need === "saved" ? OUTDOORS.isSaved("walk", w) : w.tags.includes(choice.need))) && (!choice.state || w.state === choice.state) && (!choice.far || km(w) <= Number(choice.far))
      && rightLength(w) && (!choice.hard || w.grade <= Number(choice.hard)) && (!choice.now || (inSeason(w) && !closed(w))))
    .sort(ORDERS[choice.order]);

  const byName = OUTDOORS.nameSearch({ hint: "Otways, Wilsons Prom, waterfall", about: (w) => [w.name, `${w.park} ${w.start} ${w.guide ?? ""} ${STATES[w.state]}`, w.see], redraw: () => { choice.all = false; render(); } });
  const gradeText = (w) => (w.ours ? upper(GRADES[w.grade]) : `Grade ${w.grade}, ${GRADES[w.grade]}`);
  const gradeBadge = (w) => el("span", { className: `hazard hazard-${COLOURS[w.grade]}`, textContent: gradeText(w) });
  const size = (w) => `${w.km} km ${w.type}, ${w.time}`;
  const seasonText = (w) => (w.best ? `Best ${season(w)}${inSeason(w) ? "" : ". Not a good time now"}.` : "Good all year, but skip very hot days.");
  const closedNote = (w) => closed(w) && el("p", { className: "heads-up closed-now", textContent: `Closed now, until about ${longDate(w.closedUntil)}.` });

  // `rendered` is set on a picture made on a computer. Every one says so.
  const RENDERED = "Rendered picture, not a photo";

  function card(w) {
    return el("li", { className: "beach-card" }, saveButton("walk", w),
      w.photo ? el("img", { className: "photo", src: `photos/medium/${w.photo.use}.jpg`, alt: w.photo.alt, loading: "lazy" }) : el("div", { className: "walk-no-photo", ariaHidden: "true", textContent: w.park }),
      el("div", { className: "beach-card-body" },
        w.photo?.rendered && el("span", { className: "rendered", textContent: RENDERED }),
        el("div", {}, el("h3", {}, el("button", { type: "button", textContent: w.name, onclick: () => show(w.id) })),
          el("p", { className: "beach-where", textContent: `${w.park === w.name ? "" : `${w.park}, `}${SHORT[w.state]}. ${kmText(w)}` })),
        el("div", { className: "walk-size" }, gradeBadge(w), el("span", { textContent: `${size(w)}${climbing(w) >= 25 ? `, ${roughly(climbing(w))} m up` : ""}` })),
        el("p", { className: "beach-why", textContent: w.see }),
        closedNote(w),
        when.suits(w) && suitLine(when.suits(w), when.day),
        el("p", { className: "walk-known", textContent: seasonText(w) })));
  }
  function render() {
    const list = byName.text ? byName.find([...WALKS].sort(ORDERS.near)) : when.sort(found().filter((w) => !when.day || !closed(w)), (w) => (inSeason(w) ? 0 : -25));
    const shown = choice.all ? list : list.slice(0, FIRST);
    $("none").hidden = list.length > 0;
    $("list").replaceChildren(...shown.map(card));
    $("more").hidden = shown.length === list.length;
    $("more").textContent = `Show all ${list.length} walks`;
    const order = { near: `nearest to ${start.name} first`, known: "best known first", short: "shortest first" }[when.ready ? "day" : choice.order] ?? `the best weather on ${when.day.long} first`;
    $("result-line").textContent = list.length && byName.text ? `${list.length} ${list.length === 1 ? "walk" : "walks"} for “${byName.text}”. Clear the name to use the other choices.` : list.length ? `${list.length} ${list.length === 1 ? "walk" : "walks"}${choice.state ? ` in ${STATES[choice.state]}` : ""}, ${order}.` : "";
    pins(list);
    when.check();
  }

  // ---- Map
  const GREEN = "#2d6a45";
  let map, layer, lines;
  const line = (w) => window.WALK_LINES?.[w.id];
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
    for (const w of list) if (line(w)) L.polyline(routeOf(line(w)), { color: GREEN, weight: 4, opacity: 0.85 }).on("click", () => show(w.id)).addTo(lines);
    list.forEach((w, i) => {
      const icon = L.divIcon({ className: "beach-pin", html: String(i + 1), iconSize: [28, 28] });
      // Walks nearer the top of the list sit on top where pins overlap.
      L.marker([w.lat, w.lon], { icon, title: w.name, alt: w.name, zIndexOffset: (list.length - i) * 100 }).on("click", () => show(w.id)).addTo(layer);
    });
    if (list.length) map.fitBounds(list.map((w) => [w.lat, w.lon]), { padding: [36, 36], maxZoom: 12, animate: false });
  }

  // ---- One walk
  function nearby(w) {
    const others = WALKS.filter((o) => o !== w && !closed(o) && km(o, w) <= 100).sort((a, b) => km(a, w) - km(b, w)).slice(0, 3);
    return others.length > 0 && el("div", { className: "nearby" }, el("h3", { textContent: "Other walks close by" }),
      el("ul", {}, ...others.map((o) => el("li", {},
        el("button", { type: "button", textContent: o.name, onclick: () => show(o.id) }),
        el("span", { textContent: `${upper(kmText(o, w))}. ${size(o)}. ${gradeText(o)}.` })))));
  }
  // All the climbing in the whole walk. Going back the same way climbs every dip again.
  function climbing(w) {
    const { u, h } = line(w) ?? {};
    if (u == null) return null;
    return w.type === "return" ? 2 * u - (h.at(-1) - h[0]) : u;
  }
  const roughly = (m) => (m < 100 ? Math.round(m / 10) * 10 : Math.round(m / 50) * 50).toLocaleString("en-AU");
  function climbText(w) {
    const m = climbing(w);
    return m == null ? "" : m < 25 ? "Hardly any climbing" : `About ${roughly(m)} m of climbing`;
  }
  function page(w) {
    const facts = el("dl", { className: "beach-facts" });
    const fact = (label, ...value) => facts.append(el("div", {}, el("dt", { textContent: label }), el("dd", {}, ...value)));
    fact("Distance", `${w.km} km ${w.type}`);
    fact("Time", w.time);
    if (climbText(w)) fact("Climbing", `${climbText(w)} in all${w.type === "return" ? ", there and back" : ""}. Worked out from a height map, so it's an estimate.`);
    fact("How hard", gradeBadge(w), w.ours ? " This guide's estimate." : "");
    fact("Season", seasonText(w));
    fact("Start", w.start);
    fact("Dogs", w.tags.includes("dogs") ? "Allowed on a lead. Check the signs." : "Assume not. Most national parks don't allow them.");
    if (w.tags.includes("train")) fact("No car", "You can get there by train, bus or ferry. Check times before you go.");
    fact("Closures", link(`Check ${new URL(w.link).host.replace("www.", "")} before you go`, w.link));
    const { photo } = w;
    const has = window.L && line(w);
    return [
      photo ? el("img", { src: `photos/${photo.use}.jpg`, alt: photo.alt }) : el("div", { className: "no-photo" }),
      el("div", { className: "beach-body" },
        photo?.rendered && el("span", { className: "rendered", textContent: RENDERED }),
        el("h2", { id: "walk-name", tabIndex: -1, textContent: w.name }),
        el("p", { className: "beach-where", textContent: `${w.park === w.name ? "" : `${w.park}, `}${STATES[w.state]}. ${kmText(w)} from ${start.name}, in a straight line.` }),
        el("p", { textContent: w.see }),
        closedNote(w),
        when.suits(w) && suitLine(when.suits(w), when.day),
        notes(w) && el("p", { className: "heads-up", textContent: notes(w) }),
        has && el("h3", { textContent: "The route" }),
        has && el("div", { className: "map ride-map", id: "walk-map" }),
        has && el("p", { className: "ride-map-note" },
          line(w).part ? "Only part of this walk is on the map, so follow the signs. " : "A simplified line, so follow the signs and the park's own map. ",
          el("button", { type: "button", className: "text-button", textContent: "Save the route for your phone or watch (GPX)", onclick: () => saveRoute(w, line(w)) })),
        heights(line(w), { far: w.type === "return" ? "turns around at" : w.type === "loop" ? "comes back to" : "ends at" }),
        facts,
        dayOut("walk", w),
        nearby(w),
        el("p", { className: "actions" },
          el("a", { className: "button primary", textContent: "Get directions", href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(w.start)}` }),
          saveButton("walk", w), tripButton("walk", w),
          w.guide && link("Plan a day around it", `./${w.state === "vic" ? "" : `?state=${w.state}`}#${w.guide}`)),
        photo?.rendered && el("p", { className: "credit", textContent: `${RENDERED}. We found no photo of this walk that's free to use, so the real one may look different.` }),
        photo && !photo.rendered && el("p", { className: "credit" }, `${photo.alt}. Photo: `, link(photo.credit, photo.source), ", ", link(photo.licence, photo.licenceUrl), photo.cropped ? ", cropped" : "")),
    ];
  }
  const current = () => byId.get(location.hash.slice(1));
  function show(id) { if (location.hash !== `#${id}`) location.hash = id; else follow(); }
  let opened = false; // whether a walk was opened from this page, so Back can step back to it
  function follow() {
    const w = current();
    const box = $("beach");
    if (!w) { if (box.open) box.close(); return; }
    $("beach-page").replaceChildren(...page(w));
    $("walk-share").textContent = "Share";
    if (!box.open) box.showModal();
    $("beach-page").scrollTop = 0;
    $("walk-name").focus();
    drawRoute("walk-map", w, line(w), { colour: GREEN });
  }
  function closeWalk() {
    if (!current()) return;
    if (opened) return history.back();
    history.replaceState(null, "", location.pathname + location.search);
    follow(); // replaceState sends no hashchange
  }

  // ---- Set up
  for (const node of document.querySelectorAll("[data-count]")) node.textContent = WALKS.length;
  for (const [id, label] of Object.entries(NEEDS)) {
    const input = el("input", { type: "radio", name: "need", value: id, checked: id === choice.need });
    input.addEventListener("change", () => { choice.need = id; choice.all = false; render(); });
    $("needs").append(el("label", {}, input, label));
  }
  $("start").append(...startOptions());
  $("start").value = start.id;
  function startFrom(town) { start = town; $("start").value = town.id; OUTDOORS.keepStart(town); render(); }
  $("start").addEventListener("change", (e) => startFrom(OUTDOORS.towns.find((t) => t.id === e.target.value)));
  for (const [id, name] of Object.entries(STATES)) $("state").append(el("option", { value: id, textContent: name }));
  for (const id of ["far", "long", "hard", "state", "order"]) $(id).addEventListener("change", (e) => { choice[id] = e.target.value; choice.all = false; render(); });
  $("now").addEventListener("change", (e) => { choice.now = e.target.checked; choice.all = false; render(); });
  $("more").addEventListener("click", () => { choice.all = true; render(); $("list").children[FIRST]?.querySelector("button").focus(); });
  $("reset").addEventListener("click", () => {
    byName.clear();
    Object.assign(choice, { need: "all", far: "", long: "", hard: "", state: "", now: false });
    for (const id of ["far", "long", "hard", "state"]) $(id).value = "";
    $("now").checked = false;
    document.querySelector('[name="need"][value="all"]').checked = true;
    render();
  });
  $("locate").addEventListener("click", () => OUTDOORS.locate($("locate"), startFrom, (text) => { $("result-line").textContent = text; }));
  $("walk-share").addEventListener("click", async () => {
    const w = current();
    try {
      if (navigator.share) await navigator.share({ title: w.name, text: `${w.name}, ${w.park}. ${size(w)}.`, url: location.href });
      else { await navigator.clipboard.writeText(location.href); $("walk-share").textContent = "Link copied"; }
    } catch (error) { if (error.name !== "AbortError") $("walk-share").textContent = "Copy the address above"; }
  });
  $("walk-close").addEventListener("click", closeWalk);
  $("beach").addEventListener("cancel", (e) => { e.preventDefault(); closeWalk(); });
  $("beach").addEventListener("click", (e) => { if (e.target === $("beach")) closeWalk(); });
  addEventListener("hashchange", (e) => { opened = byId.has(new URL(e.newURL).hash.slice(1)); follow(); });
  setUpMap();
  OUTDOORS.keepChoices("walks");
  render();
  follow();
  // The route lines come last, so the page doesn't wait for them.
  const routes = el("script", { src: "data/walk-lines.js" });
  routes.addEventListener("load", () => { render(); follow(); });
  document.body.append(routes);
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
