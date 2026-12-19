/**
 * Sprites are written as rows of palette characters, "." being transparent.
 * Symmetric parts only spell out their left half and get mirrored.
 */

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export const palette = (colors) =>
  Object.fromEntries(Object.entries(colors).map(([key, hex]) => [key, hexToRgb(hex)]));

export const sprite = (rows) => ({ w: rows[0].length, h: rows.length, rows });

export const flip = ({ rows }) => sprite(rows.map((row) => [...row].reverse().join("")));

export const mirrored = (halfRows) =>
  sprite(halfRows.map((row) => row + [...row].reverse().join("")));

/** The same thing for both sides, drawn for the viewer's left. */
export const pair = (rows) => [sprite(rows), flip(sprite(rows))];

/** Paint a sprite into an RGBA buffer, clipped to its edges. */
export const paint = (buffer, width, height, colors, { rows }, x, y) => {
  for (let row = 0; row < rows.length; row++) {
    const py = y + row;
    if (py < 0 || py >= height) continue;
    const line = rows[row];
    for (let col = 0; col < line.length; col++) {
      const px = x + col;
      const rgb = colors[line[col]];
      if (!rgb || px < 0 || px >= width) continue;
      const i = (py * width + px) * 4;
      buffer[i] = rgb[0];
      buffer[i + 1] = rgb[1];
      buffer[i + 2] = rgb[2];
      buffer[i + 3] = 255;
    }
  }
};
