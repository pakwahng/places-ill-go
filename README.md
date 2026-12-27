# Places I'll Go

A small travel guide: overseas places on a world map, and day trips from Melbourne.

It is a plain static site with no build step. Open `index.html` in a browser to see it.

## Change what it shows

Everything comes from [`data/places.js`](data/places.js):

- **Add a place:** copy an existing block in `overseas` or `dayTrips`, give it a new `id`, and set its `lat` and `lon`. Day trips also need `driveMinutes`, which sets their order and number. The pins and list follow.
- **Move home:** change `home`. Overseas distances are measured from it. The day trips and their drive times are written for `driveFrom`, so swap those too.
- **Move home to another country:** rebuild the detailed outline with `tools/build-geo.mjs` (instructions are at the top of the file).
- **Closures:** they live in `headsUp`. Update `checked` when you review them.

This repository is public, so keep travel dates, bookings, addresses and names out of it.

## Publish it

In the repository's Settings, open Pages, choose "Deploy from a branch", then `main` and `/ (root)`. All paths are relative, so it works at `/places-ill-go/` or any other address.

## Credits

Map outlines: [Natural Earth](https://www.naturalearthdata.com/) (public domain). Projections: [d3-geo](https://github.com/d3/d3-geo) (ISC licence). Fonts: Playfair Display and Inter (SIL Open Font Licence, copies in `assets/fonts`).
