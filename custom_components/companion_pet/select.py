"""The animation of a pet."""

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.const import STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import (
    ANIMATIONS,
    ATTR_ANIMATION,
    ATTR_CHARACTER,
    ATTR_ENDS_AT,
    ATTR_NEXT_ANIMATION,
    ATTR_PLAYED_AS,
    ATTR_QUEUE,
    DEFAULT_ANIMATION,
    DOMAIN,
)
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry
from .playlist import as_text

OPTIONS = list(ANIMATIONS)

# Shown while idle instead of the owl in icons.json.
IDLE_ICONS = {"husky": "mdi:dog"}


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CompanionPetConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the animation."""
    async_add_entities([AnimationSelect(entry, ATTR_ANIMATION)])


class AnimationSelect(CompanionPetEntity, SelectEntity):
    """The animation being played."""

    _attr_options = OPTIONS
    _unrecorded_attributes = frozenset(
        {ATTR_CHARACTER, ATTR_ENDS_AT, ATTR_NEXT_ANIMATION, ATTR_PLAYED_AS, ATTR_QUEUE}
    )

    @property
    def current_option(self) -> str:
        """Return the animation being played."""
        return self.pet.animation

    @property
    def icon(self) -> str | None:
        """Show what kind of pet it is, unless it is doing something."""
        if self.pet.animation == DEFAULT_ANIMATION:
            return IDLE_ICONS.get(self.pet.character)
        return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Tell why the animation is shown, and the card which character to draw."""
        played_as, ends_at, next_animation = self.pet.playing
        return {
            ATTR_PLAYED_AS: played_as,
            ATTR_ENDS_AT: as_text(ends_at),
            ATTR_NEXT_ANIMATION: next_animation,
            ATTR_QUEUE: self.pet.queue,
            ATTR_CHARACTER: self.pet.character,
        }

    async def async_select_option(self, option: str) -> None:
        """Play an animation for the configured duration."""
        self.pet.play(option)

    async def async_play_animation(
        self,
        animation: str,
        duration: float | None = None,
        repeat: int | None = None,
    ) -> None:
        """Play an animation at once."""
        self.pet.play(animation, _seconds(animation, duration, repeat))

    async def async_play_routine(
        self,
        animation: str,
        duration: float | None = None,
        repeat: int | None = None,
    ) -> None:
        """Play an animation when there is nothing else to show."""
        self.pet.play_routine(animation, _seconds(animation, duration, repeat))

    async def async_queue_animation(
        self,
        animation: str,
        while_on: str | None = None,
        max_duration: float | None = None,
    ) -> None:
        """Put an animation in the queue, unless it is over already."""
        if while_on:
            if not (state := self.hass.states.get(while_on)):
                raise ServiceValidationError(
                    translation_domain=DOMAIN,
                    translation_key="entity_not_found",
                    translation_placeholders={"entity_id": while_on},
                )
            if state.state not in (STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN):
                self.pet.clear_queue(animation)
                return
        self.pet.queue_animation(animation, while_on, max_duration)

    async def async_clear_queue(self, animation: str | None = None) -> None:
        """Take one animation out of the queue, or all of them."""
        self.pet.clear_queue(animation)


def _seconds(
    animation: str, duration: float | None, repeat: int | None
) -> float | None:
    """Return how long to play an animation, None if nothing was said about it."""
    return duration if repeat is None else repeat * ANIMATIONS[animation] / 1000
