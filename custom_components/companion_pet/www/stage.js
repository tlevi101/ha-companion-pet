import { ANIMATIONS, stillFrame } from "./animations.js";
import barnOwl from "./barn-owl.js";
import husky from "./husky.js";
import props, { colors as propColors } from "./props.js";
import { flip, paint, sprite } from "./sprite.js";

export { ANIMATIONS, stillFrame };

export const WIDTH = 64;
export const HEIGHT = 70;

export const CHARACTERS = { barn_owl: barnOwl, husky };

/** Limbs are drawn for the viewer's left side. */
const mirror = ({ sprite: art, x, ...rest }) => ({ ...rest, sprite: flip(art), x: WIDTH - x - art.w });

/** Poses of the right limb that do not let go for an umbrella, which then stands on its own. */
const BUSY = new Set(["grip", "hug"]);

/** Hats that are not worn on top of the head, and how much lower they go. */
const LOW = { headband: 4 };

const moved = ({ x, y, hand, ...rest }, [dx, dy] = [0, 0]) => ({
  ...rest,
  x: x + dx,
  y: y + dy,
  hand: hand && { ...hand, x: hand.x + dx, y: hand.y + dy },
});

/** Who plays a frame, and what it looks like for them. */
const cast = (frame, character) => {
  const name = frame.as ?? character;
  const pet = CHARACTERS[name] ?? barnOwl;
  const own = { ...frame, ...frame.only?.[name] };
  return { pet, frame: own, pose: pet.poses?.[own.pose] };
};

/** Whether there is more to see at the bottom than just the perch. */
export const usesGround = (frame, character) => {
  const { frame: own, pose } = cast(frame, character);
  return Boolean(pose || own.desk || own.as) || own.ride !== undefined;
};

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
export const compose = (buffer, { character, frame: scene, accessories, talking, tick = 0, rain = 0 }) => {
  const { pet, frame, pose } = cast(scene, character);
  const umbrella = accessories.has("umbrella");
  const riding = frame.ride !== undefined;
  // Make room for the umbrella, which sticks out on the right.
  const px = umbrella && !pose?.wide ? Math.min((frame.x ?? 0) - 3, 2) : (frame.x ?? 0);
  const ox = px + (frame.sway ?? 0);
  // What it rides has wheels on the floor, whatever the height of the perch.
  const oy = (frame.y ?? 0) + (riding ? HEIGHT - 10 - pet.perch.ground : 0);
  const head = pose ?? (frame.bow && pet.bowed ? pet.bowed : pet.head);
  const hx = ox + (frame.head?.[0] ?? 0) + (head.across ?? 0);
  const hy = oy + (frame.head?.[1] ?? 0) + (head.down ?? 0);
  const fy = hy + (head.face ?? 0) + (frame.face ?? 0);

  buffer.fill(0);
  const draw = (art, x, y, colors = pet.colors) => paint(buffer, WIDTH, HEIGHT, colors, art, x, y);
  const prop = (art, x, y, colors = propColors) => draw(art, x, y, colors);
  const things = (list, dx, dy) => {
    for (const { art, x, y, colors } of list ?? []) prop(art, x + dx, y + dy, colors);
  };
  const part = ({ sprite: art, x, y }) => draw(art, x + ox, y + oy);

  const splashes = [];
  const seat = riding
    ? { sprite: frame.ride || { w: 0, rows: [] }, ground: HEIGHT - 10 }
    : pet.perch;
  if (riding) Object.assign(seat, { x: (WIDTH - seat.sprite.w) / 2, y: HEIGHT - (seat.sprite.h ?? 0) });
  const left = moved(pet.limbs[frame.left ?? "down"], frame.hands?.[0]);
  const right = moved(
    mirror(pet.limbs[umbrella && !BUSY.has(frame.right) ? "hold" : (frame.right ?? "down")]),
    frame.hands?.[1],
  );

  // The umbrella stays up when the pet jumps, and keeps the rain off it.
  const pole = pose?.umbrella ?? pet.anchors.rightHand;
  const canopy = {
    x: pole[0] + ox + 1 - props.umbrella.w / 2,
    y: pose?.canopy ?? Math.max(0, pet.head.y + oy - props.umbrella.h - 1),
  };
  if (umbrella) {
    for (const [x, start] of RAIN.flatMap(([x, y]) => [[x, y], [x, y + 37]])) {
      const y = ((start + rain * RAIN_SPEED) % RAIN_LOOP) - props.raindrop.h;
      const sheltered = x >= canopy.x && x < canopy.x + props.umbrella.w && y + props.raindrop.h > canopy.y;
      const onPerch = x > seat.x + px && x < seat.x + px + seat.sprite.w - 2;
      if (sheltered) continue;
      // What lands where the pet sits splashes.
      if (!onPerch || y < seat.ground) prop(props.raindrop, x, y);
      else if (y < seat.ground + RAIN_SPEED && !pose) splashes.push(x);
    }
  }

  things(frame.back, 0, 0);

  const { glasses, forehead, wrist, hat } = pet.anchors;
  const neck = pose?.neck ?? pet.anchors.neck;
  const hold = () => things(frame.held, ox, oy - (frame.lift ?? 0));
  const holding = left.over ?? "body"; // what is held goes right under the hands
  const limbs = (over) => {
    const list = [left, right].filter((limb) => limb.over === over);
    // A hand around something is drawn after it, the arm before.
    for (const limb of list) if (limb.hand) part(limb);
    if (over === holding) hold();
    for (const limb of list) part(limb.hand ?? limb);
  };
  const carry = (item, [x, y], right) => {
    const { art } = item;
    const from = item.x === undefined ? (WIDTH - art.w) / 2 : right ? WIDTH - x - art.w - item.x : x + item.x;
    prop(art, from + ox, y + item.y + oy);
  };
  const carryLeft = () => {
    const [x, y] = pet.anchors[frame.left];
    const [dx, dy] = frame.hands?.[0] ?? [0, 0];
    carry(frame.carry, [x + dx, y + dy]);
  };
  const openUmbrella = () => {
    // The pole goes through the hand and behind the head.
    const [x, y] = [pole[0] + ox, pole[1] + oy];
    prop(sprite(Array(y + 4 - canopy.y - 9).fill("kN")), x, canopy.y + 9);
    if (!pose) prop(props.umbrellaHook, x - 4, y + 4);
  };
  const wagging = frame.wag || frame.eyes === "happy" ? 2 * (tick % 2) : 0;

  if (!pose && !(riding && pet.tail.hangs)) part({ ...pet.tail, x: pet.tail.x + (pet.tail.wags ? wagging : 0) });
  draw(seat.sprite, seat.x + px, seat.y, riding ? propColors : pet.colors);
  if (frame.carry && left.over !== "head") carryLeft();
  if (frame.carryRight && !umbrella) carry(frame.carryRight, pet.anchors[frame.right], true);
  if (pose) {
    if (umbrella) openUmbrella();
    if (pose.tail) part({ ...pose.tail, x: pose.tail.x - wagging });
    part(pose.body);
    hold();
    pose.front?.forEach(part);
  } else {
    limbs(undefined);
    part(pet.body);
    if (umbrella) openUmbrella();
    limbs("body");
  }

  draw(head.sprite, head.x + hx, head.y + hy);
  if (accessories.has("scarf")) {
    const sy = neck[1] + (head === pet.bowed ? fy : oy); // pushed down by the chin
    if (!pose) prop(props.scarfTail[tick % 2], neck[0] + 14 + ox, sy + 4);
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
  const mouth = talking === undefined ? (frame.mouth ?? "closed") : talking ? "open" : "closed";
  draw(pet.mouth[mouth], pet.mouth.x + hx, pet.mouth.y + fy);
  if (accessories.has("sunglasses")) prop(props.sunglasses, glasses[0] + hx, glasses[1] + fy);
  else if (frame.eyewear) {
    const { sprite: art, x, y } = pet.eyewear[frame.eyewear];
    draw(art, x + hx, y + fy);
  }
  if (frame.headset) {
    const { sprite: art, x, y, mic } = pet.headset;
    draw(art, x + hx, y + hy);
    prop(props.mic, mic[0] + hx, mic[1] + hy);
  }
  things(frame.atMouth, WIDTH / 2 + hx, pet.mouth.y + fy);

  if (frame.hat) {
    const art = props[frame.hat];
    prop(art, hat[0] - Math.ceil(art.w / 2) + hx, hat[1] - art.h + hy + (LOW[frame.hat] ?? 0));
  }
  if (frame.worn) prop(props[frame.worn], forehead[0] + hx, forehead[1] + hy);
  if (!pose) {
    if (frame.carry && left.over === "head") carryLeft();
    limbs("head");
  }
  things(frame.desk, px, seat.ground);
  if (frame.watch !== undefined) prop(props.watch[frame.watch], wrist[0] + ox, wrist[1] + oy - (frame.watchLift ?? 0));

  if (umbrella) {
    prop(props.umbrella, canopy.x, canopy.y);
    for (const at of splashes) prop(props.splash, at - 1, seat.ground - 3);
  }
  // Effects float up on the right, where the umbrella would cover them.
  for (const { art, x, y } of frame.front ?? []) {
    prop(art, umbrella ? WIDTH - x - art.w : x + ox, y + (pose?.effects ?? 0));
  }
};
