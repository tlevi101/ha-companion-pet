import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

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
  for (const pet of Object.values(CHARACTERS)) checkSprites(pet, pet.colors);
});

test("the integration offers exactly the animations that are drawn", () => {
  const source = readFileSync("custom_components/companion_pet/const.py", "utf8");
  const list = source.match(/ANIMATIONS: Final = \[(.*?)\]/s)[1];
  assert.deepEqual([...list.matchAll(/"(\w+)"/g)].map((m) => m[1]), Object.keys(ANIMATIONS));
});

test("the integration offers exactly the characters that are drawn", () => {
  const source = readFileSync("custom_components/companion_pet/const.py", "utf8");
  const list = source.match(/CHARACTERS: Final = \[(.*?)\]/s)[1];
  assert.deepEqual([...list.matchAll(/"(\w+)"/g)].map((m) => m[1]), Object.keys(CHARACTERS));
});

test("every character has the poses and expressions the animations use", () => {
  for (const pet of Object.values(CHARACTERS)) {
    for (const [name, frames] of Object.entries(ANIMATIONS)) {
      for (const frame of frames) {
        assert.ok(frame.ms >= 100, `${name} has a frame shorter than 100 ms`);
        for (const pose of [frame.left, frame.right]) assert.ok(!pose || pet.limbs[pose], pose);
        assert.ok(!frame.eyes || pet.eyes.sprites[frame.eyes], frame.eyes);
        assert.ok(!frame.mouth || pet.mouth[frame.mouth], frame.mouth);
        assert.ok(!frame.carry || pet.anchors[frame.left], `${name} has no hand to carry with`);
      }
    }
  }
});

test("every animation moves, with any accessory", () => {
  for (const character of Object.keys(CHARACTERS)) {
    for (const worn of [[], ...ACCESSORIES.map((name) => [name]), ACCESSORIES]) {
      for (const [name, frames] of Object.entries(ANIMATIONS)) {
        const images = frames.map((frame) =>
          render({ character, frame, accessories: new Set(worn) }),
        );
        assert.ok(new Set(images).size > 1, `${character}: ${name} does not move in ${worn}`);
      }
    }
  }
});

test("a pet that lies down keeps its whole face on the stage", () => {
  for (const pet of Object.values(CHARACTERS).filter(({ lying }) => lying)) {
    for (const [name, frames] of Object.entries(ANIMATIONS)) {
      for (const { head: [dx, dy] = [0, 0], sway = 0 } of frames.filter(({ lie }) => lie)) {
        const left = pet.lying.x + pet.lying.across + dx + sway - 3; // 3 for the umbrella
        const bottom = pet.lying.y + pet.lying.down + dy + pet.lying.sprite.h;
        assert.ok(left >= 0 && bottom <= HEIGHT, `${name} cuts off the head`);
      }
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

test("it rains around the umbrella, and only then", () => {
  const frame = ANIMATIONS.idle[0];
  const umbrella = new Set(["umbrella"]);
  assert.equal(render({ frame, rain: 1 }), render({ frame, rain: 2 }));
  const pictures = Array.from({ length: 14 }, (_, rain) =>
    Buffer.from(render({ frame, accessories: umbrella, rain }), "base64"),
  );
  assert.equal(new Set(pictures.map(String)).size, pictures.length);
  for (const picture of pictures) {
    // Below the canopy, above the branch: nothing moves where the owl sits.
    for (let y = 12; y < 50; y++) {
      const row = (image) => image.subarray((y * WIDTH + 16) * 4, (y * WIDTH + 53) * 4);
      assert.ok(row(picture).equals(row(pictures[0])), `a drop got under the umbrella at y ${y}`);
    }
  }
});

test("an unknown character falls back to the owl", () => {
  const frame = ANIMATIONS.idle[0];
  assert.equal(render({ frame, character: "dragon" }), render({ frame }));
});
