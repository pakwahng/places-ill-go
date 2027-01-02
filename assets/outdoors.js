// What the bike rides, bushwalks, beaches and good today pages share: where people start, the week's weather and what suits it,
// route lines, the chart of ups and downs, and files to take along.
window.OUTDOORS = (() => {
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter((c) => c != null && c !== false && c !== ""));
    return node;
  };
  const svg = (tag, attributes, ...children) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, v);
    node.append(...children);
    return node;
  };

  const upper = (text) => text[0].toUpperCase() + text.slice(1);
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } };

  const STATES = { nsw: "New South Wales", vic: "Victoria", qld: "Queensland", sa: "South Australia", wa: "Western Australia", tas: "Tasmania", nt: "Northern Territory", act: "ACT" };
  const SHORT = { nsw: "NSW", qld: "Qld", vic: "Vic", sa: "SA", wa: "WA", tas: "Tas", nt: "NT", act: "ACT" };

  // ---- Where they start, kept for every one of these pages
  const START_KEY = "places-ill-go:beach-start";
  const towns = Object.entries(window.START_TOWNS).filter(([state]) => STATES[state]).flatMap(([state, list]) => list.map((t) => ({ ...t, state })));
  const findStart = () => towns.find((t) => t.id === read(START_KEY)) ?? towns.find((t) => t.id === window.homeStart());
  const keepStart = (town) => write(START_KEY, town.id);
  function kmBetween(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((a.lat - b.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lon - b.lon) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  const kmWords = (d) => `${(d < 20 ? Math.max(1, Math.round(d)) : d < 100 ? Math.round(d / 5) * 5 : Math.round(d / 10) * 10).toLocaleString("en-AU")} km away`;
  const startOptions = () => Object.keys(window.START_TOWNS).filter((state) => STATES[state])
    .map((state) => Object.assign(el("optgroup", {}, ...window.START_TOWNS[state].map((t) => el("option", { value: t.id, textContent: t.name }))), { label: STATES[state] }));
  // Stays in the page: only the nearest town is remembered.
  function locate(button, done, fail) {
    if (!navigator.geolocation) return fail("This browser can't share your location. Choose a town instead.");
    button.disabled = true;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const here = { lat: coords.latitude, lon: coords.longitude };
      button.disabled = false;
      done([...towns].sort((a, b) => kmBetween(a, here) - kmBetween(b, here))[0]);
    }, () => { button.disabled = false; fail("Your location wasn't shared. Choose a town instead."); }, { timeout: 10000, maximumAge: 6e5 });
  }

  // ---- The next seven days. Dates are ISO text.
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const iso = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    const long = day.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
    const short = day.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
    return { iso, long, short, label: ["Today", "Tomorrow"][i] ?? short };
  });
  // Seasons and closures on a day, or today without one. `best` is [first month, last month] and may run over the new year.
  const closed = (item, iso = days[0].iso) => Boolean(item.closedUntil) && iso <= item.closedUntil;
  function inSeason({ best }, iso = days[0].iso) {
    if (!best) return true;
    const month = Number(iso.slice(5, 7)), [from, to] = best;
    return from <= to ? month >= from && month <= to : month >= from || month <= to;
  }
  const dayFrom = (iso) => days.find((d) => d.iso === iso);

  // ---- The week's weather. Spots within about 10 km share a forecast, which is kept for an hour. Open-Meteo is free and needs no key.
  const WEEK_KEY = "places-ill-go:outdoor-week", HOUR = 36e5, AT_ONCE = 90;
  const AIR = "weather_code,temperature_2m_max,precipitation_probability_max,precipitation_sum,wind_gusts_10m_max,wind_speed_10m_max,uv_index_max";
  const fresh = (kept) => (kept && Date.now() - kept.at < HOUR ? kept : { at: Date.now(), air: {}, sea: {} });
  let week = fresh(read(WEEK_KEY));
  const airCell = (p) => `${p.lat.toFixed(1)},${p.lon.toFixed(1)}`, seaCell = (p) => `${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
  async function fill(part, cells, address, rows) {
    const missing = [...new Set(cells)].filter((c) => !week[part][c]);
    for (let i = 0; i < missing.length; i += AT_ONCE) {
      const some = missing.slice(i, i + AT_ONCE), spots = some.map((c) => c.split(","));
      const response = await fetch(`${address}latitude=${spots.map((s) => s[0])}&longitude=${spots.map((s) => s[1])}&timezone=auto&forecast_days=8`, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error(`Forecast request failed: ${response.status}`);
      const places = [await response.json()].flat();
      some.forEach((c, n) => { week[part][c] = Object.fromEntries(places[n].daily.time.map((date, d) => [date, rows(places[n].daily, d)])); });
    }
  }
  // `waves` are the beaches that face the open sea. Resolves to what couldn't be loaded, or "".
  async function loadWeek(spots, waves = []) {
    week = fresh(week);
    const [air, sea] = await Promise.allSettled([
      fill("air", spots.map(airCell), `https://api.open-meteo.com/v1/forecast?daily=${AIR}&`, (d, i) => ({
        code: d.weather_code[i], max: Math.round(d.temperature_2m_max[i]), rain: d.precipitation_probability_max[i], mm: d.precipitation_sum[i],
        gusts: Math.round(d.wind_gusts_10m_max[i]), wind: Math.round(d.wind_speed_10m_max[i]), uv: Math.round(d.uv_index_max[i]),
      })),
      fill("sea", waves.map(seaCell), "https://marine-api.open-meteo.com/v1/marine?daily=wave_height_max&", (d, i) => d.wave_height_max[i]),
    ]);
    write(WEEK_KEY, week);
    return air.status === "rejected" ? "The weather" : sea.status === "rejected" ? "The wave forecast" : "";
  }
  const weatherOn = (spot, iso) => week.air[airCell(spot)]?.[iso] ?? null;
  const waveOn = (beach, iso) => (beach.bay ? null : week.sea[seaCell(beach)]?.[iso] ?? null);

  const THUNDER = 95;
  // The daily code is the worst hour of the day, so the chance of rain decides first.
  function sky({ code, rain, mm }) {
    if (code >= THUNDER && rain >= 30) return "storms possible";
    if (rain >= 50 && mm >= 5) return "rain likely";
    if (rain >= 60) return "light rain likely";
    if (rain >= 30) return "chance of rain";
    return code <= 1 ? "sunny" : code === 2 ? "partly cloudy" : code === 45 || code === 48 ? "fog at times" : "mostly cloudy";
  }
  const weatherWords = (f) => `${f.max}°, ${sky(f)}, wind to ${f.wind} km/h`;

  // How well a day suits a ride, walk or swim: { points out of 100, label, why, stay: true when it's better not to go }.
  // Each part of the weather takes points off, and the worst part is the one the page mentions.
  const POOR_WET = /^(Poor|Don't|Not|No|Skip|Stay|Rare|Roads|Change)\b/; // how a guide's words for a wet day start when it isn't worth going
  const PER = {
    ride: (r, f) => [["heat", (f.max - 27) * 4], ["cold", (12 - f.max) * 3], ["wind", (f.wind - 20) * 2.5], ["rain", f.rain * .3 + Math.min(f.mm, 12) * 3], ["mud", r.kind === "mtb" && f.mm >= 5 ? 35 : 0]],
    walk: (w, f) => [["heat", (f.max - 25) * (w.grade > 2 ? 5 : 3.5)], ["cold", (9 - f.max) * 4], ["wind", (f.gusts - 40) * (w.grade > 3 || w.tags.includes("views") || w.tags.includes("coast") ? 1.5 : .8)], ["rain", f.rain * (w.tags.includes("falls") ? .15 : .3) + Math.min(f.mm, 12) * 2.5]],
    beach: (b, f, wave) => [["cool", (24 - f.max) * 4], ["waves", ((wave ?? 0) - 1.2) * 28], ["wind", (f.wind - 22) * 2.2], ["rain", f.rain * .25 + Math.min(f.mm, 12) * 2], ["heat", (f.max - 37) * 5]],
    place: (p, f) => {
      const has = (tag) => p.tags.includes(tag), [rain, mm] = has("rain") ? [.05, .3] : POOR_WET.test(p.wet) ? [.6, 4] : [.35, 2.5];
      return [["heat", (f.max - 29) * (has("hot") ? 2 : has("rain") ? 2.5 : has("walk") ? 5 : 4)], ["cold", (13 - f.max) * 2.5], ["wind", (f.gusts - 45) * (has("rain") ? .4 : 1)], ["rain", f.rain * rain + Math.min(f.mm, 12) * mm]];
    },
  };
  const WHY = {
    ride: { heat: "Hot, so start at sunrise.", cold: "Cold, so take gloves.", wind: "Windy. Ride out into it and home with it behind you.", rain: "Rain about, so take a jacket.", mud: "Rain will make the trails muddy. Give them a day or two to dry.", none: "Mild, dry and not too windy." },
    walk: { heat: "Hot, so start at sunrise and carry extra water.", cold: "Cold, so take warm layers.", wind: "Gusty, so take care on high or open ground.", rain: "Rain about, so expect slippery tracks.", none: "Comfortable walking weather." },
    beach: { cool: "A bit cool for swimming.", waves: "Big waves, so better to watch than to swim.", wind: "Windy on the sand.", rain: "Rain about.", heat: "Very hot sand. Go early or late.", none: "Warm with small waves." },
    place: { heat: "Hot, so go early or late.", cold: "Cold, so take warm layers.", wind: "Windy.", rain: "Rain about.", none: "Good weather for a day out." },
  };
  function suits(kind, item, iso) {
    const f = weatherOn(item, iso);
    if (!f) return null;
    const wave = kind === "beach" ? waveOn(item, iso) : null;
    const costs = PER[kind](item, f, wave).map(([name, cost]) => [name, Math.max(0, cost)]).sort((a, b) => b[1] - a[1]);
    const indoors = kind === "place" && item.tags.includes("rain"); // enough to do under a roof
    const storms = !indoors && f.code >= THUNDER && f.rain >= 50;
    // Hot and windy together is fire weather, so it counts sooner than either alone.
    const fire = kind !== "beach" && !indoors && !(kind === "place" && !item.tags.includes("walk")) && (f.max >= 38 || (f.max >= 32 && f.gusts >= 55));
    const wild = f.gusts >= 80 || (wave ?? 0) >= 3.5;
    const points = Math.max(0, 100 - costs.reduce((sum, [, cost]) => sum + cost, 0));
    const stay = storms || fire || wild;
    return {
      f, wave, points: stay ? 0 : points, stay,
      label: stay ? "Better not" : points >= 80 ? "Great" : points >= 60 ? "Good" : points >= 40 ? "Fair" : "Poor",
      why: storms ? "Storms are likely." : fire ? "Too hot and dry. Check the fire danger and stay out of the bush." : wild ? "Too rough and windy." : costs[0][1] >= 8 ? (kind === "place" && { rain: item.wet, heat: item.hot }[costs[0][0]]) || WHY[kind][costs[0][0]] : kind === "beach" && wave == null ? "Warm and not too windy." : WHY[kind].none,
    };
  }
  const suitBadge = (s) => el("span", { className: `suits suits-${s.stay ? "no" : s.label.toLowerCase()}`, textContent: s.label });
  const suitLine = (s, day) => el("div", { className: "beach-day" }, el("p", { className: "beach-day-name" }, day.short, " ", suitBadge(s)),
    el("p", { textContent: `${weatherWords(s.f)}${s.wave == null ? "" : `, waves to ${s.wave.toFixed(1)} m`}. ${s.why}` }));

  // The "When?" choice on the rides and walks pages. `spots` gives what's on show, and `redraw` runs when the day or the weather changes.
  function dayPicker({ kind, select, status, spots, redraw }) { // `redraw` also refreshes an open details page
    const MOST = 80; // nearest places to look up
    let day = dayFrom(new URLSearchParams(location.search).get("day")) ?? null, missing = "", loading = false;
    const say = () => status.replaceChildren(...(!day ? [] : loading ? ["Loading the weather."] : missing ? [`${missing} didn't load. `, el("button", { type: "button", textContent: "Try again", onclick: load })] : [`Best weather for ${day.long} first, out of the nearest ${MOST}. It's a computer forecast, so check again before you leave.`]));
    async function load() {
      if (loading) return;
      loading = true; missing = "";
      say();
      missing = await loadWeek(spots().slice(0, MOST));
      loading = false;
      redraw();
    }
    // The page calls this each time it draws the list, as new choices bring in places with no weather yet.
    function check() {
      if (day && !loading && !missing && spots().slice(0, MOST).some((item) => !weatherOn(item, day.iso))) load(); else say();
    }
    select.append(el("option", { value: "", textContent: "Any day" }), ...days.map((d) => el("option", { value: d.iso, textContent: d.label })));
    select.value = day?.iso ?? "";
    select.addEventListener("change", () => { day = dayFrom(select.value) ?? null; missing = ""; redraw(); });
    return {
      get day() { return day; },
      get ready() { return Boolean(day) && !missing; },
      check,
      suits: (item) => (day ? suits(kind, item, day.iso) : null),
      // Only for the day on show, so the list keeps its order until the weather has loaded.
      sort: (list, extra = () => 0) => {
        if (!day) return list;
        const rank = new Map(list.map((item, i) => { const s = suits(kind, item, day.iso); return [item, s ? s.points + extra(item) - i / 8 : -1000 - i]; }));
        return [...list].sort((a, b) => rank.get(b) - rank.get(a));
      },
    };
  }

  // ---- Finding one by name. While there's text in the box, the other choices wait.
  const plain = (text) => ` ${text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’.]/g, "").replace(/[^a-z0-9]+/g, " ")} `;
  function nameSearch({ hint, about, redraw }) { // about(item): [its name, where it is, what we say about it]
    const input = el("input", { type: "search", id: "name", placeholder: hint, autocomplete: "off", enterKeyHint: "search" });
    document.getElementById("find-title").after(el("label", { className: "name-search" }, "Name or place ", input));
    const hideRest = () => document.getElementById("find").classList.toggle("is-naming", Boolean(words().length));
    input.addEventListener("input", () => { hideRest(); redraw(); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { input.blur(); document.getElementById("result-line").scrollIntoView(); } });
    const words = () => plain(input.value).trim().split(" ").filter(Boolean).map((w) => (w.length > 4 ? w.replace(/s$/, "") : w)) /* Otways finds Great Otway */;
    const score = (item) => { // 3 for its name, 2 for where it is, 1 for what we say about it
      let text = "";
      return about(item).findIndex((part) => { text += plain(part); return words().every((w) => text.includes(` ${w}`)); }) * -1 + 3;
    };
    return {
      get text() { return words().length ? input.value.trim() : ""; },
      find: (items) => items.map((item) => [score(item), item]).filter(([n]) => n < 4).sort((a, b) => b[0] - a[0]).map(([, item]) => item),
      clear: () => { input.value = ""; hideRest(); },
    };
  }

  // A long list leaves the choices far behind, so a button brings them back. Going back to the page, or reloading it, keeps them.
  function keepChoices(page) {
    const finder = document.getElementById("find"), list = document.getElementById("list"), key = `places-ill-go:choices:${page}`;
    const button = el("button", { type: "button", className: "to-choices", textContent: "Change choices", hidden: true, onclick: () => finder.scrollIntoView() });
    document.body.append(button);
    const seen = new Map();
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      button.hidden = seen.get(finder) || !seen.get(list);
    });
    watch.observe(finder); watch.observe(list);

    const fields = () => [...finder.querySelectorAll("select, input")].filter((f) => f.id !== "start");
    const onOff = (f) => ["radio", "checkbox"].includes(f.type);
    addEventListener("pagehide", () => { try { sessionStorage.setItem(key, JSON.stringify(fields().map((f) => (onOff(f) ? f.checked : f.value)))); } catch { /* private browsing */ } });
    if (!["back_forward", "reload"].includes(performance.getEntriesByType("navigation")[0]?.type)) return;
    let was;
    try { was = JSON.parse(sessionStorage.getItem(key)); } catch { return; }
    if (!Array.isArray(was) || was.length !== fields().length) return;
    fields().forEach((f, i) => {
      if (was[i] === (onOff(f) ? f.checked : f.value)) return;
      if (onOff(f)) f.checked = was[i]; else f.value = was[i];
      if (f.type === "radio" && !f.checked) return; // the one that's on speaks for the rest
      if (f.tagName === "SELECT" && f.selectedIndex < 0) f.selectedIndex = 0; // a day that has gone by
      f.dispatchEvent(new Event(f.type === "search" ? "input" : "change"));
    });
    if (finder.querySelector("details")?.querySelector("input:checked") || was.some((v, i) => v && fields()[i].closest("details") && fields()[i].tagName === "SELECT" && fields()[i].selectedIndex > 0)) finder.querySelector("details").open = true;
  }

  // ---- Hearts and trip stops, kept with the guide's places in the visitor's browser. app.js reads both.
  const keyFor = (name, state) => `places-ill-go:${name}${state === "vic" ? "" : `:${state}`}`;
  const MOST_STOPS = 8; // the same as planner.js
  const stopId = (kind, item) => (kind === "place" ? item.id : `${kind}-${item.id}`);
  const hearts = (state) => { const ids = read(keyFor("saved", state)); return Array.isArray(ids) ? ids : []; };
  const isSaved = (kind, item) => hearts(item.state).includes(stopId(kind, item));
  function saveButton(kind, item, changed = () => {}) {
    const button = el("button", { type: "button", className: "save", ariaLabel: `Save ${item.name}`, ariaPressed: String(isSaved(kind, item)) });
    button.addEventListener("click", () => {
      const id = stopId(kind, item), others = hearts(item.state).filter((other) => other !== id), isNew = !isSaved(kind, item);
      write(keyFor("saved", item.state), isNew ? [...others, id] : others);
      button.ariaPressed = String(isNew);
      changed();
    });
    return button;
  }
  // The trip is text: "id:minutes:nights,id:minutes:nights". Blank minutes and nights take the usual ones for that stop.
  function tripButton(kind, item) {
    const id = stopId(kind, item), key = keyFor("plan", item.state), TRIPS = "places-ill-go:trips";
    const stopsNow = () => { const { stops } = read(key) ?? {}; return typeof stops === "string" && stops ? stops.split(",") : []; };
    const isIn = () => stopsNow().some((stop) => stop.split(":")[0] === id);
    const button = el("button", { type: "button" }), note = el("span", { className: "trip-note", role: "status" });
    const draw = () => { button.textContent = isIn() ? "Take out of trip" : "Add to trip"; };
    button.addEventListener("click", () => {
      const plan = read(key) ?? {}, was = isIn();
      let stops = stopsNow().filter((stop) => stop.split(":")[0] !== id);
      if (!was && stops.length >= MOST_STOPS) return note.replaceChildren("That's eight stops already. ", see("See trip"));
      if (!was) stops = [...stops, `${id}::`];
      const next = { ...plan, stops: stops.join(",") }, trips = read(TRIPS);
      write(key, next);
      // A trip with a name is kept in My trips too.
      if (plan.key && stops.length && Array.isArray(trips)) write(TRIPS, trips.map((t) => (t?.key === plan.key ? { ...t, stops: next.stops } : t)));
      draw();
      note.replaceChildren(...(was ? ["Taken out."] : [`Stop ${stops.length} of your ${STATES[item.state] ?? "Bali"} trip. `, see("See trip")]));
    });
    const see = (textContent) => el("a", { href: `./?state=${item.state}#planner`, textContent });
    draw();
    return el("span", { className: "trip-add" }, button, note);
  }

  // ---- "Make a day of it": a swim, lunch and a lookout near a walk or ride, from data/day-out.js
  function dayOut(kind, item) {
    const { swim, lunch, lookout } = window.DAY_OUT?.[stopId(kind, item)] ?? {};
    if (!swim && !lunch && !lookout) return null;
    const row = (label, ...text) => el("li", {}, el("strong", { textContent: label }), ...text);
    const away = (km) => (km < 2 ? "Close to the start" : `About ${km} km from the start`);
    const rows = [];
    if (swim) {
      const [id, name, km, state, stingers] = swim;
      rows.push(row("Swim", el("a", { href: `beaches.html#${id}`, textContent: name }), el("span", { textContent: `${away(km)}.${stingers ? " Check for stingers first." : ""}` }),
        state === item.state && tripButton("beach", { id, name, state })));
    }
    if (lunch) {
      const [id, state, name, eat, km] = lunch;
      rows.push(row("Lunch", el("span", { textContent: eat }), el("span", {}, `${away(km)}. From our guide to `, el("a", { href: `./${state === "vic" ? "" : `?state=${state}`}#${id}`, textContent: name }), ".")));
    }
    if (lookout) {
      const [name, lat, lon, km] = lookout;
      rows.push(row("Lookout", el("a", { href: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`, target: "_blank", rel: "noopener", textContent: name }), el("span", { textContent: `${away(km)}. Opens a map. We haven't checked that it's open.` })));
    }
    return el("div", { className: "nearby day-out" }, el("h3", { textContent: "Make a day of it" }), el("p", { textContent: "Distances are by road." }), el("ul", {}, ...rows));
  }

  // ---- Lifesavers. The exact hours cover one week, and any other day falls back on the usual summer pattern. No date means any summer day.
  const clock = (time) => { const [h, m] = time.split(":").map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`; };
  const hoursFrom = ([from, to]) => `${clock(from)} to ${clock(to)}`;
  function patrol(b, iso) {
    const { PATROLS } = window, monthDay = iso.slice(5);
    const hours = PATROLS && iso && iso >= PATROLS.from && iso <= PATROLS.to ? PATROLS.beaches[b.id]?.[iso] ?? [] : null;
    const inSeason = !iso || monthDay >= "11-01" || monthDay <= "04-30"; // the shortest season we rely on
    const inHolidays = !iso || monthDay >= "12-20" || monthDay <= "01-26"; // when the usual hours were checked
    const weekend = iso && (["01-01", "01-26", "12-25", "12-26"].includes(monthDay) || [0, 6].includes(new Date(`${iso}T12:00`).getDay()));
    const on = hours ? hours.length > 0 : Boolean(b.usual) && inSeason && (b.usual[0] === "daily" || (b.usual[0] === "weekends" && Boolean(weekend)));
    const text = () => {
      if (hours?.length) return `Patrolled ${hours.map(hoursFrom).join(" and ")}`;
      if (!hours && b.usual) {
        const [when, ...times] = b.usual;
        if (!inSeason) return "Patrols may have stopped for the season, check Beachsafe";
        if (when === "some") return `Patrolled some days, ${hoursFrom(times)}`;
        if (when === "weekends") return `Usually patrolled on weekends and public holidays only, ${hoursFrom(times)}`;
        return inHolidays ? `Usually patrolled every day, ${hoursFrom(times)}` : `Patrolled ${hoursFrom(times)} in the summer holidays, maybe less now`;
      }
      return b.patrolUnsure ? "Patrol not confirmed, check Beachsafe" : "No patrol listed";
    };
    return { on, text: text() };
  }

  // ---- Lines on the map
  function decode(text) { // Google's encoded polyline
    const points = []; let i = 0, lat = 0, lon = 0;
    const next = () => { let shift = 0, value = 0, c; do { c = text.charCodeAt(i++) - 63; value |= (c & 31) << shift; shift += 5; } while (c >= 32); return value & 1 ? ~(value >> 1) : value >> 1; };
    while (i < text.length) { lat += next(); lon += next(); points.push([lat / 1e5, lon / 1e5]); }
    return points;
  }
  const shapes = new Map(); // a line to its decoded route
  function routeOf(line) {
    if (line && !shapes.has(line)) shapes.set(line, line.l.map(decode));
    return shapes.get(line);
  }
  function makeMap(id) {
    const map = L.map(id, { preferCanvas: true, scrollWheelZoom: false, minZoom: 3, maxZoom: 17, zoomSnap: 0.25 });
    map.attributionControl.setPrefix(false);
    map.on("click focus dragstart", () => map.scrollWheelZoom.enable());
    map.createPane("outline").style.zIndex = 150; // shows when street tiles can't load
    for (const rings of Object.values(window.AUSTRALIA)) for (const ring of rings) {
      L.polygon(ring.map(([lon, lat]) => [lat, lon]), { pane: "outline", interactive: false, stroke: false, fillColor: "#2a4460", fillOpacity: 1 }).addTo(map);
    }
    if (location.protocol !== "file:") L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    return map;
  }
  // The small map on one ride or walk's page. It replaces the last one.
  let small;
  function drawRoute(id, item, line, { colour, className = "" }) {
    small?.remove();
    small = null;
    const route = routeOf(line);
    if (!window.L || !route) return;
    small = makeMap(id);
    const shape = L.polyline(route, { color: colour, weight: 5, opacity: 0.9, smoothFactor: 0.5, interactive: false }).addTo(small);
    L.marker([item.lat, item.lon], { icon: L.divIcon({ className: `beach-pin ${className}`, html: "S", iconSize: [28, 28] }), alt: "Start", title: "Start", interactive: false, keyboard: false }).addTo(small);
    small.fitBounds(shape.getBounds().extend([item.lat, item.lon]), { padding: [20, 20], maxZoom: 16, animate: false });
  }

  // ---- The ups and downs, from the start to the far end, or right around a loop
  function heights(line, { far = "ends at", note = "" } = {}) {
    const { h, k } = line ?? {};
    if (!h) return null;
    const low = Math.min(...h), high = Math.max(...h), peak = h.indexOf(high);
    const span = Math.max(high - low, 60); // a flat route should look flat
    const W = 600, H = 110;
    const x = (i) => (i / (h.length - 1)) * W, y = (v) => H - 6 - ((v - low) / span) * (H - 16);
    const top = h.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" L");
    const first = h[0], last = h.at(-1), at = peak / (h.length - 1) * k;
    const km = (n) => `${k < 10 ? Math.round(n * 10) / 10 : Math.round(n)} km`;
    const words = high - low < 25 ? `Almost flat, between ${low} m and ${high} m above the sea.`
      : `Starts at ${first} m above the sea, ${peak === 0 || peak === h.length - 1 ? "" : `tops out at ${high} m about ${km(at)} in, and `}${far} ${last} m.`;
    return el("figure", { className: "heights" }, el("h3", { textContent: "Ups and downs" }),
      svg("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true" },
        svg("path", { class: "heights-fill", d: `M0,${H} L${top} L${W},${H} Z` }), svg("path", { class: "heights-line", d: `M${top}` })),
      el("div", { className: "heights-scale", ariaHidden: "true" }, el("span", { textContent: "Start" }), el("span", { textContent: km(k / 2) }), el("span", { textContent: km(k) })),
      el("figcaption", { textContent: [words, note].filter(Boolean).join(" ") }));
  }

  // ---- A file with the route, for a phone app, watch or bike computer
  function saveRoute(item, line) {
    const safe = (text) => text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    const parts = routeOf(line).map((part) => `<trkseg>${part.map(([lat, lon]) => `<trkpt lat="${lat}" lon="${lon}"/>`).join("")}</trkseg>`).join("\n");
    const text = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Places I'll Go" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${safe(item.name)}</name><desc>Simplified line. Follow the signs.</desc><copyright author="OpenStreetMap contributors"><license>https://www.openstreetmap.org/copyright</license></copyright></metadata>\n<trk><name>${safe(item.name)}</name>\n${parts}\n</trk>\n</gpx>\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "application/gpx+xml" }));
    el("a", { href: url, download: `${item.id}.gpx` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  return { el, svg, upper, read, write, STATES, SHORT, towns, findStart, keepStart, startOptions, locate, kmBetween, kmWords, days, dayFrom, closed, inSeason, loadWeek, weatherOn, waveOn, weatherWords, suits, suitLine, suitBadge, dayPicker, nameSearch, keepChoices, isSaved, saveButton, tripButton, dayOut, patrol, routeOf, makeMap, drawRoute, heights, saveRoute };
})();
