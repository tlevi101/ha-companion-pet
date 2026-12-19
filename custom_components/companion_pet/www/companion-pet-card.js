import { Player } from "./player.js";
import { ANIMATIONS, HEIGHT, WIDTH } from "./stage.js";

const PLATFORM = "companion_pet";
const ACCESSORIES = ["umbrella", "scarf", "sunglasses"];
const MOTIONS = ["auto", "always"];

// Sizes in CSS pixels.
const PADDING = 8;
const STACK_BELOW = 290; // narrower than this, the bubble goes above the pet
const BUBBLE_MIN_WIDTH = 130;
const BUBBLE_MIN_HEIGHT = 56;
const DEFAULT_SCALE = 3; // when the dashboard does not dictate a height
const MAX_SCALE = 16;
const DEFAULT_ROWS = 3;

const MIN_FONT_SIZE = 11;
const MAX_FONT_SIZE = 32;

const PETTING_MS = 1800;

const TEXTS = {
  en: {
    entity: "Pet",
    entity_helper: "The animation entity of the pet. Its other entities are found through the device.",
    transparent: "Without card background",
    motion: "Motion",
    motion_helper: "Always suits a display on the wall, where the rest of the device should stay calm.",
    motion_auto: "Still if the device asks for reduced motion",
    motion_always: "Always",
    tap_action: "Tap action",
    tap_action_helper: "By default the pet enjoys being petted.",
    missing: "I can't find my home:",
  },
  hu: {
    entity: "Kisállat",
    entity_helper: "A kisállat animáció entitása. A többi entitását az eszközön keresztül találja meg.",
    transparent: "Kártyaháttér nélkül",
    motion: "Mozgás",
    motion_helper: "A „Mindig” falra szerelt kijelzőhöz jó, ahol az eszköz többi része maradjon nyugodt.",
    motion_auto: "Áll, ha az eszköz csökkentett mozgást kér",
    motion_always: "Mindig",
    tap_action: "Koppintás művelete",
    tap_action_helper: "Alapértelmezetten örül a simogatásnak.",
    missing: "Nem találom az otthonom:",
  },
};

const translate = (key) => {
  const language = document.querySelector("home-assistant")?.hass?.language ?? "en";
  return (TEXTS[language.split("-")[0]] ?? TEXTS.en)[key];
};

const isAnimation = (hass, entityId) => {
  const entry = hass.entities?.[entityId];
  return entry?.platform === PLATFORM && entry.translation_key === "animation";
};

const findPet = (hass) =>
  Object.keys(hass.entities ?? {}).find((entityId) => isAnimation(hass, entityId));

/** Map the entities of the pet's device by their translation key. */
const siblings = (hass, entityId) => {
  const device = hass.entities?.[entityId]?.device_id;
  if (!device) return {};
  return Object.fromEntries(
    Object.values(hass.entities)
      .filter((entry) => entry.device_id === device && entry.platform === PLATFORM)
      .map((entry) => [entry.translation_key, entry.entity_id]),
  );
};

const template = document.createElement("template");
template.innerHTML = `
  <style>
    :host {
      display: block;
      height: 100%;
      --_paper: var(--companion-pet-bubble-background, #fffaf0);
      --_ink: var(--companion-pet-bubble-color, #4a2f1d);
    }
    ha-card {
      height: 100%;
      box-sizing: border-box;
      overflow: hidden;
    }
    ha-card.transparent {
      background: none;
      border: none;
      box-shadow: none;
      backdrop-filter: none;
    }
    .scene {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 6px;
      height: 100%;
      box-sizing: border-box;
      padding: ${PADDING}px;
    }
    .scene.stacked {
      flex-direction: column-reverse;
      align-items: center;
      justify-content: flex-start;
      gap: 8px;
    }
    canvas {
      flex: none;
      image-rendering: pixelated;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    canvas:focus-visible {
      outline: 2px solid var(--primary-color);
      border-radius: 4px;
    }
    .bubble {
      position: relative;
      display: flex;
      flex: 0 1 auto;
      align-self: center;
      min-width: 0;
      min-height: 0;
      max-width: min(100% - 6px, 26em);
      max-height: calc(100% - 6px);
      margin: 3px;
      font-size: 15px;
      color: var(--_ink);
      background: var(--_paper);
      box-shadow:
        0 -3px var(--_ink),
        0 3px var(--_ink),
        -3px 0 var(--_ink),
        3px 0 var(--_ink);
      animation: pop 200ms steps(3);
    }
    .bubble[hidden] {
      display: none;
    }
    .text {
      overflow: auto;
      scrollbar-width: none;
      padding: 6px 10px;
      line-height: 1.3;
      font-weight: 500;
      overflow-wrap: anywhere;
      white-space: pre-line;
    }
    .more .text {
      mask-image: linear-gradient(#000 calc(100% - 1.5em), transparent);
    }
    svg {
      position: absolute;
      left: -15px;
      top: calc(50% - 10.5px);
      width: 15px;
      height: 21px;
    }
    .stacked svg {
      left: calc(50% - 7.5px);
      top: calc(100% - 3px);
      transform: rotate(-90deg);
    }
    .ink { fill: var(--_ink); }
    .paper { fill: var(--_paper); }
    @keyframes pop {
      from { transform: scale(0.6); }
    }
    .still .bubble {
      animation: none;
    }
  </style>
  <ha-card>
    <div class="scene">
      <canvas role="button" tabindex="0"></canvas>
      <div class="bubble" hidden>
        <svg viewBox="0 0 5 7" shape-rendering="crispEdges" aria-hidden="true">
          <path class="ink" d="M4 0h1v7h-1v-1h-2v-1h-1v-1h-1v-1h1v-1h1v-1h2z" />
          <path class="paper" d="M4 1h1v5h-1v-1h-2v-1h-1v-1h1v-1h2z" />
        </svg>
        <div class="text" role="status"></div>
      </div>
    </div>
  </ha-card>
`;

class CompanionPetCard extends HTMLElement {
  static getStubConfig(hass) {
    const entity = findPet(hass);
    return entity ? { entity } : {};
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: "entity",
          required: true,
          selector: { entity: { filter: { integration: PLATFORM, domain: "select" } } },
        },
        { name: "transparent", selector: { boolean: {} } },
        {
          name: "motion",
          default: "auto",
          selector: {
            select: {
              mode: "dropdown",
              options: MOTIONS.map((value) => ({ value, label: translate(`motion_${value}`) })),
            },
          },
        },
        { name: "tap_action", selector: { ui_action: {} } },
      ],
      computeLabel: ({ name }) => translate(name),
      computeHelper: ({ name }) => translate(`${name}_helper`),
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(template.content.cloneNode(true));
    const find = (selector) => this.shadowRoot.querySelector(selector);
    this._card = find("ha-card");
    this._scene = find(".scene");
    this._canvas = find("canvas");
    this._bubble = find(".bubble");
    this._text = find(".text");
    this._player = new Player(this._canvas);
    this._reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    this._message = "";

    this._canvas.addEventListener("click", () => this._tap());
    this._canvas.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      this._tap();
    });
    this._onVisibility = () => this._playOrPause();
  }

  setConfig(config) {
    if (config.entity !== undefined && typeof config.entity !== "string") {
      throw new Error("entity must be the animation entity of a pet");
    }
    if (config.motion !== undefined && !MOTIONS.includes(config.motion)) {
      throw new Error(`motion must be one of: ${MOTIONS.join(", ")}`);
    }
    this._config = config;
    this._registry = undefined;
    this._playOrPause();
    this._card.classList.toggle("transparent", Boolean(config.transparent));
    if (this._hass) this._update();
    this._resize();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._config) this._update();
  }

  /** Set by Home Assistant: "grid" in a sections view, "panel" in a panel view. */
  set layout(layout) {
    this._layout = layout;
    this._resize();
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 12, rows: DEFAULT_ROWS, min_columns: 3, min_rows: 2 };
  }

  connectedCallback() {
    this._resizer = new ResizeObserver(() => this._resize());
    this._resizer.observe(this);
    this._observer = new IntersectionObserver(([entry]) => {
      this._onScreen = entry.isIntersecting;
      this._playOrPause();
    });
    this._observer.observe(this);
    document.addEventListener("visibilitychange", this._onVisibility);
    this._reducedMotion.addEventListener("change", this._onVisibility);
  }

  disconnectedCallback() {
    this._resizer.disconnect();
    this._observer.disconnect();
    document.removeEventListener("visibilitychange", this._onVisibility);
    this._reducedMotion.removeEventListener("change", this._onVisibility);
    this._onScreen = false;
    this._player.stop();
    if (this._petting) {
      clearTimeout(this._petting);
      this._petting = undefined;
      this._render();
    }
  }

  /** Whether the device asks for reduced motion and the card follows that. */
  get _still() {
    return this._config?.motion !== "always" && this._reducedMotion.matches;
  }

  _playOrPause() {
    this._scene.classList.toggle("still", this._still);
    if (this._onScreen && !document.hidden && !this._still) {
      this._player.start();
    } else {
      this._player.stop();
    }
  }

  /** Look up the entities, but only when the registry or the config changed. */
  _resolve() {
    const { entities } = this._hass;
    if (this._registry === entities) return false;
    this._registry = entities;
    this._entityId = this._config.entity ?? findPet(this._hass);
    this._ids = siblings(this._hass, this._entityId);
    return true;
  }

  _update() {
    const changed = this._resolve();
    const { states } = this._hass;
    const keys = ["animation", "message", ...ACCESSORIES];
    const next = keys.map((key) => states[this._ids[key]]);
    // hass changes with every state in the house, the pet rarely does.
    if (!changed && next.every((state, i) => state === this._states[i])) return;
    this._states = next;
    this._render();
  }

  _render() {
    const [animation, message, ...accessories] = this._states;
    const known = animation && animation.state in ANIMATIONS;
    this._player.show({
      character: animation?.attributes.character,
      animation: this._petting ? "happy" : known ? animation.state : "idle",
      accessories: new Set(ACCESSORIES.filter((_, i) => accessories[i]?.state === "on")),
    });

    const name = this._hass.devices?.[this._hass.entities?.[this._entityId]?.device_id];
    this._canvas.setAttribute(
      "aria-label",
      [name?.name_by_user ?? name?.name, animation && this._hass.formatEntityState?.(animation)]
        .filter(Boolean)
        .join(": ") || "Companion Pet",
    );

    if (this._config.entity && !animation) {
      this._say(`${translate("missing")} ${this._config.entity}`);
    } else {
      const spoken = message && !["unavailable", "unknown"].includes(message.state);
      this._say(spoken ? message.state : "");
    }
    this._rendered = true;
  }

  _say(message) {
    if (message === this._message) return;
    const from = this._canvas.offsetLeft;
    this._message = message;
    this._text.textContent = message;
    this._text.scrollTop = 0;
    this._bubble.hidden = !message;
    this._fitText();
    // What was already there when the card appeared is not news.
    if (!this._rendered) return;

    if (message) {
      this._player.talk(Math.min(4000, 600 + message.length * 40));
    }
    // Step aside for the bubble instead of jumping.
    const moved = from - this._canvas.offsetLeft;
    if (moved && this._onScreen && !this._still) {
      this._canvas.animate(
        [{ transform: `translateX(${moved}px)` }, { transform: "none" }],
        { duration: 300, easing: "steps(6)" },
      );
    }
  }

  _tap() {
    if (this._config.tap_action) {
      this.dispatchEvent(
        new CustomEvent("hass-action", {
          bubbles: true,
          composed: true,
          detail: { config: { ...this._config, entity: this._entityId }, action: "tap" },
        }),
      );
      return;
    }
    clearTimeout(this._petting);
    this._petting = setTimeout(() => {
      this._petting = undefined;
      this._render();
    }, PETTING_MS);
    this._render();
  }

  /**
   * Pick the largest size at which every sprite pixel covers a whole number of
   * device pixels, leaving room for a bubble whether there is one or not, so
   * the pet does not change size when it speaks.
   */
  _resize() {
    const width = this.clientWidth - 2 * PADDING;
    if (width <= 0) return;
    const height = this.clientHeight - 2 * PADDING;
    const fixedHeight =
      this._layout === "panel" ||
      (this._layout === "grid" &&
        (this._config?.grid_options?.rows ?? DEFAULT_ROWS) !== "auto");
    const stacked = width < STACK_BELOW || (fixedHeight && height > width);

    let scale = fixedHeight ? MAX_SCALE : DEFAULT_SCALE;
    scale = Math.min(scale, (stacked ? width : width - BUBBLE_MIN_WIDTH - 24) / WIDTH);
    if (fixedHeight) {
      const reserved = stacked ? Math.min(BUBBLE_MIN_HEIGHT, height * 0.35) : 0;
      scale = Math.min(scale, (height - reserved) / HEIGHT);
    }
    const ratio = window.devicePixelRatio || 1;
    scale = Math.max(1, Math.floor(scale * ratio)) / ratio;

    this._scene.classList.toggle("stacked", stacked);
    this._canvas.style.width = `${WIDTH * scale}px`;
    this._canvas.style.height = `${HEIGHT * scale}px`;
    this._fontSize = Math.round(
      Math.min(MAX_FONT_SIZE, Math.max(stacked ? 13 : 14, 7 + 2.6 * scale)),
    );
    this._fitText();
  }

  /** Shrink the text until it fits. Nobody scrolls on a tablet on the wall. */
  _fitText() {
    if (this._bubble.hidden || !this._fontSize) return;
    const overflows = () => this._text.scrollHeight > this._text.clientHeight + 1;
    let size = this._fontSize;
    do {
      this._bubble.style.fontSize = `${size}px`;
    } while (overflows() && --size >= MIN_FONT_SIZE);
    this._bubble.classList.toggle("more", overflows());
  }
}

if (!customElements.get("companion-pet-card")) {
  customElements.define("companion-pet-card", CompanionPetCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "companion-pet-card",
    name: "Companion Pet",
    description: "A pixel art pet that shows what your automations tell it to.",
    preview: true,
    documentationURL: "https://github.com/tlevi101/ha-companion-pet",
    getEntitySuggestion: (hass, entityId) =>
      isAnimation(hass, entityId)
        ? { config: { type: "custom:companion-pet-card", entity: entityId } }
        : null,
  });
}
