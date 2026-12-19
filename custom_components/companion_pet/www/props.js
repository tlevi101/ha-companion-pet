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
});

const heart = sprite([".H.H.", "HwHHH", "HHHHH", ".HHH.", "..H.."]);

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
};
