import { pair, palette, sprite } from "./sprite.js";

/**
 * Siberian husky, sitting in the snow.
 *
 * Has the same shape as barn-owl.js; positions are stage pixels.
 */

const colors = palette({
  k: "#262a36", // outline
  l: "#8390a5", // outline of the white fur
  a: "#97a2b3", // light grey
  b: "#747f93", // grey
  B: "#566074", // dark grey
  d: "#3e4658", // grey in shade
  w: "#ffffff", // white, eye highlight
  W: "#f1f5fa", // white, second tone
  c: "#d5deea", // white in shade
  C: "#b1bdce", // white in deep shade
  i: "#e3b3ab", // ears, paw pads
  s: "#e4f0fb", // snow
  S: "#c3daf0", // snow in shade
  n: "#94b4d6", // outline of the snow
  e: "#1f1f28", // eyes, nose, mouth
  u: "#4aa8ea", // iris
  p: "#16202e", // pupil
  t: "#f08a94", // tongue
  T: "#c95f6e", // tongue in shade
  r: "#f7c3c6", // blush
});

const perch = sprite([
  ".................nnnnnnnnnnn.........nnnnn......",
  "..nnnnnnnnnnnnnnnwwwwwwwwwwwnnnnnnnnnwwwwwnnn...",
  ".nwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwnn.",
  "nssssssssssssssssssssssssssssssssssssssssssssssn",
  ".nssssssssssssssssssssssssssssssssssssssssssssn.",
  "..nnnSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSnnn..",
  ".....nnnnnnnnSSSSSSSSSSSSSSSSSSSSSSnnnnnnnn.....",
  ".............nnnnnnnnnnnnnnnnnnnnnn.............",
]);

const tail = sprite([
  "......lk..........",
  ".....lWbkkkk......",
  "....lWWWbBbbkk....",
  "...lWWWWWbbbbbk...",
  "...lWWWWWbbbbbk...",
  "....lWWWWcbbbBBk..",
  ".....lWWWcbbBbBk..",
  ".....lWWWcbBbbBk..",
  ".....lWWWccbbbBBk.",
  ".....lWWWccbbbBBk.",
  "......lWWccbbbBBk.",
  "......lWWccbbbBBBk",
  "......lWWccbbBBBBk",
  "......lWWccbBbBBBk",
  ".....lWWWccBbbBBBk",
  ".....lWWWccbbbBBBk",
  ".....lWWWcbbbbBBk.",
  "....lWWWWcbbbbBBk.",
  "....lWWWWbbbbbBBk.",
  "....lWWWbbbbbBBk..",
  "...lWWWWbbbbBbBk..",
  "...lWWWbbbbBbbBk..",
  "..lWWWWbbbBbbbk...",
  ".kBbWbbbbBbbbbk...",
  ".kbbbbbbBbbbbbk...",
  "kbbbbbbBbbbbbk....",
  "kbbbbbBbbbbkk.....",
  "kbbbbBbbbkk.......",
  ".kbbBbbbk.........",
  "..kBbbkk..........",
  "...kkk............",
]);

const body = sprite([
  "..............llllllll..............",
  ".............lwwWWWWWWl.............",
  "...........llwwwWWWWWWcll...........",
  "..........lwwwwwWWWWWWcccl..........",
  "..........lwwwwwWWWWWWcccl..........",
  ".........kawwwwwWWWWWWcccbk.........",
  "........kawwwwwwWWWWWWccccbk........",
  "........kawwwwwwWWWWWWccccbk........",
  ".......kaaawwwwwWWWWWWcccbbbk.......",
  ".......kaaawwcwwWWWWcWcccbbbk.......",
  ".......kaawwwwcwWWWWWcccccbbk.......",
  "......kaaawwwwwwcWWWWWccccbbbk......",
  "......kaaaawwwwwWcWWWWcccbbbBk......",
  "......kaaaawwwwwWWWWWWcccbbBBk......",
  "......kaaawwwwcwWWcWWWccccBBBk......",
  "......kaaawwwwwcWWWcWWccccBBBk......",
  "......kaaabwwwwwWWWWWWcccBBBBk......",
  "......kaabbwwwwwcWWWWWcccBBBBk......",
  "....kkkabbwwwwwwWcWWWWccccBBBkkk....",
  "...kaakbbbwwwwwwWWWWWWccccBBBkaak...",
  "...kaaakbbbwwwwwWWWcWWcccBBBkaaak...",
  "..kaaabkbbbbwwwwWWWWcWccBBBBkbaaak..",
  "..kaabbkbbwwwwwcWWWWWWccccBdkbbaak..",
  ".kaabbbbkbwwwwwwcWWWWWccccdkbbbbaak.",
  ".kabbbbbkbbbwwwwWWWWWWccBddkbbbbbak.",
  ".kbbbbbbbkbbwwwwWWWWcWccddkbbbbbbbk.",
  ".kbbbbbbbBkwwwwwWWWWWcccckBbbbbbbbk.",
  ".kbbbbbBBBlwwwwwWWWWWWccclBBBbbbbbk.",
  "..kbbbBBBBBllwwwWWWWWWcllBBBBBbbbk..",
  "..kbbBBBBBdddlwwWWWWWWldddBBBBBbbk..",
  "..lkcccccdddk.llllllll.kdddccccckl..",
  ".lcccccccccdk..........kdcccccccccl.",
  "lcccccccccccl..........lcccccccccccl",
  ".lcccccccccl............lcccccccccl.",
  "..llcccccll..............llcccccll..",
  "....lllll..................lllll....",
]);

const head = sprite([
  "....kk....................kk....",
  "...kbbk..................kbbk...",
  "...kbbBk................kBbbk...",
  "...kbbBk................kBbbk...",
  "...kbbiBk....kkkkkk....kBibbk...",
  "...kbbiBBkkkkBBBBBBkkkkBBibbk...",
  "...kbbiikkaBBBBBBBBBBbkkiibbk...",
  "...kbbikaaaaBBBBBBBBbbbbkibbk...",
  "...kbbkaaaaaBBBBBBBBbbbbbkbbk...",
  "...kbkaaaWWWWBBBBBBWWWWbbbkbk...",
  "...kkaaaaWWWWBBBBBBWWWWbbbbkk...",
  "...kkaaaaaabbBBBBBBbbbbbbbbkk...",
  "...kaaaawwwwbbBBBBbbWWWWbBBBk...",
  "...kBBwwwwwwwwBBBBWWWWWWWWaak...",
  "...kBBwwwwwwwwWBBWWWWWWWWWaak...",
  "..kbBwwwwwwwwwwBBWWWWWWWWWWabk..",
  "..kbBwwwwwwwwwwBBwwWWWWWWWWabk..",
  "..kbawwwwwwwwwwBBwwWWWWWWWWabk..",
  ".kbbawwwwwwwwwwwwwwWWWWWWWWabbk.",
  ".kbbaawwwwwwwwwwwwwWWWWWWWaabbk.",
  ".lccccwwwwwwwwwwwwwWWWWWWWccccl.",
  "lccccccWwwwwwwwwwwwWWWWWcccccccl",
  ".lllcccWWwwwwwwwwwwWWWWccccclll.",
  "...lccccWWwwwwwwwwwWWWccccccl...",
  "...lclllcWWccccccccccccclllcl...",
  "....l..lcclWWccccccWWlccl..l....",
  "........ll.llllllllll.ll........",
]);

const bowed = sprite([
  "...................kkkkkk...................",
  ".......kkkkkkkk.kkkBBBBBBkkk.kkkkkkkk.......",
  ".kkkkkkbbbbbbbkkaBBBBBBBBBBbkkbbbbbbbkkkkkk.",
  "kbbbbbbbbbbbbkaaaaBBBBBBBBbbbbkbbbbbbbbbbbbk",
  "kBBBBBBBBBBBkaaaaaBBBBBBBBbbbbbkBBBBBBBBBBBk",
  ".kBBBiiiiiBkaaaWWWWBBBBBBWWWWbbbkBiiiiiBBBk.",
  "..kBBBiiiikaaaaWWWWBBBBBBWWWWbbbbkiiiiBBBk..",
  "...kkBBBiikaaaaaabbBBBBBBbbbbbbbbkiiBBBkk...",
  ".....kBBBkaaaawwwwbbBBBBbbWWWWbBBBkBBBk.....",
  "......kkBkBBwwwwwwwwBBBBWWWWWWWWaakBkk......",
  "........kkBBwwwwwwwwWBBWWWWWWWWWaakk........",
  "........kbBwwwwwwwwwwBBWWWWWWWWWWabk........",
  "........kbBwwwwwwwwwwBBwwWWWWWWWWabk........",
  "........kbawwwwwwwwwwBBwwWWWWWWWWabk........",
  ".......kbbawwwwwwwwwwwwwwWWWWWWWWabbk.......",
  ".......kbbaawwwwwwwwwwwwwWWWWWWWaabbk.......",
  ".......lccccwwwwwwwwwwwwwWWWWWWWccccl.......",
  "......lccccccWwwwwwwwwwwwWWWWWcccccccl......",
  ".......lllcccWWwwwwwwwwwwWWWWccccclll.......",
  ".........lccccWWwwwwwwwwwWWWccccccl.........",
  ".........lclllcWWccccccccccccclllcl.........",
  "..........l..lcclWWccccccWWlccl..l..........",
  "..............ll.llllllllll.ll..............",
]);

const lying = sprite([
  ".............................kkkkkkkkk................",
  "..........................kkkaaaaaaaaakkk.............",
  "........................kkaaaaaaaaaaaaaaakk...........",
  "...............kkkkkkkkkaaaaaaaaaaaaaaaabbbkk.........",
  "............kkkaaaaaaaaaaaaaaaaaaaaaaaabbbbbbk........",
  "..........kkaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbk.......",
  ".........kaaaaaaaaaaaaaaabbaaaBBBaBBBbBBBbbbbbbk......",
  "........kaaaaaaaaaaaaaabbbBBBaaBaabBbbbBbbBBBbbbk.....",
  ".......kaaaaaaaaaaaaaabBBbbBbaaabbbbbbbkbbbBbbBbbk....",
  "......kaaaaaaaaaaaaabbbBbbbbbbbbbbbkkkkakkkkbbbbbbk...",
  ".....kaaaaaaaaaaaabbbbbbbbbbbbbbbkkaaaaaaaaakkbbbbk...",
  ".....kaaaaaaaaaaabbbbbbbbbbbbbbbkaaaaaaaaabbbbkbbBk...",
  "....kaaaaaaaaaabbbbbbbbbbbbbbbbkaaaaaaaabbbbbbbkBBBk..",
  "....kaaaaaaaaabbbbbbbbbbbbbbbbkaaaaaaaabbbbbbbbbkBBk..",
  "....kaaaaaaabbbbbbbbbbbbbbbbbkaaaaaaabbbbbbbbbbbkkkk..",
  "....kaaaaabbbbbbbbbbbbbbbbbbBkaaaaaabbbbbbbbbbbkbbbk..",
  "....kaaaabbbbbbbbbbbbbbbbbbBkaaaaabbbbbbbbbbbbkBbbbBk.",
  "....kaabbbbbbbbbbbbbbbbbbBBBkaaabbbbbbbbbbbbbbkbbbbBk.",
  "....kabbbbbbbbbbbbbbbbbBBBBBkaabbbbbbbbbbbbbBkBbbbBbk.",
  "....kbbbbbbbbbbbbbbbbbBBBBBBkbbbbbbbbbbbbbkkkkbbbbBbk.",
  ".....kbbbbbbbbbbbbbbBBBBBBBBkbkkkkkkkkkkkkbbbBbbbBbbk.",
  ".....kbbbbbbbbbbbbbBBBBBBBlllkbBbbbBbbbbBbbbBbbbbBbbk.",
  "....lllllbbbbbbbbBlllllBllWWWbBbbbbBbbbBbbbbBbbbBbbbbk",
  "..llwwwwwllbbbbBllwwwwwllWWWWWWWbbBbbbbBbbbBbbbbBbbbBk",
  ".lwwwwwwwwwlbbBlwwwwwwwwwlWWWWWWWWWWbbBbbbbBbbbBbbbbBk",
  "lwwwwwwwwwwwlBlwwwwwwwwwwwlWWWWWWWWWWWWWWWBbbbbBbbbBk.",
  "lwwwwwwwwwwwlBlwwwwwwwwwwwlWWWWWWWWWWWWWWWWWbbBbbbbk..",
  ".lwwlwwlwwwlkkklwwlwwlwwwlWWWWWWWWWWWWWWWWWWWbBbbbk...",
  "..lclcclccl....klclcclccl.llcccccccccccccccccBkkkk....",
  "...lllllll.......lllllll....llcccccccccccccllk........",
  "..............................lllllllllllll...........",
]);

const pawDown = sprite([
  "...cccccc..",
  "..cwwwwccc.",
  "..cwwwwccc.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwwwccl.",
  "..lwwWwccl.",
  ".lWWWWWWWl.",
  "lWWWWWWWWWl",
  "lWWlWWlWWWl",
  ".lWlWWlWWl.",
  "..lllWlll..",
  ".....l.....",
]);

const pawHold = sprite([
  "...kkaa.....",
  "..kaaaab....",
  "..kaaaab....",
  "..kaaaab....",
  ".kbaaaall...",
  ".kbaallwwll.",
  "kbbllwwwwlll",
  "kllwwwwwwwwl",
  "lwwwwwwwwlll",
  "lwwwwwwwwwwl",
  "lcccccccccl.",
  "lcccccccll..",
  ".lccllll....",
  "..ll........",
]);

const pawWaveHigh = sprite([
  "...llll...............",
  "..lwwwwl..............",
  ".lwwwiwwl.............",
  "lwwiwwwiwl............",
  "lwwwwwwwwl............",
  "lcwwiiiwwl............",
  ".lcwwiwwwwl...........",
  "..lcwwwwwwl...........",
  "...lwwwwwwwl..........",
  "...lcwwwwwwwl.........",
  "....lcwwwwwwl.........",
  ".....lwwwwwwwll.......",
  ".....lcwwwwwwwwll.....",
  "......lwwwwwwwwwwcc...",
  "......lcwwwwwwwwwwwc..",
  ".......lccwwwwwwwwwwc.",
  "........llcwwwwwwwwwwW",
  "..........lccwwwwwwwwW",
  "...........llccwwwwwcW",
  ".............llccwwcc.",
  "...............llccc..",
  ".................cc...",
]);

const pawWaveLow = sprite([
  "...lll.................",
  ".llwwwll...............",
  "lwwwiwwwl..............",
  "lwiwwwiwwl.............",
  "lwwwwwwwwwll...........",
  "lwwiiiwwwwwwllllllcc...",
  "lccwiwwwwwwwwwwwwwwwc..",
  ".llccwwwwwwwwwwwwwwwwc.",
  "...llccwwwwwwwwwwwwwwwW",
  ".....llcwwwwwwwwwwwwwwW",
  ".......lccwwwwwwwwwwwcW",
  "........llccccccwwwwcc.",
  "..........llllllccccc..",
  "................llcc...",
]);

const pawAcross = sprite([
  "..llll................",
  ".lwwwwl...............",
  "lwwwwwwl..............",
  "lwwwwwwl..............",
  "lwwwwwwl..............",
  "lcwwwwwwlllllllllll...",
  ".lwwwwwwwwwwwwwwwwwl..",
  ".lwwwwwwwwwwwwwwwwwwl.",
  ".lcwwwwwwwwwwwwwwwwwwl",
  "..lwwwwwwwwwwwwwwwwwwl",
  "..lccwwwwwwwwwwwwwwwcl",
  "...llcccccccccccwwwcl.",
  ".....lllllllllllcccl..",
  "................lll...",
]);

const pawReach = sprite([
  "...llll.......................",
  "..lwwwwl......................",
  ".lwwwwwwlll...................",
  "lwwwwwwwwwwlll................",
  "lwwwwwwwwwwwwwllll............",
  "lcwwwwwwwwwwwwwwwwlllllllcc...",
  ".lcwwwwwwwwwwwwwwwwwwwwwwwwc..",
  "..lccccwwwwwwwwwwwwwwwwwwwwwc.",
  "...llllcccwwwwwwwwwwwwwwwwwwwW",
  ".......lllcccwwwwwwwwwwwwwwwwW",
  "..........lllcccwwwwwwwwwwwwcW",
  ".............lllccccccccwwwcc.",
  "................llllllllcccc..",
  "........................lcc...",
]);

const pawChin = sprite([
  "...BBBBBB...",
  "..BwwwwwwB..",
  ".BwwwwwwwwB.",
  ".BwwwwwwwwB.",
  ".BwwwwwwwwB.",
  ".BcwwwwwwcB.",
  "..BcwwwwcB..",
  "..BwwwwwcB..",
  ".kaawwwcB...",
  ".kaabwwcB...",
  "kaaabbwcB...",
  "kaaabbbB....",
  "kaabbbbk....",
  "kaabbbk.....",
  ".kbbbk......",
  "..kkk.......",
]);

/** Both eyes catch the light on the same side. */
const same = (rows) => [sprite(rows), sprite(rows)];

const eyes = {
  open: same([".eee.", "eupwe", "eupue", ".eee."]),
  closed: pair([".....", ".....", "e...e", ".eee."]),
  happy: pair([".....", ".eee.", "e...e", "....."]),
  wide: same([".eee.", "euuwe", "eupue", "euuue", ".eee."]),
  tired: same([".....", "eeeee", "eupue", ".eee."]),
  hurt: pair(["ee...", "..ee.", "ee...", "....."]),
  howl: pair([".....", "e...e", ".eee.", "....."]),
};

export default {
  colors,
  tail: { sprite: tail, x: 37, y: 34, wags: true },
  perch: { sprite: perch, x: 8, y: 62, ground: 63 },
  body: { sprite: body, x: 14, y: 32 },
  head: { sprite: head, x: 16, y: 12 },
  // With a headache it hangs its head, ears down, instead of holding it.
  bowed: { sprite: bowed, x: 10, y: 16, down: 3, face: 1 },
  // Curled up in the snow, with its head on its paws.
  lying: {
    sprite: bowed,
    x: 10,
    y: 16,
    across: -7,
    down: 24,
    face: 1,
    body: { sprite: lying, x: 11, y: 37 },
    neck: [14, 63],
    umbrella: [33, 57], // planted in the snow
    effects: 17, // how much lower they are
  },
  mouth: {
    x: 28,
    y: 31,
    closed: sprite([".eeeeee.", "..ewee..", "...ee...", "...ee...", "e..ee..e", ".ee..ee."]),
    open: sprite([".eeeeee.", "..ewee..", "...ee...", "e..ee..e", ".eettee.", "..ette..", "...TT..."]),
    howl: sprite([".eeeeee.", "..ewee..", "...ee...", "..eeee..", "..eTTe..", "..eTTe..", "...ee..."]),
  },
  blush: { sprite: sprite(["rrr"]), x: [23, 38], y: 33 },
  eyes: { sprites: eyes, x: [23, 36], y: 27 },
  limbs: {
    down: { sprite: pawDown, x: 21, y: 49, over: "body" },
    hold: { sprite: pawHold, x: 15, y: 42, over: "body" },
    grip: { sprite: pawHold, x: 15, y: 42, over: "body" },
    lift: { sprite: pawHold, x: 15, y: 37, over: "head" },
    chin: { sprite: pawChin, x: 16, y: 33, over: "head" },
    waveHigh: { sprite: pawWaveHigh, x: 8, y: 32, over: "body" },
    waveLow: { sprite: pawWaveLow, x: 7, y: 40, over: "body" },
    across: { sprite: pawAcross, x: 19, y: 42, over: "body" },
    reach: { sprite: pawReach, x: 0, y: 40, over: "body" },
    head: { sprite: pawDown, x: 21, y: 49, over: "body" },
  },
  anchors: {
    neck: [21, 37],
    glasses: [23, 26],
    forehead: [24, 10],
    rightHand: [40, 49],
    wrist: [27, 45],
    hat: [32, 19],
    waveHigh: [13, 37],
    waveLow: [11, 45],
  },
};
