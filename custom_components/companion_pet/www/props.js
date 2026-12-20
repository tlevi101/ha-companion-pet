import { mirrored, palette, sprite } from "./sprite.js";

/** Accessories and effects shared by every character. */

export const colors = palette({
  k: "#3a2b3f", // outline
  r: "#e2504f", // red
  R: "#b5333f", // dark red
  m: "#3f66b0", // blue
  d: "#2b4a8b", // navy
  D: "#1d3263", // navy in shade
  w: "#ffffff", // white
  c: "#dfe9f2", // white in shade
  y: "#ffd25e", // yellow
  Y: "#e09b2d", // dark yellow
  b: "#7cc4f2", // ice blue
  B: "#4a8fd0", // dark blue
  i: "#c8ecff", // light ice
  s: "#22212e", // sunglasses
  S: "#5c6b8f", // sunglasses glare
  n: "#8a5a34", // wood
  N: "#b98350", // light wood
  z: "#8fa8e8", // sleep
  H: "#f2667f", // heart
  a: "#a9d8f5", // air
  g: "#6fbf5c", // green
  G: "#3f8a45", // dark green
  o: "#f29a45", // orange
  t: "#e3b673", // straw, paper, bread
  T: "#bd8a4b", // the same in shade
  l: "#c3ccd8", // steel
  L: "#8b97aa", // steel in shade
  p: "#fdf0bf", // moon
  P: "#ecd68f", // moon in shade
  q: "#75809e", // storm cloud
  Q: "#4d5678", // storm cloud in shade
});

const heart = sprite([".H.H.", "HwHHH", "HHHHH", ".HHH.", "..H.."]);

/** A thought bubble around six rows of eight pixels. */
const thought = (rows) =>
  sprite([
    "...kkkkkkkk...",
    ".kkwwwwwwwwkk.",
    ...rows.map((row) => `kww${row}wwk`),
    ".kkcccccccckk.",
    "...kkkkkkkk...",
  ]);
const dots = (count) => {
  const row = ["DDw", "DDw", "DD"].map((dot, i) => (i < count ? dot : "www".slice(0, dot.length))).join("");
  return thought(["wwwwwwww", "wwwwwwww", row, row, "wwwwwwww", "wwwwwwww"]);
};

const battery = (bar) =>
  sprite([
    "kkkkkkkkkkkkkk..",
    "kwwwwwwwwwwwwk..",
    `kw${bar}wwwwwwwwwkkk`,
    `kw${bar}wwwwwwwwwkwk`,
    `kw${bar}wwwwwwwwwkwk`,
    `kw${bar}wwwwwwwwwkkk`,
    "kwwwwwwwwwwwwk..",
    "kkkkkkkkkkkkkk..",
  ]);

const cake = (...flame) =>
  sprite([
    ...flame,
    ".......wr.......",
    ".......rw.......",
    "..kkkkkwrkkkkk..",
    ".kwwwwwwwwwwwwk.",
    ".kwHwwwHwwwHwwk.",
    ".kHHHwHHHwHHHHk.",
    ".kttttttttttttk.",
    ".kHHHHHHHHHHHHk.",
    ".kttttttttttTTk.",
    "kkkkkkkkkkkkkkkk",
    "kllllllllllllLLk",
    ".kkkkkkkkkkkkkk.",
  ]);

const vacuum = (light, brush) =>
  mirrored([
    "......kkkkkkkkkkkkkkkkk",
    "....kkwwwwwwwwwwwwwwwww",
    "...kwwwwwwwwwwwwwwwwwww",
    "...kwwwwwwwwwwwwwwwwwww",
    "...klllllllllllllllllll",
    "...kLLLLLLLLLLLLLLLLLLL",
    "...kkkkkkkkkkkkkkkkkkkk",
    `...ksssssssssssssssss${light}${light}`,
    "...ksSsssssssssssssssss",
    "...ksssssssssssssssssss",
    `${brush[0]}.kkkkkkkkkkkkkkkkkk`,
    `${brush[1]}...kssk............`,
  ]);

const watch = (hand) =>
  sprite([
    "..kkkk..",
    "..kRRk..",
    ".kkkkkk.",
    "kwwwwwwk",
    `kw${hand[0]}wk`,
    `kw${hand[1]}wk`,
    `kw${hand[2]}wk`,
    "kwwwwwwk",
    ".kkkkkk.",
    "..kRRk..",
    "..kkkk..",
  ]);

export default {
  scarf: mirrored([
    "kkk........",
    "krrkkkkkkkk",
    "krRrrwwrrrr",
    ".kRrrwwrrrr",
    "..kkRwwRrrr",
    "....kkkkkkk",
  ]),
  scarfTail: [
    sprite(["krrwk", "krrwk", "kwwwk", "krrrk", "krrrk", "kwkwk", ".k.k."]),
    sprite([".krrwk", ".krrwk", "kwwwk.", "krrrk.", "krrrk.", "kwkwk.", ".k.k.."]),
  ],
  sunglasses: mirrored([
    "sssssssss",
    ".sSsssss.",
    ".ssSssss.",
    ".sssSsss.",
    "..sssss..",
  ]),
  umbrella: mirrored([
    "....................k",
    "..........kkkkkkkkkkk",
    ".......kkkdDmmmmDdddd",
    ".....kkddDmmmmmDddddd",
    "...kkdddDmmmmmDdddddd",
    "..kddddDmmmmmmDdddddd",
    ".kddddDmmmmmmmDdddddd",
    "kdddddDmmmmmmDddddddd",
    "kdkkddDmmkkmmDdddddkk",
    "dk..kkmkk..kkDdkkkk..",
    "k.....k......kk......",
  ]),
  raindrop: sprite(["a", "b", "b", "B"]),
  splash: sprite(["b..b", ".bb."]),
  umbrellaHook: sprite(["....kN", "....kN", "kk..kN", "kNkkNk", ".kkkk."]),
  icePack: sprite([
    ".......kkkk.....",
    "......kwwwwk....",
    "......kBBBBk....",
    "....kkkbbbbkkk..",
    "..kkiibbbbbbbbk.",
    ".kiwwibbbbbbbBbk",
    "kiwwibbbbibbbbBk",
    "kiiibbbbbbbibbBk",
    "kbbbbibbbbbbbBBk",
    ".kBbbbbbbbbBBBk.",
    "..kkkkkkkkkkkk..",
  ]),
  watch: [
    watch(["wkww", "wkkw", "wwww"]),
    watch(["wkww", "wkww", "wwkw"]),
    watch(["wkww", "kkww", "wwww"]),
  ],
  windowFrame: sprite([
    "kkkkkkkkkkkkkkkkkk",
    "kNNNNNNNNNNNNNNNNk",
    "kNkkkkkkkkkkkkkkNk",
    ...Array(19).fill("kNkBBBBBBBBBBBBkNk"),
    "kNkkkkkkkkkkkkkkNk",
    "kNNNNNNNNNNNNNNNNk",
    "kkkkkkkkkkkkkkkkkk",
    ".kNNNNNNNNNNNNNNk.",
    ".kkkkkkkkkkkkkkkk.",
  ]),
  cloud: sprite(["..www...", ".wwwwww.", "wwwwwwww"]),
  // The moving pane: shut, ajar, wide open.
  windowPane: [
    sprite([
      "nnnnnnnnnnnn",
      ...Array(8).fill("niwiibbbbbbn"),
      "nnnnnnnnnnnn",
      ...Array(8).fill("niwiibbbbbbn"),
      "nnnnnnnnnnnn",
    ]),
    sprite([
      "nnnnnnn",
      ...Array(8).fill("niwibbn"),
      "nnnnnnn",
      ...Array(8).fill("niwibbn"),
      "nnnnnnn",
    ]),
    sprite(["nnn", ...Array(8).fill("nin"), "nnn", ...Array(8).fill("nin"), "nnn"]),
  ],
  wind: [
    sprite(["aaaaaa......", "......aa....", "............", "..aaaaaaaa..", "..........aa"]),
    sprite(["..aaaaaa....", "........aa..", "............", "....aaaaaaaa", "............"]),
    sprite(["....aaaaaa..", "..........aa", "............", "aaaa..aaaaaa", "...........a"]),
  ],
  heart,
  heartSmall: sprite(["H.H", "HHH", ".H."]),
  zBig: sprite(["zzzzz", "...z.", "..z..", ".z...", "zzzzz"]),
  zSmall: sprite(["zzz", ".z.", "zzz"]),
  alert: sprite(["kkkk", "kyyk", "kyyk", "kyyk", "kYYk", "kkkk", "kyyk", "kkkk"]),
  sparkle: sprite([".i.", "iwi", ".i."]),

  // What it holds, looks at or rides on.
  thoughtDots: [dots(1), dots(2), dots(3)],
  thoughtQuestion: thought(["wwDDDDww", "wDDwwDDw", "wwwwDDww", "wwwDDwww", "wwwwwwww", "wwwDDwww"]),
  thoughtTrail: [sprite([".kk.", "kwwk", "kwwk", ".kk."]), sprite([".k.", "kwk", ".k."])],
  fan: [
    sprite([
      "....kkkkk....",
      "..kkrrwrrkk..",
      ".krwrrwrrwrk.",
      "krrwrrwrrwrrk",
      "kwrrwrwrwrrwk",
      ".kwrwrwrwrwk.",
      "..kwwrwrwwk..",
      "...kwrwrwk...",
      "....kwwwk....",
      ".....knk.....",
      ".....knk.....",
      ".....knk.....",
    ]),
    sprite([
      ".....kkk.....",
      "....krwrk....",
      "...krrwrrk...",
      "...krrwrrk...",
      "...krrwrrk...",
      "...kwrwrwk...",
      "....kwwwk....",
      "....kwwwk....",
      ".....kwk.....",
      ".....knk.....",
      ".....knk.....",
      ".....knk.....",
    ]),
  ],
  sun: [
    sprite([
      ".....Y.....",
      ".Y.......Y.",
      "...YYYYY...",
      "..YyyyyyY..",
      "..YywyyyY..",
      "Y.YyyyyyY.Y",
      "..YyyyyyY..",
      "..YyyyyyY..",
      "...YYYYY...",
      ".Y.......Y.",
      ".....Y.....",
    ]),
    sprite([
      "...Y...Y...",
      "...........",
      "...YYYYY...",
      "Y.YyyyyyY.Y",
      "..YywyyyY..",
      "..YyyyyyY..",
      "..YyyyyyY..",
      "Y.YyyyyyY.Y",
      "...YYYYY...",
      "...........",
      "...Y...Y...",
    ]),
  ],
  sweat: sprite([".b.", "bib", "bbB", ".B."]),
  snowflake: sprite(["b.b", ".i.", "b.b"]),
  breath: [sprite([".aa.", "aiia", ".aa."]), sprite(["..aaa..", "aaiiiaa", "aiiiia.", ".aaaa.."])],
  mug: sprite([
    ".kkkkkkkkkk.",
    "knnnnnnnnnnk",
    "kkkkkkkkkkkk",
    "krrrrrrrrrRk",
    "krrwwrrwwrRk",
    "krrwwwwwwrRk",
    "krrwwwwwwrRk",
    "krrrwwwwrrRk",
    "krrrrwwrrrRk",
    "krrrrrrrrRRk",
    ".kkkkkkkkkk.",
  ]),
  steam: [
    sprite(["..L...L.", ".L...L..", "..L...L.", "...L...L", "..L...L."]),
    sprite([".L...L..", "..L...L.", "...L...L", "..L...L.", ".L...L.."]),
  ],
  battery: [battery("RR"), battery("ww")],
  partyHat: sprite([
    ".....y.....",
    "....yyy....",
    ".....y.....",
    "....kmk....",
    "....kmk....",
    "...kmmyk...",
    "...kymmk...",
    "..kmmymmk..",
    "..kmymmmk..",
    ".kymmmmymk.",
    ".kmmmymmdk.",
    "kkkkkkkkkkk",
  ]),
  cake: [
    cake(".......o........", "......oyo.......", ".......o........"),
    cake("........o.......", ".......oyo......", "........o......."),
  ],
  confetti: ["r", "y", "g", "B", "H"].map((color) => sprite([color + color, color + color])),
  vacuum: [vacuum("g", ["..LL", "LL.."]), vacuum("G", ["....", ".LLL"])],
  dust: [sprite([".ll.", "llll", ".ll."]), sprite(["..lll..", ".lllll.", "lllllll", ".ll.ll."])],
  moon: sprite([
      ".........YYYYY.........",
      "......YYYpppppYYY......",
      ".....YpppppppppppY.....",
      "...YYpppppppppppppYY...",
      "...YpppPpppppppppppY...",
      "..YpppPPPpppppppppppY..",
      ".YpppPPPPPpppppppppppY.",
      ".YppppPPPppppppppppppY.",
      ".YpppppPppppppPPPppppY.",
      "YpppppppppppppPPPpppppY",
      "YppppPppppppppPPPpppppY",
      "YpppPPPppppppppppppppPY",
      "YppppPppppppppppppppPPY",
      "YpppppppPPPppppppppPPPY",
      ".YppppppPPPppppPPPPPPY.",
      ".YppppppPPPpppPPPPPPPY.",
      ".YppppppppppppPPPPPPPY.",
      "..YpppppppppppPPPPPPY..",
      "...YppppppppppPPPPPY...",
      "...YYppppppppPPPPPYY...",
      ".....YppppppPPPPPY.....",
      "......YYYppPPPYYY......",
      ".........YYYYY.........",
    ]),
  star: sprite([".y.", "yyy", ".y."]),
  howl: [sprite(["L..", ".L.", ".L.", "L.."]), sprite(["L.L..", ".L.L.", ".L..L", ".L..L", ".L.L.", "L.L.."])],
  stormCloud: sprite([
    ".......kkkkk..........",
    ".....kkqqqqqkk.kkk....",
    "....kqqqqqqqqqkqqqk...",
    "..kkqqqqqqqqqqqqqqqk..",
    ".kqqqqqqqqqqqqqqqqqQk.",
    "kqqqqqqqqqqqqqqqqqQQQk",
    "kqqqqQqqqqqqqQqqQQQQQk",
    ".kQQQQQQQQQQQQQQQQQQk.",
    "..kkkkkkkkkkkkkkkkkk..",
  ]),
  lightning: sprite([
    "...kkkk.",
    "..kyyk..",
    "..kyyk..",
    ".kyyk...",
    ".kyykkk.",
    "kyyyyyk.",
    ".kkyyk..",
    "..kyk...",
    ".kyk....",
    ".kk.....",
  ]),
  groceries: sprite([
    "..kkk...............",
    ".kttTk......kk.kk...",
    ".ktTtk.....kGgkGgk..",
    ".kttTk.....kgGkgGk..",
    ".ktTtk......kGgGk...",
    ".kttTk.......kgk....",
    ".ktTtk......kowok...",
    ".kttTk......kooTk...",
    ".kttTkkkkkkkkoookkk.",
    ".kttttttttttttttTTk.",
    ".kttttttttttttttTTk.",
    ".ktttttttgGgttttTTk.",
    ".ktttttrrrrrrtttTTk.",
    ".kttttrrwrrrrRttTTk.",
    ".kttttrrrrrrrRttTTk.",
    ".kttttrrrrrrRRttTTk.",
    ".ktttttrrRrRRtttTTk.",
    ".kttttttttttttttTTk.",
    ".kkkkkkkkkkkkkkkkkk.",
  ]),
  hardHat: sprite([
    "......kkkkkk......",
    "....kkyYyyYykk....",
    "...kwwyYyyYyyyk...",
    "..kwyyyYyyYyyyyk..",
    "..kyyyyYyyYyyyYk..",
    ".kyyyyyYyyYyyyYYk.",
    "kkkkkkkkkkkkkkkkkk",
    "kyyyyyyyyyyyyyYYYk",
    ".kkkkkkkkkkkkkkkk.",
  ]),
  wrench: sprite([
    ".kk..kk.",
    "klk..kLk",
    "klk..kLk",
    "kllkkLLk",
    "klllLLLk",
    ".kllLLk.",
    "..klLk..",
    "..klLk..",
    "..klLk..",
    "..klLk..",
    "..klLk..",
    "..klLk..",
    "..klLk..",
    "..klLk..",
  ]),
  gear: [sprite([
      "...............",
      "....kk...kk....",
      "...kllkkkllk...",
      "...klllllllk...",
      "...klllllllk...",
      ".kkklllllllkkk.",
      "klllllkkkllLLLk",
      "klllllk.klLLLLk",
      "klllllkkkLLLLLk",
      ".kkkllllLLLkkk.",
      "...klllLLLLk...",
      "...kllLLLLLk...",
      "...klLkkkLLk...",
      "....kk...kk....",
      "...............",
    ]), sprite([
      "......kkk......",
      ".....klllk.....",
      ".....klllk.....",
      "..kkkklllkkkk..",
      ".klllllllllllk.",
      ".kllllllllllLk.",
      "..klllkkkllLk..",
      "..klllk.klLLk..",
      "..klllkkkLLLk..",
      ".kllllllLLLLLk.",
      ".klllllLLLLLLk.",
      "..kkkkLLLkkkk..",
      ".....kLLLk.....",
      ".....kLLLk.....",
      "......kkk......",
    ])],
  bigHeart: [
    mirrored([
      "..kkkk..",
      ".kHHHHk.",
      "kHwwHHHk",
      "kHwHHHHH",
      "kHHHHHHH",
      "kHHHHHHH",
      ".kHHHHHH",
      "..kHHHHH",
      "...kHHHH",
      "....kHHH",
      ".....kHH",
      "......kH",
      ".......k",
    ]),
    mirrored([
      "...kkkk..",
      ".kkHHHHk.",
      ".kHwwHHHk",
      "kHwwHHHHH",
      "kHwHHHHHH",
      "kHHHHHHHH",
      "kHHHHHHHH",
      ".kHHHHHHH",
      "..kHHHHHH",
      "...kHHHHH",
      "....kHHHH",
      ".....kHHH",
      "......kHH",
      ".......kH",
      "........k",
    ]),
  ],
  strawHat: sprite([
    ".......kkkkkkkk.......",
    "......ktttttttTk......",
    ".....ktttttttttTk.....",
    ".....krrrrrrrrrRk.....",
    ".....krrrrrrrrrRk.....",
    ".kkkkkttttttttttkkkkk.",
    "ktttttttttttttttTTTTTk",
    ".kkkkkkkkkkkkkkkkkkkk.",
  ]),
  suitcase: sprite([
    "...kkkkkkkk...",
    "...kLkkkkLk...",
    "...kLk..kLk...",
    "...kLk..kLk...",
    "...kLk..kLk...",
    "...kLk..kLk...",
    ".kkkkkkkkkkkk.",
    "kmmmmmmmmmmddk",
    "kmkmmmmmmmkmdk",
    "kmkmyymmmmkmdk",
    "kmkyyyymmmkmdk",
    "kmkmyymwwmkmdk",
    "kmkmmmmwwmkmdk",
    "kmkmmmmmmmkmdk",
    "kmkmrrrmmmkmdk",
    "kmkmmmmmmmkmdk",
    "kmmmmmmmmmmddk",
    ".kkkkkkkkkkkk.",
    "..kk......kk..",
  ]),
};
