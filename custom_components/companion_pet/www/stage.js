import barnOwl from "./barn-owl.js";
import props, { colors as propColors } from "./props.js";
import { flip, paint } from "./sprite.js";

export const WIDTH = 56;
export const HEIGHT = 48;

export const CHARACTERS = { barn_owl: barnOwl };

const at = (art, x, y) => ({ art, x, y });

/**
 * Every animation is a list of frames: how long to hold it and what differs
 * from simply standing there. Frames are only drawn when they change, so long
 * holds cost nothing.
 *
 *   ms            hold time
 *   still         the frame to show when motion is off (default: the first)
 *   x, y          offset of the whole pet
 *   head          [x, y] offset of the head
 *   eyes, beak    expression; look [x, y] moves the pupils
 *   left, right   wing poses; the right wing yields to an umbrella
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
  { ms: 900, head: [0, 2], eyes: "closed", front: [at(props.zSmall, 43, 14)] },
  { ms: 900, still: true, head: [0, 2], eyes: "closed", front: [at(props.zSmall, 44, 13), at(props.zBig, 48, 6)] },
  { ms: 900, head: [0, 1], eyes: "closed", front: [at(props.zBig, 49, 5)] },
];

const wave = [
  { ms: 220, left: "waveHigh", eyes: "happy", blush: true },
  { ms: 220, left: "waveLow", eyes: "happy", blush: true, head: [1, 0] },
  { ms: 220, left: "waveHigh", eyes: "happy", blush: true },
  { ms: 220, left: "waveLow", eyes: "happy", blush: true, head: [1, 0] },
  { ms: 220, left: "waveHigh", eyes: "open", beak: "open", blush: true },
  { ms: 220, left: "waveLow", eyes: "open", beak: "open", blush: true, head: [1, 0] },
];

const happy = [
  { ms: 180, eyes: "happy", blush: true, head: [0, 1], front: [at(props.heartSmall, 8, 20)] },
  { ms: 140, y: -3, eyes: "happy", blush: true, left: "waveLow", right: "waveLow", front: [at(props.heart, 6, 15), at(props.heartSmall, 47, 19)] },
  { ms: 180, still: true, y: -5, eyes: "happy", beak: "open", blush: true, left: "waveHigh", right: "waveHigh", front: [at(props.heart, 5, 10), at(props.heart, 46, 13)] },
  { ms: 140, y: -3, eyes: "happy", blush: true, left: "waveLow", right: "waveLow", front: [at(props.heartSmall, 6, 7), at(props.heart, 47, 9)] },
  { ms: 260, eyes: "happy", blush: true, head: [0, 1], front: [at(props.heartSmall, 49, 5)] },
];

const icePack = [
  { ms: 800, left: "head", eyes: "tired", worn: "icePack", head: [0, 1] },
  { ms: 800, left: "head", eyes: "tired", worn: "icePack", head: [0, 2], front: [at(props.sparkle, 42, 8)] },
  { ms: 800, left: "head", eyes: "hurt", worn: "icePack", head: [-1, 2], front: [at(props.sparkle, 45, 13)] },
  { ms: 800, left: "head", eyes: "hurt", worn: "icePack", head: [-1, 1], front: [at(props.sparkle, 12, 12)] },
];

const checkWatch = [
  ...[0, 1, 2].map((hand) => ({ ms: 450, left: "across", watch: hand, look: [-1, 1], head: [0, 1] })),
  ...[0, 1, 2, 0, 1, 2].map((hand, i) => ({
    ms: 220,
    left: "across",
    watch: hand,
    watchLift: i % 2,
    eyes: "wide",
    beak: i % 2 ? "closed" : "open",
  })),
];

const openWindow = (pane, wind) => [
  at(props.windowFrame, 0, 6),
  ...(pane ? [at(props.cloud, 7, 11), at(props.cloud, 5, 22)] : []),
  at(props.windowPane[pane], 3, 9),
  ...(wind === undefined ? [] : [at(props.wind[wind], 8, 15), at(props.wind[(wind + 1) % 3], 10, 8)]),
];
const windowFrames = [
  { ms: 600, x: 9, left: "reach", look: [-1, 0], back: openWindow(0) },
  { ms: 300, x: 9, left: "reach", look: [-1, 0], back: openWindow(1) },
  ...[0, 1, 2, 0, 1, 2, 0, 1, 2].map((wind, i) => ({
    ms: 260,
    still: i === 0,
    x: 9,
    left: "reach",
    eyes: i < 5 ? "happy" : "open",
    look: [i < 5 ? 0 : -1, 0],
    blush: i < 5,
    head: [0, i % 2],
    back: openWindow(2, wind),
  })),
];

const alert = [
  { ms: 120, y: -3, eyes: "wide", beak: "open", left: "waveLow", right: "waveLow", front: [at(props.alert, 46, 3)] },
  { ms: 350, eyes: "wide", beak: "open", left: "waveLow", right: "waveLow", front: [at(props.alert, 46, 5)] },
  { ms: 350, eyes: "wide", beak: "closed", front: [at(props.alert, 46, 5)] },
  { ms: 350, eyes: "wide", beak: "closed", head: [0, 1] },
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

/**
 * Paint one frame.
 *
 * @param {Uint8ClampedArray} buffer RGBA, WIDTH * HEIGHT * 4
 * @param {object} scene {character, frame, accessories: Set, talking, tick}
 */
export const compose = (buffer, { character, frame, accessories, talking, tick = 0 }) => {
  const pet = CHARACTERS[character] ?? barnOwl;
  const umbrella = accessories.has("umbrella");
  const ox = (frame.x ?? 0) - (umbrella && !frame.x ? 5 : 0);
  const oy = frame.y ?? 0;
  const hx = ox + (frame.head?.[0] ?? 0);
  const hy = oy + (frame.head?.[1] ?? 0);

  buffer.fill(0);
  const draw = (art, x, y, colors = pet.colors) => paint(buffer, WIDTH, HEIGHT, colors, art, x, y);
  const prop = (art, x, y) => draw(art, x, y, propColors);
  const part = ({ sprite, x, y }) => draw(sprite, x + ox, y + oy);

  const left = pet.wings[frame.left ?? "down"];
  const right = pet.mirrorWing(pet.wings[umbrella ? "down" : (frame.right ?? "down")]);

  for (const { art, x, y } of frame.back ?? []) prop(art, x, y);

  draw(pet.feet.sprite, pet.feet.x + ox, pet.feet.y + Math.min(oy, 0));
  part(pet.body);
  if (!left.front) part(left);
  if (!right.front) part(right);

  const { neck, glasses, forehead, rightHand, wrist } = pet.anchors;

  draw(pet.head.sprite, pet.head.x + hx, pet.head.y + hy);
  if (accessories.has("scarf")) {
    prop(props.scarfTail[tick % 2], neck[0] + 14 + ox, neck[1] + 4 + oy);
    prop(props.scarf, neck[0] + ox, neck[1] + oy);
  }

  const eye = pet.eyes.sprites[frame.eyes ?? "open"];
  const [lookX, lookY] = frame.look ?? [0, 0];
  draw(eye, pet.eyes.x[0] + hx + lookX, pet.eyes.y + hy + lookY);
  draw(
    pet.eyes.mirror.includes(frame.eyes) ? flip(eye) : eye,
    pet.eyes.x[1] + hx + lookX,
    pet.eyes.y + hy + lookY,
  );
  if (frame.blush) {
    for (const x of pet.blush.x) draw(pet.blush.sprite, x + hx, pet.blush.y + hy);
  }
  const beakOpen = talking === undefined ? frame.beak === "open" : talking;
  draw(beakOpen ? pet.beak.open : pet.beak.closed, pet.beak.x + hx, pet.beak.y + hy);
  if (accessories.has("sunglasses")) prop(props.sunglasses, glasses[0] + hx, glasses[1] + hy);

  if (frame.worn) prop(props[frame.worn], forehead[0] + 3 + hx, forehead[1] + hy);
  if (left.front) part(left);
  if (right.front) part(right);
  if (frame.watch !== undefined) prop(props.watch[frame.watch], wrist[0] + ox, wrist[1] + oy - (frame.watchLift ?? 0));

  if (umbrella) {
    const [x, y] = [rightHand[0] + ox, rightHand[1] + oy];
    prop(props.umbrellaPole, x, y - 23);
    prop(props.umbrellaHook, x - 4, y + 4);
    prop(props.umbrella, x - 24, Math.max(0, y - 33));
  }
  // Effects float up on the right, where the umbrella would cover them.
  for (const { art, x, y } of frame.front ?? []) {
    prop(art, umbrella ? WIDTH - x - art.w : x + ox, y);
  }
};
