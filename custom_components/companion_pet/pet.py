"""What a pet is doing, saying and wearing."""

from collections.abc import Callable
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store

from .const import (
    ACCESSORIES,
    ANIMATIONS,
    ATTR_ANIMATION,
    ATTR_MESSAGE,
    ATTR_PERSONALITY,
    CONF_CHARACTER,
    DEFAULT_ANIMATION,
    DEFAULT_CHARACTER,
    DOMAIN,
)

STORAGE_VERSION = 1
SAVE_DELAY = 1

type CompanionPetConfigEntry = ConfigEntry[Pet]


class Slot:
    """A value that can be replaced for a while.

    A value set without a time limit stays until the next change. One set with
    a limit is shown for that long, after which the slot falls back to the last
    value that had none.
    """

    def __init__(
        self, hass: HomeAssistant, value: str, on_change: Callable[[], None]
    ) -> None:
        """Initialize the slot."""
        self._hass = hass
        self._on_change = on_change
        self._cancel: CALLBACK_TYPE | None = None
        self.value = value
        self.lasting = value

    @callback
    def set(self, value: str, duration: float) -> None:
        """Show a value for a number of seconds, or until changed if 0."""
        self.stop()
        self.value = value
        if duration:
            self._cancel = async_call_later(self._hass, duration, self._expire)
        else:
            self.lasting = value
        self._on_change()

    @callback
    def stop(self) -> None:
        """Cancel the pending fallback."""
        if self._cancel:
            self._cancel()
            self._cancel = None

    @callback
    def _expire(self, _now: Any) -> None:
        """Fall back to the lasting value."""
        self._cancel = None
        self.value = self.lasting
        self._on_change()


class Pet:
    """The state the entities of one pet share.

    The timing lives here rather than in the card, so every screen showing the
    pet changes at the same moment.
    """

    def __init__(self, hass: HomeAssistant, entry: CompanionPetConfigEntry) -> None:
        """Initialize the pet."""
        self.character: str = entry.data.get(CONF_CHARACTER, DEFAULT_CHARACTER)
        self.personality = ""
        self.accessories: set[str] = set()
        self.durations: dict[str, int] = {ATTR_ANIMATION: 0, ATTR_MESSAGE: 0}
        self._listeners: set[Callable[[], None]] = set()
        self._animation = Slot(hass, DEFAULT_ANIMATION, self._changed)
        self._message = Slot(hass, "", self._changed)
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, storage_key(entry)
        )

    @property
    def animation(self) -> str:
        """Return the animation being played."""
        return self._animation.value

    @property
    def message(self) -> str:
        """Return the text in the speech bubble, empty for no bubble."""
        return self._message.value

    async def async_load(self) -> None:
        """Restore the pet as it was, without anything that had a time limit."""
        if not (data := await self._store.async_load()):
            return
        if (animation := data[ATTR_ANIMATION]) in ANIMATIONS:
            self._animation.value = self._animation.lasting = animation
        self._message.value = self._message.lasting = data[ATTR_MESSAGE]
        self.durations.update(data["durations"])
        self.accessories = set(data["accessories"]) & set(ACCESSORIES)
        # Pets from before 0.5.0 have none.
        self.personality = data.get(ATTR_PERSONALITY, "")

    async def async_unload(self) -> None:
        """Stop the timers and write the last state."""
        self._animation.stop()
        self._message.stop()
        await self._store.async_save(self._data())

    @callback
    def play(self, animation: str, duration: float | None = None) -> None:
        """Play an animation, by default for the configured duration."""
        if duration is None:
            duration = self.durations[ATTR_ANIMATION]
        self._animation.set(animation, duration)

    @callback
    def say(self, message: str, duration: float | None = None) -> None:
        """Show a message, by default for the configured duration."""
        if duration is None:
            duration = self.durations[ATTR_MESSAGE]
        # An empty message clears the bubble, so it must not time out.
        self._message.set(message, duration if message else 0)

    @callback
    def set_duration(self, key: str, duration: int) -> None:
        """Set how long what comes next is shown."""
        self.durations[key] = duration
        self._changed()

    @callback
    def set_personality(self, personality: str) -> None:
        """Describe the pet, for whoever writes its messages."""
        self.personality = personality
        self._changed()

    @callback
    def wear(self, accessory: str, worn: bool) -> None:
        """Put an accessory on or take it off."""
        if worn:
            self.accessories.add(accessory)
        else:
            self.accessories.discard(accessory)
        self._changed()

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> CALLBACK_TYPE:
        """Call a listener on every change."""
        self._listeners.add(listener)
        return lambda: self._listeners.discard(listener)

    @callback
    def _changed(self) -> None:
        """Tell the entities and save."""
        self._store.async_delay_save(self._data, SAVE_DELAY)
        for listener in list(self._listeners):
            listener()

    @callback
    def _data(self) -> dict[str, Any]:
        """Return what has to survive a restart."""
        return {
            ATTR_ANIMATION: self._animation.lasting,
            ATTR_MESSAGE: self._message.lasting,
            ATTR_PERSONALITY: self.personality,
            "durations": self.durations,
            "accessories": sorted(self.accessories),
        }


def storage_key(entry: CompanionPetConfigEntry) -> str:
    """Return the storage key of a pet."""
    return f"{DOMAIN}.{entry.entry_id}"


async def async_remove_storage(
    hass: HomeAssistant, entry: CompanionPetConfigEntry
) -> None:
    """Delete what was stored about a pet."""
    await Store[dict[str, Any]](
        hass, STORAGE_VERSION, storage_key(entry)
    ).async_remove()
