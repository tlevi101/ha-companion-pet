import { mirrored, pair, palette, sprite } from "./sprite.js";

/**
 * Barn owl (Tyto alba, "gyöngybagoly"), sitting on its branch.
 *
 * All positions are stage pixels for a pet in the middle of the 64x70 stage.
 * A new character only has to export the same shape.
 */

const colors = palette({
  k: "#4d3120", // outline
  K: "#a58a6b", // outline of the chest
  o: "#a5622f", // rim of the face
  l: "#e6b777", // light buff
  b: "#cf9450", // buff
  B: "#ad7238", // dark buff
  d: "#875428", // buff in shade
  s: "#93857a", // grey
  S: "#73675f", // dark grey
  w: "#fffdf8", // white
  W: "#f8f0e2", // white, second tone
  c: "#e2d4bf", // white in shade
  C: "#c5b196", // white in deep shade
  t: "#f0dcc0", // tan around the eyes
  q: "#b79f84", // pearls on the chest
  n: "#a0714a", // branch, lit
  N: "#7d5437", // branch
  m: "#694530", // bark
  M: "#5e3d28", // branch in shade
  x: "#3f2a1e", // outline of the branch
  u: "#8dbb5e", // leaf, lit
  V: "#6a9c4a", // leaf
  v: "#4d7a3d", // leaf vein
  U: "#35552e", // outline of the leaves
  f: "#8b7a6b", // feet
  e: "#1d1411", // eyes, open beak
  h: "#ffffff", // eye highlight
  p: "#e0b0a0", // beak
  P: "#a7756a", // beak in shade
  i: "#eadcc6", // top of the beak
  r: "#f4b8a8", // blush
  1: "#e2504f", // red lens
  2: "#4a8fd0", // blue lens
});

const tail = sprite([
  ".kkkkkkkkkk.",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  "kSddSddSddSk",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  "kSddSddSddSk",
  "kSbbSbbSbbSk",
  "kSbbSbbSbbSk",
  ".kbbSbbSbbk.",
  "..kbSbbSbk..",
  "...kkkkkk...",
]);

const perch = sprite([
  "...U............................................",
  "..UuUU..........................................",
  ".UvvuuU.........................................",
  ".UVVvuuU........................................",
  "..UVVvuuU.......................................",
  "...UVVvuuU...................xxxxxxxxx..........",
  "....UVVvvU............xxxxxxxnnnnnnnnnxxxxxxx...",
  ".xxxxUUVUxxxxxxxxxxxxxnnnnnnnnnnnnnnnnnnnnnnnxx.",
  "xnnnnnnUnnnnnnnnnnnnnnnNmNNNNNNNNmNNNNNNNNmNnnnx",
  "xNNNmNNnnnnnnnnnNNNNNNmNNNMMMMMMMMMMMMMMMNNNNNNx",
  "xMMMNNNNNNNmNNNNNNNMMMMMMxxxxxxxxxxxxxxxUUUUMMMx",
  ".xxxxMMMMMMMMMMMMMxxxxxxx..............UvvuuUxx.",
  ".....xxxxxxxxxxxxx.....................UVvvuuU..",
  "........................................UVVvuuU.",
  ".........................................UVVvvuU",
  "..........................................UVVvvU",
  "...........................................UUUU.",
]);

const body = sprite([
  ".........KKKKKK.........",
  ".......KKwwwwwwKK.......",
  "......KwwwwwwwwwwK......",
  ".....KwwwwwwwwwwwwK.....",
  "....KwwwwwwwwwwwwWWK....",
  "...KwwwwwwwwwwwwWWWWK...",
  "...KwwwwwwwwwwwWWWWWK...",
  "..KwwwwwwwwwwwWWWWWWWK..",
  "..KwqwwwqwwwwWWWqWWWqK..",
  ".KwwwwwwwwwwWWWWWWWWWWK.",
  ".KwwwwwwwwwwWWWWWWWWWWK.",
  ".KwwwwqwwwqWWWqWWWWWWWK.",
  ".KwwwwwwwwWWWWWWWWWWWWK.",
  ".KwwwwwwqWWWqWWWqWWWWWK.",
  "KwwwwwwwWWWWWWWWWWWWWccK",
  "KwwwwwwWWWWWWWWWWWWWcccK",
  "KwwwwwqWWWWWWWqWWWqcccqK",
  "KwwwwWWWWWWWWWWWWWcccccK",
  ".KwwqWWWqWWWWWWWqcccqcK.",
  ".KwWWWWWWWWWWWWWccccccK.",
  ".KWWWWWWWWWWWWWcccccccK.",
  ".KWWWWqWWWqWWWqcccccccK.",
  ".KWWWWWWWWWWWcccccccccK.",
  "..KWWWWWWWWWcccccccccK..",
  "..KWWWWWqWWWqcccqcccCK..",
  "...KWWWWcWWccWWWcWWCK...",
  "...KWWWWcWWccWWWcWWCK...",
  "....KWWWcWWccWWWcWWK....",
  "....KWWWcWWccWWWcWWK....",
  "....KWWWcWWccWWWcWWK....",
  "....KWffffWccWffffWK....",
  ".....KfKfKKKKKfKfKK.....",
]);

const head = sprite([
  "........kkkkkkkk........",
  "......kklsllllllkk......",
  ".....kslWlllllllbsk.....",
  "...kklllllllWlsbbbbkk...",
  "..kllooooolslbooooobbk..",
  "..koowwwwwobboWWWWWook..",
  ".kowwwwwwwwooWWWWWWWWok.",
  "kowwwwwwwwwWWWWWWWWWWWok",
  "kowwwwwwwwwWWWWWWWWWWWok",
  "kowwwwwwtttWWtttWWWWWWok",
  "kowwwwwwtttWWtttWWWWWWok",
  "kowwwwwwtttWWtttWWWWWWok",
  "kowwwwwwtttWWtttWWWWWWok",
  "kowwwwwwwwwWWWWWWWWWWWok",
  "kbowwwwwwwwWWWWWWWWWWodk",
  "kbboowwwwwwWWWWWWWWoodWk",
  ".kbbboowwwwWWWWWWoosddk.",
  "..kbbsbocccWWcccoBdddk..",
  "..kbbbbBoccWWccodddddk..",
  "...kkBBBBocWWcoddddkk...",
  ".....kBsBBoWWoddddk.....",
  "......kkWBBooddskk......",
  "........kkkkkkkk........",
]);

const wingDown = sprite([
  "....kk......",
  "...kllk.....",
  "..kslllk....",
  ".klllllbk...",
  ".klllllbk...",
  "klllwlbbbk..",
  "klllslbbbk..",
  "klllllbbbbk.",
  "kllllbbbbbk.",
  "kllllwbbbbk.",
  "kllllsbbbbk.",
  "klllbbbbbbBk",
  "klllbbbbbbBk",
  "kllbbbwbbBBk",
  "kllbbbsbbBBk",
  "kllBBbbBBBBk",
  "kwbbbBBBBBBk",
  ".kbbbbbwBBBk",
  ".kBbbbbsBBBk",
  ".kbBBbbBBBBk",
  ".kwbbbBBBBBk",
  "..kbdBBdBBdk",
  "..kBdBBdBBdk",
  "..kBdBBdBBdk",
  "...kdSSdSSk.",
  "...kdBBdBBk.",
  "....kBBdBBk.",
  ".....kBdBk..",
  "......kkk...",
]);

const wingWaveHigh = sprite([
  "..kkk..............",
  ".kBBdkk............",
  ".kBBdBBkk..........",
  "kdBBdBBdBk.........",
  "kdSSdSSdbbk........",
  ".kBBdBBbbbbk.......",
  ".kBBdBbbbbbsk......",
  ".kBBBBbbBBBblk.....",
  "..kBBBwBBbbbllk....",
  "..kBBBsbbbbbwllk...",
  "...kBBBbbbbbsllk...",
  "...kBBBbbbbbllllk..",
  "....kBBwbbbbblllk..",
  ".....kBsbbbbbwlllk.",
  "......kBbbbbbslllk.",
  ".......kbbbbbllllk.",
  "........kbbbblllllk",
  ".........kbbbbwlllk",
  "..........kkbbsllk.",
  "............kklllk.",
  "..............kkk..",
]);

const wingWaveLow = sprite([
  "............kkkkkkk.",
  "..........kklllllllk",
  "........kklllwlllllk",
  "......kklllllslllllk",
  ".....klllllllllllllk",
  "....kbbbwbbbbbbbbbbk",
  "...kbbbbsbbbbbwbbbk.",
  "..kBbbbbbbbbbbsbbk..",
  ".kBBBBbbbbbbbbbbk...",
  "kdSSdBBBBwbbbbbk....",
  "kdBBdBBBBsBBBBk.....",
  "kdBBdBBBBBBBkk......",
  "kdBBdBBBBBkk........",
  "kdSSdSSdkk..........",
  ".kkkkkkk............",
]);

const wingHead = sprite([
  ".....kkk..",
  "....kdBBk.",
  "...kSdSSk.",
  "...kBdBBdk",
  "..kBBdBBdk",
  "..kBBdBBdk",
  "..kSSdSSdk",
  ".kwBBBbbdk",
  ".ksBBbbbwk",
  ".kBBBbbBsk",
  ".kBBbBBbbk",
  "kBBwbbbbbk",
  "kBBsbbbbBk",
  "kBBbbbbBlk",
  "kBbbbbbblk",
  "kBbbwbbllk",
  "kbbbsblllk",
  "kbbbbblllk",
  "kbbbblllk.",
  "kbbbbwllk.",
  "kbbblsllk.",
  "kbbbllllk.",
  "kbbllllk..",
  "kbblllwk..",
  "kbllllk...",
  ".kllllk...",
  ".klllk....",
  "..kkk.....",
]);

const wingAcross = sprite([
  "....kk................",
  "..kkwbkkkk............",
  ".kllsbbbbbkkk.........",
  "kllllbbbbbsBBkk.......",
  ".kllllbbbbbbBBBk......",
  ".klllwlbbbbbbBBBkk....",
  "..kllsllbbbwbBBBBBk...",
  "...klllllbbsbbBBBBdk..",
  "....kklllbbbBBBBSSdSk.",
  "......klllbbbbbbBBdBk.",
  ".......kklBBwbbdBBdBBk",
  ".........kkksbBdBBdBk.",
  "............kkkkSSkk..",
  "................kk....",
]);

const wingReach = sprite([
  "...............kkkk.......",
  ".........kkkkkkllllkkkk...",
  "......kkkbllllwllllllllkk.",
  "....kkBbbbbbblslllllwllllk",
  "..kkdBBbbbbbbbbbllllsllllk",
  ".kBBdBBBBwbbbbbbbbbllllllk",
  "kdSSdSSBBsBBbbbwbbbbbbllk.",
  "kdBBdBBBBBbbbbbsbbbbbwkk..",
  "kdBBdBBBBBBBBbbbbbbbkk....",
  ".kkBdBBBBBwBBBBBbkkk......",
  "...kkkkddBskkkkkk.........",
  ".......kkkk...............",
]);

const wingHold = sprite([
  "...k.......",
  "..klkk.....",
  ".kllllk....",
  "klwllbbk...",
  "klsllbbk...",
  "kllllbbbk..",
  "kllllbbbk..",
  "kllwbbbbbk.",
  "kllsbbbbbk.",
  "klllbbbbBsk",
  "klllbbbbBBk",
  ".klbwbbbBBk",
  ".kBbsbbbBBk",
  ".klBBbbBBBk",
  ".kbbbbBBBBk",
  "..kbbwbBBBk",
  "..kBbdBBdBk",
  "...kBdBBdBk",
  "....kdSSdSk",
  "....kdBBdBk",
  ".....kkBdk.",
  ".......kk..",
]);

const wingGrip = sprite([
  "......kk.....",
  ".....kllk....",
  "....klllbk...",
  "...klwllbbk..",
  "..kllslbbbk..",
  "..klllbbbbk..",
  ".kllllbbbbk..",
  ".klllbbwbbk..",
  "klllbbbsbbk..",
  "klllbbbbbBk..",
  "kllwbbbbbBBk.",
  "kllsbbbbBBBk.",
  "kllbbbbbBBBBk",
  ".klbbwbbBBdBk",
  ".kBbbsbBBdBBk",
  "..kBbbbBdSSdk",
  "...kBBBdBBkk.",
  "....kkBBkk...",
  "......kk.....",
]);

const wingChin = sprite([
  "........kkk...",
  ".......kdBBk..",
  ".......kBdBBk.",
  "......kBBdBSk.",
  "......kBBBdBk.",
  ".kk..kbBBwBk..",
  "kllk.kbbBsBk..",
  "kllbkbbbBBk...",
  "klwbbbbbBBk...",
  "klsbbbbbbk....",
  "kllbbbwbbk....",
  ".kllbbsbk.....",
  ".kllbbbbk.....",
  "..kllbbk......",
  "...kkkk.......",
]);

/** Raised and slanted outwards. */
const wingUp = sprite(
  wingHead.rows.map((row, i) => {
    const shift = Math.round(i * 0.3);
    return ".".repeat(shift) + row + ".".repeat(8 - shift);
  }),
);

/** A smaller owl, asleep in somebody's arms. */
const small = mirrored([
  "......kkkk",
  "....kkllll",
  "...kllslll",
  "..klllllsl",
  "..kloooolb",
  ".kloowwooo",
  ".kowwwwwwo",
  ".kowwwwwww",
  ".kowwwwwwt",
  ".koweeewti",
  ".kowwwwwwp",
  ".kowrrwwwp",
  ".kboowwwwP",
  "..kbboowww",
  "..kkkbboow",
  ".kllkkkbbo",
  "klllbkKkkk",
  "kllsbkwwww",
  "klllbkwqww",
  "kllbbkwwww",
  "klsbbbkwwq",
  "kllbbBkwww",
  ".klbbBkwqw",
  ".kbbBBkwww",
  "..kbBBkwww",
  "...kkkkwww",
  "......kkkk",
]);

const reading = mirrored([".eeeee...", "e.....e..", "e.....eee", "e.....e..", "e.....e..", ".eeeee..."]);

const movie = sprite([
  "eeeeeeeeeeeeeeeeeeee",
  "e111111eeeeee222222e",
  "e111111eeeeee222222e",
  "e111111eeeeee222222e",
  "e111111eeeeee222222e",
  "eeeeeeeee..eeeeeeeee",
]);

const headset = mirrored([
  ".........eeeee",
  ".......eeSSSSS",
  "......eSee....",
  ".....eSe......",
  "....eSe.......",
  "...eSe........",
  "..eSe.........",
  "..eSe.........",
  ".eeeee........",
  "eePPee........",
  "ePppPe........",
  "ePppPe........",
  "ePppPe........",
  "eePPee........",
  ".eeeee........",
]);

const eyes = {
  open: pair([".ee", "ehe", "eee", "ee."]),
  closed: pair(["...", "...", "eee", "..."]),
  happy: pair(["...", ".e.", "e.e", "..."]),
  wide: pair(["eee", "ehe", "eee", "eee"]),
  tired: pair(["...", "eee", ".ee", "..."]),
  hurt: pair(["e..", ".ee", "e..", "..."]),
  howl: pair(["eee", "ehe", "eee", "eee"]),
};

export default {
  colors,
  tail: { sprite: tail, x: 26, y: 54, hangs: true },
  // What the pet sits on stays in place when it jumps.
  perch: { sprite: perch, x: 8, y: 52, ground: 60 },
  body: { sprite: body, x: 20, y: 28 },
  head: { sprite: head, x: 20, y: 12 },
  mouth: {
    x: 30,
    y: 23,
    closed: sprite([".ii.", ".pp.", ".pp.", ".pp.", ".PP."]),
    open: sprite([".ii.", ".pp.", ".pp.", ".ee.", ".ee.", ".PP."]),
    howl: sprite([".ii.", ".pp.", "peep", "eeee", "peep", ".PP."]),
  },
  blush: { sprite: sprite(["rrr"]), x: [23, 38], y: 27 },
  eyes: { sprites: eyes, x: [25, 36], y: 21 },
  // Wings sit behind the body, unless they do something in front of it.
  limbs: {
    down: { sprite: wingDown, x: 16, y: 29 },
    waveHigh: { sprite: wingWaveHigh, x: 7, y: 21 },
    waveLow: { sprite: wingWaveLow, x: 7, y: 32 },
    head: { sprite: wingHead, x: 15, y: 15, over: "head" },
    across: { sprite: wingAcross, x: 17, y: 37, over: "head" },
    reach: { sprite: wingReach, x: 1, y: 35 },
    hold: { sprite: wingHold, x: 18, y: 31, over: "body" },
    grip: { sprite: wingGrip, x: 13, y: 31, over: "body" },
    lift: { sprite: sprite(wingGrip.rows.slice(5)), x: 13, y: 31, over: "head" },
    chin: { sprite: wingChin, x: 17, y: 33, over: "head" },
    brush: { sprite: wingChin, x: 9, y: 28, over: "head" },
    up: { sprite: wingUp, x: 8, y: 7 },
    fret: { sprite: wingWaveLow, x: 7, y: 32 },
    hug: { sprite: wingGrip, x: 13, y: 31, over: "body" },
  },
  // Made to fit. Reading glasses, glasses for a 3D movie and a headset.
  eyewear: {
    reading: { sprite: reading, x: 23, y: 20 },
    movie: { sprite: movie, x: 22, y: 20 },
  },
  headset: { sprite: headset, x: 18, y: 10, mic: [21, 24] },
  small,
  // Where things are worn or held.
  anchors: {
    neck: [21, 32],
    glasses: [23, 20],
    forehead: [22, 7],
    rightHand: [39, 49],
    wrist: [30, 39],
    hat: [32, 16], // the middle of its brim
    waveHigh: [11, 26], // the hand in that pose
    waveLow: [10, 42],
    brush: [18, 29],
    head: [20, 16],
  },
};
