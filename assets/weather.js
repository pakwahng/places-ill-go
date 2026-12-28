// Fetches a week's forecast for every day trip and works out which trips suit a day's weather.
// Open-Meteo is free for non-commercial sites and needs no key: https://open-meteo.com/en/docs
window.WEATHER = (() => {
  const CACHE_KEY = `places-ill-go:forecast${window.STATE.isHome ? "" : `:${window.STATE.id}`}`;
  const CACHE_FOR = 60 * 60 * 1000;
  const FIELDS = "weather_code,temperature_2m_max,precipitation_probability_max,precipitation_sum,wind_gusts_10m_max";
  const THUNDER = 95;

  // The last forecast, minus days that have passed, or null if nothing useful is left.
  function readCache(trips) {
    try {
      const { at, days } = JSON.parse(localStorage.getItem(CACHE_KEY));
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: window.STATE.timeZone }).format(new Date());
      const left = days.filter((d) => d.date >= today && trips.every((t) => d.byTrip[t.id]));
      return left.length ? { at, days: left } : null;
    } catch { return null; }
  }

  // Resolves to [{ date: "2026-12-27", byTrip: { olinda: { max, rain, mm, gusts, code } } }], one entry a day.
  // If the service can't be reached, an older forecast is better than none, and `savedAt` says how old it is.
  async function load(trips) {
    const cached = readCache(trips);
    if (cached && Date.now() - cached.at < CACHE_FOR) return cached.days;
    try {
      return await fetchDays(trips);
    } catch (error) {
      if (!cached) throw error;
      api.savedAt = cached.at;
      return cached.days;
    }
  }

  async function fetchDays(trips) {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${trips.map((t) => t.lat)}&longitude=${trips.map((t) => t.lon)}`
      + `&daily=${FIELDS}&timezone=${encodeURIComponent(window.STATE.timeZone)}&forecast_days=7`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Forecast request failed: ${response.status}`);
    const places = await response.json();
    const days = places[0].daily.time.map((date, d) => ({
      date,
      byTrip: Object.fromEntries(trips.map((trip, i) => {
        const daily = places[i].daily;
        return [trip.id, {
          code: daily.weather_code[d],
          max: Math.round(daily.temperature_2m_max[d]),
          rain: daily.precipitation_probability_max[d],
          mm: daily.precipitation_sum[d],
          gusts: Math.round(daily.wind_gusts_10m_max[d]),
        }];
      })),
    }));
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), days })); } catch { /* private browsing */ }
    return days;
  }

  // The daily code is the worst hour of the day, so rain chance decides first.
  function sky({ code, rain, mm }) {
    if (code >= THUNDER) return "storms possible";
    if (rain >= 50 && mm >= 5) return "rain likely";
    if (rain >= 60) return "light rain likely";
    if (rain >= 30) return "chance of rain";
    if (code <= 1) return "sunny";
    if (code === 2) return "partly cloudy";
    if (code === 45 || code === 48) return "fog at times";
    return "mostly cloudy";
  }

  // Hot and windy together is fire weather, so it counts sooner than either alone. Rough places are never suggested.
  const isRough = (f) => f.max >= 35 || f.gusts >= 70 || f.code >= THUNDER || (f.max >= 30 && f.gusts >= 50);

  function describe(f) {
    return [`${f.max}\u00b0`, sky(f), f.gusts >= 50 && `gusts to ${f.gusts} km/h`].filter(Boolean).join(", ");
  }

  // Out of 100. Rain spoils views most and waterfalls least, and heat is easier by the sea.
  function score(trip, f) {
    const has = (tag) => trip.tags.includes(tag);
    const rainCost = has("falls") ? 0.3 : has("food") || has("history") ? 0.4 : has("views") || has("walk") ? 0.7 : 0.55;
    const heatCost = has("hot") ? 1 : has("coast") ? 1.5 : has("walk") ? 6 : 4;
    const windCost = has("coast") || has("views") ? 0.9 : 0.6;
    return 100 - f.rain * rainCost - Math.min(f.mm, 15) * 2
      - Math.max(0, f.max - 27) * heatCost - Math.max(0, 18 - f.max) * (has("coast") ? 4 : 2)
      - Math.max(0, f.gusts - 40) * windCost - (f.code >= THUNDER ? 25 : 0) - Math.min(trip.fromStart, 480) / 20;
  }

  const api = { load, describe, score, isRough, savedAt: null };
  return api;
})();
