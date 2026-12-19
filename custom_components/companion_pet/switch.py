"""The accessories of a pet."""

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import ACCESSORIES
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CompanionPetConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the accessories."""
    async_add_entities(AccessorySwitch(entry, key) for key in ACCESSORIES)


class AccessorySwitch(CompanionPetEntity, SwitchEntity):
    """An accessory the pet can wear on top of any animation."""

    def __init__(self, entry: CompanionPetConfigEntry, key: str) -> None:
        """Initialize the accessory."""
        super().__init__(entry, key)
        self._accessory = key

    @property
    def is_on(self) -> bool:
        """Return if the pet has it."""
        return self._accessory in self.pet.accessories

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Put it on."""
        self.pet.wear(self._accessory, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Take it off."""
        self.pet.wear(self._accessory, False)
