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
    ATTR_MAX_DURATION,
    ATTR_MESSAGE,
    ATTR_REPEAT,
    ATTR_WHILE_ON,
    DOMAIN,
    FEATURE_SAY,
    MAX_DURATION,
    MAX_REPEAT,
    SERVICE_CLEAR_QUEUE,
    SERVICE_PLAY_ANIMATION,
    SERVICE_PLAY_ROUTINE,
    SERVICE_QUEUE_ANIMATION,
    SERVICE_SAY,
)

ANIMATION = vol.In(ANIMATIONS)
DURATION = vol.All(vol.Coerce(float), vol.Range(min=0, max=MAX_DURATION))
PLAY = {
    vol.Required(ATTR_ANIMATION): ANIMATION,
    vol.Exclusive(ATTR_DURATION, "length"): DURATION,
    vol.Exclusive(ATTR_REPEAT, "length"): vol.All(
        vol.Coerce(int), vol.Range(min=1, max=MAX_REPEAT)
    ),
}


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    """Register the actions."""
    for action, schema in (
        (SERVICE_PLAY_ANIMATION, PLAY),
        (SERVICE_PLAY_ROUTINE, PLAY),
        (
            SERVICE_QUEUE_ANIMATION,
            {
                vol.Required(ATTR_ANIMATION): ANIMATION,
                vol.Optional(ATTR_WHILE_ON): cv.entity_id,
                vol.Optional(ATTR_MAX_DURATION): DURATION,
            },
        ),
        (SERVICE_CLEAR_QUEUE, {vol.Optional(ATTR_ANIMATION): ANIMATION}),
    ):
        async_register_platform_entity_service(
            hass,
            DOMAIN,
            action,
            entity_domain=Platform.SELECT,
            schema=schema,
            func=f"async_{action}",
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
