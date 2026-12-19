import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import barnOwl from "../../custom_components/companion_pet/www/barn-owl.js";
import props, { colors } from "../../custom_components/companion_pet/www/props.js";
import {
  ANIMATIONS,
  CHARACTERS,
  HEIGHT,
  WIDTH,
  compose,
} from "../../custom_components/companion_pet/www/stage.js";

const ACCESSORIES = ["umbrella", "scarf", "sunglasses"];

const sprites = (value, path) =>
  Array.isArray(value?.rows)
    ? [[path, value]]
    : value && typeof value === "object"
      ? Object.entries(value).flatMap(([key, child]) => sprites(child, `${path}.${key}`))
      : [];

const checkSprites = (set, palette) => {
  for (const [path, { rows, w }] of sprites(set, "")) {
    rows.forEach((row, i) => {
      assert.equal(row.length, w, `${path} row ${i} is ${row.length} wide instead of ${w}`);
      for (const pixel of row) {
        assert.ok(pixel === "." || palette[pixel], `${path} row ${i} uses unknown color "${pixel}"`);
      }
    });
  }
};

const render = (scene) => {
  const buffer = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
  compose(buffer, { character: "barn_owl", accessories: new Set(), ...scene });
  return Buffer.from(buffer).toString("base64");
};

test("sprites are rectangular and use known colors", () => {
  checkSprites(props, colors);
  checkSprites(barnOwl, barnOwl.colors);
});

test("the integration offers exactly the animations that are drawn", () => {
  const source = readFileSync("custom_components/companion_pet/const.py", "utf8");
  const list = source.match(/ANIMATIONS: Final = \[(.*?)\]/s)[1];
  assert.deepEqual([...list.matchAll(/"(\w+)"/g)].map((m) => m[1]), Object.keys(ANIMATIONS));
});

test("every character has the poses and expressions the animations use", () => {
  for (const pet of Object.values(CHARACTERS)) {
    for (const [name, frames] of Object.entries(ANIMATIONS)) {
      for (const frame of frames) {
        assert.ok(frame.ms >= 100, `${name} has a frame shorter than 100 ms`);
        for (const pose of [frame.left, frame.right]) assert.ok(!pose || pet.wings[pose], pose);
        assert.ok(!frame.eyes || pet.eyes.sprites[frame.eyes], frame.eyes);
      }
    }
  }
});

test("every animation moves, with any accessory", () => {
  for (const worn of [[], ...ACCESSORIES.map((name) => [name]), ACCESSORIES]) {
    for (const [name, frames] of Object.entries(ANIMATIONS)) {
      const images = frames.map((frame) => render({ frame, accessories: new Set(worn) }));
      assert.ok(new Set(images).size > 1, `${name} does not move wearing ${worn}`);
    }
  }
});

test("each accessory and talking are visible", () => {
  const frame = ANIMATIONS.idle[0];
  const plain = render({ frame });
  for (const name of ACCESSORIES) {
    assert.notEqual(render({ frame, accessories: new Set([name]) }), plain, name);
  }
  assert.notEqual(render({ frame, talking: true }), plain);
});

test("an unknown character falls back to the owl", () => {
  const frame = ANIMATIONS.idle[0];
  assert.equal(render({ frame, character: "dragon" }), render({ frame }));
});
