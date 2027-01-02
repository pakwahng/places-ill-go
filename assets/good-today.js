// The good today page: the rides, walks, beaches and places near the visitor that best suit one day's weather, a few of each,
// or one outing for every day of the week.
(() => {
  const { RIDES, WALKS, BEACHES, GOOD_PLACES, BIG_THINGS, EVENTS, BREAKS, OUTDOORS } = window;
  const { el, upper, SHORT, STATES, days, kmBetween, kmWords, suits, suitLine, patrol, weatherOn, weatherWords } = OUTDOORS;
  const $ = (id) => document.getElementById(id);
  const SHOWN = 3, NEAREST = 40; // cards of each kind, and how many of each to look up the weather for
  const GOOD = 60, FAIR = 40;
  const GRADES = ["", "easy", "easy", "moderate", "hard", "very hard"];
  const WEEK = { iso: "week", label: "My whole week" };

  const oneDay = (item) => !item.tags.includes("overnight") && !item.tags.includes("days") && !/days/.test(item.time ?? "");
  // `usual` is how good it is on any day, in the same points as the weather, so a great spot beats a dull one on a fine day.
  const trail = (item, iso) => (item.tags.includes("top") ? 12 : 0) - Math.max(0, item.grade - 3) * 8 - (OUTDOORS.inSeason(item, iso) ? 0 : 30);
  const firstSentence = (text) => /^.+?[.!?](?= [A-Z]|$)/.exec(text)?.[0] ?? text;
  const KINDS = {
    beach: {
      name: "A swim", plural: "beaches", page: "beaches.html", list: BEACHES.list.filter((b) => !b.noSwim && !b.pool && b.state !== "bali"),
      kids: (b) => b.family[0] >= 4, where: (b) => b.area, photo: (b) => b.photo && `beaches/medium/${b.id}`, line: (b, iso) => patrol(b, iso).text, why: (b) => b.best,
      usual: (b, iso) => (b.family[0] + b.sand[0] + b.food[0] - 11) * 2 - ((b.hazard ?? 7) - 5) * 5 - (b.strong || b.stingers ? 25 : 0) + (patrol(b, iso).on ? 8 : -8),
    },
    walk: {
      name: "A walk", plural: "walks", page: "walks.html", list: WALKS.filter(oneDay),
      kids: (w) => w.tags.includes("kids"), where: (w) => w.park, photo: (w) => w.photo && `medium/${w.photo.use}`, line: (w) => `${upper(GRADES[w.grade])}, ${w.km} km ${w.type}, ${w.time}`, why: (w) => w.see, usual: trail,
    },
    ride: {
      name: "A bike ride", plural: "rides", page: "rides.html", list: RIDES.filter((r) => oneDay(r) && r.kind !== "tour" || (r.short && r.kind === "rail")),
      kids: (r) => r.tags.includes("kids"), where: (r) => r.place, photo: (r) => r.photo && `medium/${r.photo.use}`, line: (r) => `${upper(GRADES[r.grade])}. ${r.surface}`, why: (r) => r.short || r.see, usual: trail,
    },
    place: {
      name: "A place to explore", plural: "places", list: GOOD_PLACES.filter((p) => !p.boat),
      kids: (p) => p.tags.includes("animals") || p.tags.includes("easy"), where: (p) => p.area, photo: (p) => p.photo && `medium/${p.id}`, why: (p) => p.see,
      line: (p) => p.know && `Before you go: ${firstSentence(p.know)}`,
      usual: (p, iso) => (p.top ? 12 : 0) - (p.off?.includes(Number(iso.slice(5, 7))) ? 40 : 0),
    },
  };
  const href = (kind, item, iso) => (kind === "place" ? `./${item.state === "vic" ? "" : `?state=${item.state}`}#${item.id}` : `${KINDS[kind].page}?day=${iso}#${item.id}`);

  const asked = new URLSearchParams(location.search).get("day");
  let day = asked === WEEK.iso ? WEEK : OUTDOORS.dayFrom(asked) ?? days[0];
  let start = OUTDOORS.findStart(), missing = "", turn = 0;
  const swapped = new Map(); // day to the outings they've passed over
  const far = () => Number($("far").value);
  const near = (kind, iso = day.iso) => KINDS[kind].list.filter((item) => kmBetween(item, start) <= far() && (iso === WEEK.iso || !OUTDOORS.closed(item, iso)) && (!$("kids").checked || KINDS[kind].kids(item)))
    .sort((a, b) => kmBetween(a, start) - kmBetween(b, start)).slice(0, NEAREST);

  function best(kind, iso = day.iso) {
    return near(kind, iso).map((item) => ({ kind, item, s: suits(kind, item, iso) })).filter(({ s }) => s)
      .map((pick) => ({ ...pick, total: pick.s.points + KINDS[kind].usual(pick.item, iso) - (kmBetween(pick.item, start) / far()) * 15 }))
      .sort((a, b) => b.total - a.total);
  }
  const whereLine = (text, item) => el("p", { className: "beach-where", textContent: `${text && text !== item.name ? `${text}, ` : ""}${SHORT[item.state]}. ${kmWords(kmBetween(item, start))}` });
  const picture = (photo, item, words) => (photo ? el("img", { className: "photo", src: `photos/${photo}.jpg`, alt: item.photo.alt, loading: "lazy" }) : el("div", { className: "walk-no-photo", ariaHidden: "true", textContent: words }));
  const rendered = (yes) => yes && el("span", { className: "rendered", textContent: "Rendered picture, not a photo" });
  function card({ kind, item, s }, on = day, ...more) {
    const k = KINDS[kind], line = k.line(item, on.iso);
    return el("li", { className: "beach-card" }, OUTDOORS.saveButton(kind, item), picture(k.photo(item), item, k.where(item)),
      el("div", { className: "beach-card-body" }, rendered(item.photo?.rendered),
        el("div", {}, el("h3", {}, el("a", { href: href(kind, item, on.iso), textContent: item.name })), whereLine(k.where(item), item)),
        line && el("p", { className: "walk-size", textContent: line }),
        el("p", { className: "beach-why", textContent: k.why(item) }),
        suitLine(s, on), ...more));
  }
  const allDay = () => (day.label === day.short ? day.short : day.label.toLowerCase());
  const head = (title, text, address) => el("div", { className: "today-head" }, el("h2", { textContent: title }), el("a", { href: address, textContent: text }));
  function part(kind, picks) {
    const k = KINDS[kind], good = picks.filter(({ s }) => s.points >= FAIR).slice(0, SHOWN);
    const why = !near(kind).length ? `None of our ${k.plural}${$("kids").checked ? " for little kids" : ""} are within ${far()} km. Try going further.`
      : `The weather doesn't suit any of the ${k.plural} near you${picks[0] ? `. ${picks[0].s.why}` : "."}`;
    return el("section", { className: "today-part" },
      kind === "place" ? head(k.name, "All the places", `./${start.state === "vic" ? "" : `?state=${start.state}`}#day-trips`) : head(k.name, `All ${k.plural} for ${allDay()}`, `${k.page}?day=${day.iso}`),
      good.length ? el("ol", { className: "beach-list" }, ...good.map((pick) => card(pick))) : el("p", { className: "empty", textContent: why }));
  }

  // ---- What doesn't depend on the weather: events that day, and the closest Big Things
  const shortDate = (iso) => new Date(`${iso}T12:00`).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
  function events(iso) {
    const on = EVENTS.filter((e) => e.from <= iso && (e.until ?? e.from) >= iso && kmBetween(e, start) <= far()).sort((a, b) => kmBetween(a, start) - kmBetween(b, start)).slice(0, 4);
    return on.length && el("section", { className: "today-part" }, el("div", { className: "today-head" }, el("h2", { textContent: "What's on" })),
      el("ul", { className: "today-events" }, ...on.map((e) => el("li", {}, el("h3", {}, el("a", { href: e.link, target: "_blank", rel: "noopener", textContent: e.name })),
        el("p", { className: "beach-where", textContent: `${e.where}. ${kmWords(kmBetween(e, start))}${e.until && e.until !== e.from ? `. Until ${shortDate(e.until)}` : ""}` }), el("p", { textContent: e.text })))));
  }
  function bigThings() {
    const rank = (b) => kmBetween(b, start) - (b.top ? 40 : 0) - (b.inside ? 15 : 0);
    const close = BIG_THINGS.filter((b) => b.photo && !b.unsure && kmBetween(b, start) <= far()).sort((a, b) => rank(a) - rank(b)).slice(0, SHOWN);
    return close.length && el("section", { className: "today-part" }, head("A Big Thing on the way", "All the Big Things", "big-things.html"),
      el("ol", { className: "beach-list" }, ...close.map((b) => el("li", { className: "beach-card" }, picture(`medium/big/${b.id}`, b), el("div", { className: "beach-card-body" }, rendered(b.photo.render ?? b.render),
        el("div", {}, el("h3", {}, el("a", { href: `big-things.html#${b.id}`, textContent: b.name })), whereLine(b.town, b)), el("p", { className: "beach-why", textContent: b.see }))))));
  }

  // ---- One outing a day. The day with the least going for it chooses first, so a wet day gets the gallery and a hot one the beach.
  const fairly = (pick) => `${pick.kind}-${pick.item.id}`;
  function week(kinds) {
    const choices = days.flatMap((d) => kinds.flatMap((kind) => best(kind, d.iso).filter(({ s }) => s.points >= FAIR).slice(0, 12).map((pick) => ({ ...pick, d }))))
      .filter((c) => !swapped.get(c.d.iso)?.has(fairly(c)));
    const chosen = new Map(), times = {};
    while (chosen.size < days.length) {
      const taken = [...chosen.values()];
      const beside = (c) => [-1, 1].some((step) => chosen.get(days[days.indexOf(c.d) + step]?.iso)?.kind === c.kind);
      // The same kind again is worth a little less each time, and less still two days running.
      const worth = (c) => c.total - (times[c.kind] ?? 0) * 14 - (beside(c) ? 18 : 0);
      const tops = new Map();
      for (const c of choices) {
        if (chosen.has(c.d.iso) || taken.some((t) => fairly(t) === fairly(c) || kmBetween(t.item, c.item) < 4)) continue;
        const w = worth(c);
        if (!tops.has(c.d.iso) || w > tops.get(c.d.iso).w) tops.set(c.d.iso, { c, w });
      }
      if (!tops.size) break;
      const next = [...tops.values()].sort((a, b) => a.w - b.w)[0].c;
      chosen.set(next.d.iso, next);
      times[next.kind] = (times[next.kind] ?? 0) + 1;
    }
    return chosen;
  }
  function weekParts(kinds) {
    const chosen = week(kinds);
    return days.map((d) => {
      const pick = chosen.get(d.iso), on = EVENTS.filter((e) => e.from <= d.iso && (e.until ?? e.from) >= d.iso && kmBetween(e, start) <= far());
      const swap = pick && el("button", { type: "button", textContent: "Something else" });
      swap?.addEventListener("click", () => { swapped.set(d.iso, (swapped.get(d.iso) ?? new Set()).add(fairly(pick))); show(); document.getElementById(`day-${d.iso}`).focus(); });
      const here = weatherOn(start, d.iso);
      return el("section", { className: "today-part week-day" },
        el("div", { className: "today-head" }, el("h2", { id: `day-${d.iso}`, tabIndex: -1, textContent: upper(d.long) }), el("a", { href: `?day=${d.iso}`, textContent: "More for this day" })),
        pick ? el("ol", { className: "beach-list" }, card(pick, d, el("p", { className: "week-swap" }, swap)))
          : el("p", { className: "empty", textContent: swapped.has(d.iso) ? "That's everything that suits this day. Try going further." : `Nothing near you suits this day${here ? `: ${weatherWords(here)}` : ""}. A good one for home, a pool or a film.` }),
        on.length > 0 && el("p", { className: "week-on" }, "Also on: ", ...on.slice(0, 3).flatMap((e, i) => [i ? ", " : "", el("a", { href: e.link, target: "_blank", rel: "noopener", textContent: e.name })]), "."));
    });
  }

  const title = (name) => name.replace(/^A /, "a ");
  function holidays() {
    const now = BREAKS.school[start.state]?.find(([, from, until]) => from <= days[0].iso && until >= days[0].iso);
    return now && `School holidays in ${start.state === "act" ? "the ACT" : start.state === "nt" ? "the Northern Territory" : STATES[start.state]} run until ${new Date(`${now[2]}T12:00`).toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" }).replace(",", "")}.`;
  }
  const CHECK = "It's a computer forecast. Check for warnings, fire bans and closures before you leave.";
  function verdict(sorted) {
    const suited = sorted.filter(([, picks]) => picks.some(({ s }) => s.points >= GOOD)).map(([kind]) => title(KINDS[kind].name));
    const here = weatherOn(start, day.iso);
    const names = suited.length > 1 ? `${suited.slice(0, -1).join(", ")} or ${suited.at(-1)}` : suited[0];
    return [
      el("p", { textContent: names ? `${upper(day.long)} looks good for ${names}.` : `${upper(day.long)} isn't a great day to be out near you.` }),
      here && el("p", { textContent: `${start.name}: ${weatherWords(here)}, UV ${here.uv}.` }),
      el("p", { textContent: CHECK }),
    ].filter(Boolean);
  }
  function show() {
    const kinds = Object.keys(KINDS), note = missing ? [el("p", { textContent: `${missing} didn't all load, so some places are left out or only partly checked.` })] : [];
    if (day === WEEK) {
      const until = holidays();
      $("verdict").replaceChildren(...[el("p", { textContent: "One outing a day, matched to the weather." }), until && el("p", { textContent: until }),
        el("p", { textContent: `Don't like one? Tap "Something else". ${CHECK}` }), ...note].filter(Boolean));
      return $("parts").replaceChildren(...weekParts(kinds));
    }
    const sorted = kinds.map((kind) => [kind, best(kind)]).sort(([, a], [, b]) => (b[0]?.s.points ?? -1) - (a[0]?.s.points ?? -1));
    $("verdict").replaceChildren(...verdict(sorted), ...note);
    $("parts").replaceChildren(...[...sorted.map(([kind, picks]) => part(kind, picks)), events(day.iso), bigThings()].filter(Boolean));
  }
  async function render() {
    const mine = ++turn;
    const spots = Object.keys(KINDS).flatMap((kind) => near(kind)), sample = day === WEEK ? days[0].iso : day.iso;
    if (missing || spots.some((item) => !weatherOn(item, sample)) || !weatherOn(start, sample)) {
      $("verdict").replaceChildren(el("p", { textContent: "Checking the weather." }));
      missing = await OUTDOORS.loadWeek([start, ...spots], near("beach").filter((b) => !b.bay));
      if (mine !== turn) return; // they've changed a choice since
    }
    if (weatherOn(start, sample)) return show();
    $("verdict").replaceChildren(el("p", { textContent: "The weather didn't load." }), el("p", {}, el("button", { type: "button", textContent: "Try again", onclick: render })));
    $("parts").replaceChildren(...(day === WEEK ? [] : [events(day.iso), bigThings()].filter(Boolean)));
  }

  for (const d of [...days, WEEK]) {
    const input = el("input", { type: "radio", name: "day", value: d.iso, checked: d === day });
    input.addEventListener("change", () => { day = d; history.replaceState(null, "", d === days[0] ? location.pathname : `?day=${d.iso}`); render(); });
    $("days").append(el("label", {}, input, d.label));
  }
  const again = () => { swapped.clear(); render(); };
  $("start").append(...OUTDOORS.startOptions());
  $("start").value = start.id;
  function startFrom(town) { start = town; $("start").value = town.id; OUTDOORS.keepStart(town); again(); }
  $("start").addEventListener("change", (e) => startFrom(OUTDOORS.towns.find((t) => t.id === e.target.value)));
  for (const id of ["far", "kids"]) $(id).addEventListener("change", again);
  $("locate").addEventListener("click", () => OUTDOORS.locate($("locate"), startFrom, (text) => { $("locate-line").textContent = text; }));
  render();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
