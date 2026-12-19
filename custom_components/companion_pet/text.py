"""The speech bubble of a pet."""

from homeassistant.components.text import TextEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import ATTR_MESSAGE
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CompanionPetConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the message."""
    async_add_entities([MessageText(entry, ATTR_MESSAGE)])


class MessageText(CompanionPetEntity, TextEntity):
    """The text in the speech bubble."""

    @property
    def native_value(self) -> str:
        """Return the text in the speech bubble."""
        return self.pet.message

    async def async_set_value(self, value: str) -> None:
        """Show a message for the configured duration."""
        self.pet.say(value.strip())

    async def async_say(self, message: str, duration: float | None = None) -> None:
        """Show a message for a given duration.

        Generated text does not always respect a length limit, and a shortened
        message beats a failed automation.
        """
        message = message.strip()
        if len(message) > self.max:
            message = f"{message[: self.max - 1].rstrip()}…"
        self.pet.say(message, duration)
