// Keeps the guide working with no reception. The page and data come from the network first, so changes show
// straight away, and from the saved copy when the network is missing or slow. Street map tiles are never saved here:
// OpenStreetMap doesn't allow bulk downloads. Victoria is saved on the first visit, and each other state when it's opened.
self.window = self;
importScripts("data/places.js", "data/overseas.js"); // lists the photos, and a change to it makes browsers save a fresh copy

const PAGES = "places-ill-go:pages";
const PHOTOS = "places-ill-go:photos-1"; // raise the number after replacing a photo that keeps its file name
const SLOW = 4000;
const SHELL = ["./", "manifest.webmanifest", "data/places.js", "data/overseas.js", "data/states.js", "data/stories.js", "data/drives.js", "data/starts.js", "data/outdoors.js", "data/start-towns.js", "data/events.js", "data/breaks.js", "data/popular.js", "data/practical.js", "data/getaways.js", "data/road-trips.js", "data/before.js", "data/best-months.js", "data/season-photos.js", "data/search.js", "assets/start.js", "assets/app.js", "assets/planner.js", "assets/weather.js", "assets/scenes.js", "assets/geo.js", "assets/world.js", "assets/australia.js", "data/toilets.js",
  "assets/d3-geo.js", "assets/style.css", "assets/icon.svg", "assets/icon-192.png", "assets/leaflet/leaflet.js", "assets/leaflet/leaflet.css",
  "assets/fonts/inter-latin-400-normal.woff2", "assets/fonts/inter-latin-600-normal.woff2", "assets/fonts/playfair-display-latin-400-normal.woff2",
  "beaches.html", "data/beaches.js", "data/patrols.js", "data/beach-facts.js", "assets/beaches.css", "assets/beaches.js",
  "walks.html", "data/walks.js", "data/walk-lines.js", "data/day-out.js", "assets/outdoors.js", "assets/walks.css", "assets/walks.js",
  "rides.html", "data/rides.js", "data/ride-lines.js", "assets/rides.css", "assets/rides.js",
  "good-today.html", "data/good-places.js", "assets/good-today.css", "assets/good-today.js",
  "big-things.html", "data/big-things.js", "assets/big-things.css", "assets/big-things.js"];
const SMALL_PHOTOS = [...self.SITE.dayTrips, ...self.OVERSEAS].filter((t) => t.photo).map((t) => `photos/small/${t.id}.jpg`);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const pages = await caches.open(PAGES);
    await pages.addAll(SHELL.map((url) => new Request(url, { cache: "no-cache" })));
    const photos = await caches.open(PHOTOS);
    // A missing photo shouldn't stop the guides from working offline.
    if (!navigator.connection?.saveData) await Promise.allSettled(SMALL_PHOTOS.map(async (url) => await photos.match(url) || photos.add(url)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Other sites share this address, so only clear out our own old copies.
    const old = (await caches.keys()).filter((key) => key.startsWith("places-ill-go:") && key !== PAGES && key !== PHOTOS);
    await Promise.all(old.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.url.includes("/photos/") ? photo(request) : page(event));
});

// app.js sends the small photos of the state that's open.
self.addEventListener("message", (event) => {
  if (!Array.isArray(event.data?.keep)) return;
  event.waitUntil((async () => {
    const photos = await caches.open(PHOTOS);
    await Promise.allSettled(event.data.keep.filter((url) => /^photos\/small\/[\w-]+\.jpg$/.test(url)).map(async (url) => await photos.match(url) || photos.add(url)));
  })());
});

async function photo(request) {
  const cache = await caches.open(PHOTOS);
  const kept = await cache.match(request);
  if (kept) return kept;
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    // No reception for the large photo, so the small one fills in.
    const small = await cache.match(request.url.replace(/\/photos\/(cover\/|medium\/)?/, "/photos/small/").replace("-phone.jpg", ".jpg"));
    if (small) return small;
    throw error;
  }
}

async function page(event) {
  const { request } = event;
  const cache = await caches.open(PAGES);
  // Shared shortlist links open the same page. The beaches, walks, rides and big things pages are the only others.
  const key = request.mode !== "navigate" ? request : /\/(beaches|walks|rides|good-today|big-things)\.html$/.exec(new URL(request.url).pathname)?.[0].slice(1) ?? "./";
  const kept = await cache.match(key);
  const fresh = fetch(request).then(async (response) => {
    if (response.ok) await cache.put(key, response.clone());
    return response;
  });
  if (!kept) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  const slow = new Promise((resolve) => setTimeout(resolve, SLOW, kept));
  return Promise.race([fresh.then((response) => response.ok ? response : kept, () => kept), slow]);
}
