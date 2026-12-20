import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { inflateSync } from "node:zlib";

import { ANIMATIONS } from "../../custom_components/companion_pet/www/stage.js";
import { FOLDERS, ICONS, SIZE, drawIcon } from "../../tools/icons.mjs";
import { index } from "../../tools/png.mjs";

const ROOT = "custom_components/companion_pet/www/icons/";

/** Width, height and contents of a PNG written by tools/png.mjs. */
const read = (path) => {
  const file = readFileSync(path);
  const chunk = (name) => {
    const at = file.indexOf(name);
    return file.subarray(at + 4, at + 4 + file.readUInt32BE(at - 4));
  };
  return {
    size: [file.readUInt32BE(16), file.readUInt32BE(20)],
    palette: chunk("PLTE"),
    opacity: chunk("tRNS"),
    rows: inflateSync(chunk("IDAT")),
  };
};

for (const { folder, ...look } of FOLDERS) {
  test(`icons/${folder} is up to date (npm run assets)`, () => {
    const files = readdirSync(ROOT + folder).filter((name) => name.endsWith(".png"));
    assert.deepEqual(files.sort(), ICONS.map(({ name }) => `${name}.png`).sort());
    for (const icon of ICONS) {
      const { size, ...data } = read(`${ROOT}${folder}${icon.name}.png`);
      const { palette, opacity, rows } = index([drawIcon(icon, look)], SIZE);
      assert.deepEqual(size, [SIZE, SIZE], icon.name);
      // Compare pixels: the compressed bytes depend on the version of zlib.
      const same =
        data.palette.equals(palette) && data.opacity.equals(opacity) && data.rows.equals(rows[0]);
      assert.ok(same, `${icon.name} is outdated`);
    }
  });
}

test("the addresses of the first icons stay as they were", () => {
  assert.deepEqual(
    FOLDERS.map(({ folder, character }) => [folder, character]),
    [["", "barn_owl"], ["glow/", "barn_owl"], ["husky/", "husky"], ["husky/glow/", "husky"]],
  );
});

test("accessories come in a fixed order in the file name", () => {
  const names = ICONS.map(({ name }) => name);
  assert.equal(new Set(names).size, 8 * Object.keys(ANIMATIONS).length);
  assert.ok(names.includes("idle") && names.includes("idle+scarf+sunglasses+umbrella"));
});

test("the background is transparent", () => {
  for (const icon of ICONS) {
    for (const look of FOLDERS) {
      const pixels = drawIcon(icon, look);
      assert.equal(pixels[3], 0, `${icon.name} has a background`);
    }
  }
});
