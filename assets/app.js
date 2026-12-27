{
  const { home, overseas, dayTrips, checked } = window.SITE;
  const GEO = window.GEO;
  const geo = window.d3geo;
  const SVG = "http://www.w3.org/2000/svg";
  const EARTH_KM = 6371;
  const RINGS_KM = [50, 100];

  const lonLat = (p) => [p.lon, p.lat];
  const kmFromHome = (p) => geo.geoDistance(lonLat(home), lonLat(p)) * EARTH_KM;
  const formatKm = (km) => `${(Math.round(km / 10) * 10).toLocaleString("en-AU")} km`;

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  /* ---------- Lists ---------- */

  function placeCard(place, metric) {
    const things = el("ul", { className: "things" },
      ...place.things.map(([name, text]) => el("li", {}, el("strong", { textContent: name }), text)));

    const facts = el("dl", { className: "facts" });
    const fact = (term, text) => text && facts.append(el("div", {}, el("dt", { textContent: term }), el("dd", { textContent: text })));
    fact("When to go", place.when);
    fact("Getting around", place.gettingAround);
    if (place.headsUp) {
      facts.append(el("div", { className: "heads-up" },
        el("dt", { textContent: "Heads up" }), el("dd", { textContent: place.headsUp })));
    }

    const [linkText, url] = place.link;
    const card = el("details", { id: place.id, className: "place" },
      el("summary", {},
        el("span", { className: "place-title" },
          el("h3", { textContent: place.name }),
          el("span", { className: "where", textContent: place.country })),
        el("span", { className: "metric", textContent: metric }),
        el("span", { className: "blurb", textContent: place.summary })),
      el("div", { className: "place-body" },
        el("div", {}, el("h4", { textContent: "Things to do and see" }), things),
        el("div", {}, facts, el("a", { href: url, textContent: linkText }))));

    linkHighlight(card, place.id);
    return card;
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
      const [x, y] = projection(point);
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      return node;
    };
    const ringLabels = lines.filter((l) => l.text).map((l) =>
      at(el("span", { className: "ring-label", textContent: l.text, ariaHidden: "true" }), l.textAt));
    const links = pins.map((p) => {
      const link = el("a", { className: `pin label-${p.label ?? "right"}`, href: `#${p.id}` },
        el("span", { textContent: p.name }));
      link.dataset.place = p.id;
      linkHighlight(link, p.id);
      return at(link, lonLat(p));
    });
    const homePin = at(el("span", { className: `pin home label-${homeLabel}` },
      el("span", { textContent: home.name })), lonLat(home));

    box.replaceChildren(svg, ...ringLabels, homePin, ...links);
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
    const ring = (km) => geo.geoCircle().center(lonLat(home)).radius((km / EARTH_KM) * (180 / Math.PI))();
    const frame = { type: "MultiPoint", coordinates: [home, ...dayTrips].map(lonLat) };
    const pad = Math.min(72, width * 0.16);
    const projection = geo.geoMercator()
      .fitExtent([[pad, pad * 0.8], [width - pad, height - pad * 0.8]], frame);
    projection.clipExtent([[-2, -2], [width + 2, height + 2]]);

    drawMap(box, {
      projection,
      land: GEO.region,
      homeLabel: "top",
      pins: dayTrips,
      lines: RINGS_KM.map((km) => ({
        shape: ring(km),
        className: "ring",
        text: `${km} km`,
        // Due west of home, where the ring crosses home's own latitude.
        textAt: [home.lon - (km / EARTH_KM) * (180 / Math.PI) / Math.cos(home.lat * Math.PI / 180), home.lat],
      })),
    });
  }

  /* ---------- Start ---------- */

  function openFromHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches("details.place")) {
      target.open = true;
      target.scrollIntoView();
    }
  }

  for (const node of document.querySelectorAll("[data-home]")) node.textContent = home.name;
  document.querySelector("[data-checked]").textContent = checked;

  document.getElementById("overseas-list").append(
    ...[...overseas].sort((a, b) => kmFromHome(a) - kmFromHome(b))
      .map((p) => placeCard(p, formatKm(kmFromHome(p)))));
  document.getElementById("day-list").append(...dayTrips.map((p) => placeCard(p, p.drive)));
  document.querySelector("#overseas-list .place").open = true;
  document.querySelector("#day-list .place").open = true;

  const redraw = new ResizeObserver(() => { drawWorld(); drawLocal(); });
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
