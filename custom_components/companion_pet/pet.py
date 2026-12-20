"""What a pet is doing, saying and wearing."""

from collections.abc import Callable
from datetime import datetime
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import (
    ACCESSORIES,
    ATTR_ANIMATION,
    ATTR_MESSAGE,
    ATTR_PERSONALITY,
    ATTR_QUEUE,
    CONF_CHARACTER,
    DEFAULT_CHARACTER,
    DEFAULT_DURATIONS,
    DOMAIN,
    DURATION_ANIMATION,
    DURATION_MESSAGE,
    DURATION_QUEUE,
    DURATION_ROUTINE,
)
from .playlist import Playlist
from .slot import Slot

STORAGE_VERSION = 1
SAVE_DELAY = 1

type CompanionPetConfigEntry = ConfigEntry[Pet]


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
        self.durations: dict[str, int] = dict(DEFAULT_DURATIONS)
        self._listeners: set[Callable[[], None]] = set()
        self._playlist = Playlist(hass, self.durations, self._changed)
        self._message = Slot(hass, "", self._changed)
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, storage_key(entry)
        )

    @property
    def animation(self) -> str:
        """Return the animation being played."""
        return self._playlist.animation

    @property
    def playing(self) -> tuple[str, datetime | None, str | None]:
        """Return how the animation is played, when it ends and what comes then."""
        return self._playlist.playing

    @property
    def queue(self) -> list[dict[str, str | None]]:
        """Return the animations in the queue, in the order of their turns."""
        return self._playlist.queue

    @property
    def message(self) -> str:
        """Return the text in the speech bubble, empty for no bubble."""
        return self._message.value

    async def async_load(self) -> None:
        """Restore the pet as it was, without anything that had a time limit."""
        if not (data := await self._store.async_load()):
            return
        self._message.value = self._message.lasting = data[ATTR_MESSAGE]
        self.durations.update(data["durations"])
        self.accessories = set(data["accessories"]) & set(ACCESSORIES)
        # Pets from before 0.5.0 have no personality, from before 0.8.0 no queue.
        self.personality = data.get(ATTR_PERSONALITY, "")
        self._playlist.restore(data[ATTR_ANIMATION], data.get(ATTR_QUEUE, []))

    async def async_unload(self) -> None:
        """Stop the timers and write the last state."""
        self._playlist.stop()
        self._message.stop()
        await self._store.async_save(self._data())

    @callback
    def play(self, animation: str, duration: float | None = None) -> None:
        """Play an animation, by default for the configured duration."""
        if duration is None:
            duration = self.durations[DURATION_ANIMATION]
        self._playlist.play(animation, duration)

    @callback
    def play_routine(self, animation: str, duration: float | None = None) -> None:
        """Play an animation for when there is nothing else to show."""
        if duration is None:
            duration = self.durations[DURATION_ROUTINE]
        self._playlist.play_routine(animation, duration)

    @callback
    def queue_animation(
        self, animation: str, while_on: str | None, duration: float | None = None
    ) -> None:
        """Let an animation take turns with the others in the queue."""
        if duration is None:
            duration = self.durations[DURATION_QUEUE]
        self._playlist.add(animation, while_on, duration)

    @callback
    def clear_queue(self, animation: str | None = None) -> None:
        """Take one animation out of the queue, or all of them."""
        self._playlist.remove(animation)

    @callback
    def say(self, message: str, duration: float | None = None) -> None:
        """Show a message, by default for the configured duration."""
        if duration is None:
            duration = self.durations[DURATION_MESSAGE]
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
            ATTR_ANIMATION: self._playlist.lasting,
            ATTR_MESSAGE: self._message.lasting,
            ATTR_PERSONALITY: self.personality,
            ATTR_QUEUE: self.queue,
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
