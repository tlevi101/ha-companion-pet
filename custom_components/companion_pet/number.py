"""How long a pet does what it is told to."""

from homeassistant.components.number import NumberDeviceClass, NumberEntity, NumberMode
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DEFAULT_DURATIONS, DURATION_TURN, MAX_DURATION
from .entity import CompanionPetEntity
from .pet import CompanionPetConfigEntry

MIN_TURN = 5


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CompanionPetConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the durations."""
    async_add_entities(DurationNumber(entry, key) for key in DEFAULT_DURATIONS)


class DurationNumber(CompanionPetEntity, NumberEntity):
    """A number of seconds, where 0 means that there is no limit."""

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
        if key == DURATION_TURN:
            # Without an end there would be no turns.
            self._attr_native_min_value = MIN_TURN

    @property
    def native_value(self) -> int:
        """Return the duration."""
        return self.pet.durations[self._key]

    async def async_set_native_value(self, value: float) -> None:
        """Set the duration."""
        self.pet.set_duration(self._key, int(value))
