"""Constants for Companion Pet."""

from typing import Final

DOMAIN: Final = "companion_pet"

CONF_CHARACTER: Final = "character"
DEFAULT_CHARACTER: Final = "barn_owl"
# Keep in step with CHARACTERS in www/stage.js; tests/frontend checks it.
CHARACTERS: Final = ["barn_owl", "husky"]

ATTR_ANIMATION: Final = "animation"
ATTR_CHARACTER: Final = "character"
ATTR_DURATION: Final = "duration"
ATTR_MESSAGE: Final = "message"
ATTR_PERSONALITY: Final = "personality"

SERVICE_PLAY_ANIMATION: Final = "play_animation"
SERVICE_SAY: Final = "say"

# Feature of the text entity that can speak, as opposed to the personality.
FEATURE_SAY: Final = 1

# Keep in step with ANIMATIONS in www/stage.js; tests/frontend checks it.
ANIMATIONS: Final = [
    "idle",
    "sleep",
    "wave",
    "happy",
    "ice_pack",
    "check_watch",
    "open_window",
    "alert",
]
DEFAULT_ANIMATION: Final = "idle"

ACCESSORIES: Final = ["umbrella", "scarf", "sunglasses"]

MAX_DURATION: Final = 86400
