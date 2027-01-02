// The summer beaches page: ranks data/beaches.js by what the visitor wants and the day they're going, and opens a page for each one.
(() => {
  const { BEACHES, OUTDOORS } = window;
  const FACTS = window.BEACH_FACTS;
  const { el, STATES, SHORT, days: dates, kmBetween, kmWords, saveButton, tripButton, weatherOn, waveOn } = OUTDOORS;
  const $ = (id) => document.getElementById(id);
  const WHERE = { ...STATES, bali: "Bali" }, WHERE_SHORT = { ...SHORT, bali: "Bali" };
  // Ocean pools and Bali's beaches have no Beachsafe rating and the like, so they stay out of the main list until someone asks for them.
  const isMain = (b) => !b.pool && b.state !== "bali";
  const FIRST = 12; // cards shown before "Show more"
  const byId = new Map(BEACHES.list.map((b) => [b.id, b]));

  // ---- The day they're going. Dates are ISO text. Until they pick one, the page is a guide to any summer day.
  const ANY_DAY = { iso: "", long: "any summer day", short: "Summer holidays", label: "Any day" };
  let day = OUTDOORS.dayFrom(new URLSearchParams(location.search).get("day")) ?? ANY_DAY;

  const patrolled = (b) => OUTDOORS.patrol(b, day.iso).on;
  const patrolText = (b) => OUTDOORS.patrol(b, day.iso).text;

  // ---- What people want. `score` puts the best first, and `why` says so on the card.
  // Beachsafe's rating is about waves and rips, so stingers, crocodiles and other currents count on top of it.
  const stingersNow = (b) => b.stingers && (day === ANY_DAY || day.iso.slice(5) >= "11-01" || day.iso.slice(5) <= "05-31");
  const surfScore = (b) => b.surf?.[0] ?? 0;
  const safety = (b) => (b.noSwim ? 0 : Math.max(0, 10 - (b.hazard ?? 6) - (stingersNow(b) ? 4 : 0) - (b.strong ? 4 : 0)));
  // A 4.8 from five people shouldn't beat a 4.7 from two thousand, so small counts lean towards the usual 4.4.
  const wellLiked = (b) => (b.reviews ? (b.reviews.score * b.reviews.count + 4.4 * 100) / (b.reviews.count + 100) : 4.4);
  // A rough, wet or cold day moves a swimming beach down. Surfers want some waves, but not huge ones.
  function swimDay(b) {
    const d = liveDay(b);
    if (!d) return 0;
    return -Math.min(5, Math.max(0, (d.wave ?? 0) - 1.2) * 2 + Math.max(0, (d.wind ?? 0) - 25) / 10 + (d.rain > 60 ? 0.5 : 0) + Math.max(0, 20 - (d.max ?? 20)) / 5);
  }
  function surfDay(b) {
    const wave = liveDay(b)?.wave;
    return wave == null ? 0 : wave < 0.7 ? -4 : wave < 1 ? -1 : wave <= 2.5 ? 1 : -3;
  }
  const NEEDS = {
    all: { label: "Best all round", order: "best all round first", score: (b) => b.family[0] + b.food[0] + (b.sand?.[0] ?? 3) + surfScore(b) / 2 + safety(b) / 3 + (wellLiked(b) - 4) * 3 - (b.noSwim ? 6 : 0) + swimDay(b), why: (b) => b.best },
    kids: { label: "Little kids", order: "best for little kids first", score: (b) => b.family[0] * 3 + safety(b) + b.food[0] / 2 + (patrolled(b) ? 1 : 0) + swimDay(b) * 1.5, why: (b) => b.family[1], part: "family" },
    calm: { label: "An easy swim", order: "easiest swims first", score: (b) => safety(b) * 2 + (patrolled(b) ? 2 : 0) + b.family[0] + swimDay(b) * 2, why: (b) => b.rips, part: "hazard" },
    surf: { label: "Surf", order: "best surf first", score: (b) => surfScore(b) * 5 + wellLiked(b) + surfDay(b), why: (b) => b.surf?.[1] ?? "", part: "surf" },
    food: { label: "Food nearby", order: "best for food first", score: (b) => b.food[0] * 5 + b.family[0] + wellLiked(b), why: (b) => b.food[1], part: "food" },
    sand: { label: "Beautiful sand", order: "best sand first", score: (b) => b.sand[0] * 5 + wellLiked(b), why: (b) => b.sand[1], part: "sand" },
    reviews: { label: "Top reviews", order: "best reviews first", score: wellLiked, why: (b) => (b.reviews ? `${b.reviews.score} out of 5 from ${b.reviews.count.toLocaleString("en-AU")} Tripadvisor reviews.` : "No score found."), part: "reviews" },
  };
  const byOrder = new Map(BEACHES.list.map((b, i) => [b, i]));
  NEEDS.pools = { label: "Pools and lagoons", order: "best known first", score: (b) => -byOrder.get(b), why: (b) => b.best };
  NEEDS.saved = { ...NEEDS.all, label: "Saved", order: "your saved ones, best first" };
  const hazardLevel = (n) => (n >= 9 ? "extreme" : n >= 7 ? "high" : n >= 4 ? "moderate" : "low");
  const hazardBadge = (b, short) => (b.noSwim ? el("span", { className: "hazard hazard-extreme", textContent: "Don't swim" })
    : b.hazard == null ? el("span", { textContent: isMain(b) ? "Not found" : "Not rated" })
    : el("span", { className: `hazard hazard-${hazardLevel(b.hazard)}`, textContent: `${b.hazard}/10${short ? "" : ` ${hazardLevel(b.hazard)}`}` }));
  const dots = (n) => {
    const node = el("span", { className: "dots", role: "img", ariaLabel: `${n} out of 5` });
    for (let i = 1; i <= 5; i++) node.append(el("i", { className: i <= n ? "on" : "" }));
    return node;
  };

  // ---- Where they start
  let start = OUTDOORS.findStart();
  const km = (b, from = start) => kmBetween(b, from);
  const kmText = (b, from) => kmWords(km(b, from));

  // ---- Waves and weather on the day, once they've loaded
  function liveDay(b) {
    const air = day.iso ? weatherOn(b, day.iso) : null, wave = day.iso ? waveOn(b, day.iso) : null;
    return air || wave != null ? { ...air, wave } : null;
  }
  function liveText(b, full) {
    const d = liveDay(b);
    if (!d) return "";
    const size = d.wave == null ? "" : d.wave < 1 ? "small" : d.wave < 2 ? "medium" : "big";
    const known = d.max != null;
    const parts = [known && `${d.max}°`, size && `${size} waves to ${d.wave.toFixed(1)} m`, known && `wind to ${d.wind} km/h`];
    if (full && known) parts.push(`UV ${d.uv}`, `${d.rain}% chance of rain`);
    return parts.filter(Boolean).join(", ");
  }

  // ---- The list
  const fact = (b) => FACTS[b.id] ?? {};
  // What it has to have. `say` is what the card shows when someone asks for it.
  const MUST = {
    toilets: { label: "Toilets", has: (b) => fact(b).toilets },
    parking: { label: "Parking", has: (b) => fact(b).parking },
    dogs: { label: "Dogs allowed", has: (b) => fact(b).dogs?.[0], say: (b) => `Dogs: ${fact(b).dogs[1]}` },
    access: { label: "Wheelchair access to the sand", has: (b) => fact(b).access, say: (b) => `Access: ${fact(b).access[0]}` },
    snorkel: { label: "Snorkelling", has: (b) => fact(b).snorkel, say: (b) => `Snorkelling: ${fact(b).snorkel[0]}` },
    patrolled: { label: "Usually patrolled", has: (b) => patrolled(b) },
  };
  const choice = { need: "all", far: "", state: "", order: "best", must: new Set(), table: false, all: false };
  const inList = (b) => (choice.need === "saved" ? OUTDOORS.isSaved("beach", b) : choice.need === "pools" ? b.pool : choice.state === "bali" ? b.state === "bali" : isMain(b));
  const byName = OUTDOORS.nameSearch({ hint: "Bondi, Gold Coast, Sanur", about: (b) => [b.name, `${b.area} ${WHERE[b.state]}`, b.best], redraw: () => { choice.all = false; render(); } });
  function found() {
    if (byName.text) return byName.find([...BEACHES.list].sort((a, b) => km(a) - km(b)));
    const need = NEEDS[choice.need];
    return BEACHES.list
      .filter((b) => inList(b) && (!choice.state || b.state === choice.state) && (!choice.far || b.state === "bali" || km(b) <= Number(choice.far)) && [...choice.must].every((id) => MUST[id].has(b)))
      .sort(choice.order === "near" ? (a, b) => km(a) - km(b) : (a, b) => need.score(b) - need.score(a));
  }

  const PARTS = [["surf", "Surf"], ["family", "Family"], ["food", "Food"], ["sand", "Sand"]];
  function scores(b) {
    const chosen = NEEDS[choice.need].part;
    const list = el("dl", { className: "scores" });
    const add = (part, label, value) => list.append(el("div", { className: part === chosen ? "is-chosen" : "" }, el("dt", { textContent: label }), el("dd", {}, value)));
    for (const [part, label] of PARTS) if (b[part]) add(part, label, dots(b[part][0]));
    add("hazard", "Hazard", hazardBadge(b, true));
    if (isMain(b)) add("reviews", "Reviews", b.reviews ? `${b.reviews.score} of 5` : "Not found");
    return list;
  }
  function picture(b, size) {
    if (size === "medium") return `photos/beaches/medium/${b.id}.jpg`;
    return b.photo.use ? `photos/${b.photo.use}.jpg` : `photos/beaches/${b.id}.jpg`;
  }
  function card(b) {
    const open = el("button", { type: "button", textContent: b.name, onclick: () => show(b.id) });
    return el("li", { className: "beach-card" }, saveButton("beach", b),
      b.photo && el("img", { className: "photo", src: picture(b, "medium"), alt: b.photo.alt, loading: "lazy" }),
      el("div", { className: "beach-card-body" },
        el("div", {}, el("h3", {}, open), el("p", { className: "beach-where", textContent: `${b.area}, ${WHERE_SHORT[b.state]}${b.state === "bali" ? "" : `. ${kmText(b)}`}` })),
        el("p", { className: "beach-why", textContent: NEEDS[choice.need].why(b) || b.best }),
        ...[...choice.must].filter((id) => MUST[id].say && MUST[id].has(b)).map((id) => el("p", { textContent: MUST[id].say(b) })),
        b.noSwim && el("p", { className: "heads-up", textContent: b.noSwim }),
        b.pool && el("p", { textContent: b.pool.cost }),
        (isMain(b) || liveText(b)) && el("div", { className: "beach-day" },
          el("p", { className: "beach-day-name", textContent: day.short }),
          !b.noSwim && isMain(b) && el("p", { className: patrolled(b) ? "is-patrolled" : "", textContent: patrolText(b) }),
          liveText(b) && el("p", { textContent: liveText(b) })),
        scores(b)));
  }
  function table(list) {
    const head = el("tr", {}, ...["Beach", "Surf", "Family", "Hazard", "Food", "Sand", "Reviews", `Patrol, ${day.short}`, day !== ANY_DAY && "Weather", "Distance"].filter(Boolean).map((t) => el("th", { scope: "col", textContent: t })));
    const rows = list.map((b) => el("tr", {},
      el("th", { scope: "row" }, el("button", { type: "button", textContent: b.name, onclick: () => show(b.id) })),
      el("td", {}, b.surf ? dots(b.surf[0]) : "Not for surf"), el("td", {}, dots(b.family[0])), el("td", {}, hazardBadge(b)), el("td", {}, dots(b.food[0])), el("td", {}, b.sand ? dots(b.sand[0]) : "None"),
      el("td", { textContent: b.reviews ? `${b.reviews.score} (${b.reviews.count.toLocaleString("en-AU")})` : "Not found" }),
      el("td", { textContent: b.noSwim ? "Don't swim" : !isMain(b) ? "Open for details" : patrolText(b).replace("Patrolled ", "") }),
      day !== ANY_DAY && el("td", { textContent: liveText(b) || "Not loaded" }),
      el("td", { textContent: b.state === "bali" ? "Bali" : kmText(b).replace(" away", "") })));
    return el("table", {}, el("thead", {}, head), el("tbody", {}, ...rows));
  }
  function render() {
    const list = found();
    const shown = choice.all ? list : list.slice(0, FIRST);
    const none = !list.length;
    $("none").hidden = !none;
    $("list").hidden = choice.table || none;
    $("table").hidden = !choice.table || none;
    $("list").replaceChildren(...(choice.table ? [] : shown.map(card)));
    $("table").replaceChildren(...(choice.table ? [table(list)] : []));
    $("more").hidden = choice.table || shown.length === list.length;
    $("more").textContent = `Show all ${list.length}`;
    $("as-table").setAttribute("aria-pressed", choice.table);
    const order = choice.order === "near" ? `nearest to ${start.name} first` : NEEDS[choice.need].order;
    $("result-line").textContent = none ? "" : byName.text ? `${list.length} ${list.length === 1 ? "match" : "matches"} for “${byName.text}”. Clear the name to use the other choices.` : `${list.length} ${choice.need === "pools" ? (list.length === 1 ? "pool or lagoon" : "pools and lagoons") : list.length === 1 ? "beach" : "beaches"}${choice.state ? ` in ${WHERE[choice.state]}` : ""} for ${day.long}, ${order}.`;
    pins(list);
  }

  // ---- Map
  let map, layer;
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
    layer = L.layerGroup().addTo(map);
  }
  function pins(list) {
    if (!map) return;
    layer.clearLayers();
    list.forEach((b, i) => {
      const icon = L.divIcon({ className: "beach-pin", html: String(i + 1), iconSize: [28, 28] });
      // Better matches sit on top where pins overlap.
      L.marker([b.lat, b.lon], { icon, title: b.name, alt: b.name, zIndexOffset: (list.length - i) * 100 }).on("click", () => show(b.id)).addTo(layer);
    });
    if (list.length) map.fitBounds(list.map((b) => [b.lat, b.lon]), { padding: [36, 36], maxZoom: 12, animate: false });
  }

  // ---- One beach
  // Somewhere else to go when this one is full or rough.
  function nearby(b) {
    const others = BEACHES.list.filter((o) => o !== b && !o.noSwim && km(o, b) <= 100).sort((x, y) => km(x, b) - km(y, b)).slice(0, 3);
    return others.length > 0 && el("div", { className: "nearby" }, el("h3", { textContent: "If it's too busy or rough" }),
      el("ul", {}, ...others.map((o) => el("li", {},
        el("button", { type: "button", textContent: o.name, onclick: () => show(o.id) }),
        el("span", { textContent: `${kmText(o, b)}. Family ${o.family[0]} of 5${o.hazard == null ? "" : `, hazard ${o.hazard}/10`}. ${isMain(o) ? `${patrolText(o)}.` : ""}` })))));
  }
  function page(b) {
    const facts = el("dl", { className: "beach-facts" });
    const say = (label, badge, text, ...more) => facts.append(el("div", {}, el("dt", {}, el("span", { textContent: label }), badge), el("dd", {}, text, ...more)));
    const link = (text, href) => el("a", { textContent: text, href });
    const here = fact(b), source = (href) => href && link("Source", href);
    if (b.pool) {
      say("The pool", null, b.pool.size);
      say("Cost and hours", null, `${b.pool.cost} `, b.pool.url && link("Check before you go", b.pool.url));
    }
    say(b.pool ? "Safety" : "Rips and hazards", b.hazard == null && !isMain(b) ? null : hazardBadge(b), `${b.rips} `, b.beachsafe && link("Check Beachsafe for today", b.beachsafe));
    if (isMain(b)) {
      const says = `${day === ANY_DAY ? "" : `${day.long}: `}${patrolText(b)}. `;
      const more = b.patrol ? `In the summer holidays: ${b.patrol}` : b.patrolNote ?? "With no flags, there's nobody to help if you get into trouble.";
      // For any summer day, the pattern in full already says what patrolText would.
      say("Lifesavers", null, day === ANY_DAY && b.patrol ? `${more} ` : `${says}${more} `, link("Check Beachsafe before you go", b.beachsafe));
    }
    say(b.pool ? "Kids" : "Family", dots(b.family[0]), b.family[1]);
    if (b.surf) say("Surf", dots(b.surf[0]), b.surf[1]);
    if (here.snorkel) say("Snorkelling", null, `${here.snorkel[0]} `, source(here.snorkel[1]));
    say("Food", dots(b.food[0]), b.food[1]);
    if (b.sand) say("Sand", dots(b.sand[0]), b.sand[1]);
    const has = [here.toilets && (here.wc ? "toilets, with an accessible one" : "toilets"), here.parking && "parking", ...(here.more ?? [])].filter(Boolean);
    if (has.length) say("What's there", null, `${OUTDOORS.upper(has.join(", "))}.`);
    if (here.access) say("Wheelchair access", null, `${here.access[0]} `, source(here.access[1]));
    if (here.dogs) say("Dogs", null, `${here.dogs[1]} `, source(here.dogs[2]));
    if (b.reviews) say("Reviews", el("span", { textContent: `${b.reviews.score} of 5` }), `${b.reviews.count.toLocaleString("en-AU")} Tripadvisor reviews${b.reviews.say ? `. ${b.reviews.say} ` : ". "}`, link("See the source", b.reviews.url));
    else if (isMain(b)) say("Reviews", null, "No reliable score found.");
    const { photo } = b;
    return [
      photo ? el("img", { src: picture(b), alt: photo.alt }) : el("div", { className: "no-photo" }),
      el("div", { className: "beach-body" },
        el("h2", { id: "beach-name", tabIndex: -1, textContent: b.name }),
        el("p", { className: "beach-where", textContent: `${b.area}, ${WHERE[b.state]}.${b.state === "bali" ? "" : ` ${kmText(b)} from ${start.name}, in a straight line.`}` }),
        el("p", { textContent: b.best }),
        b.boat && el("p", { textContent: b.boat }),
        liveText(b) && el("p", { className: "beach-live", textContent: `${day.long}: ${liveText(b, true)}.` }),
        b.noSwim && el("p", { className: "heads-up", textContent: b.noSwim }),
        stingersNow(b) && el("p", { className: "heads-up", textContent: b.stingers }),
        b.know && !(b.until && new Date() > new Date(`${b.until}T23:59`)) && el("p", { className: "heads-up", textContent: b.know }),
        facts,
        nearby(b),
        el("p", { className: "actions" },
          el("a", { className: "button primary", textContent: "Get directions", href: `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lon}` }),
          saveButton("beach", b), tripButton("beach", b),
          b.guide && link("Plan a day around it", `./${b.state === "vic" ? "" : `?state=${b.state}`}#${b.guide}`),
          ...(b.links ?? []).map(([text, href]) => link(text, href))),
        photo && el("p", { className: "credit" }, `${photo.alt}. Photo: `, link(photo.credit, photo.source), ", ", link(photo.licence, photo.licenceUrl), photo.cropped ? ", cropped" : "")),
    ];
  }
  function show(id) { if (location.hash !== `#${id}`) location.hash = id; else follow(); }
  let opened = false; // whether a beach was opened from this page, so Back can step back to it
  function follow() {
    const b = byId.get(location.hash.slice(1));
    const box = $("beach");
    if (!b) { if (box.open) box.close(); return; }
    $("beach-page").replaceChildren(...page(b));
    $("beach-share").textContent = "Share";
    if (!box.open) box.showModal();
    $("beach-page").scrollTop = 0;
    $("beach-name").focus();
  }
  function closeBeach() {
    if (!byId.has(location.hash.slice(1))) return;
    if (opened) history.back(); else history.replaceState(null, "", location.pathname + location.search);
  }

  // The forecast loads the first time they pick a day.
  let missing = "", loading = false;
  function liveLine() {
    const line = $("live-line");
    if (day === ANY_DAY) line.textContent = "Pick a day in the next week to add the weather and waves.";
    else if (loading) line.textContent = "Loading the weather and waves.";
    else if (missing) line.replaceChildren(`${missing} didn't load, so the order leaves it out. `, el("button", { type: "button", textContent: "Try again", onclick: () => { missing = ""; showLive(); } }));
    else line.textContent = "Waves, wind and temperature are a computer forecast. Check Beachsafe before you swim.";
  }
  async function showLive() {
    if (day !== ANY_DAY && !missing && !loading && !BEACHES.list.every((b) => weatherOn(b, day.iso))) {
      loading = true;
      liveLine();
      missing = await OUTDOORS.loadWeek(BEACHES.list, BEACHES.list.filter((b) => !b.bay));
      loading = false;
      render();
      if (byId.has(location.hash.slice(1))) follow();
    }
    liveLine();
  }

  // ---- Set up
  function setUp() {
    for (const node of document.querySelectorAll("[data-count]")) node.textContent = BEACHES.list.filter(isMain).length;
    $("deaths").replaceChildren(BEACHES.deaths.text, " ", el("a", { textContent: "Source", href: BEACHES.deaths.url }));
    for (const [id, need] of Object.entries(NEEDS)) {
      const input = el("input", { type: "radio", name: "need", value: id, checked: id === choice.need });
      input.addEventListener("change", () => { choice.need = id; choice.all = false; render(); });
      $("needs").append(el("label", {}, input, need.label));
    }
    $("day").append(...[ANY_DAY, ...dates].map((d) => el("option", { value: d.iso, textContent: d.label })));
    $("day").value = day.iso;
    $("day").addEventListener("change", (e) => { day = dates.find((d) => d.iso === e.target.value) ?? ANY_DAY; missing = ""; render(); showLive(); });
    $("start").append(...OUTDOORS.startOptions());
    $("start").value = start.id;
    $("start").addEventListener("change", (e) => { start = OUTDOORS.towns.find((t) => t.id === e.target.value); OUTDOORS.keepStart(start); render(); });
    const used = new Set(BEACHES.list.map((b) => b.state));
    for (const [id, name] of Object.entries(WHERE)) if (used.has(id)) $("state").append(el("option", { value: id, textContent: name }));
    for (const id of ["far", "state", "order"]) $(id).addEventListener("change", (e) => { choice[id] = e.target.value; choice.all = false; render(); });
    for (const [id, { label }] of Object.entries(MUST)) {
      const input = el("input", { type: "checkbox" });
      input.addEventListener("change", () => { choice.must[input.checked ? "add" : "delete"](id); choice.all = false; render(); });
      $("must").append(el("label", {}, input, label));
    }
    $("as-table").addEventListener("click", () => { choice.table = !choice.table; render(); });
    $("more").addEventListener("click", () => { choice.all = true; render(); $("list").children[FIRST]?.querySelector("button").focus(); });
    $("reset").addEventListener("click", () => {
      byName.clear();
      Object.assign(choice, { far: "", state: "", must: new Set() });
      $("far").value = $("state").value = "";
      for (const input of document.querySelectorAll("#must input")) input.checked = false;
      if (choice.need === "saved" || choice.need === "pools") { choice.need = "all"; document.querySelector('[name="need"][value="all"]').checked = true; }
      render();
    });
    $("locate").addEventListener("click", () => OUTDOORS.locate($("locate"), (town) => {
      start = town; $("start").value = town.id; OUTDOORS.keepStart(town);
      choice.order = $("order").value = "near";
      render();
    }, (text) => { $("result-line").textContent = text; }));
    $("beach-share").addEventListener("click", async () => {
      const b = byId.get(location.hash.slice(1));
      const about = { title: b.name, text: `${b.name}, ${b.area}`, url: location.href };
      try {
        if (navigator.share) await navigator.share(about);
        else { await navigator.clipboard.writeText(about.url); $("beach-share").textContent = "Link copied"; }
      } catch (error) { if (error.name !== "AbortError") $("beach-share").textContent = "Copy the address above"; }
    });
    $("beach-close").addEventListener("click", closeBeach);
    $("beach").addEventListener("cancel", (e) => { e.preventDefault(); closeBeach(); });
    $("beach").addEventListener("click", (e) => { if (e.target === $("beach")) closeBeach(); });
    addEventListener("hashchange", (e) => { opened = byId.has(new URL(e.newURL).hash.slice(1)); follow(); });
    // Closing without a step back leaves no hashchange, so follow() is called for that too.
    const replace = history.replaceState.bind(history);
    history.replaceState = (...args) => { replace(...args); follow(); };
    setUpMap();
    OUTDOORS.keepChoices("beaches");
    render();
    follow();
    showLive();
    if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  setUp();
})();
