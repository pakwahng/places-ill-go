// The summer beaches page: ranks data/beaches.js by what the visitor wants and the day they're going, and opens a page for each one.
(() => {
  const { BEACHES, START_TOWNS } = window;
  const $ = (id) => document.getElementById(id);
  const STATES = { nsw: "New South Wales", qld: "Queensland", vic: "Victoria", sa: "South Australia", wa: "Western Australia", tas: "Tasmania", nt: "Northern Territory", act: "ACT" };
  const SHORT = { nsw: "NSW", qld: "Qld", vic: "Vic", sa: "SA", wa: "WA", tas: "Tas", nt: "NT" };
  const FIRST = 12; // cards shown before "Show more"
  const START_KEY = "places-ill-go:beach-start";
  const LIVE_KEY = "places-ill-go:beach-week";
  const HOUR = 36e5;
  const byId = new Map(BEACHES.list.map((b) => [b.id, b]));

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter((c) => c != null && c !== false && c !== ""));
    return node;
  };

  // ---- The day they're going. Dates are ISO text. Until they pick one, the page is a guide to any summer day.
  const DAYS = 7;
  const now = new Date();
  const dates = Array.from({ length: DAYS }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const iso = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    const long = day.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
    const short = day.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
    return { iso, long, short, label: ["Today", "Tomorrow"][i] ?? short };
  });
  const ANY_DAY = { iso: "", long: "any summer day", short: "Summer holidays", label: "Any day" };
  let day = ANY_DAY;

  // ---- Lifesavers. The exact hours cover one week, and any other day falls back on the usual summer pattern.
  const { PATROLS } = window;
  const hoursOn = (b) => (PATROLS && day.iso && day.iso >= PATROLS.from && day.iso <= PATROLS.to ? PATROLS.beaches[b.id]?.[day.iso] ?? [] : null);
  const monthDay = () => day.iso.slice(5);
  const inSeason = () => day === ANY_DAY || monthDay() >= "11-01" || monthDay() <= "04-30"; // the shortest season we rely on
  const inHolidays = () => day === ANY_DAY || monthDay() >= "12-20" || monthDay() <= "01-26"; // when the usual hours were checked
  const isWeekend = () => ["01-01", "01-26", "12-25", "12-26"].includes(monthDay()) || [0, 6].includes(new Date(`${day.iso}T12:00`).getDay());
  function patrolled(b) {
    const hours = hoursOn(b);
    if (hours) return hours.length > 0;
    if (!b.usual || !inSeason()) return false;
    return b.usual[0] === "daily" || (b.usual[0] === "weekends" && day !== ANY_DAY && isWeekend());
  }
  const clock = (time) => { const [h, m] = time.split(":").map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`; };
  const span = ([from, to]) => `${clock(from)} to ${clock(to)}`;
  function patrolText(b) {
    const hours = hoursOn(b);
    if (hours?.length) return `Patrolled ${hours.map(span).join(" and ")}`;
    if (!hours && b.usual) {
      const [when, ...times] = b.usual;
      if (!inSeason()) return "Patrols may have stopped for the season, check Beachsafe";
      if (when === "some") return `Patrolled some days, ${span(times)}`;
      if (when === "weekends") return `Usually patrolled on weekends and public holidays only, ${span(times)}`;
      return inHolidays() ? `Usually patrolled every day, ${span(times)}` : `Patrolled ${span(times)} in the summer holidays, maybe less now`;
    }
    return b.patrolUnsure ? "Patrol not confirmed, check Beachsafe" : "No patrol listed";
  }

  // ---- What people want. `score` puts the best first, and `why` says so on the card.
  // Beachsafe's rating is about waves and rips, so stingers, crocodiles and other currents count on top of it.
  const stingersNow = (b) => b.stingers && (day === ANY_DAY || monthDay() >= "11-01" || monthDay() <= "05-31");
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
    all: { label: "Best all round", order: "best all round first", score: (b) => b.family[0] + b.food[0] + b.sand[0] + b.surf[0] / 2 + safety(b) / 3 + (wellLiked(b) - 4) * 3 - (b.noSwim ? 6 : 0) + swimDay(b), why: (b) => b.best },
    kids: { label: "Little kids", order: "best for little kids first", score: (b) => b.family[0] * 3 + safety(b) + b.food[0] / 2 + (patrolled(b) ? 1 : 0) + swimDay(b) * 1.5, why: (b) => b.family[1], part: "family" },
    calm: { label: "An easy swim", order: "easiest swims first", score: (b) => safety(b) * 2 + (patrolled(b) ? 2 : 0) + b.family[0] + swimDay(b) * 2, why: (b) => b.rips, part: "hazard" },
    surf: { label: "Surf", order: "best surf first", score: (b) => b.surf[0] * 5 + wellLiked(b) + surfDay(b), why: (b) => b.surf[1], part: "surf" },
    food: { label: "Food nearby", order: "best for food first", score: (b) => b.food[0] * 5 + b.family[0] + wellLiked(b), why: (b) => b.food[1], part: "food" },
    sand: { label: "Beautiful sand", order: "best sand first", score: (b) => b.sand[0] * 5 + wellLiked(b), why: (b) => b.sand[1], part: "sand" },
    reviews: { label: "Top reviews", order: "best reviews first", score: wellLiked, why: (b) => (b.reviews ? `${b.reviews.score} out of 5 from ${b.reviews.count.toLocaleString("en-AU")} Tripadvisor reviews.` : "No score found."), part: "reviews" },
  };
  const hazardLevel = (n) => (n >= 9 ? "extreme" : n >= 7 ? "high" : n >= 4 ? "moderate" : "low");
  const hazardBadge = (b, short) => (b.noSwim ? el("span", { className: "hazard hazard-extreme", textContent: "Don't swim" })
    : b.hazard == null ? el("span", { textContent: "Not found" })
    : el("span", { className: `hazard hazard-${hazardLevel(b.hazard)}`, textContent: `${b.hazard}/10${short ? "" : ` ${hazardLevel(b.hazard)}`}` }));
  const dots = (n) => {
    const node = el("span", { className: "dots", role: "img", ariaLabel: `${n} out of 5` });
    for (let i = 1; i <= 5; i++) node.append(el("i", { className: i <= n ? "on" : "" }));
    return node;
  };

  // ---- Where they start
  const towns = Object.entries(START_TOWNS).filter(([state]) => STATES[state]).flatMap(([state, list]) => list.map((t) => ({ ...t, state })));
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } };
  let start = towns.find((t) => t.id === (read(START_KEY) ?? read("places-ill-go:start")?.id)) ?? towns[0];
  function km(b, from = start) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - from.lat) * rad / 2) ** 2 + Math.cos(b.lat * rad) * Math.cos(from.lat * rad) * Math.sin((b.lon - from.lon) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  const kmText = (b, from) => { const d = km(b, from); return `${(d < 20 ? Math.max(1, Math.round(d)) : d < 100 ? Math.round(d / 5) * 5 : Math.round(d / 10) * 10).toLocaleString("en-AU")} km away`; };

  // ---- Waves and weather, one request each for every beach, kept for an hour
  let live = null;
  async function loadLive() {
    const kept = read(LIVE_KEY);
    if (kept && Date.now() - kept.at < HOUR && BEACHES.list.every((b) => kept.byId[b.id])) return { byBeach: kept.byId, missing: "" };
    const at = `latitude=${BEACHES.list.map((b) => b.lat)}&longitude=${BEACHES.list.map((b) => b.lon)}&timezone=auto&forecast_days=${DAYS + 1}`;
    const get = async (url) => {
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error(`Forecast request failed: ${response.status}`);
      return response.json();
    };
    const [air, sea] = await Promise.allSettled([
      get(`https://api.open-meteo.com/v1/forecast?${at}&daily=temperature_2m_max,wind_speed_10m_max,uv_index_max,precipitation_probability_max`),
      get(`https://marine-api.open-meteo.com/v1/marine?${at}&daily=wave_height_max`),
    ]);
    if (air.status === "rejected" && sea.status === "rejected") throw air.reason;
    const byBeach = Object.fromEntries(BEACHES.list.map((b, i) => {
      const daily = air.value?.[i].daily;
      const water = sea.value?.[i].daily;
      return [b.id, { days: (daily ?? water).time.map((date, d) => ({
        date, wave: b.bay ? null : water?.wave_height_max[d] ?? null,
        ...(daily && { max: Math.round(daily.temperature_2m_max[d]), wind: Math.round(daily.wind_speed_10m_max[d]), uv: Math.round(daily.uv_index_max[d]), rain: daily.precipitation_probability_max[d] }),
      })) }];
    }));
    // Half a forecast is still useful, but only a whole one is worth keeping.
    const missing = air.status === "rejected" ? "The weather" : sea.status === "rejected" ? "The wave forecast" : "";
    if (!missing) write(LIVE_KEY, { at: Date.now(), byId: byBeach });
    return { byBeach, missing };
  }
  const liveDay = (b) => live?.[b.id]?.days.find((d) => d.date === day.iso);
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
  const choice = { need: "all", far: "", state: "", order: "best", patrolled: false, table: false, all: false };
  function found() {
    const need = NEEDS[choice.need];
    return BEACHES.list
      .filter((b) => (!choice.state || b.state === choice.state) && (!choice.far || km(b) <= Number(choice.far)) && (!choice.patrolled || patrolled(b)))
      .sort(choice.order === "near" ? (a, b) => km(a) - km(b) : (a, b) => need.score(b) - need.score(a));
  }

  const PARTS = [["surf", "Surf"], ["family", "Family"], ["food", "Food"], ["sand", "Sand"]];
  function scores(b) {
    const chosen = NEEDS[choice.need].part;
    const list = el("dl", { className: "scores" });
    const add = (part, label, value) => list.append(el("div", { className: part === chosen ? "is-chosen" : "" }, el("dt", { textContent: label }), el("dd", {}, value)));
    for (const [part, label] of PARTS) add(part, label, dots(b[part][0]));
    add("hazard", "Hazard", hazardBadge(b, true));
    add("reviews", "Reviews", b.reviews ? `${b.reviews.score} of 5` : "Not found");
    return list;
  }
  function picture(b, size) {
    if (size === "medium") return `photos/beaches/medium/${b.id}.jpg`;
    return b.photo.use ? `photos/${b.photo.use}.jpg` : `photos/beaches/${b.id}.jpg`;
  }
  function card(b) {
    const open = el("button", { type: "button", textContent: b.name, onclick: () => show(b.id) });
    return el("li", { className: "beach-card" },
      b.photo && el("img", { className: "photo", src: picture(b, "medium"), alt: b.photo.alt, loading: "lazy" }),
      el("div", { className: "beach-card-body" },
        el("div", {}, el("h3", {}, open), el("p", { className: "beach-where", textContent: `${b.area}, ${SHORT[b.state]}. ${kmText(b)}` })),
        el("p", { className: "beach-why", textContent: NEEDS[choice.need].why(b) }),
        b.noSwim && el("p", { className: "heads-up", textContent: b.noSwim }),
        el("div", { className: "beach-day" },
          el("p", { className: "beach-day-name", textContent: day.short }),
          !b.noSwim && el("p", { className: patrolled(b) ? "is-patrolled" : "", textContent: patrolText(b) }),
          liveText(b) && el("p", { textContent: liveText(b) })),
        scores(b)));
  }
  function table(list) {
    const head = el("tr", {}, ...["Beach", "Surf", "Family", "Hazard", "Food", "Sand", "Reviews", `Patrol, ${day.short}`, day !== ANY_DAY && "Weather", "Distance"].filter(Boolean).map((t) => el("th", { scope: "col", textContent: t })));
    const rows = list.map((b) => el("tr", {},
      el("th", { scope: "row" }, el("button", { type: "button", textContent: b.name, onclick: () => show(b.id) })),
      el("td", {}, dots(b.surf[0])), el("td", {}, dots(b.family[0])), el("td", {}, hazardBadge(b)), el("td", {}, dots(b.food[0])), el("td", {}, dots(b.sand[0])),
      el("td", { textContent: b.reviews ? `${b.reviews.score} (${b.reviews.count.toLocaleString("en-AU")})` : "Not found" }),
      el("td", { textContent: b.noSwim ? "Don't swim" : patrolText(b).replace("Patrolled ", "") }),
      day !== ANY_DAY && el("td", { textContent: liveText(b) || "Not loaded" }),
      el("td", { textContent: kmText(b).replace(" away", "") })));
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
    $("more").textContent = `Show all ${list.length} beaches`;
    $("as-table").setAttribute("aria-pressed", choice.table);
    const order = choice.order === "near" ? `nearest to ${start.name} first` : NEEDS[choice.need].order;
    $("result-line").textContent = none ? "" : `${list.length} ${choice.patrolled ? "patrolled " : ""}${list.length === 1 ? "beach" : "beaches"}${choice.state ? ` in ${STATES[choice.state]}` : ""} for ${day.long}, ${order}.`;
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
        el("span", { textContent: `${kmText(o, b)}. Family ${o.family[0]} of 5${o.hazard == null ? "" : `, hazard ${o.hazard}/10`}. ${patrolText(o)}.` })))));
  }
  function page(b) {
    const facts = el("dl", { className: "beach-facts" });
    const fact = (label, badge, text, ...more) => facts.append(el("div", {}, el("dt", {}, el("span", { textContent: label }), badge), el("dd", {}, text, ...more)));
    const link = (text, href) => el("a", { textContent: text, href });
    fact("Rips and hazards", hazardBadge(b), `${b.rips} `, link("Check Beachsafe for today", b.beachsafe));
    const says = `${day === ANY_DAY ? "" : `${day.long}: `}${patrolText(b)}. `;
    const more = b.patrol ? `In the summer holidays: ${b.patrol}` : b.patrolNote ?? "With no flags, there's nobody to help if you get into trouble.";
    // For any summer day, the pattern in full already says what patrolText would.
    fact("Lifesavers", null, day === ANY_DAY && b.patrol ? `${more} ` : `${says}${more} `, link("Check Beachsafe before you go", b.beachsafe));
    fact("Family", dots(b.family[0]), b.family[1]);
    fact("Surf", dots(b.surf[0]), b.surf[1]);
    fact("Food", dots(b.food[0]), b.food[1]);
    fact("Sand", dots(b.sand[0]), b.sand[1]);
    if (b.reviews) fact("Reviews", el("span", { textContent: `${b.reviews.score} of 5` }), `${b.reviews.count.toLocaleString("en-AU")} Tripadvisor reviews${b.reviews.say ? `. ${b.reviews.say} ` : ". "}`, link("See the source", b.reviews.url));
    else fact("Reviews", null, "No reliable score found.");
    const { photo } = b;
    return [
      photo ? el("img", { src: picture(b), alt: photo.alt }) : el("div", { className: "no-photo" }),
      el("div", { className: "beach-body" },
        el("h2", { id: "beach-name", tabIndex: -1, textContent: b.name }),
        el("p", { className: "beach-where", textContent: `${b.area}, ${STATES[b.state]}. ${kmText(b)} from ${start.name}, in a straight line.` }),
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
    else if (missing) line.replaceChildren(`${missing} didn't load, so the order leaves it out. `, el("button", { type: "button", textContent: "Try again", onclick: () => { missing = ""; live = null; showLive(); } }));
    else line.textContent = "Waves, wind and temperature are a computer forecast. Check Beachsafe before you swim.";
  }
  async function showLive() {
    if (day !== ANY_DAY && !live && !missing && !loading) {
      loading = true;
      liveLine();
      try {
        const result = await loadLive();
        live = result.byBeach;
        missing = result.missing;
        render();
      } catch { missing = "The weather and wave forecast"; /* the page works without it */ }
      loading = false;
    }
    liveLine();
  }

  // ---- Set up
  function setUp() {
    for (const node of document.querySelectorAll("[data-count]")) node.textContent = BEACHES.list.length;
    $("deaths").replaceChildren(BEACHES.deaths.text, " ", el("a", { textContent: "Source", href: BEACHES.deaths.url }));
    for (const [id, need] of Object.entries(NEEDS)) {
      const input = el("input", { type: "radio", name: "need", value: id, checked: id === choice.need });
      input.addEventListener("change", () => { choice.need = id; choice.all = false; render(); });
      $("needs").append(el("label", {}, input, need.label));
    }
    $("day").append(...[ANY_DAY, ...dates].map((d) => el("option", { value: d.iso, textContent: d.label })));
    $("day").value = day.iso;
    $("day").addEventListener("change", (e) => { day = dates.find((d) => d.iso === e.target.value) ?? ANY_DAY; render(); showLive(); });
    for (const state of Object.keys(START_TOWNS)) if (STATES[state]) {
      $("start").append(Object.assign(el("optgroup", {}, ...START_TOWNS[state].map((t) => el("option", { value: t.id, textContent: t.name }))), { label: STATES[state] }));
    }
    $("start").value = start.id;
    $("start").addEventListener("change", (e) => { start = towns.find((t) => t.id === e.target.value); write(START_KEY, start.id); render(); });
    const used = new Set(BEACHES.list.map((b) => b.state));
    for (const [id, name] of Object.entries(STATES)) if (used.has(id)) $("state").append(el("option", { value: id, textContent: name }));
    for (const id of ["far", "state", "order"]) $(id).addEventListener("change", (e) => { choice[id] = e.target.value; choice.all = false; render(); });
    $("patrolled").addEventListener("change", (e) => { choice.patrolled = e.target.checked; render(); });
    $("as-table").addEventListener("click", () => { choice.table = !choice.table; render(); });
    $("more").addEventListener("click", () => { choice.all = true; render(); $("list").children[FIRST]?.querySelector("button").focus(); });
    $("reset").addEventListener("click", () => {
      Object.assign(choice, { far: "", state: "", patrolled: false });
      $("far").value = $("state").value = ""; $("patrolled").checked = false;
      render();
    });
    $("locate").addEventListener("click", () => {
      $("locate").disabled = true;
      const done = (text) => { $("locate").disabled = false; if (text) $("result-line").textContent = text; };
      if (!navigator.geolocation) return done("This browser can't share your location. Choose a town instead.");
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        // Stays in this page: only the nearest town is remembered.
        const here = { lat: coords.latitude, lon: coords.longitude };
        const near = towns.map((t) => [Math.hypot(t.lat - here.lat, (t.lon - here.lon) * Math.cos(here.lat * Math.PI / 180)), t]).sort((a, b) => a[0] - b[0])[0][1];
        start = near; $("start").value = near.id; write(START_KEY, near.id);
        choice.order = $("order").value = "near";
        render(); done();
      }, () => done("Your location wasn't shared. Choose a town instead."), { timeout: 10000, maximumAge: 6e5 });
    });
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
    render();
    follow();
    showLive();
    if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  setUp();
})();
