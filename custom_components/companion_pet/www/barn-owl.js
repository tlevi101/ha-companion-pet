import { flip, mirrored, palette, sprite } from "./sprite.js";

/**
 * Barn owl (Tyto alba, "gyöngybagoly").
 *
 * All positions are stage pixels for a pet standing in the middle of the
 * 56x48 stage. A new character only has to export the same shape.
 */

const colors = palette({
  k: "#4a2f1d", // outline
  b: "#d19a55", // buff
  B: "#a9713a", // dark buff
  l: "#e9c486", // light buff
  w: "#fffaf0", // white
  c: "#eadfca", // white in shade
  g: "#9c8467", // pearls on the chest
  e: "#1d1512", // eyes
  h: "#ffffff", // eye highlight
  p: "#e8a79a", // beak
  P: "#b9705f", // open beak
  f: "#d8a48f", // feet
  r: "#f4b8a8", // blush
});

const head = mirrored([
  ".......kkkkkk",
  ".....kkbbbbbb",
  "....kblbbBbbb",
  "...kblbbbbbBb",
  "..kblbbkkkkbb",
  "..kbbkkwwwwkb",
  ".kblbkwwwwwwk",
  ".kbbkwwwwwwww",
  ".kbbkwwwwwwww",
  ".kbbkwwwwwwww",
  ".kbbkwwwwwwww",
  ".kbbkwwwwwwww",
  ".kbbkcwwwwwww",
  "..kbbkcwwwwww",
  "..kBbbkcwwwww",
  "...kBbbkccwww",
  "....kkBbkkccc",
  "......kkkkkkk",
]);

const body = mirrored([
  "....kbbwwwww",
  "...kbbwwwwww",
  "..kbbwwwwwww",
  "..kbbwwgwwww",
  ".kbbwwwwwwww",
  ".kbbwwwwwgww",
  ".kbbwgwwwwww",
  ".kbbwwwwwwww",
  ".kbbwwwgwwww",
  ".kbbcwwwwwgw",
  "..kbbwwwwwww",
  "..kbbcwgwwww",
  "...kbbcwwwww",
  "....kkbccwww",
  "......kkkccc",
  ".........kkk",
]);

const feet = mirrored(["......fff.", ".....f.f.f"]);

const wingDown = sprite([
  "...kk.",
  "..kbbk",
  ".kblbk",
  ".kbbbk",
  "kblbBk",
  "kbbbbk",
  "kbBbBk",
  "kbbbbk",
  "kBbBbk",
  ".kbbk.",
  ".kBbk.",
  "..kk..",
]);

const wingWaveHigh = sprite([
  "..kkk.......",
  ".klllkk.....",
  ".kblbblk....",
  "kbbbbbblk...",
  "kbBbbbbblk..",
  ".kbbBbbbblk.",
  "kbbbbbBbbblk",
  "kBbbbbbbBbbk",
  ".kkBbbbbbbbk",
  "...kkBbbbbbk",
  ".....kkkbbbk",
  "........kkk.",
]);

const wingWaveLow = sprite([
  "...kkkk.......",
  ".kklllbkkk....",
  "kbbbbblbbbkk..",
  "kBbbBbbbbbblk.",
  ".kbbbbbBbbbbbk",
  "kbbBbbbbbBbbbk",
  "kkBbbbbbbbbbbk",
  "..kkkBbkbbbbk.",
  ".....kkkkbbk..",
  ".........kk...",
]);

const wingToHead = sprite([
  "....kkk..",
  "...klllk.",
  "..kbblbk.",
  "..kbbbk..",
  ".kbBbbk..",
  ".kbbbk...",
  "kbbBbk...",
  "kbbbbk...",
  "kbBbbk...",
  "kbbbbbk..",
  "kbbBbbk..",
  ".kbbbbbk.",
  ".kbBbbbbk",
  "..kbbbbbk",
  "...kkbbbk",
  ".....kkk.",
]);

const wingAcross = sprite([
  ".kkk........",
  "kbbbkkk.....",
  "kbBbbblkkk..",
  "kbbbBbbbblk.",
  ".kbbbbBbbblk",
  "..kkbbbbblk.",
  "....kkkkkk..",
]);

const wingReach = sprite([
  ".kkkk.........",
  "klllbkkkk.....",
  "kbbbblbbbkkk..",
  ".kBbbbbbbbblk.",
  "kbbbbBbbbbbbbk",
  "kBbbbbbbBbbbbk",
  ".kkkBbbkbbbbk.",
  "....kkk.kbbk..",
  ".........kk...",
]);

const eyes = {
  open: sprite([".ee.", "ehee", "eeee", "eeee", ".ee."]),
  closed: sprite(["....", "....", "e..e", ".ee.", "...."]),
  happy: sprite(["....", ".ee.", "e..e", "....", "...."]),
  wide: sprite([".ee.", "ehhe", "ehee", "eeee", ".ee."]),
  tired: sprite(["....", "..ee", "eehe", "eeee", ".ee."]),
  hurt: sprite(["....", "ee..", "..ee", "ee..", "...."]),
};

export default {
  colors,
  body: { sprite: body, x: 16, y: 29 },
  feet: { sprite: feet, x: 18, y: 45 },
  head: { sprite: head, x: 15, y: 13 },
  beak: {
    x: 27,
    y: 23,
    closed: sprite(["pp", "pp", "pp", "PP"]),
    open: sprite(["pp", "pp", "PP", "PP", "pp"]),
  },
  blush: { sprite: sprite(["rr"]), x: [20, 34], y: 26 },
  eyes: { sprites: eyes, mirror: ["hurt", "tired"], x: [21, 31], y: 20 },
  // Wings are drawn for the viewer's left side; the right one is mirrored.
  wings: {
    down: { sprite: wingDown, x: 14, y: 30 },
    waveHigh: { sprite: wingWaveHigh, x: 8, y: 23 },
    waveLow: { sprite: wingWaveLow, x: 5, y: 27 },
    head: { sprite: wingToHead, x: 11, y: 18, front: true },
    across: { sprite: wingAcross, x: 14, y: 33, front: true },
    reach: { sprite: wingReach, x: 6, y: 27 },
  },
  mirrorWing: ({ sprite: art, x, ...rest }) => ({
    ...rest,
    sprite: flip(art),
    x: 56 - x - art.w,
  }),
  // Where things are worn or held.
  anchors: {
    neck: [17, 29],
    glasses: [19, 20],
    forehead: [17, 9],
    rightHand: [41, 34],
    wrist: [22, 32],
  },
};
