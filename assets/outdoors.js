// What the bike rides, bushwalks and beaches pages share: route lines, the chart of ups and downs, and files to take along.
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

  return { el, svg, routeOf, makeMap, drawRoute, heights, saveRoute };
})();
