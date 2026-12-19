"""The speech bubble and the personality of a pet."""

from homeassistant.components.text import TextEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import ATTR_MESSAGE, ATTR_PERSONALITY, FEATURE_SAY
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CompanionPetConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the message and the personality."""
    async_add_entities(
        [MessageText(entry, ATTR_MESSAGE), PersonalityText(entry, ATTR_PERSONALITY)]
    )


class MessageText(CompanionPetEntity, TextEntity):
    """The text in the speech bubble."""

    _attr_supported_features = FEATURE_SAY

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


class PersonalityText(CompanionPetEntity, TextEntity):
    """What the pet is like, to be used in the prompt of an AI task.

    The integration itself does nothing with it.
    """

    _attr_entity_category = EntityCategory.CONFIG

    @property
    def native_value(self) -> str:
        """Return the description."""
        return self.pet.personality

    async def async_set_value(self, value: str) -> None:
        """Change the description."""
        self.pet.set_personality(value.strip())
