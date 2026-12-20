/**
 * The icons for phone notifications: every animation of every character, with
 * every combination of accessories, as a still picture on a transparent
 * background.
 */
import {
  ANIMATIONS,
  CHARACTERS,
  HEIGHT,
  WIDTH,
  compose,
  stillFrame,
} from "../custom_components/companion_pet/www/stage.js";

export const SIZE = 144;

const ACCESSORIES = ["scarf", "sunglasses", "umbrella"]; // the order in the file name
const CROP_ROWS = 60; // the branch does not count when looking for the pet, unless the pet is down there
const MARGIN = 2;

const GLOW = [255, 250, 240];
const GLOW_RADIUS = 4;
const GLOW_ALPHA = 190;
const GLOW_STEP = 8; // of opacity, too small to see but halves the files
const GLOW_FADE = 10; // towards the edges, where it would be cut off

const combinations = ACCESSORIES.reduce(
  (sets, name) => sets.flatMap((set) => [set, [...set, name]]),
  [[]],
);

/** File name, without extension, of every icon and what is on it. */
export const ICONS = Object.keys(ANIMATIONS).flatMap((animation) =>
  combinations.map((worn) => ({ name: [animation, ...worn].join("+"), animation, worn })),
);

/** Where the icons go. The owl came first, so its addresses have no name in them. */
export const FOLDERS = Object.keys(CHARACTERS).flatMap((character) => {
  const folder = character === "barn_owl" ? "" : `${character}/`;
  return [
    { folder, character, glow: false },
    { folder: `${folder}glow/`, character, glow: true },
  ];
});

/** The square around everything that is drawn, as [left, top, side]. */
const crop = (stage, rows) => {
  let [left, top, right, bottom] = [WIDTH, HEIGHT, 0, 0];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < WIDTH; x++) {
      if (!stage[(y * WIDTH + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  const side = Math.max(right - left, bottom - top) + 2 * MARGIN;
  return [(left + right - side) / 2, (top + bottom - side) / 2, side];
};

/** Soften a mask by averaging it along both axes, three times over. */
const blur = (mask) => {
  let from = mask;
  for (const step of [1, SIZE, 1, SIZE, 1, SIZE]) {
    const to = new Float64Array(SIZE * SIZE);
    for (let i = 0; i < to.length; i++) {
      const along = step === 1 ? i % SIZE : Math.floor(i / SIZE);
      let sum = 0;
      for (let d = -GLOW_RADIUS; d <= GLOW_RADIUS; d++) {
        if (along + d >= 0 && along + d < SIZE) sum += from[i + d * step];
      }
      to[i] = sum / (2 * GLOW_RADIUS + 1);
    }
    from = to;
  }
  return from;
};

/** Draw an icon as RGBA pixels, if asked with a soft light behind the pet. */
export const drawIcon = ({ animation, worn }, { character, glow }) => {
  const stage = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
  const frame = stillFrame(ANIMATIONS[animation]);
  compose(stage, {
    character,
    frame,
    accessories: new Set(worn),
    rain: 0,
  });
  const low = frame.ride || (frame.lie && CHARACTERS[character].lying);
  const [left, top, side] = crop(stage, low ? HEIGHT : CROP_ROWS);
  const pixels = Buffer.alloc(SIZE * SIZE * 4);
  const mask = new Float64Array(SIZE * SIZE);
  for (let i = 0; i < mask.length; i++) {
    const x = Math.floor(left + (((i % SIZE) + 0.5) * side) / SIZE);
    const y = Math.floor(top + ((Math.floor(i / SIZE) + 0.5) * side) / SIZE);
    const from = (y * WIDTH + x) * 4;
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT || !stage[from + 3]) continue;
    pixels.set(stage.subarray(from, from + 4), i * 4);
    mask[i] = 1;
  }
  if (!glow) return pixels;

  blur(mask).forEach((light, i) => {
    const [x, y] = [i % SIZE, Math.floor(i / SIZE)];
    const edge = Math.min(x, y, SIZE - 1 - x, SIZE - 1 - y);
    const alpha = Math.min(1, light * 1.7) * Math.min(1, edge / GLOW_FADE) * GLOW_ALPHA;
    const opacity = Math.round(alpha / GLOW_STEP) * GLOW_STEP;
    if (!mask[i] && opacity) pixels.set([...GLOW, opacity], i * 4);
  });
  return pixels;
};
