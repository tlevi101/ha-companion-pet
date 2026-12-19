"""Base entity of Companion Pet."""

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import DOMAIN
from .pet import CompanionPetConfigEntry


class CompanionPetEntity(Entity):
    """An entity that shows or changes one aspect of a pet."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry: CompanionPetConfigEntry, key: str) -> None:
        """Initialize the entity. The card finds it by its translation key."""
        self.pet = entry.runtime_data
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            entry_type=DeviceEntryType.SERVICE,
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
        )

    async def async_added_to_hass(self) -> None:
        """Follow the pet."""
        self.async_on_remove(self.pet.async_add_listener(self.async_write_ha_state))
