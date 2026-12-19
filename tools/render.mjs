/**
 * Draws images from the sprites, without a browser or any dependency.
 *
 *   node tools/render.mjs sheet out.png [scale] [animation,...|all] [accessory,...]
 *       Every frame of the animations, to check while drawing.
 *   node tools/render.mjs assets
 *       The brand images, the notification icons and the previews in the README.
 */
import { mkdirSync, writeFileSync } from "node:fs";

import {
  ANIMATIONS,
  HEIGHT,
  WIDTH,
  compose,
} from "../custom_components/companion_pet/www/stage.js";
import { ICONS, SIZE, drawIcon } from "./icons.mjs";
import { encode } from "./png.mjs";

const ROOT = new URL("../", import.meta.url);

class Picture {
  constructor(width, height, background = [0, 0, 0, 0]) {
    this.width = width;
    this.height = height;
    this.pixels = Buffer.alloc(width * height * 4);
    for (let i = 0; i < this.pixels.length; i += 4) this.pixels.set(background, i);
  }

  /** Draw a frame, or the [x, y, width, height] part of it. */
  draw(scene, x, y, scale, [left, top, w, h] = [0, 0, WIDTH, HEIGHT]) {
    const buffer = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
    compose(buffer, { character: "barn_owl", accessories: new Set(), ...scene });
    for (let row = 0; row < h * scale; row++) {
      for (let col = 0; col < w * scale; col++) {
        const from =
          ((top + Math.floor(row / scale)) * WIDTH + left + Math.floor(col / scale)) * 4;
        if (buffer[from + 3]) {
          this.pixels.set(buffer.subarray(from, from + 4), ((y + row) * this.width + x + col) * 4);
        }
      }
    }
    return this;
  }
}

/** Write a PNG, animated if there is more than one frame. */
const save = (path, frames) => {
  const [{ picture }] = frames;
  const { width, height } = picture;
  const data = encode(width, height, frames.map(({ picture: { pixels }, ms }) => ({ pixels, ms })));
  writeFileSync(path, data);
  console.log(`${path}: ${width}x${height}, ${frames.length} frame(s)`);
};

const sheet = (out = "sheet.png", scale = 4, only = "all", worn = "") => {
  const names = only === "all" ? Object.keys(ANIMATIONS) : only.split(",");
  const accessories = new Set(worn.split(",").filter(Boolean));
  const [w, h] = [(WIDTH + 2) * scale, (HEIGHT + 2) * scale];
  const columns = Math.max(...names.map((name) => ANIMATIONS[name].length));
  const picture = new Picture(columns * w, names.length * h, [62, 70, 84, 255]);
  names.forEach((name, row) =>
    ANIMATIONS[name].forEach((frame, col) =>
      picture.draw({ frame, accessories, tick: col, rain: col }, col * w, row * h, scale),
    ),
  );
  save(out, [{ picture }]);
};

/** A grid of scenes playing side by side for a while. */
const film = (path, scenes, { columns, scale, ms }) => {
  const step = 60;
  const rows = Math.ceil(scenes.length / columns);
  const frames = [];
  let last;
  for (let time = 0; time < ms; time += step) {
    const current = scenes.map(({ animation }) => {
      const list = ANIMATIONS[animation];
      let left = time % list.reduce((sum, frame) => sum + frame.ms, 0);
      return list.findIndex((frame) => (left -= frame.ms) < 0);
    });
    const rain = scenes.some(({ worn }) => worn?.includes("umbrella")) ? Math.floor(time / 120) : 0;
    if (last === current.join() + rain) {
      frames.at(-1).ms += step;
      continue;
    }
    last = current.join() + rain;
    const picture = new Picture(columns * WIDTH * scale, rows * HEIGHT * scale);
    scenes.forEach(({ animation, worn = [] }, i) =>
      picture.draw(
        { frame: ANIMATIONS[animation][current[i]], accessories: new Set(worn), tick: current[i], rain },
        (i % columns) * WIDTH * scale,
        Math.floor(i / columns) * HEIGHT * scale,
        scale,
      ),
    );
    frames.push({ picture, ms: step });
  }
  save(path, frames);
};

const assets = () => {
  const frame = ANIMATIONS.idle[0];
  for (const [name, scale] of [["icon", 8], ["icon@2x", 16]]) {
    const picture = new Picture(32 * scale, 32 * scale);
    picture.draw({ frame }, 0, 0, scale, [16, 11, 32, 32]);
    save(new URL(`custom_components/companion_pet/brand/${name}.png`, ROOT).pathname, [{ picture }]);
  }
  for (const [folder, glow] of [["icons/", false], ["icons/glow/", true]]) {
    const target = new URL(`custom_components/companion_pet/www/${folder}`, ROOT);
    mkdirSync(target, { recursive: true });
    for (const icon of ICONS) {
      const data = encode(SIZE, SIZE, [{ pixels: drawIcon(icon, glow) }]);
      writeFileSync(new URL(`${icon.name}.png`, target), data);
    }
    console.log(`${target.pathname}: ${ICONS.length} icons`);
  }
  film(
    new URL("docs/animations.png", ROOT).pathname,
    Object.keys(ANIMATIONS).map((animation) => ({ animation })),
    { columns: 4, scale: 3, ms: 6000 },
  );
  film(
    new URL("docs/accessories.png", ROOT).pathname,
    [["umbrella"], ["scarf"], ["sunglasses"], ["umbrella", "scarf", "sunglasses"]].map((worn, i) => ({
      animation: ["idle", "wave", "happy", "sleep"][i],
      worn,
    })),
    { columns: 4, scale: 3, ms: 3600 },
  );
};

const [command, ...args] = process.argv.slice(2);
if (command === "sheet") sheet(args[0], Number(args[1] ?? 4), args[2], args[3]);
else if (command === "assets") assets();
else console.error("Usage: node tools/render.mjs sheet|assets");
