{
  const { home, overseas, dayTrips, tripTypes, driveFrom, checked, season, ideas } = window.SITE;
  let geo; // map projections for the world map, loaded when it comes near
  const SVG = "http://www.w3.org/2000/svg";
  const EARTH_KM = 6371;
  const L = window.L;
  const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PIN_GAP = 28;
  const DOTS_BELOW_ZOOM = 7; // with the whole state in view, numbered day trips would push each other off their spots
  const DAY_TRIP_LIMIT = 120; // longer drives than this are weekends away
  const DRIVE_BANDS = [
    { title: "Up to an hour away", over: 0, upTo: 60 },
    { title: "Up to an hour and a half", over: 60, upTo: 90 },
    { title: "Up to two hours", over: 90, upTo: DAY_TRIP_LIMIT },
    { title: "Weekends away", over: DAY_TRIP_LIMIT, upTo: Infinity },
  ];
  const DRIVE_CHOICES = [["Any drive", { over: 0, upTo: Infinity }], ["Up to 1 hour", { over: 0, upTo: 60 }], ["Up to 1.5 hours", { over: 0, upTo: 90 }],
    ["Up to 2 hours", { over: 0, upTo: DAY_TRIP_LIMIT }], ["Weekends away", { over: DAY_TRIP_LIMIT, upTo: Infinity }]];
  const DAY_CHOICES = [["Any length", Infinity], ["Up to 5 hours", 300], ["Up to 7 hours", 420]]; // door to door
  const LEAVE_TIMES = [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720]; // minutes after midnight
  const BEEN_CHOICES = [["All places", () => true], ["Not yet", (trip) => !visits[trip.id]?.been], ["Been there", (trip) => visits[trip.id]?.been]];
  const SAVED_KEY = "places-ill-go:saved";
  const PLAN_KEY = "places-ill-go:plan";
  const PLANNER = window.PLANNER;
  const STAY_CHOICES = [30, 45, 60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480];
  const LATE = 1200; // 8 pm
  const VISITS_KEY = "places-ill-go:visits";
  const trips = [...dayTrips].sort((a, b) => a.driveMinutes - b.driveMinutes);

  // "Paysanne is usually closed on Mondays.", for a date like 2026-12-28.
  function shutNote(trip, date) {
    const at = new Date(`${date}T12:00Z`);
    const names = Object.entries(trip.shut ?? {}).filter(([, days]) => days.includes(at.getUTCDay())).map(([name]) => name);
    if (!names.length) return "";
    const weekday = new Intl.DateTimeFormat("en-AU", { weekday: "long", timeZone: "UTC" }).format(at);
    return `${names.join(" and ")} ${names.length > 1 ? "are" : "is"} usually closed on ${weekday}s.`;
  }

  const melbourneToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(new Date()); // 2026-12-27
  const lonLat = (p) => [p.lon, p.lat];
  function kmBetween(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
    return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
  }
  const kmFromHome = (p) => kmBetween(home, p);
  const formatKm = (km) => `${(Math.round(km / 10) * 10).toLocaleString("en-AU")} km`;

  function formatDrive(minutes) {
    const h = Math.floor(minutes / 60), m = minutes % 60;
    return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
  }

  function formatClock(minutes) {
    const h = Math.floor(minutes / 60) % 24, m = String(minutes % 60).padStart(2, "0");
    return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
  }

  const isWeekend = (trip) => trip.driveMinutes > DAY_TRIP_LIMIT;
  // Door to door: every drive and stop in the plan, plus the drive home. Weekends away have no such day.
  const dayMinutes = (trip) => isWeekend(trip) ? Infinity : trip.plan.reduce((sum, [drive, , stay]) => sum + drive + stay, trip.driveHome);

  const lengthOf = (trip) => isWeekend(trip) ? `${trip.nights} night${trip.nights > 1 ? "s" : ""}` : `${formatDrive(dayMinutes(trip))} day`;
  const numbered = (trip) => `${trip.number}. ${trip.name}`;

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  /* ---------- Lists ---------- */

  function placeCard(place, metric, number) {
    const things = el("ul", { className: "things" },
      ...place.things.map(([name, text]) => el("li", {}, el("strong", { textContent: name }), text)));

    const facts = el("dl", { className: "facts" });
    const fact = (term, text) => text && facts.append(el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text })));
    fact("When to go", place.when);
    fact("Getting around", place.gettingAround);
    fact("Eat", place.eat);
    fact("Cost", place.cost);
    fact("Parking", place.parking);
    fact("Dogs", place.dogs);
    fact("If it rains", place.wetDay);
    if (number) facts.append(toiletFact(place));
    if (number) fact("Fire district", place.fireDistrict ?? "Central");
    if (place.headsUp) {
      facts.append(el("div", { className: "heads-up" },
        el("dt", { textContent: "Heads up" }), el("dd", { textContent: place.headsUp })));
    }

    const go = el("p", { className: "actions" });
    if (place.directionsTo) {
      go.append(el("a", {
        className: "button",
        href: `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(place.directionsTo)}`,
        textContent: "Directions",
      }));
    }
    if (number) {
      const toMap = el("button", { type: "button", className: "to-map", textContent: "Show on the map" });
      toMap.addEventListener("click", () => showOnMap(place.id));
      go.append(planButton(place), toMap);
    }
    const [linkText, url] = place.link;
    const actions = el("p", { className: "actions" }, el("a", { href: url, textContent: linkText }));
    const close = el("button", { type: "button", textContent: "Close" });
    close.addEventListener("click", () => {
      card.open = false;
      card.scrollIntoView();
      card.firstChild.focus({ preventScroll: true });
    });
    actions.append(close);

    const card = el("details", { id: place.id, className: "place" },
      el("summary", {},
        el("span", { className: "place-title" },
          ...(number ? [el("span", { className: "number", textContent: number })] : []),
          el("h3", { textContent: place.name }),
          el("span", { className: "where", textContent: place.area })),
        el("span", { className: "metric" }, metric,
          ...(number ? [el("small", { textContent: lengthOf(place) })] : [])),
        ...(number ? [saveButton(place)] : []),
        el("span", { className: "blurb", textContent: place.summary }),
        ...(number ? [weatherLine(place), visitLine(place)] : [])),
      el("div", { className: "place-body" },
        ...(go.childNodes.length ? [go] : []),
        ...(place.photo ? [photos(place)] : drawingOf(place, "scene")),
        el("div", {}, el("h4", { textContent: "Things to do and see" }), things,
          ...(place.walks ? [el("h4", { textContent: "Walks" }), el("ul", { className: "things" },
            ...place.walks.map(([name, text]) => el("li", {}, el("strong", { textContent: name }), text)))] : [])),
        el("div", {}, facts),
        ...(place.plan ? [dayPlan(place)] : []),
        ...(place.weekend ? [weekendPlan(place)] : []),
        ...(number ? [nearby(place), visitNotes(place)] : []),
        actions));
    const thumb = picture(place, "thumb");
    if (thumb.length) {
      card.classList.add("has-picture");
      card.firstChild.prepend(...thumb);
    }

    linkHighlight(card, place.id);
    return card;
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

  function drawingOf(place, className) {
    const drawing = window.SCENES[place.id];
    return drawing ? [el("div", { className, innerHTML: drawing })] : [];
  }

  // A small copy of the trip's photo. Its drawing steps in if there is no photo or it can't load.
  function picture(place, className) {
    if (!place.photo) return drawingOf(place, className);
    const img = el("img", { className, alt: "", loading: "lazy", src: `photos/small/${place.id}.jpg` });
    img.style.objectPosition = place.photo.focus ?? "";
    img.addEventListener("error", () => img.replaceWith(...drawingOf(place, className)));
    return [img];
  }

  function photos(place) {
    return el("div", { className: "photos" },
      photoFigure(place.photo, `photos/${place.id}.jpg`, () => drawingOf(place, "scene")),
      ...(place.secondPhoto ? [photoFigure(place.secondPhoto, `photos/${place.id}-2.jpg`, () => [])] : []));
  }

  function photoFigure({ alt, focus, credit, licence, licenceUrl, source, cropped }, src, instead) {
    const img = el("img", { alt, loading: "lazy", src });
    img.style.objectPosition = focus ?? "";
    img.addEventListener("error", () => img.parentNode.replaceWith(...instead()));
    return el("figure", {}, img,
      el("figcaption", {}, "Photo: ", el("a", { href: source, textContent: credit }), ", ",
        el("a", { href: licenceUrl, textContent: licence }), cropped ? ", cropped" : ""));
  }

  /* ---------- Hour by hour plans ---------- */

  let leaveAt = 540;

  function dayPlan(trip) {
    const steps = el("ol", { className: "timeline" });
    const select = el("select", {}, ...LEAVE_TIMES.map((t) => el("option", { value: t, textContent: formatClock(t) })));
    const draw = () => {
      select.value = leaveAt;
      let clock = leaveAt;
      const step = (text, note) => el("li", {}, el("time", { textContent: formatClock(clock) }),
        el("span", {}, el("strong", { textContent: text }), note));
      const rows = [step(`Leave ${driveFrom}`, `${formatDrive(trip.plan[0][0])} drive`)];
      trip.plan.forEach(([drive, name, stay], i) => {
        clock += drive;
        const next = trip.plan[i + 1]?.[0] ?? trip.driveHome;
        rows.push(step(name, `${formatDrive(stay)} here${next ? `, then ${formatDrive(next)} drive` : ""}`));
        clock += stay;
      });
      clock += trip.driveHome;
      rows.push(step("Home", `${formatDrive(clock - leaveAt)} all up`));
      steps.replaceChildren(...rows);
    };
    // Changing the time on one trip changes it on all of them.
    select.addEventListener("change", () => {
      leaveAt = Number(select.value);
      dispatchEvent(new Event("leavetimechange"));
    });
    addEventListener("leavetimechange", draw);
    draw();
    return el("div", { className: "plan" },
      el("div", { className: "plan-top" }, el("h4", { textContent: "A day out, hour by hour" }),
        el("label", {}, "Leave at ", select)),
      steps);
  }

  function weekendPlan(trip) {
    return el("div", { className: "plan" },
      el("h4", { textContent: `A weekend plan, ${lengthOf(trip)}` }),
      el("ol", { className: "timeline weekend" }, ...trip.weekend.map(([day, text]) =>
        el("li", {}, el("time", { textContent: day }), el("span", {}, text)))));
  }

  /* ---------- Saved trips and filters ---------- */

  const tripIds = new Set(trips.map((t) => t.id));
  const saved = new Set(loadSaved().filter((id) => tripIds.has(id)));
  const visits = Object.fromEntries(Object.entries(read(VISITS_KEY) ?? {}).filter(([id]) => tripIds.has(id))); // { olinda: { been, rating, note } }
  const sharedIds = (new URLSearchParams(location.search).get("trips") ?? "").split(",").filter((id) => tripIds.has(id));
  const filter = { words: [], been: BEEN_CHOICES[0][1], drive: DRIVE_CHOICES[0][1], maxDay: Infinity, types: new Set(), savedOnly: false, shared: sharedIds.length ? new Set(sharedIds) : null };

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
    button.addEventListener("click", (e) => {
      e.preventDefault(); // stay put instead of opening the trip
      if (!saved.delete(trip.id)) saved.add(trip.id);
      store(SAVED_KEY, [...saved]);
      applyFilters();
    });
    return button;
  }

  // Everything worth searching in a trip, in lower case.
  const searchText = new Map(trips.map((t) => [t.id, [t.name, t.area, t.summary, t.eat, ...t.things.flat(), ...(t.walks ?? []).flat(),
    ...t.tags.map((tag) => tripTypes[tag])].join(" ").toLowerCase()]));

  function matches(trip, types = filter.types) {
    return trip.driveMinutes > filter.drive.over && trip.driveMinutes <= filter.drive.upTo
      && dayMinutes(trip) <= filter.maxDay
      && [...types].every((type) => trip.tags.includes(type))
      && filter.words.every((word) => searchText.get(trip.id).includes(word))
      && filter.been(trip)
      && (!filter.savedOnly || saved.has(trip.id))
      && (!filter.shared || filter.shared.has(trip.id));
  }

  /* ---------- Been there ---------- */

  const stars = (n) => "\u2605".repeat(n) + "\u2606".repeat(5 - n);

  function visitLine(trip) {
    const line = el("span", { className: "visit-line" });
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
      applyFilters({ keep: trip.id });
    });
    const note = el("textarea", { rows: 3, value: visit().note ?? "", placeholder: "Where you parked, what to order, what to skip" });
    note.addEventListener("input", () => save({ note: note.value.trim() ? note.value : undefined }));
    draw();
    return el("div", { className: "visit" }, el("div", { className: "visit-top" }, been, rating),
      el("label", {}, el("strong", { textContent: "Your notes" }), note),
      el("p", { textContent: "Only you can see these. They stay in this browser and aren't shared with your shortlist." }));
  }

  /* ---------- Trip planner ---------- */

  const tripById = new Map(trips.map((t) => [t.id, t]));
  const fromHome = (id) => tripById.get(id).driveMinutes;
  const linked = new URLSearchParams(location.search);
  const emptyPlan = () => ({ stops: [], leave: 540, date: "" });
  const readPlan = ({ stops, leave, date } = {}) => ({
    stops: PLANNER.decode(typeof stops === "string" ? stops : ""),
    leave: LEAVE_TIMES.includes(Number(leave)) ? Number(leave) : 540,
    date: /^\d{4}-\d\d-\d\d$/.test(date) && date >= melbourneToday() ? date : "",
  });
  const ownPlan = () => readPlan(read(PLAN_KEY) ?? {});
  const sharedPlan = readPlan({ stops: linked.get("plan") ?? "", leave: linked.get("leave") });
  let isShared = sharedPlan.stops.length > 0; // someone else's plan is only a preview until it's kept
  let plan = isShared ? sharedPlan : ownPlan();
  let route; // the line on the map

  function savePlan(change = {}) {
    plan = { ...plan, ...change };
    if (!isShared) store(PLAN_KEY, { ...plan, stops: PLANNER.encode(plan.stops) });
    drawPlan();
  }

  function newStop(id) {
    const trip = tripById.get(id);
    const there = isWeekend(trip) ? 180 : trip.plan.reduce((sum, [, , stay]) => sum + stay, 0);
    return { id, stay: STAY_CHOICES.findLast((m) => m <= Math.max(30, Math.min(there, 240))), nights: isWeekend(trip) ? 1 : 0 };
  }

  function planButton(trip) {
    const button = el("button", { type: "button" });
    button.dataset.plan = trip.id;
    button.addEventListener("click", () => {
      const without = plan.stops.filter((s) => s.id !== trip.id);
      if (without.length < plan.stops.length) return savePlan({ stops: without });
      if (without.length >= PLANNER.MAX_STOPS) return say("That's eight stops already. Remove one to add another.");
      savePlan({ stops: [...without, newStop(trip.id)] });
    });
    return button;
  }

  const say = (text) => { document.getElementById("plan-status").textContent = text; };

  // Google Maps starts from wherever you are. Its phone browser version takes three stops on the way, so days are split up.
  function routeLinks(day) {
    const names = day.legs.map((leg) => tripById.get(leg.id).directionsTo);
    const links = [];
    for (let i = 0; i < names.length; i += 4) {
      const part = names.slice(i, i + 4), to = part.pop();
      links.push(`https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(to)}`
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
    const name = el("button", { type: "button", className: "stop-name", textContent: numbered(trip) });
    name.addEventListener("click", () => openPlace(trip.id));
    const f = plan.date && forecast?.find((d) => d.date === dateOf(day.day).toISOString().slice(0, 10))?.byTrip[trip.id];
    const stays = STAY_CHOICES.includes(leg.stay) ? STAY_CHOICES : [...STAY_CHOICES, leg.stay].sort((a, b) => a - b);
    const row = el("li", { className: "stop" }, el("time", { textContent: formatClock(leg.arrive) }),
      el("div", {},
        el("p", { className: "stop-drive", textContent: `${formatDrive(leg.drive)} ${leg.ferry ? "with the Sorrento to Queenscliff car ferry. Check its times and fares" : "drive"}` }),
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
    const start = day.from ? `Leave ${tripById.get(day.from).name}` : `Leave ${driveFrom}`;
    const line = (clock, text, note) => el("li", {}, el("time", { textContent: formatClock(clock) }),
      el("div", {}, el("strong", { textContent: text }), ...(note ? [el("p", { textContent: note })] : [])));
    const last = tripById.get(day.legs.at(-1)?.id ?? day.from);
    const free = day.nights - 1;
    const late = day.end >= LATE ? [el("p", { className: "late", textContent: `This day runs until ${formatClock(day.end)}${day.end >= 1440 ? " the next morning" : ""}. Stay a night along the way, or drop a stop.` })] : [];
    return el("section", { className: "plan-day" },
      ...(only && !plan.date ? [] : [el("h4", { textContent: dayTitle(day) })]),
      ...late,
      el("ol", { className: "stops" }, line(day.leave, start), ...day.legs.map((leg) => stopRow(leg, day)),
        day.home ? line(day.end, "Home", `${formatDrive(fromHome(last.id))} drive. ${formatDrive(day.driving)} of driving in the day.`)
          : line(day.end, `Stay the night near ${last.name}`, free ? `Then ${free === 1 ? "a full day" : `${free} full days`} to explore.` : "")),
      ...(day.legs.length ? [el("p", { className: "actions" }, ...routeLinks(day).map((href, i, all) =>
        el("a", { href, textContent: `Directions${only ? "" : ` for ${plan.date ? longDate(dateOf(day.day)).split(" ")[0].replace(",", "") : `day ${day.day}`}`}${all.length > 1 ? `, part ${i + 1}` : ""}` })))] : []));
  }

  const planDays = () => PLANNER.schedule(plan.stops, plan.leave, fromHome);

  function drawPlan() {
    const byId = (id) => document.getElementById(id);
    const days = planDays(), any = plan.stops.length > 0;
    byId("plan").hidden = !any;
    byId("ideas").hidden = byId("plan-intro").hidden = any;
    byId("plan-shared").hidden = !isShared;
    byId("plan-date").value = plan.date;
    byId("plan-leave").value = plan.leave;
    byId("plan-order").disabled = plan.stops.length < 2;
    byId("plan-days").replaceChildren(...days.map((d) => planDay(d, days.length === 1)));
    if (any) {
      const nights = plan.stops.reduce((sum, s) => sum + s.nights, 0);
      byId("plan-total").textContent = `${plural(plan.stops.length, "stop")}, ${nights ? `${plural(nights, "night")} away, ` : ""}about ${formatDrive(days.reduce((sum, d) => sum + d.driving, 0))} of driving in light traffic.`;
    }
    byId("bar-plan").textContent = any ? `Trip (${plan.stops.length})` : "Trip";
    const chosen = new Set(plan.stops.map((s) => s.id));
    for (const button of document.querySelectorAll("[data-plan]")) {
      const inPlan = chosen.has(button.dataset.plan);
      button.ariaPressed = String(inPlan);
      button.textContent = inPlan ? "In my trip" : "Add to my trip";
    }
    say("");
    if (!route) return;
    route.setLatLngs(plan.stops.map((s) => latLng(tripById.get(s.id))));
  }

  function planText() {
    return planDays().map((day) => [dayTitle(day), ...day.legs.map((leg) => `${formatClock(leg.arrive)} ${tripById.get(leg.id).name}, ${formatDrive(leg.stay)}`),
      day.home ? `${formatClock(day.end)} Home` : `Stay the night near ${tripById.get(day.legs.at(-1)?.id ?? day.from).name}`].join("\n")).join("\n\n");
  }

  async function sharePlan() {
    const url = `${location.origin}${location.pathname}?plan=${PLANNER.encode(plan.stops)}&leave=${plan.leave}`;
    await sendOut("Trip plan", planText(), url, say, "Plan copied. Paste it into a message.");
  }

  const fileDate = () => { const [y, m, d] = melbourneToday().split("-"); return y.slice(2) + m + d; };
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
      return { name: trip.name, place: trip.directionsTo, notes: [`${formatDrive(leg.drive)} drive to get here.`, `Eat: ${trip.eat}`, trip.headsUp && `Heads up: ${trip.headsUp}`, `${location.origin}${location.pathname}#${trip.id}`].filter(Boolean).join("\n") };
    }));
    say("Calendar file saved. Open it to add the stops.");
  }

  function setUpPlanner() {
    const byId = (id) => document.getElementById(id);
    byId("plan-leave").append(...LEAVE_TIMES.map((t) => el("option", { value: t, textContent: formatClock(t) })));
    byId("plan-leave").addEventListener("change", (e) => savePlan({ leave: Number(e.target.value) }));
    byId("plan-date").min = melbourneToday();
    byId("plan-date").addEventListener("change", (e) => savePlan({ date: e.target.value }));
    byId("ideas").append(...ideas.map(({ name, stops }) => {
      const nights = stops.reduce((sum, [, , n = 0]) => sum + n, 0);
      const button = el("button", { type: "button" }, el("strong", { textContent: name }),
        `${stops.map(([id]) => tripById.get(id).name).join(", ")}. ${nights ? plural(nights, "night") : "One day"}.`);
      button.addEventListener("click", () => {
        savePlan({ stops: stops.map(([id, stay, n = 0]) => ({ id, stay, nights: n })) });
        byId("planner").scrollIntoView();
      });
      return button;
    }));
    byId("plan-order").addEventListener("click", () => {
      const best = PLANNER.bestOrder(plan.stops, fromHome);
      const same = best.every((s, i) => s.id === plan.stops[i].id);
      savePlan({ stops: best });
      say(same ? "This is already the quickest order." : "Reordered for the least driving.");
    });
    byId("plan-saved").addEventListener("click", () => {
      const picks = trips.filter((t) => saved.has(t.id)).slice(0, PLANNER.MAX_STOPS).map((t) => plan.stops.find((s) => s.id === t.id) ?? newStop(t.id));
      savePlan({ stops: PLANNER.bestOrder(picks, fromHome) });
      if (saved.size > picks.length) say("A trip holds eight stops, so this uses your eight closest hearts.");
      byId("planner").scrollIntoView();
    });
    byId("plan-share").addEventListener("click", sharePlan);
    byId("plan-calendar").addEventListener("click", saveCalendar);
    byId("plan-map").addEventListener("click", () => {
      byId("local-map").scrollIntoView({ block: "center" });
      tripMap.closePopup();
      tripMap.fitBounds(tripBounds(plan.stops.map((s) => tripById.get(s.id))), { ...FIT, maxZoom: 11, animate: !REDUCED_MOTION });
    });
    byId("plan-clear").addEventListener("click", () => {
      const before = plan;
      savePlan(emptyPlan());
      const undo = el("button", { type: "button", textContent: "Undo" });
      undo.addEventListener("click", () => savePlan(before));
      byId("plan-status").replaceChildren("Plan cleared. ", undo);
    });
    const leaveShared = (next) => {
      isShared = false;
      history.replaceState(null, "", location.pathname + location.hash);
      savePlan(next);
    };
    byId("plan-keep").addEventListener("click", () => leaveShared({}));
    byId("plan-back").addEventListener("click", () => leaveShared(ownPlan()));
    route = L.polyline([], { color: "#a3361f", weight: 3, dashArray: "6 7", interactive: false }).addTo(tripMap);
    drawPlan();
  }

  function nearby(place) {
    const near = trips.filter((t) => t !== place).map((trip) => ({ trip, drive: PLANNER.driveBetween(place.id, trip.id) }))
      .filter(({ drive }) => drive !== null && drive <= 75).sort((a, b) => a.drive - b.drive).slice(0, 4);
    if (!near.length) return el("div", { hidden: true });
    return el("div", { className: "nearby" }, el("h4", { textContent: "Also close by" }), ...near.map(({ trip, drive }) => {
      const open = el("button", { type: "button", textContent: `${trip.name}, ${formatDrive(drive)}` });
      open.addEventListener("click", () => openPlace(trip.id));
      return open;
    }));
  }

  /* ---------- Backup ---------- */

  function setUpBackup() {
    const byId = (id) => document.getElementById(id);
    const tell = (text) => { byId("backup-status").textContent = text; };
    byId("backup").addEventListener("click", () => {
      const mine = isShared ? ownPlan() : plan;
      download(`Travel-Guide-Backup-${fileDate()}a.json`, "application/json", JSON.stringify({ site: "places-ill-go", version: 1, saved: [...saved], visits, plan: { ...mine, stops: PLANNER.encode(mine.stops) } }, null, 2));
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
      // Adds to what's here. Where both have notes for a place, both are kept.
      const hearts = Array.isArray(data.saved) ? data.saved.filter((id) => tripIds.has(id)) : [];
      const merged = { ...visits };
      for (const [id, theirs] of Object.entries(data.visits ?? {})) {
        if (!tripIds.has(id) || typeof theirs !== "object" || !theirs) continue;
        const ours = visits[id] ?? {};
        const note = [...new Set([ours.note, typeof theirs.note === "string" ? theirs.note : ""].filter(Boolean))];
        const rating = [1, 2, 3, 4, 5].includes(theirs.rating) ? theirs.rating : ours.rating;
        merged[id] = { been: Boolean(ours.been || theirs.been), rating, note: note.length === 2 && note[0].includes(note[1]) ? note[0] : note.join("\n") || undefined };
      }
      store(SAVED_KEY, [...new Set([...saved, ...hearts])]);
      store(VISITS_KEY, merged);
      const theirPlan = readPlan(data.plan ?? {});
      if (!ownPlan().stops.length && theirPlan.stops.length) store(PLAN_KEY, { ...theirPlan, stops: PLANNER.encode(theirPlan.stops) });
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


  function drawSeason() {
    const current = (season?.picks ?? []).filter((p) => p.until >= melbourneToday());
    if (!current.length) return;
    document.getElementById("season").hidden = false;
    document.getElementById("season-title").textContent = season.title;
    document.getElementById("season-picks").append(...current.map(({ id, name, text }) => {
      const trip = trips.find((t) => t.id === id);
      const open = el("button", { type: "button", textContent: numbered(trip) });
      open.addEventListener("click", () => openPlace(id));
      return el("li", {}, el("strong", { textContent: name }), el("p", { textContent: text }), open);
    }));
  }

  /* ---------- Forecast ---------- */

  const GOOD_MATCH = 55;
  let forecast; // one entry a day, once it loads
  let weatherDay = 0;

  const forecastFor = (trip) => forecast?.[weatherDay].byTrip[trip.id];
  const dayName = (i, options = { weekday: "long", day: "numeric", month: "long" }) =>
    new Intl.DateTimeFormat("en-AU", { ...options, timeZone: "UTC" }).format(new Date(`${forecast[i].date}T12:00Z`));
  const shortDay = (i) => dayName(i, { weekday: "short" });

  function weatherLine(trip) {
    const line = el("span", { className: "weather" });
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
    const hour = Number(new Intl.DateTimeFormat("en-AU", { hour: "numeric", hourCycle: "h23", timeZone: "Australia/Melbourne" }).format(new Date()));
    weatherDay = hour >= 15 && forecast.length > 1 ? 1 : 0;
    const select = byId("weather-day");
    select.append(...forecast.map((_, i) => el("option", { value: i, textContent: dayName(i, { weekday: "short", day: "numeric", month: "short" }) + (["  (today)", "  (tomorrow)"][i] ?? "") })));
    select.value = weatherDay;
    select.addEventListener("change", () => { weatherDay = Number(select.value); wish.page = 0; drawForecast(); });
    byId("day-choice").hidden = false;
    drawForecast();
    if (plan.date) drawPlan();
  }

  const TIMES = [["Half a day", (t) => dayMinutes(t) <= 300], ["A full day", (t) => !isWeekend(t)], ["A weekend", isWeekend]];
  const MOODS = [["Anything", []], ["An easy wander", ["easy"]], ["A big walk", ["walk"]], ["The coast", ["coast"]], ["Waterfalls", ["falls"]],
    ["Animals", ["animals"]], ["Food and wine", ["food"]], ["History and art", ["history", "art"]], ["A day with the dog", ["dogs"]]];
  const PICKS = 3;
  const wish = { time: TIMES[1][1], mood: MOODS[0][1], page: 0 };

  // What fits the time and mood. Places already visited drop out while there is somewhere new to go.
  function candidates() {
    const fits = trips.filter((t) => wish.time(t) && (!wish.mood.length || wish.mood.some((tag) => t.tags.includes(tag))));
    const fresh = fits.filter((t) => !visits[t.id]?.been);
    return { list: fresh.length ? fresh : fits, skipped: fresh.length ? fits.length - fresh.length : 0, allBeen: fits.length > 0 && !fresh.length };
  }

  function rankedFor(day) {
    return candidates().list.map((trip) => {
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
      const open = el("button", { type: "button", className: "pick" }, ...picture(trip, "pick-picture"),
        el("span", {}, el("strong", { textContent: numbered(trip) }), trip.summary,
          el("span", { className: "pick-facts", textContent: `${forecast ? `${window.WEATHER.describe(forecastFor(trip))}. ` : ""}${formatDrive(trip.driveMinutes)} drive, ${lengthOf(trip)}.` }),
          ...[forecast && !isWeekend(trip) ? shutNote(trip, forecast[weatherDay].date) : ""].filter(Boolean).map((text) => el("span", { className: "pick-shut", textContent: text }))));
      open.addEventListener("click", () => openPlace(trip.id));
      return el("li", {}, open);
    }));
    document.getElementById("more-picks").hidden = pages < 2;
    return picks;
  }

  // For when there is no forecast to rank by: the same suggestions all day, different ones tomorrow.
  function drawWithoutForecast() {
    const today = melbourneToday();
    const luck = (id) => [...(today + id)].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7);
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

  function drawForecast() {
    if (noForecast) return drawWithoutForecast();
    if (!forecast) return;
    const { describe, isRough } = window.WEATHER;
    const byId = (id) => document.getElementById(id);
    for (const line of document.querySelectorAll("[data-weather]")) {
      const f = forecast[weatherDay].byTrip[line.dataset.weather];
      line.textContent = `${shortDay(weatherDay)}: ${describe(f)}`;
      line.classList.toggle("is-rough", isRough(f));
    }

    const ranked = rankedFor(weatherDay);
    const good = ranked.filter(isGood);
    const picks = drawPicks(good.map((r) => r.trip));
    const { savedAt } = window.WEATHER;
    byId("forecast-age").hidden = !savedAt;
    if (savedAt) byId("forecast-age").textContent = `This forecast was saved on ${new Intl.DateTimeFormat("en-AU", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(savedAt)}, so check again when you have reception.`;
    const mostlyRough = ranked.filter((r) => r.rough).length > ranked.length / 2;
    const day = dayName(weatherDay);
    const note = byId("weather-note");
    note.classList.toggle("is-rough", mostlyRough);
    if (!ranked.length) note.textContent = "Nothing fits both of those. Try another mood, or more time.";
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

  // `keep` leaves one trip on screen, so marking it as been there doesn't whisk it away mid-note.
  function applyFilters({ keep } = {}) {
    const shown = new Set(trips.filter((t) => matches(t) || t.id === keep && !document.getElementById(keep).hidden).map((t) => t.id));
    const byId = (id) => document.getElementById(id);
    for (const trip of trips) byId(trip.id).hidden = !shown.has(trip.id);
    for (const band of document.querySelectorAll("#day-list .band")) {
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
    for (const button of document.querySelectorAll("[data-save]")) button.ariaPressed = String(saved.has(button.dataset.save));
    for (const button of document.querySelectorAll("[data-type]")) {
      const { type } = button.dataset;
      button.ariaPressed = String(filter.types.has(type));
      // Grey out kinds that would leave nothing to show.
      button.disabled = !filter.types.has(type) && !trips.some((t) => matches(t, new Set([...filter.types, type])));
    }
    byId("saved-only").textContent = `Saved (${saved.size})`;
    byId("saved-only").ariaPressed = String(filter.savedOnly);
    byId("share").hidden = byId("plan-saved").hidden = !saved.size;
    byId("compare").hidden = saved.size < 2;
    byId("compare-shared").hidden = filter.shared?.size < 2;
    byId("empty").hidden = shown.size > 0;
    byId("shared-note").hidden = !filter.shared;
    byId("clear").hidden = !(filter.types.size || filter.savedOnly || filter.words.length || filter.been !== BEEN_CHOICES[0][1] || filter.drive !== DRIVE_CHOICES[0][1] || filter.maxDay !== Infinity);
    const narrowed = filter.types.size + (filter.been !== BEEN_CHOICES[0][1]) + (filter.drive !== DRIVE_CHOICES[0][1]) + (filter.maxDay !== Infinity);
    byId("filter-toggle").textContent = narrowed ? `Filters (${narrowed})` : "Filters";
    byId("status").textContent = shown.size === trips.length ? "" : `Showing ${shown.size} of ${trips.length}`;
  }

  function setUpFilters() {
    const byId = (id) => document.getElementById(id);
    for (const [name, key, choices] of [["drive", "drive", DRIVE_CHOICES], ["day", "maxDay", DAY_CHOICES], ["been", "been", BEEN_CHOICES]]) {
      choices.forEach(([label, limit], i) => {
        const input = el("input", { type: "radio", name, checked: i === 0 });
        input.addEventListener("change", () => { filter[key] = limit; applyFilters(); });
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
        filter.words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
        applyFilters();
      }, 250);
    });
    byId("search").addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.target.blur(); // puts the phone keyboard away
      byId("day-list").scrollIntoView();
    });
    const showFilters = (open) => {
      byId("filters").classList.toggle("is-open", open);
      byId("filter-toggle").ariaExpanded = String(open);
    };
    byId("filter-toggle").addEventListener("click", () => showFilters(!byId("filters").classList.contains("is-open")));
    byId("bar-find").addEventListener("click", () => {
      byId("chooser").scrollIntoView();
      byId("search").focus({ preventScroll: true });
    });
    byId("saved-only").addEventListener("click", () => { filter.savedOnly = !filter.savedOnly; applyFilters(); });
    byId("show-all").addEventListener("click", () => { filter.shared = null; applyFilters(); });
    byId("clear").addEventListener("click", () => {
      filter.types.clear();
      filter.savedOnly = false;
      filter.words = [];
      byId("search").value = "";
      filter.been = BEEN_CHOICES[0][1];
      filter.drive = DRIVE_CHOICES[0][1];
      filter.maxDay = Infinity;
      for (const id of ["drive-filter", "day-filter", "been-filter"]) byId(id).querySelector("input").checked = true;
      applyFilters();
    });
    byId("share").addEventListener("click", shareSaved);
    byId("compare").addEventListener("click", () => compare(saved));
    byId("compare-shared").addEventListener("click", () => compare(filter.shared));
    byId("comparison-close").addEventListener("click", () => byId("comparison").close());
  }

  /* ---------- Side by side ---------- */

  function compare(ids) {
    const dialog = document.getElementById("comparison");
    const picks = trips.filter((t) => ids.has(t.id));
    const heading = (trip) => {
      const open = el("button", { type: "button", className: "primary", textContent: "See the plan" });
      open.addEventListener("click", () => { dialog.close(); openPlace(trip.id); });
      return el("th", { scope: "col" }, ...picture(trip, "compare-picture"),
        el("span", { className: "compare-name", textContent: numbered(trip) }), open);
    };
    const rows = [
      ["Drive each way", (t) => formatDrive(t.driveMinutes)],
      ["How long", lengthOf],
      [`Home if you leave at ${formatClock(leaveAt)}`, (t) => isWeekend(t) ? "Stay the night" : formatClock(leaveAt + dayMinutes(t))],
      ...(forecast ? [[`Forecast for ${dayName(weatherDay)}`, (t) => window.WEATHER.describe(forecastFor(t))]] : []),
      ["Kind of day", (t) => t.tags.map((tag) => tripTypes[tag]).join(", ")],
      ["Things to do", (t) => t.things.map(([name]) => name).join(", ")],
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

  async function shareSaved() {
    const picks = trips.filter((t) => saved.has(t.id));
    const list = picks.map((t) => `${numbered(t)} (${formatDrive(t.driveMinutes)}): ${t.summary}`).join("\n");
    const url = `${location.origin}${location.pathname}?trips=${picks.map((t) => t.id).join(",")}`;
    await sendOut("Day trip shortlist", list, url, (text) => { document.getElementById("status").textContent = text; }, "Shortlist copied. Paste it into a message.");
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
      const link = el("a", { className: `pin label-${p.label ?? "right"}`, href: `#${p.id}` });
      link.append(el("span", { textContent: p.name }));
      link.dataset.place = p.id;
      linkHighlight(link, p.id);
      return at(link, projection(lonLat(p)));
    });
    const homePin = at(el("span", { className: `pin home label-${homeLabel}` },
      el("span", { textContent: home.name })), projection(lonLat(home)));

    box.replaceChildren(svg, homePin, ...links);
  }

  function drawWorld() {
    const box = document.getElementById("world-map");
    const { width, height } = box.getBoundingClientRect();
    // Centred on the Pacific side so Australia is in the middle and flight lines stay whole.
    const projection = geo.geoNaturalEarth1().rotate([-(home.lon + 5), 0]);
    // Frame the inhabited latitudes, leaving out most of Antarctica.
    const frame = { type: "MultiPoint", coordinates: [] };
    for (let lon = -180; lon < 180; lon += 10) frame.coordinates.push([lon, 74], [lon, 0], [lon, -52]);
    projection.fitExtent([[8, 8], [width - 8, height - 8]], frame);

    drawMap(box, {
      projection,
      land: window.WORLD,
      homeLabel: "left",
      pins: overseas,
      lines: [
        { shape: geo.geoGraticule10(), className: "graticule" },
        ...overseas.map((p) => ({
          shape: { type: "LineString", coordinates: [lonLat(home), lonLat(p)] },
          className: "flight",
          id: p.id,
        })),
      ],
    });
  }

  /* ---------- Victoria map: drag, zoom, tap a pin ---------- */

  const latLng = (p) => [p.lat, p.lon];
  const tripBounds = (list) => L.latLngBounds(list.map(latLng));
  const FIT = { padding: [34, 34], maxZoom: 12 };
  let tripMap;
  const markers = new Map(); // trip id to its pin
  const leaders = new Map(); // trip id to the line back to its real spot

  function setUpTripMap() {
    const box = document.getElementById("local-map");
    tripMap = L.map(box, { zoomControl: false, scrollWheelZoom: false, minZoom: 6, maxZoom: 18, zoomSnap: 0.5 });
    // The wheel scrolls the page until someone starts using the map.
    tripMap.on("click focus popupopen dragstart", () => tripMap.scrollWheelZoom.enable());
    box.addEventListener("pointerleave", () => tripMap.scrollWheelZoom.disable());

    tripMap.attributionControl.setPrefix(false);

    // A plain outline sits underneath, so the pins still make sense when street tiles can't load.
    tripMap.createPane("outline").style.zIndex = 150;
    L.geoJSON(window.COAST, { pane: "outline", interactive: false, style: { stroke: false, fillColor: "#2a4460", fillOpacity: 1 } }).addTo(tripMap);
    // OpenStreetMap needs to see which site is asking, which a page opened from disk can't tell it.
    if (location.protocol !== "file:") {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(tripMap);
    }

    trips.forEach((trip) => {
      const icon = L.divIcon({ className: "trip-pin", html: String(trip.number), iconSize: [28, 28] });
      const marker = L.marker(latLng(trip), { icon, title: trip.name, alt: numbered(trip), riseOnHover: true });
      marker.bindPopup(() => pinCard(trip), { minWidth: 230, maxWidth: 260, autoPanPadding: [12, 12] });
      marker.on("add", () => {
        marker.getElement().dataset.place = trip.id;
        linkHighlight(marker.getElement(), trip.id);
      });
      markers.set(trip.id, marker);
      leaders.set(trip.id, L.polyline([], { color: "#0d1b2a", weight: 1.5, interactive: false }));
    });

    L.Control.ShowAll = L.Control.extend({
      onAdd() {
        const button = el("button", { type: "button", className: "map-reset", textContent: "Show all pins" });
        L.DomEvent.disableClickPropagation(button);
        button.addEventListener("click", () => fitShown());
        return button;
      },
    });
    new L.Control.ShowAll({ position: "bottomleft" }).addTo(tripMap);
    setUpToilets();
    // Controls stay at the bottom because pin cards open upwards.
    L.control.zoom({ position: "bottomright" }).addTo(tripMap);
    // Start on the day trips. "Show all pins" zooms out to the weekends away.
    tripMap.fitBounds(tripBounds(trips.filter((t) => !isWeekend(t))), FIT);
    tripMap.on("zoomend resize", placePins);
  }

  const TOILETS_FROM_ZOOM = 10; // further out they'd cover the map
  let toiletLayer, toiletButton;

  function setUpToilets() {
    const renderer = L.canvas({ tolerance: 12 });
    toiletLayer = L.layerGroup(window.TOILETS.map(([lat, lon, wheelchair]) =>
      L.circleMarker([lat, lon], { renderer, radius: 7, color: "#fff", weight: 2, fillColor: "#1f6f8b", fillOpacity: 1 })
        .bindPopup(() => el("div", {}, el("strong", { textContent: "Public toilet" }), el("br"), wheelchair ? "Wheelchair access. " : "",
          el("a", { href: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`, textContent: "Directions" })))));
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

  function showToilets(on) {
    toiletButton.ariaPressed = String(on);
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
      el("span", { className: "pin-drive", textContent: `${formatDrive(trip.driveMinutes)} drive, ${lengthOf(trip)}` }),
      el("p", { textContent: trip.summary }),
      ...(forecast ? [el("p", { textContent: `${shortDay(weatherDay)}: ${window.WEATHER.describe(forecastFor(trip))}` })] : []),
      el("div", { className: "pin-actions" }, open, saveButton(trip)));
    card.querySelector("[data-save]").ariaPressed = String(saved.has(trip.id));
    return card;
  }

  const shownTrips = () => trips.filter((t) => matches(t));

  function fitShown() {
    const shown = shownTrips();
    tripMap.closePopup();
    if (shown.length) tripMap.fitBounds(tripBounds(shown), { ...FIT, animate: !REDUCED_MOTION });
  }

  // Pins that would sit on top of each other step aside, less and less as you zoom in.
  function placePins() {
    const shown = shownTrips();
    const real = shown.map((t) => tripMap.latLngToLayerPoint(latLng(t)));
    const asDots = tripMap.getZoom() < DOTS_BELOW_ZOOM && shown.some(isWeekend);
    const isDot = (trip) => asDots && !isWeekend(trip);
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
      const spot = tripMap.layerPointToLatLng(spots[i]);
      const marker = markers.get(trip.id).setLatLng(spot);
      if (!tripMap.hasLayer(marker)) marker.addTo(tripMap);
      marker.getElement().classList.toggle("is-dot", isDot(trip));
      marker.getElement().classList.toggle("is-been", Boolean(visits[trip.id]?.been));
      const leader = leaders.get(trip.id).setLatLngs([latLng(trip), spot]);
      if (real[i].distanceTo(L.point(spots[i])) > 6) leader.addTo(tripMap); else leader.remove();
    });
  }

  function showOnMap(id, zoom = 11) {
    const trip = trips.find((t) => t.id === id);
    document.getElementById("local-map").scrollIntoView({ block: "center" });
    tripMap.setView(latLng(trip), zoom, { animate: !REDUCED_MOTION });
    if (zoom > 11) return; // a card would cover what's around the place
    const openCard = () => markers.get(id).openPopup();
    if (REDUCED_MOTION) openCard(); else tripMap.once("moveend", openCard);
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

  function openPlace(id) {
    const card = document.getElementById(id);
    if (!card?.matches("details.place")) return;
    // A link to a trip that the filters hide should still work.
    if (card.hidden) {
      filter.shared = null;
      document.getElementById("clear").click();
    }
    card.open = true;
    card.scrollIntoView();
    highlight(id);
  }

  const openFromHash = () => openPlace(location.hash.slice(1));

  for (const node of document.querySelectorAll("[data-home]")) node.textContent = home.name;
  document.querySelector("[data-trip-count]").textContent = trips.length;
  document.querySelector("[data-drive-from]").textContent = driveFrom;
  document.querySelector("[data-checked]").textContent = checked;

  document.getElementById("overseas-list").append(
    ...[...overseas].sort((a, b) => kmFromHome(a) - kmFromHome(b))
      .map((p) => placeCard(p, formatKm(kmFromHome(p)))));
  document.getElementById("day-list").append(...DRIVE_BANDS.flatMap(({ title, over, upTo }) => {
    const cards = trips.flatMap((p) =>
      p.driveMinutes > over && p.driveMinutes <= upTo ? [placeCard(p, formatDrive(p.driveMinutes), p.number)] : []);
    return cards.length ? [el("div", { className: "band" }, el("p", { className: "band-title", textContent: title }), ...cards)] : [];
  }));
  trips.forEach(drawVisit);
  drawSeason();
  setUpFilters();
  setUpPicker();
  setUpTripMap();
  applyFilters();
  setUpPlanner();
  setUpBackup();
  const forecastReady = setUpForecast();

  // The world map is far down the page and heavy, so it waits until someone scrolls towards it.
  const worldMap = document.getElementById("world-map");
  const script = (src) => new Promise((resolve, reject) => document.body.append(el("script", { src, onload: resolve, onerror: reject })));
  const nearWorld = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    nearWorld.disconnect();
    try { await Promise.all([script("assets/d3-geo.js"), script("assets/world.js")]); } catch { return; } // the list below still works
    geo = window.d3geo;
    new ResizeObserver(drawWorld).observe(worldMap);
  }, { rootMargin: "1200px" });
  nearWorld.observe(worldMap);

  addEventListener("hashchange", openFromHash);
  // Clicking the same pin twice doesn't change the hash, so handle that here.
  addEventListener("click", (e) => {
    const pin = e.target.closest("a.pin");
    if (pin && pin.hash === location.hash) openFromHash();
  });
  addEventListener("beforeprint", () => {
    for (const d of document.querySelectorAll("details.place")) d.open = true;
  });
  // A link to a place, shortlist or plan lands there at once. The suggestions above grow when the forecast
  // arrives, so it lands again then, unless the reader has already moved.
  function arrive() {
    const target = document.getElementById(location.hash.slice(1)) ?? (filter.shared ? document.getElementById("chooser") : isShared ? document.getElementById("planner") : null);
    target?.scrollIntoView({ behavior: "instant" });
  }
  let moved = false;
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(type, () => { moved = true; }, { once: true, passive: true });
  if (location.hash) openFromHash();
  arrive();
  forecastReady.then(() => { if (!moved) arrive(); });

  /* ---------- Without reception ---------- */

  const showOffline = () => { document.getElementById("offline").hidden = navigator.onLine; };
  addEventListener("online", showOffline);
  addEventListener("offline", showOffline);
  showOffline();
  // Keeps a copy of the guides for places with no reception. See sw.js.
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { /* the site works without it */ }));
  }
}
