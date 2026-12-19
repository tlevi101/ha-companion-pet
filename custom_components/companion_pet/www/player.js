import { ANIMATIONS, HEIGHT, WIDTH, compose } from "./stage.js";

const TALK_INTERVAL = 160;
const RAIN_INTERVAL = 120;

/**
 * Draws a scene on a canvas, waking up only when a frame ends. Nothing is
 * scheduled while stopped, so a pet nobody sees costs nothing.
 */
export class Player {
  constructor(canvas) {
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    this._context = canvas.getContext("2d");
    this._image = this._context.createImageData(WIDTH, HEIGHT);
    this._scene = { character: undefined, animation: "idle", accessories: new Set() };
    this._frame = 0;
    this._talkUntil = 0;
    this._running = false;
  }

  /** Change the scene. A new animation starts from its first frame. */
  show(scene) {
    if (scene.animation !== this._scene.animation) this._restart();
    this._scene = scene;
    this._draw();
    if (this._running) this._schedule();
  }

  /** Move the beak for a while, on top of whatever is playing. */
  talk(ms) {
    if (!this._running) return;
    this._talkUntil = performance.now() + ms;
    this._schedule();
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._frameEnds = performance.now() + this._frames[this._frame].ms;
    this._draw();
    this._schedule();
  }

  /** Stop, on a frame that shows what the animation is about. */
  stop() {
    this._running = false;
    this._talkUntil = 0;
    clearTimeout(this._timer);
    this._frame = Math.max(0, this._frames.findIndex((frame) => frame.still));
    this._draw();
  }

  get _frames() {
    return ANIMATIONS[this._scene.animation] ?? ANIMATIONS.idle;
  }

  get _raining() {
    return this._scene.accessories.has("umbrella");
  }

  _restart() {
    this._frame = 0;
    this._frameEnds = undefined;
  }

  _schedule() {
    clearTimeout(this._timer);
    const now = performance.now();
    this._frameEnds ??= now + this._frames[this._frame].ms;
    let wait = this._frameEnds - now;
    if (now < this._talkUntil) wait = Math.min(wait, TALK_INTERVAL);
    // Timers may fire a touch early: aim just past the step, not to draw it twice.
    if (this._raining) wait = Math.min(wait, RAIN_INTERVAL - (now % RAIN_INTERVAL) + 2);
    this._timer = setTimeout(() => this._advance(), Math.max(0, wait));
  }

  _advance() {
    const now = performance.now();
    if (now >= this._frameEnds) {
      this._frame = (this._frame + 1) % this._frames.length;
      this._frameEnds = now + this._frames[this._frame].ms;
    }
    this._draw();
    this._schedule();
  }

  _draw() {
    const now = performance.now();
    compose(this._image.data, {
      ...this._scene,
      frame: this._running
        ? this._frames[this._frame]
        : (this._frames.find((frame) => frame.still) ?? this._frames[0]),
      talking: now < this._talkUntil ? Math.floor(now / TALK_INTERVAL) % 2 === 0 : undefined,
      tick: this._frame,
      rain: this._running ? Math.floor(now / RAIN_INTERVAL) : 0,
    });
    this._context.putImageData(this._image, 0, 0);
  }
}
