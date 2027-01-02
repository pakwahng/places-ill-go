// Works out a trip with several stops: driving between them, the clock, the quickest order, and a calendar file.
// A stop is { id, stay, nights }: minutes spent there, then nights before moving on. No screen code in here.
window.PLANNER = (() => {
  const { places, minutes, byFerry, by = {} } = window.DRIVES;
  const row = new Map(places.map((id, i) => [id, i]));
  const ferries = new Set(byFerry);
  const MORNING = 540; // later days start at 9 am
  const MAX_STOPS = 8;

  // Beaches, walks and rides aren't in the table of drives. Each one borrows the times of its closest place, stretched or
  // shrunk to fit the distance, and short hops are worked out from the distance alone.
  const extras = new Map(); // id to { lat, lon, near: { id, lat, lon }, stay, nights }
  const addStops = (list) => { for (const stop of list) extras.set(stop.id, stop); };
  let spotOf = () => null; // id to { lat, lon } for the places
  const findSpots = (find) => { spotOf = find; };
  const HOP = 25; // km
  function kmBetween(a, b) {
    const rad = Math.PI / 180;
    const h = Math.sin((a.lat - b.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lon - b.lon) * rad / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  const tidy = (minutes) => Math.max(5, Math.round(minutes / 5) * 5);
  // `known` is the drive between the two places that stand in for them.
  function estimate(a, b, nearA, nearB, known) {
    const km = kmBetween(a, b), between = kmBetween(nearA, nearB);
    if (km < HOP || between < HOP || !known) return tidy(5 + km * 1.5);
    return tidy(known * Math.min(1.8, Math.max(.5, km / between)));
  }

  function driveBetween(a, b) {
    if (a === b) return 0;
    if (extras.has(a) || extras.has(b)) {
      const spotA = extras.get(a) ?? spotOf(a), spotB = extras.get(b) ?? spotOf(b);
      if (!spotA || !spotB) return null;
      const nearA = spotA.near ?? spotA, nearB = spotB.near ?? spotB;
      return estimate(spotA, spotB, nearA, nearB, driveBetween(nearA.id, nearB.id));
    }
    const i = row.get(a), j = row.get(b);
    if (i === undefined || j === undefined) return null;
    return i === j ? 0 : minutes[Math.max(i, j)][Math.min(i, j)];
  }
  const usesFerry = (a, b) => ferries.has(`${a} ${b}`) || ferries.has(`${b} ${a}`);

  // "boat" or "plane" when a leg overseas needs one.
  const standIn = (id) => extras.get(id)?.near.id ?? id;
  const howBetween = (from, to) => { const a = standIn(from), b = standIn(to); return Object.keys(by).find((how) => by[how].includes(`${a} ${b}`) || by[how].includes(`${b} ${a}`)); };

  // Days of { day, leave, legs: [{ id, drive, ferry, arrive, stay }], home, end, driving, nights }.
  function schedule(stops, leave, fromHome) {
    const days = [];
    let day = { day: 1, leave, legs: [], driving: 0 }, clock = leave, last = null;
    const drive = (time) => { clock += time; day.driving += time; };
    for (const stop of stops) {
      const time = last ? driveBetween(last, stop.id) : fromHome(stop.id);
      drive(time);
      day.legs.push({ id: stop.id, drive: time, ferry: Boolean(last) && usesFerry(last, stop.id), arrive: clock, stay: stop.stay });
      clock += stop.stay;
      last = stop.id;
      if (stop.nights) {
        days.push(Object.assign(day, { end: clock, nights: stop.nights }));
        clock = MORNING;
        day = { day: day.day + stop.nights, leave: MORNING, from: stop.id, legs: [], driving: 0 };
      }
    }
    if (last) {
      drive(fromHome(last));
      days.push(Object.assign(day, { home: true, end: clock, nights: 0 }));
    }
    return days;
  }

  // Tries every order. Eight stops is about 40,000, which takes a blink.
  function bestOrder(stops, fromHome) {
    let best = { cost: Infinity };
    const visit = (done, left, cost) => {
      if (cost >= best.cost) return;
      if (!left.length) {
        const total = cost + fromHome(done.at(-1).id);
        if (total < best.cost) best = { cost: total, stops: done };
        return;
      }
      left.forEach((stop, i) => visit([...done, stop], left.filter((_, n) => n !== i),
        cost + (done.length ? driveBetween(done.at(-1).id, stop.id) : fromHome(stop.id))));
    };
    if (stops.length) visit([], stops, 0);
    return best.stops ?? [];
  }

  // Makes a trip from nothing. `places` are { id, worth, stay, nights, bed }: how good a fit each is, minutes to see it,
  // `same` is a place so close that a trip needs only one of the two. `kind` marks a swim, bushwalk or ride, and `wants` lists the kinds they asked for.
  // the nights it deserves, and whether it suits sleeping there: 1 for yes, 0 for only if needed, null for never.
  // It tries many trips that come home on time without driving too long in a day, and keeps the best.
  const PACES = { gentle: { driving: 180, stops: 2 }, keen: { driving: 300, stops: 3 } };
  const DAY_ENDS = 1080, HOME_BY = 1170;
  function build({ places, wants = [], days, pace, fromHome, tries = wants.length ? 3000 : 1200 }) {
    const { driving: most, stops: perDay } = PACES[pace];
    let best = null;
    for (let n = 0; n < tries; n++) {
      const trip = attempt();
      if (trip && (!best || trip.points > best.points)) best = trip;
    }
    return best?.stops ?? [];

    function attempt() {
      const stops = [], used = new Set();
      let left = days - 1, clock = MORNING, driving = 0, today = 0, last = null, total = 0, points = 0;
      const drive = (id) => last ? driveBetween(last.id, id) : fromHome(id);
      const sleep = (nights) => {
        last.nights += nights;
        left -= nights;
        clock = MORNING;
        driving = today = 0;
      };
      for (;;) {
        const options = stops.length === MAX_STOPS || today === perDay ? [] : places.flatMap((place) => {
          if (used.has(place.id) || used.has(place.same) || (place.kind && today && last.kind)) return []; // two swims in a row is one too many
          const way = drive(place.id), home = fromHome(place.id);
          if (way === null || driving + way > most || home > most * Math.max(1, left)) return [];
          if (left ? clock + way + place.stay > DAY_ENDS : driving + way + home > most || clock + way + place.stay + home > HOME_BY) return [];
          return [{ place, way, pull: place.worth ** 2 / (way + 40) }];
        });
        let at = Math.random() * options.reduce((sum, o) => sum + o.pull, 0);
        const next = options.find((o) => (at -= o.pull) <= 0) ?? options.at(-1);
        if (next) {
          last = { id: next.place.id, stay: next.place.stay, nights: 0, deserves: next.place.nights, bed: next.place.bed, kind: next.place.kind };
          stops.push(last);
          used.add(last.id);
          if (next.place.same) used.add(next.place.same);
          clock += next.way + next.place.stay;
          driving += next.way;
          total += next.way;
          today++;
          points += next.place.worth;
          if (left && last.bed !== null && (today === perDay || last.deserves > 1 || Math.random() < .45)) {
            const nights = last.deserves - (pace === "keen" && days < 8) + (days > 8 && Math.random() < .4);
            sleep(Math.min(left, 3, Math.max(1, nights)));
          }
        } else if (left) {
          if (!last || last.bed === null) return null;
          if (last.nights < 3) sleep(1);
          else break;
        } else break;
      }
      const home = last ? fromHome(last.id) : Infinity;
      if (driving + home > most || clock + home > HOME_BY) return null;
      // A far place seen for an hour, or three nights in a small town, makes a poor trip.
      for (const stop of stops) points += Math.min(stop.nights, stop.deserves) * .6 - Math.max(0, stop.nights - Math.max(1, stop.deserves)) * 2.5 - (stop.deserves > 1 && !stop.nights ? 4 : 0) - (stop.nights && !stop.bed ? 2.5 : 0);
      // Each kind of outing they asked for should turn up, about one every two days at most.
      for (const kind of wants) {
        const times = stops.filter((stop) => stop.kind === kind).length;
        points += (times ? 5 : 0) - Math.max(0, times - Math.ceil(days / 2)) * 4;
      }
      return { points: points - left * 4 - (total + home) / 60 * .7, stops: stops.map(({ id, stay, nights }) => ({ id, stay, nights })) };
    }
  }

  const encode = (stops) => stops.map((s) => [s.id, s.stay, s.nights].join(":")).join(",");
  function decode(text) {
    const seen = new Set();
    return text.split(",").map((part) => part.split(":")).filter(([id]) => (row.has(id) || extras.has(id)) && !seen.has(id) && seen.add(id)).slice(0, MAX_STOPS)
      .map(([id, stay, nights]) => ({ id, stay: within(stay, 30, 480, extras.get(id)?.stay ?? 120), nights: within(nights, 0, 3, extras.get(id)?.nights ?? 0) }));
  }
  function within(value, low, high, fallback) {
    const n = Math.round(Number(value));
    return value !== undefined && value !== "" && Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : fallback;
  }

  // An .ics file with one event for each stop. Times have no zone, so they show as local time.
  function calendar(days, date, describe) {
    const stamp = (dayNumber, clock) => {
      const at = new Date(`${date}T00:00:00Z`);
      at.setUTCDate(at.getUTCDate() + dayNumber - 1);
      at.setUTCMinutes(clock);
      return at.toISOString().slice(0, 19).replace(/[-:]/g, "");
    };
    const clean = (text) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
    const fold = (line) => { // lines may be 75 bytes at most
      const bytes = new TextEncoder();
      let out = "", length = 0;
      for (const letter of line) {
        const size = bytes.encode(letter).length;
        if (length + size > 73) { out += "\r\n "; length = 1; }
        out += letter;
        length += size;
      }
      return out;
    };
    const events = days.flatMap((day) => day.legs.map((leg) => {
      const { name, place, notes } = describe(leg);
      return ["BEGIN:VEVENT", `UID:${date}-${leg.id}@places-ill-go`, `DTSTAMP:${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`,
        `DTSTART:${stamp(day.day, leg.arrive)}`, `DTEND:${stamp(day.day, leg.arrive + leg.stay)}`,
        `SUMMARY:${clean(name)}`, `LOCATION:${clean(place)}`, `DESCRIPTION:${clean(notes)}`, "END:VEVENT"];
    }));
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Places I'll Go//Trip plan//EN", ...events.flat(), "END:VCALENDAR", ""].map(fold).join("\r\n");
  }

  return { MAX_STOPS, addStops, findSpots, estimate, driveBetween, howBetween, schedule, bestOrder, build, encode, decode, calendar };
})();
