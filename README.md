# Places I'll Go

Day trips and weekends away around Victoria, with a map, filters, a shortlist to compare and share, and an hour by hour plan for each. A few overseas places follow on a world map.

It is a plain static site with no build step. Open `index.html` in a browser to see it. The street map only loads from a web address, so from disk you see a plain outline of the coast instead.

## Change what it shows

Everything comes from [`data/places.js`](data/places.js):

- **Add a place:** copy an existing block in `dayTrips` (or in [`data/overseas.js`](data/overseas.js) for a single page overseas), give it a new `id`, and set its `lat` and `lon`. The pins and list follow. Day trips also need `driveMinutes` (sets their order), a `number` that never changes, `tags`, `directionsTo`, `plan` and `driveHome`, all explained in the file. Places more than 2 hours away are weekends, with `weekend` and `nights` in place of a day plan.
- **Add a photo:** save it as `photos/<id>.jpg` (up to 1200 px) with copies at `photos/medium/<id>.jpg` (up to 800 px) and `photos/small/<id>.jpg` (up to 480 px). Then give the trip a `photo` with `alt`, `credit`, `licence`, `licenceUrl` and `source`. A `secondPhoto` works the same way, saved as `photos/<id>-2.jpg`. Only use photos whose licence allows reuse, and add `cropped: true` if you cropped it. Where no free photo exists, a rendered picture can stand in: give `photo` just `alt` and `rendered: true`, and the guide labels it. Small copies keep the drawing, as the label wouldn't fit.
- **Fuller guides:** [`data/stories.js`](data/stories.js) holds the longer guides, matched by `id`: an introduction, stops in order, the best time, tips and what to skip. Every place has one. The overseas pages keep theirs in `data/overseas.js`. A new place without one shows its `things` instead. The front page features five a day.
- **Screens:** the page shows one part at a time: Ideas, Places, Trip, Overseas and the starting point, plus Map at 560 px and under. `body[data-view]` says which, and `setView` and `goTo` in `assets/app.js` switch it. From 1001 px the map sits beside the list, and moves beside the stops on Trip.
- **Covers:** the front page photo changes daily. The list is at the top of `index.html`, with 1920 px copies in `photos/cover` and tall crops for phones ending in `-phone.jpg`.
- **Closing days:** `shut` lists food stops named in `eat` and the weekdays they are usually closed. Suggestions and trip plans warn about them.
- **Drawings:** [`assets/scenes.js`](assets/scenes.js) holds one per day trip, matched by `id`. It shows when a trip has no photo, or the photo can't load. A trip without one borrows the drawing named in its `drawing`, or one of the same kind.
- **Starting points:** [`data/start-towns.js`](data/start-towns.js) lists the towns and suburbs a trip can start from, and the first in each state is its usual start. [`assets/start.js`](assets/start.js) works out every drive, day plan and "day trip or weekend" from the chosen one. After adding a town or a place, run `tools/build-starts.py` to rebuild every state's `starts.js`. `driveMinutes` in `places.js` is always from the usual start, or from the city or airport in `from`. Add `byAir: true` for an island people can only fly to.
- **Move home to another country:** rebuild the detailed outline with `tools/build-geo.mjs` (instructions are at the top of the file).
- **Closures:** they live in `headsUp`. Update `checked` when you review them.
- **Regions:** each place has a `region`, and `regions` holds the 11 region pages: their words, cover and three places to start with. Each page has its own address, such as `#region-gippsland`.
- **Months and collections:** `months` lists what each month is good for, and `collections` holds the themed fives in "Worth the drive".
- **Printing:** an open guide or a trip plan prints as one A4 page, drawn by `fillSheet` in `assets/app.js`.
- **Warnings and holiday hours:** `notices` shows a dated warning at the top of the page, and `holidays` adds hours or events to one guide. Both disappear after their `until` date. Give a notice a `day` and `calmRegions`, and suggestions for that day stay in those regions.

This repository is public, so keep travel dates, bookings, addresses and names out of it.

## Other states and territories

`?state=tas` shows Tasmania, `?state=qld` Queensland, and so on. Without it, the page shows Victoria.

- `data/states.js` lists the states with their capital, front page photos, emergency links and **the number of places, which must match**.
- Victoria's places are in `data/`. Each other state has the same files in its own folder, such as `data/tas/`, and its photos sit in `photos/` with all the rest.
- Place numbers start with the state's postcode digit: 2 for NSW, 4 Queensland, 5 SA, 6 WA, 7 Tasmania, 8 NT, 9 ACT. Victoria uses 1 to 199. Never reuse a number.
- Bali uses 301 to 349 and Japan 351 to 399. They load like a state (`?state=japan`), with `abroad: true` in `data/states.js`, plus `byTrain: true` where people travel by train. Their starts are places to stay, they have `practical` facts with the date each was checked, and they have no toilets or events.
- `tools/build-legs.mjs` holds the travel times for Bali and Japan as a list of legs, and writes their `drives.js` and `starts.js`. Rerun it after adding a place or a base there: `node tools/build-legs.mjs`. Their outlines come from Natural Earth's 1:10m countries file, not from `build-outlines.py`.
- `data/popular.js` lists each state's best known places, which come first in every group, and the big names on the front page. Each big name has `getThere`, with how to get there from Melbourne (`vic`), Sydney (`nsw`), Brisbane (`qld`) and Perth (`wa`). Flight times are estimates; check that the direct flight still runs.
- The site has five screens: a short front page with four choices, then Plan trip, Ideas, Day trips and Overseas. Each has an address that links use (`#cover`, `#planner`, `#ideas-top`, `#day-trips`, `#overseas`), and old addresses such as `#chooser` and `#forecast` still open the right one. `viewOf` in `assets/app.js` decides which. Day trips opens on places within two hours, and a search, region, heart or shared list looks through every place.
- `data/practical.js` says where to stay, how to manage without a car and what suits children, by place id, for every Australian place. Name a part of town to stay in, never one hotel. Recheck any named coach or its days each year.
- The front page asks if you live near Melbourne, Sydney, Brisbane or Perth, and remembers it in the browser. Choosing one of the last three makes the bare address open that state next time, and the beaches, bushwalks, bike rides and Big Things pages start there too. The cities are `HOME_CITIES` in `data/states.js`; keep them equal. Links with a place in them always open as sent.
- Drives start from the capital, or from the `from` city of the region or place, such as Cairns.
- `offSeason: { months: [12, 1, 2], why: "..." }` warns about a place in those months and leaves it out of "Help me choose".
- `good: [[[6, 7, 8], "Cool, dry days."]]` fills "Good in" for each month.
- `byBoat: true` marks a drive time that includes a ferry.
- After adding a place, run `tools/build-drives.py tas` and `tools/build-toilets.py 2026-12-16.0 tas`.
- `tools/build-outlines.py` draws the state shapes in `assets/geo.js`, `assets/australia.js` and each `outline.js`.

## Road trips and "Before you go"

The long drives are written in `tools/build-road-trips.mjs`. Edit them there and run it to make `data/road-trips.js`. It looks up each place, and warns about a drive that looks too fast or too slow for its distance. Pages are at `#drive-<id>`, and each guide on a route links to it.

`data/before.js` has the facts for each state and territory: fees, tolls, swimming, quarantine, fire and the clock. Recheck fees each July, and Victoria's fares each January. Bali and Japan keep theirs in their own `places.js`. Both show at `#practical` on the Ideas screen.

## Trip builder and My trips

"Build a trip for me" takes days, travel in a day and likes. `PLANNER.build()` in `assets/planner.js` tries many random trips that get home on time and keeps the best one. It can add a swim, bushwalk or bike ride too: `data/outdoors.js` says how much it likes each one and in which months, and nobody sleeps at one. `buildTrip()` in `assets/app.js` decides what each place is worth: likes, best known places and hearts count for more, places already visited or close to home for less, and closed or off season places are left out. It only plans a night where `data/practical.js` has somewhere to stay, unless nothing else fits.

My trips are named plans from every state, kept in the browser under `places-ill-go:trips` and included in the backup file. An open one saves its own changes.

## Search

Typing in the front page box suggests places, short breaks, beaches, bushwalks, bike rides, Big Things and states (`suggest()` in `assets/app.js`). Plan a trip uses the same list for places. With nothing typed it shows what was looked at lately, kept in the browser.

The search box, on the front page and on Places, looks through the open state's full guides and through `data/search.js` for everywhere else. `data/search.js` is generated. Rerun `node tools/build-search.mjs` after adding, renaming or rewriting a place in any state.

## Help me choose

The first thing on the page. It takes a day, a length and a mood, leaves out places marked as been there, and ranks the rest by the forecast. `TIMES` and `MOODS` in `assets/app.js` hold the choices, and moods match the `tags` in `data/places.js`. Search and filters only change the map and list. Search looks through the whole guide, puts the best matches first, and corrects small spelling mistakes in place names.

## Toilets

`data/toilets.js` holds public toilets near each place, from OpenStreetMap. After adding a place, rebuild it with `python3 tools/build-toilets.py <release>`. If one is known to be shut, add it to `CLOSED` in that file first.

## Forecast

[`assets/weather.js`](assets/weather.js) asks [Open-Meteo](https://open-meteo.com/) for a week's forecast for every day trip in one request, keeps it for an hour, and scores each trip against the day's rain, heat and wind. Change `score` to change what gets suggested. The free service is for non-commercial sites only.

If the service can't be reached, the last saved forecast shows with its age.

## Seasonal ideas

`data/events.js` holds "What's on" for the whole country. Add an event only when its date is on the organiser's, council's or tourism body's own page. Each one drops off after its last day.

`data/breaks.js` holds each state's long weekends and school holidays, shown under "Next time off". The places beside each one are chosen by the page. Add 2028 once the states publish it.

`data/getaways.js` holds the weekends and short breaks on the Melbourne, Sydney, Brisbane and Perth pages, each opening at `#break-<id>`. Its notes explain the fields. Recheck the prices, opening days and flights with the guides they point to.

"Good in <month>" on the front page has two lists. `data/best-months.js` holds popular places around Australia, Bali and Japan, and only repeats what each guide says. The state's own list comes from `months` in Victoria and from each place's `good` months elsewhere. A card shows the guide's main photo unless `data/season-photos.js` names a better one, so check the row by eye after adding to it: the photo should show what the words promise.

`season` in `data/places.js` holds the "Good this summer" row. Each idea disappears after its `until` date, so check the source again before reusing one.

## Trip planner

[`assets/planner.js`](assets/planner.js) works out the times, the quickest order and the calendar file. Driving times between places are in `data/drives.js`. After adding a place, rebuild them with `python3 tools/build-drives.py` (instructions are at the top of the file). `ideas` in `data/places.js` holds the ready-made trips. A shared plan link holds the stops and leaving time, but not the date.

## Been there, ratings and notes

These are saved in the visitor's own browser, like hearts. They aren't part of shared links. "Save a backup" at the bottom of the page makes a file that another device can restore, notes included.

## Saving and planning beaches, walks and rides

A heart or "Add to trip" on a beach, walk or ride is kept with the guide's places for that state, under an id such as `beach-bells` or `walk-kokoda`. `data/outdoors.js`, and one in each state's folder, tells the planner about them: run `node tools/build-outdoors.mjs` after adding, moving or renaming any. They aren't in the table of drives, so `assets/planner.js` estimates from the closest place's times.

## Good today

`good-today.html` picks the rides, walks, beaches and places near the visitor that suit one day's weather, with events that day and the closest Big Things. "My whole week" (`?day=week`) gives each day one outing: `week()` in `assets/good-today.js` lets the day with the least going for it choose first, so a wet day gets somewhere indoors. Places come from `data/good-places.js`, so run `node tools/build-good-places.mjs` after adding or rewriting one. `assets/outdoors.js` is shared with the beaches, bushwalks and bike rides pages: it holds where people start, the forecast (Open-Meteo, kept for an hour, one request for spots within about 10 km), patrol hours and `suits()`, which scores a day out of 100 for a ride, walk or swim. `?day=2027-01-04` on any of the four pages opens it on that day, if it's in the next week. A cloud server often hits Open-Meteo's limit, so test with a saved forecast.

### Make a day of it

Each walk and ride suggests a swim, a lunch stop and a lookout nearby, from `data/day-out.js`. `tools/build-day-out.py` makes it: swims are only beaches and pools from `beaches.html` that are usually patrolled or rated 4 or less for hazards, lunch is the `eat` line of its own or the closest guide, and lookouts are named ones in OpenStreetMap. Distances are by road, and a place has to be reachable by road from the start, so nothing across the water is suggested.

## Summer beaches

`beaches.html` compares popular beaches. Its data is in `data/beaches.js`, and the notes at the top of that file explain each field. `assets/beaches.js` ranks them.

- Hazard ratings, rips and patrols come from each beach's page on [Beachsafe](https://beachsafe.org.au/). Leave `hazard` or `patrol` as `null` when it gives none, and never guess.
- The page is a guide and needs no weekly upkeep. `usual` in `data/beaches.js` holds each beach's summer holiday patrol pattern, which shows on every day without exact hours. Exact hours for one week are in `data/patrols.js`. Running `node tools/update-patrols.mjs` refreshes them, but that's optional.
- Set `noSwim` where people shouldn't swim, `stingers` in the tropics and `strong` for currents the rating leaves out. All three mark a beach down.
- Copy review scores with their count, source and date.
- Each beach needs `photos/beaches/medium/<id>.jpg` (800 px), and `photos/beaches/<id>.jpg` (1200 px) unless `photo.use` names one already in `photos/`.
- Pools and lagoons (`pool`, so sea pools, swimming lagoons and one netted enclosure) and Bali beaches (`state: "bali"`) have no Beachsafe rating, so they only show when someone picks "Pools and lagoons", "Bali" or their hearts.
- `data/beach-facts.js` holds toilets, parking, dogs, wheelchair access and snorkelling for the filters. `tools/build-beach-facts.py` makes it, and the last three are notes by hand in that tool. Run it after adding a beach.
- After adding a beach, also run `tools/build-outdoors.mjs`, `tools/build-search.mjs` and `tools/build-day-out.py`.
- Rides, walks and beaches share a name search (`nameSearch`) and remember the choices until the tab closes (`keepChoices`), both in `assets/outdoors.js`. A ride's `shops` are bike hire places found on tourism or shop pages; `hire` is only the towns to try, for rides with no shop found.

## Bushwalks

`walks.html` lists bushwalks across Australia. Its data is in `data/walks.js`, and the notes at the top of that file explain each field. `assets/walks.js` filters them, and the page shares `assets/beaches.css`.

- Take distance, time, grade and closures from the park's own page. Mark `ours` when the park gives no grade.
- A dated closure goes in `closedUntil`, and drops off by itself. Recheck closures at least each season.
- Route lines, heights and climbing are in `data/walk-lines.js`, made by `python3 tools/build-walks.py`. For a new walk, add a line to `SPEC` in that file saying how to follow it, run it again and compare its length with the park's. A walk with no line still works, without the map. `assets/outdoors.js` draws the lines here and on the bike rides page.
- `WALK_LINKS` in `data/popular.js` links guides to their walks. Keep it matching each walk's `guide`.
- `photo.use` names a file in both `photos/` and `photos/medium/`. New ones go in `photos/walks/`. A walk without a photo shows its park's name instead. A rendered picture has just `use`, `alt` and `rendered: true`, and is labelled.

## Bike rides

`rides.html` lists bike rides across Australia with their routes. The data is in `data/rides.js`, and the notes at the top of that file explain each field. `assets/rides.js` makes the suggestions, filters, maps, heights and GPX files, and the page shares `assets/beaches.css` and `assets/walks.css`.

- Take lengths, surfaces and closures from the trail's own page or [Rail Trails Australia](https://www.railtrails.org.au/). Leave the length out with `noKm` when no page gives one.
- Route lines and heights are in `data/ride-lines.js`, made by `python3 tools/build-rides.py`. For a new ride, add its OpenStreetMap route numbers or path names to the list in that file and run it again. A ride with no line still works, without the map. A ride with no photo shows the shape of its line.
- `RIDE_LINKS` in `data/popular.js` links guides to their rides. Keep it matching each ride's `guide`.
- `photo` works as it does for bushwalks. New ones go in `photos/rides/` and `photos/medium/rides/`.
- Recheck closures each season.

## Big Things

`big-things.html` lists Australia's Big Things. Its data is in `data/big-things.js`, and the notes at the top of that file explain each field. The page shares `assets/beaches.css`.

- Mark `unsure` unless a tourism body, council, motoring club or news site still lists it, or there is a dated photo from 2024 or later.
- When one is taken down, move it to `BIG_GONE` with what happened and when.
- Photos go in `photos/big/<id>.jpg` and `photos/medium/big/<id>.jpg`. One without a photo shows its name instead. `render: true` marks a made-up picture, used only where no free photo exists, and the page says so.
- Recheck by October 2027: Mildura's Big Sultana, Berri's Big Orange and the Mermaid Beach golf ball.

## Without reception

[`sw.js`](sw.js) saves the page, the data and the small photos on the first visit. New versions still show straight away when there is a connection. If you add a file the page needs, add it to `SHELL` in `sw.js`. If you replace a photo but keep its name, raise the number in `PHOTOS`. Map tiles are not saved, because OpenStreetMap doesn't allow bulk downloads.

## Share a shortlist

Hearts are saved in the visitor's own browser. "Share saved" makes a link such as `?trips=marysville,noojee` that shows only those trips.

## Publish it

In the repository's Settings, open Pages, choose "Deploy from a branch", then `main` and `/ (root)`. All paths are relative, so it works at `/places-ill-go/` or any other address.

## Credits

Map outlines: [Natural Earth](https://www.naturalearthdata.com/) (public domain). Street map: [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, shown with [Leaflet](https://leafletjs.com/) (BSD licence, copy in `assets/leaflet`). Toilets, driving times and bike routes: [Overture Maps](https://overturemaps.org/) and OpenStreetMap (ODbL). Heights on bike rides: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Projections: [d3-geo](https://github.com/d3/d3-geo) (ISC licence). Photos: Wikimedia Commons contributors, resized, with the photographer, licence and source for each in `data/places.js`. They keep their own licences. Fonts: Playfair Display and Inter (SIL Open Font Licence, copies in `assets/fonts`).
