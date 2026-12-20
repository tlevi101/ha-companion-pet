import barnOwl from "./barn-owl.js";
import props from "./props.js";
import { flip } from "./sprite.js";

/** Something to draw, in the colors of the props unless it brings its own. */
const at = (art, x, y, colors) => ({ art, x, y, colors });

/**
 * Every animation is a list of frames: how long to hold it and what differs
 * from simply standing there. Frames are only drawn when they change, so long
 * holds cost nothing.
 *
 *   ms            hold time
 *   still         the frame to show when motion is off (default: the first)
 *   x, y          offset of the whole pet
 *   sway          sideways offset of the pet, but not of what it sits on
 *   head          [x, y] offset of the head
 *   eyes, mouth   expression; look [x, y] moves the pupils, face moves it all up or down
 *   left, right   poses of the wings or paws; the right one yields to an umbrella
 *   bow           hang the head, for characters that can
 *   pose          "lying", "crouching", "stretching" or "curled", for characters
 *                 that can; the limbs do not count then
 *   hands         [[x, y], [x, y]] offsets of the left and right limb
 *   hat           something to wear, centered on the head
 *   eyewear       "reading" or "movie"; headset: true
 *   carry         something in the left hand, for the poses that have an anchor;
 *                 carryRight for the right hand
 *   held          things held in front of the body
 *   atMouth       things in front of the mouth, from the middle of it
 *   desk          things on the ground in front of the pet, from its height
 *   ride          what to sit on instead of the perch, false for nothing
 *   back, front   effects behind and in front of the pet
 *   wag           wag the tail, as when the eyes are happy
 *   only          {character: what differs for it}
 *   as            the character to show, whoever plays it
 */
const breathe = (ms, extra = {}) => [
  { ms, ...extra },
  { ms, head: [0, 1], ...extra },
];
const blink = { ms: 140, eyes: "closed" };

const idle = [
  ...breathe(900),
  ...breathe(900),
  blink,
  ...breathe(900),
  { ms: 1100, head: [-1, 0], look: [-1, 0] },
  { ms: 900, head: [-1, 1], look: [-1, 0] },
  blink,
  ...breathe(900),
  { ms: 1100, head: [1, 0], look: [1, 0] },
  { ms: 900, head: [1, 1], look: [1, 0] },
  ...breathe(900),
  blink,
  { ms: 140 },
  blink,
];

const sleep = [
  { ms: 900, head: [0, 1], pose: "lying", eyes: "closed", front: [] },
  { ms: 900, head: [0, 2], pose: "lying", eyes: "closed", front: [at(props.zSmall, 46, 14)] },
  { ms: 900, still: true, head: [0, 2], pose: "lying", eyes: "closed", front: [at(props.zSmall, 47, 13), at(props.zBig, 52, 6)] },
  { ms: 900, head: [0, 1], pose: "lying", eyes: "closed", front: [at(props.zBig, 53, 5)] },
];

const wave = [
  { ms: 220, left: "waveHigh", eyes: "happy", blush: true },
  { ms: 220, left: "waveLow", eyes: "happy", blush: true, head: [1, 0] },
  { ms: 220, left: "waveHigh", eyes: "happy", blush: true },
  { ms: 220, left: "waveLow", eyes: "happy", blush: true, head: [1, 0] },
  { ms: 220, left: "waveHigh", eyes: "open", mouth: "open", blush: true },
  { ms: 220, left: "waveLow", eyes: "open", mouth: "open", blush: true, head: [1, 0] },
];

const happy = [
  { ms: 180, eyes: "happy", blush: true, head: [0, 1], front: [at(props.heartSmall, 11, 16)] },
  { ms: 140, y: -3, eyes: "happy", blush: true, left: "waveLow", right: "waveLow", front: [at(props.heart, 10, 12), at(props.heartSmall, 49, 14)] },
  { ms: 180, still: true, y: -5, eyes: "happy", mouth: "open", blush: true, left: "waveHigh", right: "waveHigh", front: [at(props.heart, 9, 6), at(props.heart, 50, 8)] },
  { ms: 140, y: -3, eyes: "happy", blush: true, left: "waveLow", right: "waveLow", front: [at(props.heartSmall, 10, 3), at(props.heart, 51, 4)] },
  { ms: 260, eyes: "happy", blush: true, head: [0, 1], front: [at(props.heartSmall, 53, 2)] },
];

const icePack = [
  { ms: 800, left: "head", eyes: "tired", worn: "icePack", bow: true, head: [0, 1] },
  { ms: 800, left: "head", eyes: "tired", worn: "icePack", bow: true, head: [0, 2], front: [at(props.sparkle, 46, 8)] },
  { ms: 800, left: "head", eyes: "hurt", worn: "icePack", bow: true, head: [1, 2], front: [at(props.sparkle, 49, 13)] },
  { ms: 800, left: "head", eyes: "hurt", worn: "icePack", bow: true, head: [1, 1], front: [at(props.sparkle, 48, 5)] },
];

const checkWatch = [
  ...[0, 1, 2].map((hand) => ({ ms: 450, left: "across", watch: hand, look: [-1, 1], head: [0, 1] })),
  ...[0, 1, 2, 0, 1, 2].map((hand, i) => ({
    ms: 220,
    left: "across",
    watch: hand,
    watchLift: i % 2,
    eyes: "wide",
    mouth: i % 2 ? "closed" : "open",
  })),
];

const openWindow = (pane, wind) => [
  at(props.windowFrame, 0, 18),
  ...(pane ? [at(props.cloud, 7, 23), at(props.cloud, 5, 34)] : []),
  at(props.windowPane[pane], 3, 21),
  ...(wind === undefined ? [] : [at(props.wind[wind], 8, 27), at(props.wind[(wind + 1) % 3], 10, 20)]),
];
const windowFrames = [
  { ms: 600, x: 8, left: "reach", look: [-1, 0], back: openWindow(0) },
  { ms: 300, x: 8, left: "reach", look: [-1, 0], back: openWindow(1) },
  ...[0, 1, 2, 0, 1, 2, 0, 1, 2].map((wind, i) => ({
    ms: 260,
    still: i === 0,
    x: 8,
    left: "reach",
    eyes: i < 5 ? "happy" : "open",
    look: [i < 5 ? 0 : -1, 0],
    blush: i < 5,
    head: [0, i % 2],
    back: openWindow(2, wind),
  })),
];

const alert = [
  { ms: 120, y: -3, eyes: "wide", mouth: "open", left: "waveLow", right: "waveLow", front: [at(props.alert, 50, 3)] },
  { ms: 350, eyes: "wide", mouth: "open", left: "waveLow", right: "waveLow", front: [at(props.alert, 50, 5)] },
  { ms: 350, eyes: "wide", mouth: "closed", front: [at(props.alert, 50, 5)] },
  { ms: 350, eyes: "wide", mouth: "closed", head: [0, 1] },
];

const love = [
  { ms: 420, beat: 0, front: [] },
  { ms: 160, beat: 1, front: [at(props.heartSmall, 50, 22)] },
  { ms: 160, beat: 0, front: [at(props.heartSmall, 51, 18)] },
  { ms: 300, beat: 1, still: true, front: [at(props.heartSmall, 50, 13), at(props.heartSmall, 11, 20)] },
  { ms: 420, beat: 0, front: [at(props.heartSmall, 51, 8), at(props.heartSmall, 10, 14)] },
  { ms: 160, beat: 1, front: [at(props.heartSmall, 50, 4), at(props.heartSmall, 11, 9)] },
  { ms: 160, beat: 0, front: [at(props.heartSmall, 10, 5)] },
  { ms: 300, beat: 1, front: [] },
].map(({ beat, ...frame }) => ({
  ...frame,
  left: "grip",
  right: "grip",
  eyes: "happy",
  blush: true,
  head: [0, beat],
  held: [beat ? at(props.bigHeart[1], 23, 41) : at(props.bigHeart[0], 24, 42)],
}));

/** Where every piece of confetti starts, and how far it falls in a frame. */
const CONFETTI = [[3, 4], [9, 38], [13, 20], [18, 2], [47, 30], [51, 8], [56, 44], [59, 18], [44, 0], [6, 54]];
const celebrate = Array.from({ length: 8 }, (_, i) => ({
  ms: 200,
  still: i === 2,
  hat: "partyHat",
  left: "grip",
  right: "grip",
  eyes: "happy",
  blush: true,
  mouth: i % 4 < 2 ? "open" : "closed",
  head: [[0, -1, 0, 1][i % 4], i % 2],
  held: [at(props.cake[i % 2], 24, 38)],
  front: CONFETTI.map(([x, y], n) => at(props.confetti[n % 5], x + ((i + n) % 2), (y + i * 7) % 56)),
}));

const bubble = (art) => [at(art, 49, 1), at(props.thoughtTrail[0], 48, 12), at(props.thoughtTrail[1], 45, 16)];
const pondering = { left: "chin", look: [1, -1], head: [1, 0] };
const thinking = [
  { ms: 400, ...pondering, front: [at(props.thoughtTrail[1], 45, 16)] },
  { ms: 350, ...pondering, front: bubble(props.thoughtDots[0]) },
  { ms: 350, ...pondering, front: bubble(props.thoughtDots[1]) },
  { ms: 600, ...pondering, still: true, front: bubble(props.thoughtDots[2]) },
  { ms: 350, ...pondering, front: bubble(props.thoughtDots[0]) },
  { ms: 350, ...pondering, front: bubble(props.thoughtDots[1]) },
  { ms: 600, ...pondering, head: [1, 1], front: bubble(props.thoughtDots[2]) },
  { ms: 140, ...pondering, eyes: "closed", front: bubble(props.thoughtQuestion) },
  { ms: 1000, ...pondering, look: [-1, -1], head: [0, 0], front: bubble(props.thoughtQuestion) },
];

const mug = (steam) => [at(props.steam[steam], 28, 36), at(props.mug, 26, 42)];
const cup = { left: "grip", right: "grip" };
const sip = { left: "lift", right: "lift", lift: 5, eyes: "closed", head: [0, 1], held: [at(props.mug, 26, 39)] };
const coffee = [
  ...[0, 1, 0, 1].map((steam, i) => ({ ms: 450, ...cup, still: i === 1, look: i < 2 ? [0, 1] : [0, 0], held: mug(steam) })),
  { ms: 250, ...sip, lift: 3 },
  { ms: 900, ...sip },
  { ms: 300, ...sip, head: [0, 0] },
  { ms: 700, ...sip },
  ...[0, 1, 0].map((steam) => ({ ms: 450, ...cup, eyes: "happy", blush: true, held: mug(steam) })),
];

const shopping = [0, 1, 0, -1].flatMap((sway, i) => [
  {
    ms: 260,
    still: i === 1,
    sway,
    y: i % 2 ? -1 : 0,
    left: "grip",
    right: "grip",
    eyes: i < 2 ? "happy" : "open",
    blush: true,
    head: [-sway, 0],
    held: [at(props.groceries, 22, 37)],
  },
]);

const trip = { hat: "strawHat", carry: at(props.suitcase, -6, -1), left: "waveLow" };
const travel = [
  { ms: 800, ...trip },
  { ms: 140, ...trip, eyes: "closed" },
  ...[0, 1, 2].flatMap(() => [
    { ms: 240, ...trip, still: true, right: "waveHigh", eyes: "happy", mouth: "open", blush: true },
    { ms: 240, ...trip, right: "waveLow", eyes: "happy", blush: true, head: [0, 1] },
  ]),
  { ms: 700, ...trip, look: [1, 0] },
];

const hot = Array.from({ length: 8 }, (_, i) => ({
  ms: 260,
  still: i === 2,
  left: "waveLow",
  carry: at(props.fan[i % 2], -6, -15),
  back: [at(props.sun[i % 2], 2, 2)],
  eyes: "tired",
  mouth: i % 4 < 3 ? "open" : "closed",
  blush: true,
  head: [0, i % 2],
  front: [at(props.sweat, 45, 13 + ((i * 3) % 12)), at(props.sweat, 49, 10 + ((i * 3 + 6) % 12))],
}));

const FLAKES = [[4, 6], [11, 30], [8, 50], [47, 2], [54, 22], [58, 44], [51, 38]];
const snowfall = (step) => FLAKES.map(([x, y], n) => at(props.snowflake, x + ((step + n) % 2), (y + step * 4) % 56));
const cold = [
  ...Array.from({ length: 12 }, (_, i) => ({
    ms: 130,
    sway: i % 2,
    left: "hold",
    right: "hold",
    eyes: "hurt",
    mouth: i % 2 ? "open" : "closed",
    back: snowfall(Math.floor(i / 4)),
  })),
  { ms: 500, still: true, breath: 0 },
  { ms: 500, breath: 1 },
  { ms: 400 },
].map(({ breath, ...frame }, i) =>
  i < 12
    ? frame
    : {
        ...frame,
        left: "hold",
        right: "hold",
        eyes: "tired",
        mouth: breath === undefined ? "closed" : "open",
        head: [0, 1],
        back: snowfall(i - 9),
        front: breath === undefined ? [] : [at(props.breath[breath], 46 + 3 * breath, 27 - 2 * breath)],
      },
);

const clouds = [at(props.stormCloud, 0, 2), at(props.stormCloud, 42, 0)];
const cower = { left: "head", right: "head", pose: "lying", back: clouds };
const bolts = [at(props.lightning, 4, 11), at(props.lightning, 53, 9)];
const struck = (bolt) => [
  { ms: 160, ...cower, still: !bolt, eyes: "wide", mouth: "open", back: [bolts[bolt], ...clouds] },
  ...[1, 0, 1, 0, 1, 0].map((sway) => ({ ms: 120, ...cower, sway, eyes: "hurt", head: [0, 2] })),
];
const thunderstorm = [
  { ms: 900, ...cower, eyes: "hurt", head: [0, 2] },
  { ms: 700, ...cower, eyes: "open", look: [-1, 0], head: [0, 1] },
  ...struck(0),
  { ms: 900, ...cower, eyes: "hurt", head: [0, 2] },
  { ms: 700, ...cower, eyes: "open", look: [1, 0], head: [0, 1] },
  ...struck(1),
];

const night = (star) => [
  at(props.moon, 40, 0),
  at(star ? props.star : props.sparkle, 5, 6),
  at(star ? props.sparkle : props.star, 12, 19),
];
const howling = { eyes: "howl", mouth: "howl", head: [0, -1], face: -2 };
const fullMoon = [
  { ms: 1200, look: [1, -1], back: night(0) },
  { ms: 140, eyes: "closed", back: night(0) },
  { ms: 800, look: [1, -1], back: night(1) },
  { ms: 300, ...howling, back: night(1) },
  { ms: 300, ...howling, back: [...night(1), at(flip(props.howl[0]), 13, 23)] },
  { ms: 600, ...howling, still: true, back: [...night(0), at(flip(props.howl[1]), 8, 22), at(flip(props.howl[0]), 14, 23)] },
  { ms: 300, ...howling, back: [...night(0), at(flip(props.howl[0]), 13, 23)] },
  { ms: 600, ...howling, back: [...night(1), at(flip(props.howl[1]), 8, 22), at(flip(props.howl[0]), 14, 23)] },
  { ms: 300, ...howling, back: night(1) },
];

// There and back again.
const LAP = [0, 2, 4, 5, 5, 4, 2, 0, -2, -4, -5, -5, -4, -2];
const vacuumRide = LAP.map((x, i) => {
  const right = LAP[(i + 1) % LAP.length] >= x;
  return {
    ms: 180,
    still: i === 0,
    x,
    ride: props.vacuum[Math.floor(i / 3) % 2],
    eyes: i % 7 < 5 ? "happy" : "open",
    look: [right ? 1 : -1, 0],
    blush: true,
    mouth: i % 7 < 3 ? "open" : "closed",
    left: "waveLow",
    right: "waveLow",
    head: [right ? -1 : 1, i % 2],
    back: [at(props.dust[i % 2], right ? 0 : 57, 61 - 3 * (i % 2)), at(props.dust[0], right ? 7 : 53, 57 + 4 * (i % 2))],
  };
});

const lowBattery = [
  { ms: 700, eyes: "tired", bar: 0 },
  { ms: 700, eyes: "tired", bar: 1, head: [0, 1] },
  { ms: 700, eyes: "tired", bar: 0, head: [0, 2] },
  { ms: 700, eyes: "closed", bar: 1, head: [0, 3] },
  { ms: 700, eyes: "closed", bar: 0, still: true, pose: "lying", head: [0, 2] },
  { ms: 700, eyes: "closed", bar: 1, pose: "lying", head: [0, 3] },
  { ms: 700, eyes: "closed", bar: 0, pose: "lying", head: [0, 3] },
  { ms: 700, eyes: "closed", bar: 1, pose: "lying", head: [0, 2] },
  { ms: 250, eyes: "open", bar: 0, head: [0, 0] },
].map(({ bar, ...frame }) => ({ ...frame, bow: true, front: [at(props.battery[bar], 46, 2)] }));

const worker = { hat: "hardHat", carry: at(props.wrench, -4, -13) };
const repair = Array.from({ length: 8 }, (_, i) => ({
  ms: 300,
  still: i === 0,
  ...worker,
  left: i % 2 ? "waveLow" : "waveHigh",
  eyes: i < 6 ? "open" : "happy",
  look: i < 4 ? [1, -1] : [0, 0],
  blush: i >= 6,
  head: [i % 2, 0],
  front: [at(props.gear[i % 2], 48, 1)],
}));

// What it does all day. Nothing in the house has to happen for these.

const reading = { left: "grip", right: "grip", eyewear: "reading", head: [0, 1] };
const book = at(props.book, 18, 43);
const pageAt = (art, x) => ({ ms: 160, ...reading, look: [1, 1], held: [at(art, x, 38), book] });
const read = [
  { ms: 1200, ...reading, still: true, look: [-1, 1], held: [book] },
  { ms: 1200, ...reading, look: [0, 1], held: [book] },
  { ms: 1200, ...reading, look: [1, 1], held: [book] },
  pageAt(props.page[0], 35),
  pageAt(props.page[1], 31),
  pageAt(flip(props.page[0]), 22),
  { ms: 1200, ...reading, look: [-1, 1], held: [book] },
  { ms: 140, ...reading, eyes: "closed", held: [book] },
  { ms: 1200, ...reading, look: [1, 1], held: [book] },
  { ms: 1000, ...reading, eyes: "happy", blush: true, held: [book] },
];

/** Soap bubbles on their way up. */
const bubbles = (step) =>
  [[49, 26], [54, 12], [46, 2], [8, 20], [4, 4]].map(([x, y], n) =>
    at(props.soapBubble[n % 2], x + ((step + n) % 2), 2 + ((((y - step * 3) % 30) + 30) % 30)),
  );
const brushTeeth = [
  ...[0, 2, 3, 1, 0, 2, 3, 1, 0, 2, 3, 1].map((x, i) => ({
    ms: 170,
    still: i === 8,
    left: "brush",
    hands: [[x - 1, 0]],
    eyes: i < 6 ? "open" : "happy",
    blush: true,
    atMouth: [at(props.foam[i < 4 ? 0 : 1], i < 4 ? -2 : -3, 6), at(props.toothbrush, x - 14, 1)],
    front: i < 4 ? [] : bubbles(i),
  })),
  { ms: 300, eyes: "happy", blush: true, mouth: "open" },
  { ms: 800, eyes: "happy", blush: true, mouth: "open", atMouth: [at(props.sparkle, 2, 1)] },
];

const stiff = { pose: "stretching", left: "up", right: "up", eyes: "closed", mouth: "howl", blush: true };
/** The owl raises its wings in steps, the husky gets up. */
const lean = { husky: { left: "down", right: "down", bow: true, head: [0, 2] } };
const crouch = { husky: { pose: "crouching" } };
const stretch = [
  { ms: 600, eyes: "tired", head: [0, 1] },
  { ms: 220, eyes: "tired", left: "waveLow", right: "waveLow", only: lean },
  { ms: 220, eyes: "closed", left: "waveHigh", right: "waveHigh", only: crouch },
  { ms: 700, ...stiff },
  { ms: 130, ...stiff, still: true, head: [0, 1], sway: -1 },
  { ms: 130, ...stiff, head: [0, 1] },
  { ms: 130, ...stiff, head: [0, 1], sway: -1 },
  { ms: 1450, ...stiff, head: [0, 1] },
  { ms: 220, eyes: "closed", left: "waveHigh", right: "waveHigh", only: crouch },
  { ms: 220, eyes: "happy", left: "waveLow", right: "waveLow", blush: true, only: lean },
  { ms: 900, eyes: "happy", blush: true },
];

const deskWork = { left: "grip", right: "grip", desk: [at(props.laptop, 18, -13)] };
const calling = (i, frame) => ({ ...deskWork, headset: true, front: [at(props.call, 49, 1 + (i % 2))], ...frame });
const phoneSupport = [
  ...[0, 1, 2, 3, 4, 5].map((i) =>
    calling(i, { ms: 220, still: i === 0, left: i % 4 < 2 ? "waveLow" : "waveHigh", mouth: i % 2 ? "closed" : "open" }),
  ),
  ...[0, 1, 2].map((i) => calling(0, { ms: 450, look: [0, 1], head: [0, i % 2] })),
  ...[0, 1, 2, 3, 4, 5].map((i) =>
    calling(0, { ms: 180, look: [0, 1], head: [0, 1], hands: [[0, i % 2], [0, (i + 1) % 2]] }),
  ),
  calling(0, { ms: 900, eyes: "happy", blush: true, mouth: "open" }),
];

const typing = (screen, count, frame = {}) =>
  Array.from({ length: count }, (_, i) => ({
    ms: 180,
    ...deskWork,
    eyewear: "reading",
    look: [0, 1],
    head: [0, 1],
    hands: [[0, i % 2], [0, (i + 1) % 2]],
    front: [at(props.code[screen], 48, 1)],
    ...frame,
  }));
const coding = [
  ...typing(0, 4),
  ...typing(1, 5),
  ...typing(2, 1, { ms: 900, still: true, look: [1, -1], head: [0, 0] }),
  ...typing(2, 1, { ms: 140, eyes: "closed" }),
  ...typing(2, 4),
  ...typing(3, 1, { ms: 1000, eyes: "happy", blush: true, mouth: "open", hands: undefined }),
];

const sweating = (step) => [at(props.sweat, 47, 11 + step * 3), at(props.sweat, 51, 8 + step * 4)];
/** From the waist to the chest, by so many pixels. */
const lifting = (ms, up, frame = {}) => ({
  ms,
  left: "grip",
  right: "grip",
  hands: [[0, 4 - up], [0, 4 - up]],
  hat: "headband",
  blush: true,
  held: [at(props.barbell, 2, 43 - up)],
  only: { husky: { held: [at(props.barbell, 2, 45 - up)] } },
  ...frame,
});
const exercise = [0, 1, 2].flatMap((step) => [
  lifting(600, 0, { look: [0, 1], head: [0, 1] }),
  lifting(200, 4, { eyes: "hurt", mouth: "open", front: sweating(step) }),
  lifting(200, 8, { eyes: "hurt", mouth: "open", front: sweating(step) }),
  lifting(700, 11, { still: step === 1, eyes: "hurt", front: sweating(step + 1) }),
  lifting(200, 5, { front: sweating(step + 1) }),
]);

/** The owl does its crown, the husky the fur beside its face. */
const groom = Array.from({ length: 10 }, (_, i) => {
  const stroke = [0, 2, 4, 6, 3][i % 5];
  return {
    ms: 220,
    still: i === 7,
    left: "head",
    right: "waveHigh",
    hands: [[stroke - 5, 0]],
    carry: at(props.combFlat, 0, -4),
    back: [at(props.sparkle, 4, 12), at(props.sparkle, 42, 4), at(props.sparkle, 8, 20)].filter((_, n) => (i + n) % 3),
    carryRight: at(props.mirror, -7, -16),
    eyes: i < 5 ? "open" : "happy",
    look: [1, 0],
    blush: true,
    only: {
      husky: {
        left: "brush",
        hands: [[0, stroke - 6]],
        carry: at(props.comb, 1, -12),
      },
    },
  };
});

const bowl = at(props.bowl, 13, -3);
/** The owl picks at a muffin, the husky has its bowl. */
const bite = (muffin) => [
  { ms: 500, left: "grip", right: "grip", look: [0, 1], held: [at(props.muffin[muffin], 25, 40)], down: false },
  { ms: 300, left: "lift", right: "lift", lift: 5, eyes: "happy", mouth: "open", held: [at(props.muffin[muffin], 25, 34)], down: true, still: !muffin },
  ...[0, 1, 0, 1].map((open) => ({
    ms: 200,
    left: "grip",
    right: "grip",
    eyes: "happy",
    mouth: open ? "open" : "closed",
    held: [at(props.muffin[muffin + 1], 25, 40), at(props.crumbs, 29, 35 + open)],
    down: !open,
  })),
];
const eat = [...bite(0), ...bite(1)].map(({ down, ...frame }) => ({
  ...frame,
  blush: true,
  only: { husky: { pose: "lying", held: undefined, head: [0, down ? 0 : -5], desk: [bowl], wag: true } },
}));

/** The owl throws a paper plane, the husky heads a ball. */
const play = [
  [500, { left: "waveHigh", carry: at(props.paperPlane, -10, -12), look: [-1, -1] }, 10],
  [160, { left: "waveLow", look: [-1, -1], back: [at(props.paperPlane, 12, 5)] }, 17],
  [160, { left: "waveLow", look: [0, -1], back: [at(props.paperPlane, 24, 2)] }, 25],
  [160, { look: [1, -1], back: [at(props.paperPlane, 36, 2)] }, 15],
  [160, { look: [1, -1], back: [at(props.paperPlane, 46, 5)] }, 7],
  [160, { look: [1, 0], back: [at(props.paperPlane, 56, 12)] }, 3],
  [300, { left: "waveLow", right: "waveLow", eyes: "happy" }, 2],
  [200, { left: "waveHigh", right: "waveHigh", eyes: "happy", y: -2 }, 8],
  [200, { left: "waveLow", right: "waveLow", eyes: "happy" }, 17],
  [160, { eyes: "happy" }, 25],
  [160, {}, 16],
].map(([ms, frame, y], i) => ({
  ms,
  still: !i,
  blush: true,
  mouth: i % 3 < 2 ? "open" : "closed",
  ...frame,
  only: {
    husky: {
      pose: "stretching",
      wag: true,
      y: 0,
      carry: undefined,
      eyes: y === 25 ? "happy" : "open",
      look: [-1, -1],
      head: [0, y === 25 ? 1 : 0],
      back: [at(i % 2 ? flip(props.ball) : props.ball, 12, y)],
    },
  },
}));

const music = Array.from({ length: 8 }, (_, i) => ({
  ms: 260,
  still: i === 2,
  left: "fret",
  right: "grip",
  hands: [[0, 0], [0, [0, 2, 0, -1][i % 4]]],
  eyes: i < 4 ? "closed" : "happy",
  mouth: i % 4 < 2 ? "open" : "closed",
  blush: true,
  wag: true,
  head: [[-1, 0, 1, 0][i % 4], i % 2],
  held: [at(props.guitar, 2, 35)],
  front: [
    at(props.note[0], 50 + (i % 2), 2 + ((20 - i * 3 + 24) % 24)),
    at(props.note[1], 56 - (i % 2), 2 + ((8 - i * 3 + 24) % 24)),
    at(props.note[1], 8 + (i % 2), 2 + ((14 - i * 3 + 24) % 24)),
  ],
}));

const movie = [
  { ms: 700 },
  { ms: 160, mouth: "open", kernel: [-3, 13] },
  { ms: 160, mouth: "open", kernel: [-2, 8], still: true },
  { ms: 160, mouth: "open", kernel: [-1, 3] },
  { ms: 200, head: [0, 1] },
  { ms: 200 },
  { ms: 200, head: [0, 1] },
  { ms: 900 },
  { ms: 130, mouth: "open", y: -2 },
  { ms: 600, mouth: "open" },
  { ms: 130, mouth: "open", sway: 1 },
  { ms: 130, mouth: "open" },
  { ms: 130, mouth: "open", sway: 1 },
].map(({ kernel, ...frame }, i) => ({
  ...frame,
  left: "grip",
  right: "grip",
  eyewear: "movie",
  held: [at(props.popcorn, 23, 40)],
  atMouth: kernel && [at(props.kernel, ...kernel)],
  front: [at(props.film[i % 2], 48, 1)],
}));

const playing = (i, front, frame = {}) => ({
  ms: 160,
  left: "grip",
  right: "grip",
  eyes: "wide",
  look: [i % 4 < 2 ? 0 : 1, 0],
  mouth: "open",
  hands: [[0, i % 2], [0, (i + 1) % 2]],
  held: [at(props.controller, 20, 41 + (i % 2))],
  front,
  ...frame,
});
const enemy = [44, 46, 48, 50, 50, 48, 46, 46];
const videoGame = [
  ...enemy.map((x, i) =>
    playing(i, [at(props.invader, x, 2), at(props.shot, 51, 24 - ((i * 4) % 16))], { still: i === 3 }),
  ),
  playing(0, [at(props.hit, 47, 2)], { ms: 250, y: -2 }),
  playing(1, [at(props.hit, 47, 2)], { ms: 250 }),
  playing(0, [], { ms: 900, eyes: "happy", blush: true, hands: undefined }),
];

const bath = Array.from({ length: 8 }, (_, i) => ({
  ms: 300,
  still: i === 1,
  left: "grip",
  right: "grip",
  ride: false,
  hat: "foamHat",
  eyes: i < 5 ? "happy" : "closed",
  mouth: i === 2 || i === 3 ? "open" : "closed",
  blush: true,
  head: [[0, 1, 0, -1][i % 4], i % 2],
  desk: [at(props.tub, 4, -14), at(props.foamBath, 5, -20 + (i % 2)), at(props.duck, 46, -24 + (i % 2))],
  front: bubbles(i),
}));

const bedtime = [
  { ms: 450, eyes: "tired" },
  { ms: 450, eyes: "tired", head: [0, 1] },
  { ms: 450, eyes: "closed", mouth: "howl", still: true },
  { ms: 450, eyes: "closed", mouth: "howl", head: [0, -1] },
  { ms: 450, eyes: "closed", mouth: "howl", head: [0, -1] },
  { ms: 450, eyes: "tired" },
  { ms: 450, eyes: "closed", head: [0, 1] },
  { ms: 450, eyes: "closed", head: [0, 2] },
  { ms: 450, eyes: "closed", head: [0, 3] },
].map((frame, i) => ({ ...frame, left: "waveLow", hat: "nightcap", carry: at(props.candle[i % 2], -6, -13) }));

/** Hearts floating up at the given sides. */
const rising = (step, ...places) =>
  places.map(([x, y], n) => at(n % 2 ? props.heart : props.heartSmall, x + ((step + n) % 2), 1 + ((((y - step * 3) % 24) + 24) % 24)));
const smallOwl = (x, y) => at(barnOwl.small, x, y, barnOwl.colors);
/** Both pets, whoever of them plays it. */
const cuddle = Array.from({ length: 8 }, (_, i) => ({
  ms: 400,
  still: i === 1,
  as: "husky",
  left: "hug",
  right: "hug",
  eyes: i < 5 ? "closed" : "happy",
  blush: true,
  wag: true,
  head: [0, i % 4 < 2 ? 0 : 1],
  held: [smallOwl(22, i % 4 < 2 ? 39 : 40)],
  front: rising(i, [50, 14], [54, 4], [8, 10], [5, 20]),
}));
const cuddleSleep = Array.from({ length: 8 }, (_, i) => ({
  ms: 700,
  still: i === 3,
  as: "husky",
  pose: "curled",
  eyes: "closed",
  blush: true,
  head: [0, i % 4 < 2 ? 0 : 1],
  held: [smallOwl(34, i % 4 < 1 || i % 4 > 2 ? 35 : 36)],
  front: [
    ...[[], [at(props.zSmall, 8, 26)], [at(props.zSmall, 7, 24), at(props.zBig, 2, 16)], [at(props.zBig, 2, 13)]][i % 4],
    ...(i > 1 && i < 7 ? [at(props.heart, 40 + (i % 2), 22 - i * 3)] : []),
  ],
}));

export const ANIMATIONS = {
  idle,
  sleep,
  wave,
  happy,
  love,
  celebrate,
  thinking,
  coffee,
  check_watch: checkWatch,
  shopping,
  travel,
  hot,
  cold,
  thunderstorm,
  full_moon: fullMoon,
  open_window: windowFrames,
  ice_pack: icePack,
  vacuum: vacuumRide,
  low_battery: lowBattery,
  repair,
  alert,
  stretch,
  exercise,
  brush_teeth: brushTeeth,
  groom,
  eat,
  phone_support: phoneSupport,
  coding,
  play,
  music,
  video_game: videoGame,
  movie,
  read,
  bath,
  bedtime,
  cuddle,
  cuddle_sleep: cuddleSleep,
};

/** The frame that shows what an animation is about when nothing moves. */
export const stillFrame = (frames) => frames.find((frame) => frame.still) ?? frames[0];
