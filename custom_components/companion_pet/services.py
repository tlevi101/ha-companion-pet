"""Actions of Companion Pet."""

import voluptuous as vol

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_platform_entity_service

from .const import (
    ANIMATIONS,
    ATTR_ANIMATION,
    ATTR_DURATION,
    ATTR_MESSAGE,
    DOMAIN,
    FEATURE_SAY,
    MAX_DURATION,
    SERVICE_PLAY_ANIMATION,
    SERVICE_SAY,
)

DURATION = vol.All(vol.Coerce(float), vol.Range(min=0, max=MAX_DURATION))


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    """Register the actions."""
    async_register_platform_entity_service(
        hass,
        DOMAIN,
        SERVICE_PLAY_ANIMATION,
        entity_domain=Platform.SELECT,
        schema={
            vol.Required(ATTR_ANIMATION): vol.In(ANIMATIONS),
            vol.Optional(ATTR_DURATION): DURATION,
        },
        func="async_play_animation",
    )
    async_register_platform_entity_service(
        hass,
        DOMAIN,
        SERVICE_SAY,
        entity_domain=Platform.TEXT,
        schema={
            vol.Required(ATTR_MESSAGE): cv.string,
            vol.Optional(ATTR_DURATION): DURATION,
        },
        func="async_say",
        required_features=[FEATURE_SAY],
    )
