"""The animation of a pet."""

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import ANIMATIONS, ATTR_ANIMATION, ATTR_CHARACTER, DEFAULT_ANIMATION
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry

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

    _attr_options = ANIMATIONS
    _unrecorded_attributes = frozenset({ATTR_CHARACTER})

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
        """Tell the card which character to draw."""
        return {ATTR_CHARACTER: self.pet.character}

    async def async_select_option(self, option: str) -> None:
        """Play an animation for the configured duration."""
        self.pet.play(option)

    async def async_play_animation(
        self, animation: str, duration: float | None = None
    ) -> None:
        """Play an animation for a given duration."""
        self.pet.play(animation, duration)
