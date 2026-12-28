// A small drawing for each day trip, shown until the trip has a photo.
// Every scene is a 160 x 100 SVG built from the shapes below. They are impressions, not exact views.
window.SCENES = (() => {
  const C = {
    navy: "#0d1b2a", deep: "#1f4a5c", sea: "#2f7f8f", shallow: "#7fbcc0", foam: "#f4f8f6",
    dawn: "#f3d9a4", day: "#cfe3e4", dusk: "#e9b98a", sun: "#f6efd9", gold: "#c9a84c",
    far: "#93b0ab", mid: "#5d8a78", near: "#33614f", dark: "#1d4035", grass: "#a9b56a",
    rock: "#6d6a68", rockLight: "#98928b", sand: "#e8d3a2", ochre: "#c68b4e", brick: "#a3523a",
    timber: "#7a5236", timberDark: "#4e3323", cream: "#f8f4ed",
  };

  const path = (fill, d, extra = "") => `<path fill="${fill}" d="${d}" ${extra}/>`;
  const line = (stroke, width, d, extra = "") => `<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" d="${d}" ${extra}/>`;
  const rect = (fill, x, y, w, h, extra = "") => `<rect fill="${fill}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
  const disc = (fill, x, y, r) => `<circle fill="${fill}" cx="${x}" cy="${y}" r="${r}"/>`;
  const oval = (fill, x, y, rx, ry) => `<ellipse fill="${fill}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const sky = (fill) => rect(fill, 0, 0, 160, 100);
  const each = (list, draw) => list.map((item, i) => draw(...[item].flat(), i)).join("");

  // Ridges run through a row of heights and fill down to the bottom edge.
  function ridge(fill, heights) {
    const step = 160 / (heights.length - 1);
    let d = `M0 ${heights[0]}`;
    for (let i = 1; i < heights.length; i++) {
      const x = i * step, half = x - step / 2;
      d += ` C${half} ${heights[i - 1]} ${half} ${heights[i]} ${x} ${heights[i]}`;
    }
    return path(fill, `${d} V100 H0Z`);
  }
  const ripples = (stroke, rows) => each(rows, (x, y, w) => line(stroke, 1.2, `M${x} ${y} h${w}`));
  const gum = (x, y, s, leaf = C.near) =>
    line(C.cream, 1.8 * s, `M${x} ${y} q${2 * s} ${-12 * s} 0 ${-24 * s} M${x + s} ${y - 13 * s} l${7 * s} ${-9 * s}`)
    + oval(leaf, x - 3 * s, y - 27 * s, 9 * s, 6 * s) + oval(leaf, x + 8 * s, y - 24 * s, 7 * s, 5 * s) + oval(leaf, x + 2 * s, y - 32 * s, 7 * s, 5 * s);
  const fern = (x, y, s, leaf = C.mid) => line(C.timberDark, 2.4 * s, `M${x} ${y} v${-13 * s}`)
    + each([-14, -10, -5, 5, 10, 14], (dx) => line(leaf, 1.9 * s, `M${x} ${y - 13 * s} q${dx * 0.5 * s} ${-9 * s} ${dx * s} ${(Math.abs(dx) * 0.55 - 5) * s}`));
  const cypress = (x, y, h, fill) => path(fill, `M${x} ${y - h} L${x + h * 0.2} ${y} H${x - h * 0.2}Z`);
  const falls = (x, top, w, h) => path(C.foam, `M${x} ${top} h${w} l${w * 0.25} ${h} h${-w * 1.5}Z`)
    + each([0.25, 0.55, 0.8], (k) => line(C.shallow, 0.9, `M${x + w * k} ${top + 3} l${(k - 0.5) * w * 0.4} ${h - 6}`))
    + oval(C.foam, x + w / 2, top + h, w * 1.25, 3.4);
  const lighthouse = (x, y, h, body, cap) => path(body, `M${x - h * 0.09} ${y - h} h${h * 0.18} l${h * 0.05} ${h} h${-h * 0.28}Z`)
    + rect(C.navy, x - h * 0.13, y - h - 1, h * 0.26, 2) + rect(C.sun, x - h * 0.06, y - h - 7, h * 0.12, 6)
    + path(cap, `M${x - h * 0.1} ${y - h - 7} h${h * 0.2} l${-h * 0.1} -5Z`);
  const sail = (x, y, s) => path(C.foam, `M${x} ${y} V${y - 15 * s} L${x + 9 * s} ${y}Z`) + path(C.gold, `M${x - 1} ${y} V${y - 12 * s} L${x - 6 * s} ${y}Z`)
    + path(C.navy, `M${x - 7 * s} ${y + 1} h${17 * s} l${-3 * s} ${3 * s} h${-11 * s}Z`);
  const vines = (rows) => each(rows, (y, i) => each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], (n) => oval(C.near, n * 15 + (i % 2) * 7, y, 5 + i, 2.4 + i * 0.6)));
  const gull = (x, y, s = 1) => line(C.navy, 1.1, `M${x - 5 * s} ${y - 2 * s} q${3 * s} ${-2 * s} ${5 * s} ${2 * s} q${2 * s} ${-4 * s} ${5 * s} ${-2 * s}`);

  const drawings = {
    warrandyte: () => sky(C.dawn) + disc(C.sun, 118, 24, 11) + ridge(C.far, [46, 38, 44, 36, 45]) + ridge(C.mid, [56, 52, 58, 50, 54])
      + ridge(C.grass, [64, 62, 66, 63, 62]) + path(C.sea, "M92 63 C60 68 118 76 84 84 C62 90 52 94 46 100 H120 C124 90 140 84 122 76 C112 70 96 68 102 63Z")
      + ripples(C.shallow, [[88, 74, 12], [94, 86, 14], [72, 94, 16]]) + gum(26, 88, 1.5) + gum(142, 82, 1.2, C.dark) + gum(52, 72, 0.7),
    olinda: () => sky(C.day) + ridge(C.far, [44, 32, 40, 30, 42]) + ridge(C.mid, [54, 48, 56, 46, 52]) + cypress(20, 66, 34, C.dark) + cypress(34, 68, 26, C.near) + cypress(140, 66, 36, C.dark)
      + ridge(C.grass, [66, 70, 62, 68, 66]) + path(C.sand, "M70 100 C74 84 96 80 84 68 h6 C104 82 92 88 96 100Z")
      + each([[14, 88, "#c9527a"], [34, 80, "#e59ab0"], [50, 92, "#a63a62"], [116, 80, "#e59ab0"], [132, 92, "#c9527a"], [150, 80, "#f1c4cf"]], (x, y, pink) =>
        oval(C.near, x, y + 4, 14, 9) + each([[-7, 0], [0, -4], [7, 1], [-2, 5], [5, 7]], (dx, dy) => disc(pink, x + dx, y + dy, 3.2))),
    "sherbrooke-forest": () => sky("#dfe6cf") + ridge("#b7c8a6", [30, 26, 32, 28, 30])
      + each([[12, 5], [40, 7], [66, 4], [104, 5], [132, 8], [154, 5]], (x, w) => path(C.rockLight, `M${x - w / 2} 0 h${w} l${w * 0.35} 84 h${-w * 1.7}Z`) + line(C.timber, 1, `M${x + w * 0.2} 6 v30`))
      + ridge(C.near, [80, 76, 82, 76, 80]) + fern(24, 92, 1.5) + fern(82, 90, 1.3, C.near) + fern(120, 94, 1.6)
      + path(C.timberDark, "M86 84 q8 -10 16 -6 l5 -3 -3 5 q-4 8 -12 8Z") + line(C.timber, 1.5, "M87 82 q-14 -8 -10 -22 M87 82 q-20 -4 -24 -16 M87 83 q-6 -10 -2 -24") + line(C.navy, 1, "M94 86 v6 M98 86 v6"),
    "yarra-glen": () => sky(C.dusk) + disc(C.sun, 44, 28, 10) + ridge(C.far, [44, 34, 38, 26, 40]) + ridge(C.mid, [52, 50, 46, 52, 48]) + ridge(C.grass, [60, 56, 60, 58, 60])
      + rect(C.cream, 104, 46, 26, 13) + path(C.brick, "M100 47 L117 37 L134 47Z") + rect(C.navy, 114, 51, 6, 8) + vines([68, 79, 92]),
    "organ-pipes": () => sky(C.day) + ridge(C.grass, [22, 18, 20, 24, 22]) + rect(C.rock, 12, 28, 136, 56)
      + each([...Array(15).keys()], (n) => path(n % 3 ? (n % 2 ? C.rockLight : "#827c77") : "#57534f", `M${12 + n * 9.1} ${30 + ((n * 7) % 9)} l4.5 -3 4.5 3 V86 h-9Z`))
      + ridge(C.near, [84, 88, 82, 88, 84]) + path(C.sea, "M0 94 C40 88 80 98 160 91 V100 H0Z") + gum(16, 92, 1, C.near) + gum(146, 90, 1.2, C.dark),
    williamstown: () => sky(C.dawn) + disc(C.sun, 30, 26, 9)
      + each([[62, 30, 7], [70, 20, 8], [79, 34, 6], [86, 12, 7], [94, 26, 9], [104, 18, 6], [111, 32, 8], [120, 38, 7]], (x, y, w) => rect(C.far, x, y, w, 60 - y))
      + rect(C.sea, 0, 58, 160, 42) + ripples(C.shallow, [[10, 68, 20], [58, 64, 26], [110, 72, 22], [40, 82, 18], [92, 90, 30]])
      + rect(C.timber, 0, 76, 58, 4) + each([6, 20, 34, 48], (x) => rect(C.timberDark, x, 80, 3, 14)) + sail(78, 78, 1.5) + sail(132, 66, 0.9),
    healesville: () => sky(C.day) + ridge(C.far, [40, 32, 40, 34, 38]) + ridge(C.mid, [66, 60, 68, 62, 64]) + line(C.rockLight, 11, "M112 100 q-6 -44 4 -104") + line(C.rockLight, 7, "M112 66 q-26 -6 -46 -22")
      + each([[24, 14], [44, 6], [138, 12], [154, 28], [60, 14]], (x, y) => oval(C.near, x, y, 17, 9)) + ridge(C.near, [90, 86, 92, 86, 90])
      + oval(C.rock, 92, 48, 13, 16) + oval("#c4bdb4", 88, 52, 7, 10) + disc(C.rock, 82, 27, 7) + disc(C.rock, 102, 27, 7) + disc("#d8d1c8", 82, 28, 3.6) + disc("#d8d1c8", 102, 28, 3.6)
      + disc(C.rockLight, 92, 33, 11) + oval(C.navy, 92, 36, 3, 4.4) + disc(C.navy, 87, 31, 1.4) + disc(C.navy, 97, 31, 1.4) + line(C.rock, 5, "M100 46 q8 0 12 -3 M100 58 q7 2 12 0"),
    "upper-yarra": () => sky(C.dawn) + ridge(C.far, [26, 34, 18, 30, 22]) + ridge(C.mid, [40, 32, 48, 34, 44]) + ridge(C.near, [52, 58, 50, 60, 50])
      + path(C.sea, "M0 70 C40 60 120 60 160 68 V88 H0Z") + ripples(C.shallow, [[18, 74, 26], [70, 70, 22], [108, 78, 32]]) + path(C.grass, "M0 86 C50 78 110 80 160 86 V100 H0Z")
      + gum(20, 94, 1.4) + gum(140, 92, 1.2, C.dark),
    harcourt: () => sky(C.day) + disc(C.sun, 122, 22, 9) + ridge(C.mid, [46, 30, 26, 34, 48]) + oval(C.rockLight, 52, 36, 12, 7) + oval(C.rock, 66, 40, 9, 6) + oval(C.rockLight, 92, 38, 10, 6)
      + ridge(C.grass, [60, 58, 62, 58, 60]) + each([[18, 70], [50, 70], [82, 70], [114, 70], [146, 70], [34, 90], [70, 90], [106, 90], [142, 90]], (x, y) =>
        line(C.timber, 2, `M${x} ${y + 6} v-8`) + oval(C.near, x, y - 6, 11, 8) + each([[-5, -7], [4, -4], [-1, -10], [6, -9]], (dx, dy) => disc(C.brick, x + dx, y + dy, 1.7))),
    "maroondah-reservoir": () => sky(C.day) + ridge(C.far, [28, 34, 24, 32, 28]) + ridge(C.near, [42, 38, 46, 38, 42]) + rect(C.sea, 0, 48, 160, 14) + ripples(C.shallow, [[16, 54, 24], [96, 56, 30]])
      + path(C.rockLight, "M0 60 Q80 70 160 60 V66 Q80 76 0 66Z") + path("#b5aea4", "M0 66 Q80 76 160 66 V84 Q80 92 0 84Z") + each([14, 34, 54, 74, 94, 114, 134, 152], (x) => rect(C.rock, x, 70, 1.4, 16))
      + rect(C.cream, 73, 46, 14, 24) + path(C.brick, "M70 47 L80 37 L90 47Z") + rect(C.navy, 78, 54, 4, 8) + ridge(C.grass, [88, 90, 92, 90, 88]) + each([18, 40, 122, 146], (x) => cypress(x, 97, 22, C.dark)),
    kinglake: () => sky(C.day) + ridge(C.mid, [16, 12, 20, 12, 16]) + path(C.rock, "M0 34 L60 28 L66 90 H0Z") + path("#57534f", "M160 32 L92 28 L88 90 H160Z")
      + each([42, 54, 66, 78], (y) => line(C.rockLight, 1.6, `M4 ${y} h48 M102 ${y - 3} h52`)) + falls(68, 28, 16, 56) + ridge(C.dark, [84, 90, 94, 90, 82]) + fern(24, 96, 1.4) + fern(130, 96, 1.5) + gum(12, 34, 0.8) + gum(140, 32, 0.9),
    mornington: () => sky(C.day) + disc(C.sun, 128, 20, 9) + rect(C.sea, 0, 42, 160, 26) + ripples(C.shallow, [[12, 50, 24], [70, 47, 20], [118, 54, 26]]) + sail(66, 48, 0.8) + path(C.sand, "M0 66 Q80 58 160 64 V100 H0Z")
      + each([[8, "#c9527a"], [38, "#2f7f8f"], [68, "#c9a84c"], [98, "#a3523a"], [128, "#33614f"]], (x, wall) => rect(wall, x, 64, 22, 20) + path(C.cream, `M${x - 2} 65 l13 -10 13 10Z`) + rect(C.cream, x + 7, 70, 8, 14) + rect(C.timber, x + 1, 84, 3, 5) + rect(C.timber, x + 18, 84, 3, 5)),
    warburton: () => sky("#e6dfc0") + ridge("#c3b78a", [78, 74, 72, 74, 78]) + path("#b98d62", "M70 74 h20 l34 26 H36Z")
      + each([[66, 3], [94, 3], [58, 5], [102, 5], [46, 8], [114, 8], [28, 12], [132, 12], [4, 18], [156, 18]], (x, w) => path(w > 7 ? C.timberDark : C.timber, `M${x - w / 2} 0 h${w} l${w * 0.15} ${70 + w * 1.7} h${-w * 1.3}Z`) + line("#9a6a48", w * 0.1, `M${x - w * 0.15} 0 v${64 + w}`))
      + each([[20, 6], [54, 2], [80, 0], [108, 3], [142, 6]], (x, y) => oval(C.dark, x, y, 24, 9)),
    "hanging-rock": () => sky(C.dusk) + disc(C.sun, 126, 26, 10) + ridge(C.far, [58, 52, 56, 50, 56]) + path(C.rock, "M30 84 L36 46 Q40 38 46 44 L50 30 Q56 20 62 30 L66 50 L72 24 Q80 12 88 24 L92 46 L98 34 Q106 26 112 38 L116 56 L122 52 L132 84Z")
      + each([[42, 50, 28], [56, 32, 46], [80, 24, 54], [104, 38, 40]], (x, y, h) => line(C.rockLight, 2.4, `M${x} ${y} q-3 ${h / 2} 1 ${h}`)) + ridge(C.near, [84, 76, 80, 76, 84]) + gum(22, 96, 1.3, C.dark) + gum(138, 94, 1.4, C.dark) + ridge(C.grass, [92, 94, 90, 94, 92]),
    "mount-macedon": () => sky(C.dawn) + ridge(C.far, [54, 44, 50, 42, 52]) + ridge(C.mid, [62, 58, 54, 60, 62]) + ridge(C.near, [84, 74, 68, 74, 84])
      + rect("#b5aea4", 62, 76, 36, 5) + rect(C.rockLight, 68, 70, 24, 6) + rect(C.cream, 76, 14, 8, 57) + rect(C.cream, 63, 26, 34, 8) + rect("#d8cfbf", 81, 14, 3, 57)
      + each([[14, C.brick], [32, C.ochre], [128, C.gold], [146, C.brick]], (x, leaf) => rect(C.timberDark, x - 1, 80, 2, 16) + oval(leaf, x, 76, 11, 12)) + ridge(C.grass, [92, 90, 84, 90, 92]),
    "arthurs-seat": () => sky(C.day) + rect(C.sea, 0, 40, 160, 60) + ripples(C.shallow, [[8, 50, 24], [30, 60, 18], [60, 48, 26]]) + path(C.far, "M0 42 Q40 34 84 41 L84 43 H0Z")
      + path(C.sand, "M0 84 Q50 76 84 52 L92 54 Q60 84 0 92Z") + path(C.near, "M0 90 Q60 80 92 52 Q120 30 160 24 V100 H0Z") + path(C.dark, "M40 100 Q100 84 160 52 V100Z") + line(C.navy, 1.2, "M0 58 L160 8")
      + each([[40, 45.5], [98, 27.4]], (x, y) => line(C.navy, 1.2, `M${x} ${y} v7`) + rect(C.cream, x - 7, y + 7, 14, 12, 'rx="3"') + rect(C.sea, x - 5, y + 9, 10, 5)) + rect(C.navy, 138, 14, 3, 34),
    "werribee-gorge": () => sky(C.day) + disc(C.sun, 82, 22, 9) + ridge(C.far, [38, 46, 56, 46, 36]) + path(C.ochre, "M0 26 L34 34 L50 58 L70 82 V100 H0Z") + path(C.brick, "M160 22 L122 32 L108 56 L88 82 V100 H160Z")
      + each([[4, 40, 30], [6, 54, 38], [8, 68, 46]], (x, y, w) => line("#e0ae74", 1.8, `M${x} ${y} l${w} 6`)) + each([[126, 42, 30], [116, 58, 40], [106, 74, 50]], (x, y, w) => line("#c47a5b", 1.8, `M${x} ${y + 5} l${w} -6`))
      + path(C.sea, "M74 78 C84 84 64 90 52 100 H112 C104 92 98 86 88 78Z") + ripples(C.shallow, [[74, 90, 14], [70, 96, 22]]) + gum(20, 98, 1.2) + gum(140, 98, 1.3, C.dark),
    "mount-donna-buang": () => sky(C.day) + ridge(C.far, [40, 34, 42, 34, 38]) + ridge(C.mid, [52, 48, 54, 46, 52]) + path(C.foam, "M0 58 q20 -8 40 0 q22 -8 44 0 q18 -7 36 0 q20 -8 40 0 V66 H0Z") + ridge(C.near, [76, 70, 64, 70, 76])
      + line(C.navy, 2, "M70 82 L76 22 M90 82 L84 22 M72 64 L87 50 M88 64 L73 50 M74 46 L85 34 M86 46 L75 34 M71 78 L89 66 M89 78 L71 66") + rect(C.timber, 70, 18, 20, 5) + line(C.navy, 1.2, "M70 18 v-6 h20 v6") + path(C.brick, "M67 10 L80 3 L93 10Z")
      + each([10, 26, 44, 116, 134, 150], (x, i) => cypress(x, 98, 30 + (i % 3) * 5, C.dark)) + ridge(C.dark, [94, 90, 88, 90, 94]),
    marysville: () => sky("#dfe6cf") + ridge(C.mid, [14, 10, 6, 10, 14]) + path(C.near, "M0 20 Q40 14 66 8 L60 100 H0Z M160 20 Q124 14 94 8 L102 100 H160Z") + path(C.rock, "M62 8 H98 L108 92 H52Z")
      + falls(74, 8, 9, 28) + falls(70, 34, 15, 26) + falls(66, 58, 24, 30) + ridge(C.dark, [84, 90, 95, 90, 84]) + fern(20, 96, 1.7) + fern(44, 98, 1.2, C.grass) + fern(122, 98, 1.3, C.grass) + fern(144, 96, 1.7),
    "cape-schanck": () => sky(C.dusk) + disc(C.sun, 40, 30, 10) + rect(C.sea, 0, 48, 160, 52) + ripples(C.shallow, [[6, 58, 26], [44, 54, 18], [14, 72, 20]]) + path(C.rock, "M34 82 L40 60 L46 54 L54 62 L60 82Z") + path(C.rockLight, "M46 54 L54 62 L60 82 H50Z")
      + path(C.foam, "M26 82 q8 -5 16 0 q10 -5 24 1 l-2 4 H28Z") + path(C.rock, "M78 100 L84 74 L100 58 L160 50 V100Z") + path(C.near, "M84 74 L100 56 L160 46 V62 L106 68Z") + lighthouse(134, 52, 26, C.foam, C.brick)
      + line(C.sand, 2.4, "M150 62 Q120 64 106 74 T84 92") + gull(74, 26) + gull(90, 34, 0.8),
    trentham: () => sky(C.day) + ridge(C.near, [18, 14, 16, 14, 18]) + path("#57534f", "M0 28 H160 V84 H0Z") + each([...Array(20).keys()], (n) => rect(n % 2 ? C.rock : "#7f7974", n * 8, 26 + (n % 3) * 2, 7, 26)) + path("#3c3937", "M20 54 Q80 46 140 54 V78 H20Z")
      + falls(74, 26, 11, 58) + ridge(C.near, [80, 86, 93, 86, 80]) + path(C.sea, "M58 88 Q80 84 104 88 L114 100 H48Z") + ripples(C.shallow, [[68, 94, 24]]) + gum(18, 28, 0.8) + gum(136, 28, 0.8, C.dark),
    sorrento: () => sky(C.day) + rect(C.shallow, 0, 38, 160, 62) + path(C.sea, "M0 38 H160 V52 Q80 66 0 58Z") + sail(48, 50, 0.9) + sail(76, 46, 0.6) + path(C.ochre, "M160 32 L116 40 L98 60 L78 100 H160Z") + path(C.near, "M160 26 L114 38 L98 58 L122 54 L160 46Z")
      + rect(C.cream, 126, 20, 24, 14) + path(C.brick, "M123 21 L138 11 L153 21Z") + rect(C.navy, 131, 25, 4, 5) + rect(C.navy, 141, 25, 4, 5) + rect(C.timber, 22, 78, 76, 3.4) + each([28, 44, 60, 76], (x) => rect(C.timberDark, x, 81, 2.6, 13)) + rect(C.cream, 16, 69, 14, 9) + path(C.navy, "M14 70 l9 -6 9 6Z") + ripples(C.foam, [[8, 90, 14], [46, 70, 18]]),
    noojee: () => sky(C.dawn) + ridge(C.mid, [32, 40, 46, 38, 30]) + ridge(C.near, [48, 62, 76, 62, 46]) + rect(C.timberDark, 0, 34, 160, 4) + rect(C.timber, 0, 30, 160, 2) + each([...Array(14).keys()], (n) => rect(C.timberDark, n * 12 + 2, 30, 1.2, 5))
      + each([[16, 56], [38, 68], [60, 80], [82, 86], [104, 80], [126, 68], [148, 54]], (x, base) => line(C.timber, 2.2, `M${x - 3} 38 L${x - 7} ${base} M${x + 3} 38 L${x + 7} ${base} M${x} 38 V${base}`) + line(C.timberDark, 1.2, `M${x - 4} 50 h8 M${x - 4} 50 L${x + 5} ${Math.min(base, 62)}`))
      + ridge(C.dark, [66, 80, 92, 80, 64]) + fern(26, 98, 1.2) + fern(134, 98, 1.3) + path(C.sea, "M70 92 Q84 88 98 92 L108 100 H58Z"),
    "point-nepean": () => sky(C.day) + rect(C.sea, 0, 40, 160, 60) + ripples(C.shallow, [[8, 50, 22], [48, 46, 28], [16, 62, 16]]) + path(C.far, "M0 42 L26 36 L50 42Z") + path(C.sand, "M44 100 Q66 78 100 72 L160 62 V100Z") + path(C.near, "M62 100 Q84 78 160 66 V100Z")
      + rect("#b5aea4", 92, 62, 58, 18) + rect(C.rockLight, 92, 60, 58, 4) + path(C.navy, "M104 80 v-7 q5 -6 10 0 v7Z M128 80 v-7 q5 -6 10 0 v7Z") + path(C.navy, "M108 60 q8 -10 18 0Z") + line(C.navy, 3.4, "M114 55 L86 47") + gull(34, 22) + gull(50, 30, 0.8),
    daylesford: () => sky(C.dawn) + ridge(C.far, [38, 32, 38, 32, 36]) + each([[10, 40, C.brick], [28, 36, C.gold], [48, 40, C.ochre], [66, 37, C.near], [86, 40, C.gold], [106, 36, C.brick], [126, 40, C.ochre], [148, 37, C.gold]], (x, y, leaf) => oval(leaf, x, y, 13, 13) + oval(leaf, x, 74 + (54 - y) * 0.5, 12, 9))
      + rect(C.sea, 0, 52, 160, 48, 'opacity=".72"') + rect(C.near, 0, 50, 160, 4) + rect(C.cream, 88, 42, 30, 11) + path(C.brick, "M84 43 L103 33 L122 43Z") + each([94, 102, 110], (x) => rect(C.navy, x, 46, 4, 7)) + ripples(C.shallow, [[18, 66, 24], [70, 76, 30], [116, 68, 20], [30, 88, 26]]) + path(C.timberDark, "M52 84 h26 l-4 5 h-18Z") + line(C.timber, 1.5, "M58 78 L72 92"),
    torquay: () => sky(C.day) + disc(C.sun, 36, 22, 9) + rect(C.sea, 0, 40, 160, 60) + path(C.ochre, "M160 22 L122 28 L106 46 L98 56 H160Z") + path(C.near, "M160 16 L120 26 L108 40 L130 34 L160 30Z")
      + path(C.deep, "M0 74 C22 74 34 48 64 48 C90 48 96 64 86 72 C82 64 70 62 64 72 C60 80 72 88 100 88 H160 V100 H0Z") + line(C.foam, 4, "M30 60 C44 46 84 42 90 62 Q92 68 86 72") + path(C.foam, "M62 86 q12 -8 24 0 q16 -7 30 0 q20 -6 44 1 V93 Q100 96 62 91Z")
      + line(C.gold, 3, "M38 80 L58 76") + line(C.navy, 2.6, "M48 77 l-1 -6 5 -5 M52 66 l5 4 M52 66 l-7 0") + disc(C.navy, 53, 62.5, 2.4),
    queenscliff: () => sky(C.dawn) + rect(C.sea, 0, 50, 160, 50) + ripples(C.shallow, [[8, 60, 24], [52, 56, 26], [20, 74, 20]]) + rect(C.foam, 16, 45, 34, 7) + rect(C.foam, 24, 40, 18, 5) + rect(C.brick, 31, 35, 5, 5) + path(C.navy, "M12 52 h42 l-4 6 h-34Z")
      + path(C.ochre, "M66 100 L78 76 L160 66 V100Z") + path(C.near, "M74 78 Q110 64 160 62 V74 Q116 72 80 82Z") + lighthouse(116, 69, 42, C.navy, C.navy) + gull(74, 22) + gull(90, 30, 0.8),
    "phillip-island": () => sky("#46607a") + disc(C.sun, 122, 24, 8) + rect(C.deep, 0, 42, 160, 32) + path(C.sun, "M118 46 h8 M112 52 h20 M108 58 h26", `stroke="${C.sun}" stroke-width="1.4"`) + path(C.navy, "M0 30 L30 34 L46 48 L0 52Z") + path("#8a7a5e", "M0 70 Q80 62 160 72 V100 H0Z") + path(C.foam, "M0 69 Q80 60 160 70 V73 Q80 64 0 73Z")
      + each([[38, 82, 1], [66, 88, 1.35], [98, 80, 0.95], [122, 90, 1.3]], (x, y, s) => oval(C.navy, x, y, 5.5 * s, 9 * s) + oval(C.foam, x + s, y + 1.5 * s, 3.4 * s, 6.8 * s) + disc(C.navy, x, y - 9.5 * s, 4 * s) + path(C.gold, `M${x + 3.4 * s} ${y - 10.5 * s} l${4 * s} ${1.4 * s} ${-4 * s} ${1.2 * s}Z`) + line(C.navy, 1.8 * s, `M${x - 4.5 * s} ${y - 3 * s} l${-3.4 * s} ${6 * s}`) + disc(C.foam, x + 1.4 * s, y - 10.2 * s, 0.8 * s)),
  };

  // Hidden from screen readers, since the trip's name and summary sit beside each drawing.
  return Object.fromEntries(Object.entries(drawings).map(([id, draw]) => [id,
    `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${draw()}</svg>`]));
})();
