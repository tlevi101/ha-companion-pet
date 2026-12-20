/** A minimal PNG writer. */
import { crc32, deflateSync } from "node:zlib";

const uint = (...values) => {
  const out = Buffer.alloc(values.length * 4);
  values.forEach((value, i) => out.writeUInt32BE(value, i * 4));
  return out;
};
const chunk = (type, ...data) => {
  const body = Buffer.concat([Buffer.from(type), ...data]);
  return Buffer.concat([uint(body.length - 4), body, uint(crc32(body))]);
};

/**
 * RGBA frames as PNG stores them: a palette of at most 256 colors, their
 * opacity, and for each frame the rows of indexes, every row starting with its
 * filter, here none.
 */
export const index = (frames, width) => {
  const colors = new Map();
  const rows = frames.map((pixels) => {
    const height = pixels.length / 4 / width;
    const out = Buffer.alloc(height * (width + 1));
    for (let i = 0; i < width * height; i++) {
      const color = pixels.readUInt32BE(i * 4);
      if (!colors.has(color)) colors.set(color, colors.size);
      out[i + Math.floor(i / width) + 1] = colors.get(color);
    }
    return out;
  });
  if (colors.size > 256) throw new Error(`${colors.size} colors do not fit in a palette`);
  const list = uint(...colors.keys());
  return {
    palette: Buffer.from(list.filter((_, i) => i % 4 !== 3)),
    opacity: Buffer.from(list.filter((_, i) => i % 4 === 3)),
    rows,
  };
};

/** Encode RGBA frames [{pixels, ms}] as a PNG, animated if there is more than one. */
export const encode = (width, height, frames) => {
  const { palette, opacity, rows } = index(frames.map(({ pixels }) => pixels), width);
  const chunks = [
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", uint(width, height), Buffer.from([8, 3, 0, 0, 0])),
    chunk("PLTE", palette),
    chunk("tRNS", opacity),
  ];
  if (frames.length > 1) chunks.push(chunk("acTL", uint(frames.length, 0)));
  let sequence = 0;
  frames.forEach(({ ms }, i) => {
    const data = deflateSync(rows[i], { level: 9 });
    if (frames.length > 1) {
      const delay = Buffer.alloc(6);
      delay.writeUInt16BE(ms, 0);
      delay.writeUInt16BE(1000, 2);
      chunks.push(chunk("fcTL", uint(sequence++, width, height, 0, 0), delay));
    }
    chunks.push(i ? chunk("fdAT", uint(sequence++), data) : chunk("IDAT", data));
  });
  chunks.push(chunk("IEND"));
  return Buffer.concat(chunks);
};
