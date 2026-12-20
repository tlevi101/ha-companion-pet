# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Companion Pet is a Home Assistant custom integration (2026.11+) that brings its own Lovelace card: a pixel art pet, either a barn owl or a husky. It is plain Python and plain JavaScript modules, with no build step and no runtime dependencies.

## Commands

```sh
npm test                                                                  # sprites and animations (Node 22 in CI)
node --test --test-name-pattern="rains" tests/frontend/sprites.test.js    # a single frontend test

pip install -r requirements_test.txt                                      # needs Python 3.14
pytest                                                                    # integration
pytest tests/integration/test_pet.py -k test_clearing_a_timed_message     # a single integration test
ruff check . && ruff format --check .

node tools/render.mjs sheet sheet.png 6 wave,happy umbrella,scarf husky   # every frame as an image: look at it after drawing
npm run assets                                                            # regenerate brand/ icons, www/icons/ and docs/ previews from the sprites
```

`requirements_test.txt` pins the Home Assistant version the tests run on, through `pytest-homeassistant-custom-component`. It can be older than the minimum in `hacs.json`. CI also runs hassfest and the HACS validation.

## Design rule

The pet knows nothing about the user's home. It is driven only by its own entities, and automations set those. Do not read other sensors or assume a certain dashboard in the integration or the card. The one exception is `while_on` of `queue_animation`: an entity that an automation names, watched only to see when it is not on any more.

## Architecture

**State lives on the server.** One config entry is one pet is one service device. `Pet` (`pet.py`, stored in `entry.runtime_data`) holds everything, and the select, text, number and switch entities are thin views that listen to it. `Slot` (`slot.py`) implements the timing: a value with a duration falls back to the last value that had none. `Playlist` (`playlist.py`) decides which animation is shown, from three layers: a moment, the queue whose requests take turns, and the routine. It also tells how the animation is played, until when and what comes next, which the select shows as attributes. The rules are in the README under "What plays when", and each has a test in `test_playlist.py`. Because the timers run here and not in the card, every screen changes at once. Timed values are not stored, so after a restart the pet is back at its lasting state and its queue. Stored data from older versions lacks newer keys: read those with a default in `Pet.async_load`.

A pet has two text entities. Only the message can be a target of `companion_pet.say` (`FEATURE_SAY`); the personality is just kept for the AI prompts in users' automations.

**The integration serves the card itself**, without a dashboard resource. `__init__.py` serves `www/` at `/companion_pet/<manifest version>/` and registers the card with `add_extra_js_url`. The version in the path is the only cache busting, so **any change in `www/` needs a version bump in `manifest.json`** to reach browsers that already loaded the card.

**Notification icons** are prerendered PNGs in `www/icons/` (the owl, for historical reasons), `www/icons/<character>/` and a `glow/` folder in each, drawn by `tools/icons.mjs` with the real `compose()`. They are served at `/companion_pet/icons/`, without a version, because users' automations contain that URL: never change the path or the file names. The integration only provides the pictures; sending notifications is left to automations. After changing anything that is drawn, run `npm run assets`, or the frontend tests fail.

**The card finds entities by translation key.** It is configured with the `animation` select, then looks up the others on the same device by `translation_key`. Entity IDs are localized and can be renamed, so never rely on them; renaming a translation key breaks the card.

**Rendering**, from the bottom up in `www/`:
- `sprite.js`: sprites are rows of text, one palette character per pixel, `.` for transparent.
- `barn-owl.js` and `husky.js` are characters of the same shape (body parts, poses of the limbs, expressions, anchors for what it wears). Animations only name poses, expressions and anchors, so every character must have all of them. `bowed`, `poses` (`lying`, `crouching`, `stretching`, `curled`), `tail.wags` and `tail.hangs` are optional extras: a character without the pose plays the same frames sitting, with the limbs they name. `props.js` has the accessories and effects that all characters share.
- `animations.js`: `ANIMATIONS` describes each frame as its difference from standing still; the comment at the top lists what a frame can have. `only` holds what differs for one character, and `as` names the character to draw whoever plays it (both pets cuddle in one picture).
- `stage.js`: `compose()` paints a frame into an RGBA buffer without touching the DOM, which is why the tests and `tools/render.mjs` can use it in Node.
- `player.js`: one `setTimeout` per frame. Talking and rain shorten the wait, and nothing is scheduled while stopped.
- `companion-pet-card.js`: layout, speech bubble, editor and the decision to play or pause (off screen, hidden tab, reduced motion unless `motion: always`). It scales the canvas to whole device pixels.

The card has to stay light enough for an old wall tablet. `hass` changes with every state in the house, so `_update()` returns early unless one of the pet's own entities changed.

## Changes that span several files

- **Animation:** `ANIMATIONS` in `const.py` and in `animations.js` (a frontend test compares them, including the order and the length in milliseconds, which `repeat` needs), `services.yaml`, `icons.json`, both translations (three lists each) and the tables in the README, then `npm run assets`.
- **Accessory:** `ACCESSORIES` in `const.py` and in `companion-pet-card.js`, drawing in `props.js` and `compose()`, `tools/icons.mjs` (doubles the number of icons, now 1184), `icons.json` and both translations.
- **Card option:** `getConfigForm()` and `TEXTS` (`en` and `hu`) in the card, plus the options table in the README.
- **Character:** a file shaped like `barn-owl.js`, `CHARACTERS` in `stage.js` and in `const.py` (compared by a test), `IDLE_ICONS` in `select.py`, `selector.character` in both translations, then `npm run assets`.
- **Stage size:** positions in `animations.js`, `stage.js` and the character files are absolute stage pixels.

Translations are `translations/en.json` and `hu.json`; there is no `strings.json`.
