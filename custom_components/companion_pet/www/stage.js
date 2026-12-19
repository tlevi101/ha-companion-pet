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
 *   head          [x, y] offset of the head
 *   eyes, mouth   expression; look [x, y] moves the pupils
 *   left, right   poses of the wings or paws; the right one yields to an umbrella
 *   bow           hang the head, for characters that can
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
  { ms: 900, head: [0, 1], eyes: "closed", front: [] },
  { ms: 900, head: [0, 2], eyes: "closed", front: [at(props.zSmall, 46, 14)] },
  { ms: 900, still: true, head: [0, 2], eyes: "closed", front: [at(props.zSmall, 47, 13), at(props.zBig, 52, 6)] },
  { ms: 900, head: [0, 1], eyes: "closed", front: [at(props.zBig, 53, 5)] },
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

export const ANIMATIONS = {
  idle,
  sleep,
  wave,
  happy,
  ice_pack: icePack,
  check_watch: checkWatch,
  open_window: windowFrames,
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
  const ox = (frame.x ?? 0) - (umbrella ? (frame.x ? 6 : 3) : 0);
  const oy = frame.y ?? 0;
  const hx = ox + (frame.head?.[0] ?? 0);
  const bowed = frame.bow ? pet.bowed : undefined;
  const hy = oy + (frame.head?.[1] ?? 0) + (bowed?.down ?? 0);
  const fy = hy + (bowed?.face ?? 0); // the face sinks a little further

  buffer.fill(0);
  const draw = (art, x, y, colors = pet.colors) => paint(buffer, WIDTH, HEIGHT, colors, art, x, y);
  const prop = (art, x, y) => draw(art, x, y, propColors);
  const part = ({ sprite: art, x, y }) => draw(art, x + ox, y + oy);

  const splashes = [];
  const left = pet.limbs[frame.left ?? "down"];
  const right = mirror(pet.limbs[umbrella ? "hold" : (frame.right ?? "down")]);

  // The umbrella stays up when the pet jumps, and keeps the rain off it.
  const canopy = {
    x: pet.anchors.rightHand[0] + ox + 1 - props.umbrella.w / 2,
    y: Math.max(0, pet.head.y + oy - props.umbrella.h - 1),
  };
  if (umbrella) {
    const { ground } = pet.perch;
    for (const [x, start] of RAIN.flatMap(([x, y]) => [[x, y], [x, y + 37]])) {
      const y = ((start + rain * RAIN_SPEED) % RAIN_LOOP) - props.raindrop.h;
      const sheltered = x >= canopy.x && x < canopy.x + props.umbrella.w;
      const onPerch = x > pet.perch.x + ox && x < pet.perch.x + ox + pet.perch.sprite.w - 2;
      if (sheltered) continue;
      // What lands where the pet sits splashes.
      if (!onPerch || y < ground) prop(props.raindrop, x, y);
      else if (y < ground + RAIN_SPEED) splashes.push(x);
    }
  }

  for (const { art, x, y } of frame.back ?? []) prop(art, x, y);

  const { neck, glasses, forehead, rightHand, wrist } = pet.anchors;
  const limbs = (over) => [left, right].filter((limb) => limb.over === over).forEach(part);

  const wag = pet.tail.wags && frame.eyes === "happy" ? 2 * (tick % 2) : 0;
  part({ ...pet.tail, x: pet.tail.x + wag });
  draw(pet.perch.sprite, pet.perch.x + ox, pet.perch.y);
  limbs(undefined);
  part(pet.body);
  if (umbrella) {
    // The pole goes through the hand and behind the head.
    const [x, y] = [rightHand[0] + ox, rightHand[1] + oy];
    prop(sprite(Array(y + 4 - canopy.y - 9).fill("kN")), x, canopy.y + 9);
    prop(props.umbrellaHook, x - 4, y + 4);
  }
  limbs("body");

  const head = bowed ?? pet.head;
  draw(head.sprite, head.x + hx, head.y + hy);
  if (accessories.has("scarf")) {
    const sy = neck[1] + (bowed ? fy : oy); // pushed down by the chin
    prop(props.scarfTail[tick % 2], neck[0] + 14 + ox, sy + 4);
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
  const speaking = talking === undefined ? frame.mouth === "open" : talking;
  draw(speaking ? pet.mouth.open : pet.mouth.closed, pet.mouth.x + hx, pet.mouth.y + fy);
  if (accessories.has("sunglasses")) prop(props.sunglasses, glasses[0] + hx, glasses[1] + fy);

  if (frame.worn) prop(props[frame.worn], forehead[0] + hx, forehead[1] + hy);
  limbs("head");
  if (frame.watch !== undefined) prop(props.watch[frame.watch], wrist[0] + ox, wrist[1] + oy - (frame.watchLift ?? 0));

  if (umbrella) {
    prop(props.umbrella, canopy.x, canopy.y);
    for (const at of splashes) prop(props.splash, at - 1, pet.perch.ground - 3);
  }
  // Effects float up on the right, where the umbrella would cover them.
  for (const { art, x, y } of frame.front ?? []) {
    prop(art, umbrella ? WIDTH - x - art.w : x + ox, y);
  }
};
