// Travel times for the overseas guides, from the hand-made legs below: node tools/build-legs.mjs
// Each leg is [a, b, minutes, how]. How is "boat" or "plane", and nothing means the usual way (car in Bali, train in Japan).
// Times between places that share no leg are the quickest way through the others. Writes drives.js and starts.js for each,
// and corrects each guide's first and last leg in places.js when a leg changes.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const CLOSE = 10; // from a base to the place it's in
const COUNTRIES = {
  bali: {
    note: "by car in normal daytime traffic, with waiting time for boats",
    // A base and the place it sits in, unless it has legs of its own.
    bases: { "seminyak-kuta": "seminyak-kuta", "canggu-bali": "canggu", "ubud-bali": "ubud", "sanur-bali": "sanur", "nusa-dua-bali": "nusa-dua", "uluwatu-bali": "uluwatu", "amed-bali": "amed", "lovina-bali": "lovina" },
    legs: [
      ["seminyak-kuta", "seminyak", 10], ["seminyak-kuta", "kuta", 10], ["seminyak", "kuta", 15], ["seminyak", "canggu", 35], ["seminyak", "tanah-lot", 55], ["canggu", "tanah-lot", 35],
      ["kuta", "jimbaran", 25], ["jimbaran", "uluwatu", 35], ["jimbaran", "nusa-dua", 25], ["nusa-dua", "uluwatu", 40], ["kuta", "nusa-dua", 35], ["kuta", "sanur", 30], ["seminyak", "sanur", 40],
      ["nusa-dua", "sanur", 35], ["seminyak", "ubud", 80], ["kuta", "ubud", 80], ["sanur", "ubud", 50], ["canggu", "ubud", 75], ["ubud", "tegallalang", 25], ["ubud", "jatiluwih", 75],
      ["canggu", "jatiluwih", 85], ["tanah-lot", "jatiluwih", 75], ["seminyak", "jatiluwih", 100], ["canggu", "bedugul", 100], ["seminyak", "bedugul", 120], ["ubud", "bedugul", 85], ["jatiluwih", "bedugul", 45],
      ["bedugul", "munduk", 30], ["munduk", "lovina", 45], ["bedugul", "lovina", 60], ["tegallalang", "kintamani", 45], ["ubud", "kintamani", 70], ["ubud", "sidemen", 65], ["sanur", "sidemen", 75],
      ["sidemen", "lempuyang", 65], ["lempuyang", "amed", 35], ["sanur", "lempuyang", 110], ["sidemen", "amed", 85], ["ubud", "amed", 125], ["ubud", "lempuyang", 115], ["amed", "lovina", 125],
      ["kintamani", "lovina", 80], ["kintamani", "sidemen", 75], ["kintamani", "amed", 100],
      ["sanur", "nusa-penida", 80, "boat"], ["sanur", "nusa-lembongan", 65, "boat"], ["nusa-lembongan", "nusa-penida", 30, "boat"], ["sanur", "gili-islands", 200, "boat"], ["amed", "gili-islands", 120, "boat"],
    ],
  },
  japan: {
    note: "by train from station to station, with time for changes, and airport time for flights",
    bases: { "tokyo-japan": "tokyo", "kyoto-japan": "kyoto", "osaka-japan": "osaka", "hiroshima-japan": "hiroshima", "kanazawa-japan": "kanazawa", "nagoya-japan": "nagoya", "sapporo-japan": "sapporo", "fukuoka-japan": "fukuoka", "naha-japan": "naha" },
    legs: [
      ["tokyo", "asakusa", 20], ["tokyo", "shibuya", 25], ["tokyo", "shinjuku", 20], ["tokyo", "ginza", 10], ["tokyo", "ueno", 10], ["tokyo", "tokyo-bay", 30], ["tokyo", "tokyo-disney", 35], ["tokyo", "yokohama", 35],
      ["tokyo", "kamakura", 60], ["tokyo", "nikko", 120], ["tokyo", "hakone", 95], ["tokyo", "fuji-lakes", 130], ["tokyo", "matsumoto", 165], ["tokyo", "snow-monkeys", 180], ["tokyo", "hakuba", 210],
      ["tokyo", "kanazawa", 165], ["tokyo", "kyoto", 145], ["tokyo", "nagoya", 105],
      ["asakusa", "ueno", 15], ["shibuya", "shinjuku", 10], ["shinjuku", "asakusa", 35], ["shibuya", "asakusa", 40], ["ginza", "asakusa", 25], ["ginza", "tokyo-bay", 25], ["ginza", "shibuya", 20], ["ginza", "shinjuku", 20],
      ["shibuya", "tokyo-bay", 30], ["tokyo-bay", "tokyo-disney", 40], ["ueno", "shibuya", 30], ["ueno", "shinjuku", 30], ["shibuya", "yokohama", 35], ["yokohama", "kamakura", 35], ["yokohama", "hakone", 80],
      ["shibuya", "kamakura", 60], ["asakusa", "nikko", 120], ["shinjuku", "hakone", 95], ["kamakura", "hakone", 90], ["shinjuku", "fuji-lakes", 115], ["hakone", "fuji-lakes", 120], ["shinjuku", "matsumoto", 160], ["hakone", "kyoto", 150], ["hakone", "nagoya", 105],
      ["matsumoto", "snow-monkeys", 130], ["matsumoto", "hakuba", 75], ["snow-monkeys", "hakuba", 120], ["matsumoto", "takayama", 150], ["takayama", "shirakawa-go", 65], ["shirakawa-go", "kanazawa", 90], ["takayama", "kanazawa", 140],
      ["snow-monkeys", "kanazawa", 150], ["hakuba", "kanazawa", 170], ["nagoya", "takayama", 155], ["nagoya", "matsumoto", 130], ["nagoya", "kanazawa", 160], ["nagoya", "kyoto", 45], ["nagoya", "osaka", 65],
      ["takayama", "kyoto", 220], ["kanazawa", "kyoto", 140], ["kanazawa", "osaka", 155],
      ["kyoto", "fushimi-inari", 15], ["kyoto", "arashiyama", 25], ["kyoto", "nara", 50], ["kyoto", "osaka", 40], ["kyoto", "himeji", 65], ["kyoto", "kobe", 55], ["kyoto", "koyasan", 170], ["kyoto", "universal-osaka", 65],
      ["osaka", "fushimi-inari", 50], ["osaka", "arashiyama", 70], ["osaka", "nara", 45], ["osaka", "universal-osaka", 25], ["osaka", "himeji", 65], ["osaka", "kobe", 35], ["osaka", "koyasan", 110],
      ["nara", "fushimi-inari", 45], ["nara", "koyasan", 150], ["kobe", "himeji", 45], ["kobe", "universal-osaka", 40],
      ["kyoto", "hiroshima", 115], ["osaka", "hiroshima", 110], ["kobe", "hiroshima", 90], ["himeji", "hiroshima", 75], ["hiroshima", "miyajima", 50], ["osaka", "naoshima", 140], ["kyoto", "naoshima", 155], ["himeji", "naoshima", 110], ["hiroshima", "naoshima", 140],
      ["hiroshima", "fukuoka", 75], ["osaka", "fukuoka", 170], ["fukuoka", "beppu", 125], ["fukuoka", "nagasaki", 100], ["beppu", "nagasaki", 215],
      ["naha", "okinawa", 75], ["sapporo", "niseko", 150], ["sapporo", "furano", 150], ["niseko", "furano", 300],
      ["tokyo", "fukuoka", 255, "plane"], ["tokyo", "naha", 270, "plane"], ["osaka", "naha", 240, "plane"], ["fukuoka", "naha", 195, "plane"], ["nagoya", "naha", 240, "plane"],
      ["tokyo", "sapporo", 250, "plane"], ["osaka", "sapporo", 255, "plane"], ["fukuoka", "sapporo", 290, "plane"], ["nagoya", "sapporo", 250, "plane"], ["naha", "sapporo", 340, "plane"],
    ],
  },
};

for (const [country, { note, bases, legs }] of Object.entries(COUNTRIES)) {
  const file = `data/${country}/places.js`, window = {};
  vm.runInNewContext(readFileSync(file, "utf8"), { window });
  const trips = window.SITE.dayTrips, places = trips.map((t) => t.id);
  const links = new Map();
  for (const [a, b, minutes, how] of legs) for (const [from, to] of [[a, b], [b, a]]) links.set(from, [...(links.get(from) ?? []), { to, minutes, how }]);
  const missing = places.filter((id) => !links.has(id));
  if (missing.length) throw new Error(`No leg for ${missing}`);
  // The quickest way from one place to all others, and whether it takes a boat or a plane.
  const from = (start) => {
    const best = new Map([[start, { minutes: 0 }]]), left = new Set(links.keys());
    while (left.size) {
      const near = [...left].sort((a, b) => (best.get(a)?.minutes ?? Infinity) - (best.get(b)?.minutes ?? Infinity))[0];
      left.delete(near);
      const here = best.get(near);
      if (!here) throw new Error(`Can't reach ${near} from ${start}`);
      for (const { to, minutes, how } of links.get(near)) if (here.minutes + minutes < (best.get(to)?.minutes ?? Infinity)) best.set(to, { minutes: here.minutes + minutes, how: here.how === "plane" ? "plane" : how ?? here.how });
    }
    return best;
  };
  const ways = new Map(places.map((id) => [id, from(id)]));
  const by = {};
  const rows = places.map((a, i) => places.slice(0, i).map((b) => {
    const { minutes, how } = ways.get(a).get(b);
    if (how) (by[how] ??= []).push(`${b} ${a}`);
    return minutes;
  }));
  const head = `// Estimated minutes ${note}. Built by tools/build-legs.mjs, so don't edit by hand.\n`;
  writeFileSync(`data/${country}/drives.js`, `${head}// Row n holds the minutes from place n to each place before it. \`by\` lists the pairs that need a boat or a plane.
window.DRIVES = {
  places: ${JSON.stringify(places)},
  minutes: [\n${rows.map((r) => `    ${JSON.stringify(r)},`).join("\n")}\n  ],
  byFerry: [],
  by: ${JSON.stringify(by)},
};\n`);
  const starts = Object.entries(bases).map(([id, node]) => [id, from(node)]);
  const time = (way, id) => Math.max(CLOSE, way.get(id).minutes);
  const using = (how) => starts.map(([id, way]) => `    ${JSON.stringify(id)}: ${JSON.stringify(places.filter((p) => way.get(p).how === how))},`).join("\n");
  writeFileSync(`data/${country}/starts.js`, `${head}window.STARTS = {
  places: ${JSON.stringify(places)},
  minutes: {\n${starts.map(([id, way]) => `    ${JSON.stringify(id)}: ${JSON.stringify(places.map((p) => time(way, p)))},`).join("\n")}\n  },
  ends: {},
  over: {},
  // Places that need a boat or a plane from each start.
  boat: {\n${using("boat")}\n  },
  plane: {\n${using("plane")}\n  },
};\n`);
  // Keep each guide in step with the usual start.
  let text = readFileSync(file, "utf8");
  for (const t of trips) {
    const now = time(starts[0][1], t.id), change = now - t.driveMinutes;
    if (!change) continue;
    const at = text.indexOf(`\n      id: "${t.id}",\n`), end = text.indexOf("\n    },\n", at);
    let part = text.slice(at, end).replace(/driveMinutes: \d+/, `driveMinutes: ${now}`).replace(/driveHome: (\d+)/, (_, n) => `driveHome: ${Math.max(5, Number(n) + change)}`)
      .replace(/(plan: \[\s*\[)(\d+)/, (_, a, n) => `${a}${Math.max(5, Number(n) + change)}`);
    text = text.slice(0, at) + part + text.slice(end);
    console.log(country, t.id, t.driveMinutes, "->", now);
  }
  writeFileSync(file, text);
}
