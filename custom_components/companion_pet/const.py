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
ATTR_ENDS_AT: Final = "ends_at"
ATTR_MAX_DURATION: Final = "max_duration"
ATTR_MESSAGE: Final = "message"
ATTR_NEXT_ANIMATION: Final = "next_animation"
ATTR_PERSONALITY: Final = "personality"
ATTR_PLAYED_AS: Final = "played_as"
ATTR_QUEUE: Final = "queue"
ATTR_REPEAT: Final = "repeat"
ATTR_UNTIL: Final = "until"
ATTR_WHILE_ON: Final = "while_on"

SERVICE_CLEAR_QUEUE: Final = "clear_queue"
SERVICE_PLAY_ANIMATION: Final = "play_animation"
SERVICE_PLAY_ROUTINE: Final = "play_routine"
SERVICE_QUEUE_ANIMATION: Final = "queue_animation"
SERVICE_SAY: Final = "say"

# Feature of the text entity that can speak, as opposed to the personality.
FEATURE_SAY: Final = 1

# How many milliseconds it takes to play each animation once. Keep in step with
# ANIMATIONS in www/animations.js; tests/frontend checks it.
ANIMATIONS: Final = {
    "idle": 13700,
    "sleep": 3600,
    "wave": 1320,
    "happy": 900,
    "love": 2080,
    "celebrate": 1600,
    "thinking": 4140,
    "coffee": 5300,
    "check_watch": 2670,
    "shopping": 1040,
    "travel": 3080,
    "hot": 2080,
    "cold": 2960,
    "thunderstorm": 4960,
    "full_moon": 4540,
    "open_window": 3240,
    "ice_pack": 3200,
    "vacuum": 2520,
    "low_battery": 5850,
    "repair": 2400,
    "alert": 1170,
    "stretch": 4920,
    "exercise": 5700,
    "brush_teeth": 3140,
    "groom": 2200,
    "eat": 3200,
    "phone_support": 4650,
    "coding": 4380,
    "play": 2320,
    "music": 2080,
    "video_game": 2680,
    "movie": 3800,
    "read": 7620,
    "bath": 2400,
    "bedtime": 4050,
    "cuddle": 3200,
    "cuddle_sleep": 5600,
}
DEFAULT_ANIMATION: Final = "idle"

# Why an animation is shown.
PLAYED_AS_MOMENT: Final = "moment"
PLAYED_AS_QUEUE: Final = "queue"
PLAYED_AS_ROUTINE: Final = "routine"

ACCESSORIES: Final = ["umbrella", "scarf", "sunglasses"]

MAX_DURATION: Final = 86400
MAX_REPEAT: Final = 100

DURATION_ANIMATION: Final = "animation"
DURATION_MESSAGE: Final = "message"
DURATION_QUEUE: Final = "queue"
DURATION_ROUTINE: Final = "routine"
DURATION_TURN: Final = "turn"
# Seconds, which every pet can change with its number entities.
DEFAULT_DURATIONS: Final = {
    DURATION_ANIMATION: 0,
    DURATION_MESSAGE: 0,
    DURATION_ROUTINE: 300,
    DURATION_TURN: 300,
    DURATION_QUEUE: 7200,
}
