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

/** The pixels as PNG stores them: every row starts with its filter, here none. */
export const scanlines = (pixels, width) => {
  const stride = width * 4;
  const rows = pixels.length / stride;
  const raw = Buffer.alloc(rows * (stride + 1));
  for (let y = 0; y < rows; y++) pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  return raw;
};

/** Encode RGBA frames [{pixels, ms}] as a PNG, animated if there is more than one. */
export const encode = (width, height, frames) => {
  const chunks = [
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", uint(width, height), Buffer.from([8, 6, 0, 0, 0])),
  ];
  if (frames.length > 1) chunks.push(chunk("acTL", uint(frames.length, 0)));
  let sequence = 0;
  frames.forEach(({ pixels, ms }, i) => {
    const data = deflateSync(scanlines(pixels, width), { level: 9 });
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
