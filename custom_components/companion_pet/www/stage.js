import barnOwl from "./barn-owl.js";
import husky from "./husky.js";
import props, { colors as propColors } from "./props.js";
import { flip, paint, sprite } from "./sprite.js";

export const WIDTH = 64;
export const HEIGHT = 70;

export const CHARACTERS = { barn_owl: barnOwl, husky };

const at = (art, x, y) => ({ art, x, y });

/** Limbs are drawn for the viewer's left side. */
const mirror = ({ sprite: art, x, ...rest }) => ({ ...rest, sprite: flip(art), x: WIDTH - x - art.w });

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
 *   lie           lie down, for characters that can; the limbs do not count then
 *   hat           something to wear, centered on the head
 *   carry         something in the left hand, for the poses that have an anchor
 *   held          things held in front of the body
 *   ride          what to sit on instead of the perch
 *   back, front   effects behind and in front of the pet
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
  { ms: 900, head: [0, 1], lie: true, eyes: "closed", front: [] },
  { ms: 900, head: [0, 2], lie: true, eyes: "closed", front: [at(props.zSmall, 46, 14)] },
  { ms: 900, still: true, head: [0, 2], lie: true, eyes: "closed", front: [at(props.zSmall, 47, 13), at(props.zBig, 52, 6)] },
  { ms: 900, head: [0, 1], lie: true, eyes: "closed", front: [at(props.zBig, 53, 5)] },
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
const cower = { left: "head", right: "head", lie: true, back: clouds };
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
  { ms: 700, eyes: "closed", bar: 0, still: true, lie: true, head: [0, 2] },
  { ms: 700, eyes: "closed", bar: 1, lie: true, head: [0, 3] },
  { ms: 700, eyes: "closed", bar: 0, lie: true, head: [0, 3] },
  { ms: 700, eyes: "closed", bar: 1, lie: true, head: [0, 2] },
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
};

/** The frame that shows what an animation is about when nothing moves. */
export const stillFrame = (frames) => frames.find((frame) => frame.still) ?? frames[0];

/** Where it rains: [x, the y it starts from], with a second drop further down. */
const RAIN = [
  [1, 0], [4, 41], [7, 18], [10, 62], [13, 30], [16, 8], [20, 50], [25, 24], [31, 66],
  [37, 12], [42, 44], [47, 70], [51, 20], [54, 55], [57, 5], [60, 36], [62, 64],
];
const RAIN_SPEED = 6;
const RAIN_LOOP = 84;

/**
 * Paint one frame.
 *
 * @param {Uint8ClampedArray} buffer RGBA, WIDTH * HEIGHT * 4
 * @param {object} scene {character, frame, accessories: Set, talking, tick, rain}
 *   rain counts up while it rains, which is whenever the umbrella is out
 */
export const compose = (buffer, { character, frame, accessories, talking, tick = 0, rain = 0 }) => {
  const pet = CHARACTERS[character] ?? barnOwl;
  const umbrella = accessories.has("umbrella");
  // Make room for the umbrella, which sticks out on the right.
  const px = umbrella ? Math.min((frame.x ?? 0) - 3, 2) : (frame.x ?? 0);
  const ox = px + (frame.sway ?? 0);
  // What it rides has wheels on the floor, whatever the height of the perch.
  const oy = (frame.y ?? 0) + (frame.ride ? HEIGHT - 10 - pet.perch.ground : 0);
  const lying = frame.lie ? pet.lying : undefined;
  const bowed = lying ?? (frame.bow ? pet.bowed : undefined);
  const hx = ox + (frame.head?.[0] ?? 0) + (bowed?.across ?? 0);
  const hy = oy + (frame.head?.[1] ?? 0) + (bowed?.down ?? 0);
  const fy = hy + (bowed?.face ?? 0) + (frame.face ?? 0);

  buffer.fill(0);
  const draw = (art, x, y, colors = pet.colors) => paint(buffer, WIDTH, HEIGHT, colors, art, x, y);
  const prop = (art, x, y) => draw(art, x, y, propColors);
  const part = ({ sprite: art, x, y }) => draw(art, x + ox, y + oy);

  const splashes = [];
  const seat = frame.ride
    ? { sprite: frame.ride, x: (WIDTH - frame.ride.w) / 2, y: HEIGHT - frame.ride.h, ground: HEIGHT - 10 }
    : pet.perch;
  const left = pet.limbs[frame.left ?? "down"];
  const right = mirror(pet.limbs[umbrella && frame.right !== "grip" ? "hold" : (frame.right ?? "down")]);

  // The umbrella stays up when the pet jumps, and keeps the rain off it.
  const pole = lying?.umbrella ?? pet.anchors.rightHand;
  const canopy = {
    x: pole[0] + ox + 1 - props.umbrella.w / 2,
    y: Math.max(0, (lying?.body ?? pet.head).y + oy - props.umbrella.h - 1),
  };
  if (umbrella) {
    for (const [x, start] of RAIN.flatMap(([x, y]) => [[x, y], [x, y + 37]])) {
      const y = ((start + rain * RAIN_SPEED) % RAIN_LOOP) - props.raindrop.h;
      const sheltered = x >= canopy.x && x < canopy.x + props.umbrella.w && y + props.raindrop.h > canopy.y;
      const onPerch = x > seat.x + px && x < seat.x + px + seat.sprite.w - 2;
      if (sheltered) continue;
      // What lands where the pet sits splashes.
      if (!onPerch || y < seat.ground) prop(props.raindrop, x, y);
      else if (y < seat.ground + RAIN_SPEED && !lying) splashes.push(x);
    }
  }

  for (const { art, x, y } of frame.back ?? []) prop(art, x, y);

  const { glasses, forehead, wrist, hat } = pet.anchors;
  const neck = lying?.neck ?? pet.anchors.neck;
  const holding = left.over ?? "body"; // what is held goes right under the hands
  const limbs = (over) => {
    if (over === holding) for (const { art, x, y } of frame.held ?? []) prop(art, x + ox, y + oy - (frame.lift ?? 0));
    for (const limb of [left, right]) if (limb.over === over) part(limb);
  };

  const openUmbrella = () => {
    // The pole goes through the hand and behind the head.
    const [x, y] = [pole[0] + ox, pole[1] + oy];
    prop(sprite(Array(y + 4 - canopy.y - 9).fill("kN")), x, canopy.y + 9);
    if (!lying) prop(props.umbrellaHook, x - 4, y + 4);
  };

  const wag = pet.tail.wags && frame.eyes === "happy" ? 2 * (tick % 2) : 0;
  if (!lying && !(frame.ride && pet.tail.hangs)) part({ ...pet.tail, x: pet.tail.x + wag });
  paint(buffer, WIDTH, HEIGHT, frame.ride ? propColors : pet.colors, seat.sprite, seat.x + px, seat.y);
  if (frame.carry) {
    const [x, y] = pet.anchors[frame.left];
    prop(frame.carry.art, x + frame.carry.x + ox, y + frame.carry.y + oy);
  }
  if (lying) {
    if (umbrella) openUmbrella();
    part(lying.body);
  } else {
    limbs(undefined);
    part(pet.body);
    if (umbrella) openUmbrella();
    limbs("body");
  }

  const head = bowed ?? pet.head;
  draw(head.sprite, head.x + hx, head.y + hy);
  if (accessories.has("scarf")) {
    const sy = neck[1] + (bowed && !lying ? fy : oy); // pushed down by the chin
    if (!lying) prop(props.scarfTail[tick % 2], neck[0] + 14 + ox, sy + 4);
    prop(props.scarf, neck[0] + ox, sy);
  }

  const [leftEye, rightEye] = pet.eyes.sprites[frame.eyes ?? "open"];
  const [lookX, lookY] = frame.look ?? [0, 0];
  // Not behind the glasses, where a sideways look would stick out.
  if (!accessories.has("sunglasses")) {
    draw(leftEye, pet.eyes.x[0] + hx + lookX, pet.eyes.y + fy + lookY);
    draw(rightEye, pet.eyes.x[1] + hx + lookX, pet.eyes.y + fy + lookY);
  }
  if (frame.blush) {
    for (const x of pet.blush.x) draw(pet.blush.sprite, x + hx, pet.blush.y + fy);
  }
  const mouth = talking === undefined ? (frame.mouth ?? "closed") : talking ? "open" : "closed";
  draw(pet.mouth[mouth], pet.mouth.x + hx, pet.mouth.y + fy);
  if (accessories.has("sunglasses")) prop(props.sunglasses, glasses[0] + hx, glasses[1] + fy);

  if (frame.hat) {
    const art = props[frame.hat];
    prop(art, hat[0] - Math.ceil(art.w / 2) + hx, hat[1] - art.h + hy);
  }
  if (frame.worn) prop(props[frame.worn], forehead[0] + hx, forehead[1] + hy);
  if (!lying) limbs("head");
  if (frame.watch !== undefined) prop(props.watch[frame.watch], wrist[0] + ox, wrist[1] + oy - (frame.watchLift ?? 0));

  if (umbrella) {
    prop(props.umbrella, canopy.x, canopy.y);
    for (const at of splashes) prop(props.splash, at - 1, seat.ground - 3);
  }
  // Effects float up on the right, where the umbrella would cover them.
  for (const { art, x, y } of frame.front ?? []) {
    prop(art, umbrella ? WIDTH - x - art.w : x + ox, y + (lying?.effects ?? 0));
  }
};
