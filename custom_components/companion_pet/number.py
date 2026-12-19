"""How long a pet shows what it is told to."""

from homeassistant.components.number import NumberDeviceClass, NumberEntity, NumberMode
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import ATTR_ANIMATION, ATTR_MESSAGE, MAX_DURATION
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CompanionPetConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the durations."""
    async_add_entities(
        DurationNumber(entry, key) for key in (ATTR_ANIMATION, ATTR_MESSAGE)
    )


class DurationNumber(CompanionPetEntity, NumberEntity):
    """Seconds the next animation or message lasts, 0 until it changes."""

    _attr_device_class = NumberDeviceClass.DURATION
    _attr_entity_category = EntityCategory.CONFIG
    _attr_mode = NumberMode.BOX
    _attr_native_max_value = MAX_DURATION
    _attr_native_min_value = 0
    _attr_native_step = 1
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS

    def __init__(self, entry: CompanionPetConfigEntry, key: str) -> None:
        """Initialize the duration."""
        super().__init__(entry, f"{key}_duration")
        self._key = key

    @property
    def native_value(self) -> int:
        """Return the duration."""
        return self.pet.durations[self._key]

    async def async_set_native_value(self, value: float) -> None:
        """Set the duration."""
        self.pet.set_duration(self._key, int(value))
