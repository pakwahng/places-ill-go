// Where the trip starts, and every place's drive worked out from there. It runs before the rest of the page, so
// day trips, weekends, filters, plans and maps all follow. Moving the start reloads the page.
//
// Each trip gets
//   fromStart     minutes by road from the start
//   driveMinutes  minutes to drive: the same, or from the airport when it's too far to go by road
//   flyTo         the city or airport to fly to, for those far ones
// and its day plan's first and last drives are changed to suit.
window.START = (() => {
  const { START_TOWNS, STARTS, STATE, SITE } = window;
  const DAY_TRIP_LIMIT = 120; // a longer drive than this is a night or more away
  const TOO_FAR = 420; // most people fly instead
  const LAST_LEG = 300; // the longest drive worth doing after a flight
  const ONE_DAY = 240; // minutes to spend at a place that has no hour by hour plan
  const keyFor = (state) => `places-ill-go:start${state === "vic" ? "" : `:${state}`}`;

  const towns = Object.entries(START_TOWNS).flatMap(([state, list]) => list.map((town) => ({ ...town, state })));
  const usable = towns.filter((town) => Object.hasOwn(STARTS.minutes, town.id)); // this state's, and those close to its border
  const standard = START_TOWNS[STATE.id][0].id;
  const find = (id) => usable.find((town) => town.id === id);

  let kept = null;
  try { kept = JSON.parse(localStorage.getItem(keyFor(STATE.id))); } catch { /* private browsing */ }
  const own = find(kept?.id) ?? find(standard);
  const linked = find(new URLSearchParams(location.search).get("start")); // a shared plan or list keeps the start it was made with
  const start = linked ?? own;
  const isStandard = start.id === standard;

  const times = STARTS.minutes[start.id];
  STARTS.places.forEach((id, i) => {
    const trip = SITE.dayTrips.find((t) => t.id === id);
    if (!trip) return;
    const gateway = trip.from ?? SITE.regions[trip.region].from; // places.js gives the drive from here, or else from the usual start
    const written = trip.driveMinutes;
    if (STARTS.boat) trip.byBoat = STARTS.boat[start.id].includes(id); // overseas guides know this for each start
    trip.byPlane = Boolean(STARTS.plane?.[start.id].includes(id));
    trip.fromStart = trip.byAir ? TOO_FAR * 2 : times[i] ?? written; // an island with no road or car ferry
    const flies = trip.fromStart > TOO_FAR && written <= (gateway ? LAST_LEG : DAY_TRIP_LIMIT * 2) && (gateway || start.city !== STATE.capital.name);
    trip.flyTo = flies ? gateway ?? STATE.capital : null;
    if (!flies) trip.driveMinutes = trip.fromStart;
    if (trip.plan && !flies && !(isStandard && !gateway)) {
      const [first, last] = STARTS.ends[id]?.[start.id] ?? [];
      const [[toFirst, ...stop], ...rest] = trip.plan;
      trip.plan = [[first ?? Math.max(5, trip.fromStart + toFirst - written), ...stop], ...rest];
      trip.driveHome = last ?? Math.max(5, trip.fromStart + trip.driveHome - written);
    }
    trip.isAway = trip.fromStart > DAY_TRIP_LIMIT;
    if (trip.isAway) trip.nights ??= trip.fromStart > ONE_DAY ? 2 : 1;
    else if (!trip.plan) {
      trip.plan = [[trip.fromStart, trip.name, ONE_DAY]];
      trip.driveHome = trip.fromStart;
      trip.isLoosePlan = true;
    }
  });

  // Keeps a start for next time, and opens the page that has its places.
  function change(id, { located = false } = {}) {
    const town = find(id) ?? towns.find((t) => t.id === id);
    const state = find(id) ? STATE.id : town.state;
    try { localStorage.setItem(keyFor(state), JSON.stringify({ id, located })); } catch { /* private browsing: the address carries it instead */ }
    const url = new URL(location.href);
    url.searchParams.delete("start");
    if (state !== STATE.id) url.search = state === "vic" ? "" : `?state=${state}`;
    try { if (JSON.parse(localStorage.getItem(keyFor(state)))?.id !== id) throw 0; } catch { url.searchParams.set("start", id); }
    url.hash = "where-to";
    history.replaceState(null, "", url);
    location.reload();
  }

  return {
    ...start, isStandard, own, usable, towns, change,
    located: !linked && Boolean(kept?.located) && start === own,
    isLinked: Boolean(linked) && linked !== own,
    over: STARTS.over[start.id] ?? [],
  };
})();
