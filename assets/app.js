{
  const { home, overseas, dayTrips, tripTypes, driveFrom, checked } = window.SITE;
  const GEO = window.GEO;
  const geo = window.d3geo;
  const SVG = "http://www.w3.org/2000/svg";
  const EARTH_KM = 6371;
  const PIN_GAP = 27;
  const DRIVE_BANDS = [
    { title: "Up to an hour away", over: 0, upTo: 60 },
    { title: "Up to an hour and a half", over: 60, upTo: 90 },
    { title: "Up to two hours", over: 90, upTo: 120 },
    { title: "Further out", over: 120, upTo: Infinity },
  ];
  const DRIVE_CHOICES = [["Any drive", Infinity], ["Up to 1 hour", 60], ["Up to 1.5 hours", 90]];
  const LEAVE_TIMES = [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720]; // minutes after midnight
  const SAVED_KEY = "places-ill-go:saved";
  const trips = [...dayTrips].sort((a, b) => a.driveMinutes - b.driveMinutes);

  const lonLat = (p) => [p.lon, p.lat];
  const kmFromHome = (p) => geo.geoDistance(lonLat(home), lonLat(p)) * EARTH_KM;
  const formatKm = (km) => `${(Math.round(km / 10) * 10).toLocaleString("en-AU")} km`;

  function formatDrive(minutes) {
    const h = Math.floor(minutes / 60), m = minutes % 60;
    return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
  }

  function formatClock(minutes) {
    const h = Math.floor(minutes / 60) % 24, m = String(minutes % 60).padStart(2, "0");
    return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
  }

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
    if (place.headsUp) {
      facts.append(el("div", { className: "heads-up" },
        el("dt", { textContent: "Heads up" }), el("dd", { textContent: place.headsUp })));
    }

    const photo = place.photo;
    const actions = el("p", { className: "actions" });
    if (place.directionsTo) {
      actions.append(el("a", {
        className: "button",
        href: `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(place.directionsTo)}`,
        textContent: "Directions and live traffic",
      }));
    }
    const [linkText, url] = place.link;
    actions.append(el("a", { href: url, textContent: linkText }));
    if (number) actions.append(el("a", { className: "to-map", href: "#local-map", textContent: "Back to the map" }));

    const card = el("details", { id: place.id, className: "place" },
      el("summary", {},
        el("span", { className: "place-title" },
          ...(number ? [el("span", { className: "number", textContent: number })] : []),
          el("h3", { textContent: place.name }),
          el("span", { className: "where", textContent: place.area })),
        el("span", { className: "metric", textContent: metric }),
        ...(number ? [saveButton(place)] : []),
        el("span", { className: "blurb", textContent: place.summary })),
      el("div", { className: "place-body" },
        ...(photo ? [photoFigure(photo)] : []),
        el("div", {}, el("h4", { textContent: "Things to do and see" }), things),
        el("div", {}, facts),
        ...(place.plan ? [dayPlan(place)] : []),
        actions));
    if (photo) {
      card.classList.add("has-photo");
      card.firstChild.prepend(el("img", { className: "thumb", src: photo.src, alt: "", loading: "lazy" }));
    }

    linkHighlight(card, place.id);
    return card;
  }

  function photoFigure({ src, alt, credit, licence, licenceUrl, source }) {
    return el("figure", {},
      el("img", { src, alt, loading: "lazy" }),
      el("figcaption", {}, "Photo: ", el("a", { href: source, textContent: credit }), ", ",
        el("a", { href: licenceUrl, textContent: licence })));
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

  /* ---------- Saved trips and filters ---------- */

  const tripIds = new Set(trips.map((t) => t.id));
  const saved = new Set(loadSaved().filter((id) => tripIds.has(id)));
  const sharedIds = (new URLSearchParams(location.search).get("trips") ?? "").split(",").filter((id) => tripIds.has(id));
  const filter = { maxDrive: Infinity, types: new Set(), savedOnly: false, shared: sharedIds.length ? new Set(sharedIds) : null };

  function loadSaved() {
    try {
      const ids = JSON.parse(localStorage.getItem(SAVED_KEY));
      return Array.isArray(ids) ? ids : [];
    } catch { return []; }
  }

  function saveButton(trip) {
    const button = el("button", { type: "button", className: "save", ariaLabel: `Save ${trip.name}` });
    button.dataset.save = trip.id;
    button.addEventListener("click", (e) => {
      e.preventDefault(); // stay put instead of opening the trip
      if (!saved.delete(trip.id)) saved.add(trip.id);
      try { localStorage.setItem(SAVED_KEY, JSON.stringify([...saved])); } catch { /* private browsing: keep it for this visit */ }
      applyFilters();
    });
    return button;
  }

  function matches(trip, types = filter.types) {
    return trip.driveMinutes <= filter.maxDrive
      && [...types].every((type) => trip.tags.includes(type))
      && (!filter.savedOnly || saved.has(trip.id))
      && (!filter.shared || filter.shared.has(trip.id));
  }

  function applyFilters() {
    const shown = new Set(trips.filter((t) => matches(t)).map((t) => t.id));
    const byId = (id) => document.getElementById(id);
    for (const trip of trips) byId(trip.id).hidden = !shown.has(trip.id);
    for (const band of document.querySelectorAll("#day-list .band")) {
      band.hidden = !band.querySelector(".place:not([hidden])");
    }
    for (const pin of document.querySelectorAll("#local-map a.pin")) pin.hidden = !shown.has(pin.dataset.place);
    for (const button of document.querySelectorAll("[data-save]")) button.ariaPressed = String(saved.has(button.dataset.save));
    for (const button of document.querySelectorAll("[data-type]")) {
      const { type } = button.dataset;
      button.ariaPressed = String(filter.types.has(type));
      // Grey out kinds that would leave nothing to show.
      button.disabled = !filter.types.has(type) && !trips.some((t) => matches(t, new Set([...filter.types, type])));
    }
    byId("saved-only").textContent = `Saved (${saved.size})`;
    byId("saved-only").ariaPressed = String(filter.savedOnly);
    byId("share").disabled = !saved.size;
    byId("pick").disabled = !shown.size;
    byId("empty").hidden = shown.size > 0;
    byId("shared-note").hidden = !filter.shared;
    byId("clear").hidden = !(filter.types.size || filter.savedOnly || filter.maxDrive !== Infinity);
    byId("status").textContent = shown.size === trips.length ? "" : `Showing ${shown.size} of ${trips.length}`;
  }

  function setUpFilters() {
    const byId = (id) => document.getElementById(id);
    DRIVE_CHOICES.forEach(([label, max], i) => {
      const input = el("input", { type: "radio", name: "drive", checked: i === 0 });
      input.addEventListener("change", () => { filter.maxDrive = max; applyFilters(); });
      byId("drive-filter").append(el("label", {}, input, label));
    });
    for (const [type, label] of Object.entries(tripTypes)) {
      const button = el("button", { type: "button", textContent: label });
      button.dataset.type = type;
      button.addEventListener("click", () => {
        if (!filter.types.delete(type)) filter.types.add(type);
        applyFilters();
      });
      byId("type-filter").append(button);
    }
    byId("saved-only").addEventListener("click", () => { filter.savedOnly = !filter.savedOnly; applyFilters(); });
    byId("show-all").addEventListener("click", () => { filter.shared = null; applyFilters(); });
    byId("clear").addEventListener("click", () => {
      filter.types.clear();
      filter.savedOnly = false;
      filter.maxDrive = Infinity;
      document.querySelector("#drive-filter input").checked = true;
      applyFilters();
    });
    byId("pick").addEventListener("click", () => {
      const options = trips.filter((t) => matches(t));
      openPlace(options[Math.floor(Math.random() * options.length)].id);
    });
    byId("share").addEventListener("click", shareSaved);
  }

  async function shareSaved() {
    const picks = trips.filter((t) => saved.has(t.id));
    const list = picks.map((t) => `${trips.indexOf(t) + 1}. ${t.name} (${formatDrive(t.driveMinutes)}): ${t.summary}`).join("\n");
    const url = `${location.origin}${location.pathname}?trips=${picks.map((t) => t.id).join(",")}`;
    const status = document.getElementById("status");
    if (navigator.share) {
      try { return await navigator.share({ title: "Day trip shortlist", text: `Day trip shortlist\n\n${list}`, url }); }
      catch (error) { if (error.name === "AbortError") return; } // closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(`Day trip shortlist\n\n${list}\n\n${url}`);
      status.textContent = "Shortlist copied. Paste it into a message.";
    } catch {
      status.textContent = "This browser blocked copying. Open the site in your usual browser to share.";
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
    // Where a pin had to move aside, a short line leads back to the real spot.
    for (const { spot, ...p } of pins) {
      if (!spot) continue;
      const [x, y] = projection(lonLat(p));
      if (Math.hypot(spot[0] - x, spot[1] - y) < 5) continue;
      const leader = document.createElementNS(SVG, "path");
      leader.setAttribute("d", `M${x},${y}L${spot}`);
      leader.setAttribute("class", "leader");
      svg.append(leader);
    }

    const at = (node, point) => {
      node.style.left = `${point[0]}px`;
      node.style.top = `${point[1]}px`;
      return node;
    };
    const links = pins.map((p) => {
      const link = el("a", { className: `pin label-${p.label ?? "right"}`, href: `#${p.id}` });
      if (p.number) {
        link.classList.add("numbered");
        link.ariaLabel = `${p.number}. ${p.name}`;
        link.append(el("b", { textContent: p.number }));
      }
      link.append(el("span", { textContent: p.name }));
      link.dataset.place = p.id;
      linkHighlight(link, p.id);
      return at(link, p.spot ?? projection(lonLat(p)));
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
      land: GEO.world,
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

  function drawLocal() {
    const box = document.getElementById("local-map");
    const { width, height } = box.getBoundingClientRect();
    const pad = PIN_GAP;
    const frame = { type: "MultiPoint", coordinates: [home, ...trips].map(lonLat) };
    const projection = geo.geoMercator()
      .fitExtent([[pad, pad], [width - pad, height - pad]], frame);
    projection.clipExtent([[-2, -2], [width + 2, height + 2]]);

    const truePoints = trips.map((p) => projection(lonLat(p)));
    const spots = spreadApart(truePoints, projection(lonLat(home)), width, height);

    drawMap(box, {
      projection,
      land: GEO.region,
      homeLabel: "top",
      lines: [],
      pins: trips.map((p, i) => ({ ...p, number: i + 1, spot: spots[i], label: spots[i][0] > width / 2 ? "left" : "right" })),
    });
  }

  // Nudges numbered pins off each other, and off the home pin, while keeping them near their real spot.
  function spreadApart(points, fixed, width, height) {
    const spots = points.map((p) => [...p]);
    const edge = PIN_GAP / 2;
    const push = (a, b, share) => {
      const dx = a[0] - b[0] || 0.01, dy = a[1] - b[1];
      const distance = Math.hypot(dx, dy);
      if (distance >= PIN_GAP) return;
      const move = ((PIN_GAP - distance) / distance) * share;
      a[0] += dx * move; a[1] += dy * move;
      if (share < 1) { b[0] -= dx * move; b[1] -= dy * move; }
    };
    for (let round = 0; round < 300; round++) {
      // Pull back towards the real spot first, then finish on rounds that only separate.
      if (round < 200) spots.forEach((s, i) => {
        s[0] += (points[i][0] - s[0]) * 0.05;
        s[1] += (points[i][1] - s[1]) * 0.05;
      });
      spots.forEach((s, i) => {
        push(s, fixed, 1);
        for (let j = i + 1; j < spots.length; j++) push(s, spots[j], 0.5);
        s[0] = Math.min(width - edge, Math.max(edge, s[0]));
        s[1] = Math.min(height - edge, Math.max(edge, s[1]));
      });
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
    const cards = trips.flatMap((p, i) =>
      p.driveMinutes > over && p.driveMinutes <= upTo ? [placeCard(p, formatDrive(p.driveMinutes), i + 1)] : []);
    return cards.length ? [el("div", { className: "band" }, el("p", { className: "band-title", textContent: title }), ...cards)] : [];
  }));
  document.querySelector("#day-list .place").open = true;
  setUpFilters();
  applyFilters();

  const redraw = new ResizeObserver(() => { drawWorld(); drawLocal(); applyFilters(); });
  redraw.observe(document.getElementById("world-map"));
  redraw.observe(document.getElementById("local-map"));

  addEventListener("hashchange", openFromHash);
  // Clicking the same pin twice doesn't change the hash, so handle that here.
  addEventListener("click", (e) => {
    const pin = e.target.closest("a.pin");
    if (pin && pin.hash === location.hash) openFromHash();
  });
  addEventListener("beforeprint", () => {
    for (const d of document.querySelectorAll("details.place")) d.open = true;
  });
  openFromHash();
}
