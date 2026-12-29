// Works out a trip with several stops: driving between them, the clock, the quickest order, and a calendar file.
// A stop is { id, stay, nights }: minutes spent there, then nights before moving on. No screen code in here.
window.PLANNER = (() => {
  const { places, minutes, byFerry, by = {} } = window.DRIVES;
  const row = new Map(places.map((id, i) => [id, i]));
  const ferries = new Set(byFerry);
  const MORNING = 540; // later days start at 9 am
  const MAX_STOPS = 8;

  function driveBetween(a, b) {
    const i = row.get(a), j = row.get(b);
    if (i === undefined || j === undefined) return null;
    return i === j ? 0 : minutes[Math.max(i, j)][Math.min(i, j)];
  }
  const usesFerry = (a, b) => ferries.has(`${a} ${b}`) || ferries.has(`${b} ${a}`);

  // "boat" or "plane" when a leg overseas needs one.
  const howBetween = (a, b) => Object.keys(by).find((how) => by[how].includes(`${a} ${b}`) || by[how].includes(`${b} ${a}`));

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

  const encode = (stops) => stops.map((s) => [s.id, s.stay, s.nights].join(":")).join(",");
  function decode(text) {
    const seen = new Set();
    return text.split(",").map((part) => part.split(":")).filter(([id]) => row.has(id) && !seen.has(id) && seen.add(id)).slice(0, MAX_STOPS)
      .map(([id, stay, nights]) => ({ id, stay: within(stay, 30, 480, 120), nights: within(nights, 0, 3, 0) }));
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

  return { MAX_STOPS, driveBetween, howBetween, schedule, bestOrder, encode, decode, calendar };
})();
