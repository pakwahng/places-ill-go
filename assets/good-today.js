// The good today page: the rides, walks and beaches near the visitor that best suit one day's weather, a few of each.
(() => {
  const { RIDES, WALKS, BEACHES, OUTDOORS } = window;
  const { el, upper, SHORT, days, kmBetween, kmWords, suits, suitLine, patrol, weatherOn, weatherWords } = OUTDOORS;
  const $ = (id) => document.getElementById(id);
  const SHOWN = 3, NEAREST = 40; // cards of each kind, and how many of each to look up the weather for
  const GRADES = ["", "easy", "easy", "moderate", "hard", "very hard"];

  const oneDay = (item) => !item.tags.includes("overnight") && !item.tags.includes("days") && !/days/.test(item.time ?? "");
  // `usual` is how good it is on any day, in the same points as the weather, so a great spot beats a dull one on a fine day.
  const trail = (item) => (item.tags.includes("top") ? 12 : 0) - Math.max(0, item.grade - 3) * 8 - (OUTDOORS.inSeason(item, day.iso) ? 0 : 30);
  const KINDS = {
    beach: {
      name: "A swim", plural: "beaches", page: "beaches.html", list: BEACHES.list.filter((b) => !b.noSwim && !b.pool && b.state !== "bali"),
      kids: (b) => b.family[0] >= 4, where: (b) => b.area, photo: (b) => b.photo && `beaches/medium/${b.id}`, line: (b) => patrol(b, day.iso).text, why: (b) => b.best,
      usual: (b) => (b.family[0] + b.sand[0] + b.food[0] - 11) * 2 - ((b.hazard ?? 7) - 5) * 5 - (b.strong || b.stingers ? 25 : 0) + (patrol(b, day.iso).on ? 8 : -8),
    },
    walk: {
      name: "A walk", plural: "walks", page: "walks.html", list: WALKS.filter(oneDay),
      kids: (w) => w.tags.includes("kids"), where: (w) => w.park, photo: (w) => w.photo && `medium/${w.photo.use}`, line: (w) => `${upper(GRADES[w.grade])}, ${w.km} km ${w.type}, ${w.time}`, why: (w) => w.see, usual: trail,
    },
    ride: {
      name: "A bike ride", plural: "rides", page: "rides.html", list: RIDES.filter((r) => oneDay(r) && r.kind !== "tour" || (r.short && r.kind === "rail")),
      kids: (r) => r.tags.includes("kids"), where: (r) => r.place, photo: (r) => r.photo && `medium/${r.photo.use}`, line: (r) => `${upper(GRADES[r.grade])}. ${r.surface}`, why: (r) => r.short || r.see, usual: trail,
    },
  };

  let day = OUTDOORS.dayFrom(new URLSearchParams(location.search).get("day")) ?? days[0];
  let start = OUTDOORS.findStart(), missing = "", turn = 0;
  const far = () => Number($("far").value);
  const near = (kind) => KINDS[kind].list.filter((item) => kmBetween(item, start) <= far() && !OUTDOORS.closed(item, day.iso) && (!$("kids").checked || KINDS[kind].kids(item)))
    .sort((a, b) => kmBetween(a, start) - kmBetween(b, start)).slice(0, NEAREST);

  function best(kind) {
    return near(kind).map((item) => ({ item, s: suits(kind, item, day.iso) })).filter(({ s }) => s)
      .map((pick) => ({ ...pick, total: pick.s.points + KINDS[kind].usual(pick.item) - (kmBetween(pick.item, start) / far()) * 15 }))
      .sort((a, b) => b.total - a.total);
  }
  function card(kind, { item, s }) {
    const k = KINDS[kind], photo = k.photo(item);
    return el("li", { className: "beach-card" }, OUTDOORS.saveButton(kind, item),
      photo ? el("img", { className: "photo", src: `photos/${photo}.jpg`, alt: item.photo.alt, loading: "lazy" }) : el("div", { className: "walk-no-photo", ariaHidden: "true", textContent: k.where(item) }),
      el("div", { className: "beach-card-body" },
        item.photo?.rendered && el("span", { className: "rendered", textContent: "Rendered picture, not a photo" }),
        el("div", {}, el("h3", {}, el("a", { href: `${k.page}?day=${day.iso}#${item.id}`, textContent: item.name })),
          el("p", { className: "beach-where", textContent: `${k.where(item) === item.name ? "" : `${k.where(item)}, `}${SHORT[item.state]}. ${kmWords(kmBetween(item, start))}` })),
        el("p", { className: "walk-size", textContent: k.line(item) }),
        el("p", { className: "beach-why", textContent: k.why(item) }),
        suitLine(s, day)));
  }
  function part(kind, picks) {
    const k = KINDS[kind], good = picks.filter(({ s }) => s.points >= 40).slice(0, SHOWN);
    const why = !near(kind).length ? `None of our ${k.plural}${$("kids").checked ? " for little kids" : ""} are within ${far()} km. Try going further.`
      : `The weather doesn't suit any of the ${k.plural} near you${picks[0] ? `. ${picks[0].s.why}` : "."}`;
    return el("section", { className: "today-part" },
      el("div", { className: "today-head" }, el("h2", { textContent: k.name }), el("a", { href: `${k.page}?day=${day.iso}`, textContent: `All ${k.plural} for ${day.label === day.short ? day.short : day.label.toLowerCase()}` })),
      good.length ? el("ol", { className: "beach-list" }, ...good.map((pick) => card(kind, pick))) : el("p", { className: "empty", textContent: why }));
  }
  const title = (name) => name.replace(/^A /, "a ");
  function verdict(sorted) {
    const suited = sorted.filter(([, picks]) => picks.some(({ s }) => s.points >= 60)).map(([kind]) => title(KINDS[kind].name));
    const here = weatherOn(start, day.iso);
    const names = suited.length > 1 ? `${suited.slice(0, -1).join(", ")} or ${suited.at(-1)}` : suited[0];
    return [
      el("p", { textContent: names ? `${upper(day.long)} looks good for ${names}.` : `${upper(day.long)} isn't a great day to be outside near you.` }),
      here && el("p", { textContent: `${start.name}: ${weatherWords(here)}, UV ${here.uv}.` }),
      el("p", { textContent: "It's a computer forecast. Check for warnings, fire bans and closures before you leave." }),
    ].filter(Boolean);
  }
  async function render() {
    const mine = ++turn;
    const kinds = Object.keys(KINDS);
    const spots = kinds.flatMap(near);
    if (missing || spots.some((item) => !weatherOn(item, day.iso)) || !weatherOn(start, day.iso)) {
      $("verdict").replaceChildren(el("p", { textContent: "Checking the weather." }));
      missing = await OUTDOORS.loadWeek([start, ...spots], near("beach").filter((b) => !b.bay));
      if (mine !== turn) return; // they've changed a choice since
    }
    if (!weatherOn(start, day.iso)) {
      $("verdict").replaceChildren(el("p", { textContent: "The weather didn't load." }), el("p", {}, el("button", { type: "button", textContent: "Try again", onclick: render })));
      $("parts").replaceChildren();
      return;
    }
    const sorted = kinds.map((kind) => [kind, best(kind)]).sort(([, a], [, b]) => (b[0]?.s.points ?? -1) - (a[0]?.s.points ?? -1));
    $("verdict").replaceChildren(...verdict(sorted), ...(missing ? [el("p", { textContent: `${missing} didn't all load, so some places are left out or only partly checked.` })] : []));
    $("parts").replaceChildren(...sorted.map(([kind, picks]) => part(kind, picks)));
  }

  for (const d of days) {
    const input = el("input", { type: "radio", name: "day", value: d.iso, checked: d === day });
    input.addEventListener("change", () => { day = d; history.replaceState(null, "", d === days[0] ? location.pathname : `?day=${d.iso}`); render(); });
    $("days").append(el("label", {}, input, d.label));
  }
  $("start").append(...OUTDOORS.startOptions());
  $("start").value = start.id;
  function startFrom(town) { start = town; $("start").value = town.id; OUTDOORS.keepStart(town); render(); }
  $("start").addEventListener("change", (e) => startFrom(OUTDOORS.towns.find((t) => t.id === e.target.value)));
  for (const id of ["far", "kids"]) $(id).addEventListener("change", render);
  $("locate").addEventListener("click", () => OUTDOORS.locate($("locate"), startFrom, (text) => { $("locate-line").textContent = text; }));
  render();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
