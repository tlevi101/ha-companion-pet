"""A pixel art companion for your dashboards."""

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from .const import DOMAIN
from .pet import CompanionPetConfigEntry, Pet, async_remove_storage
from .services import async_setup_services

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = [Platform.NUMBER, Platform.SELECT, Platform.SWITCH, Platform.TEXT]


async def _async_static_url(hass: HomeAssistant) -> str:
    """Return the URL of the card's folder.

    The version is part of the path, so that after an update browsers fetch
    the modules the card imports as well, not just the card itself.
    """
    integration = await async_get_integration(hass, DOMAIN)
    return f"/{DOMAIN}/{integration.version}"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the card and the notification icons, and register the actions."""
    www = Path(__file__).parent / "www"
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                await _async_static_url(hass), str(www), cache_headers=False
            ),
            # Automations contain this URL, so it must never change.
            StaticPathConfig(
                f"/{DOMAIN}/icons", str(www / "icons"), cache_headers=False
            ),
        ]
    )
    async_setup_services(hass)
    return True


async def async_setup_entry(
    hass: HomeAssistant, entry: CompanionPetConfigEntry
) -> bool:
    """Set up a pet."""
    pet = Pet(hass, entry)
    await pet.async_load()
    entry.runtime_data = pet
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    add_extra_js_url(hass, f"{await _async_static_url(hass)}/companion-pet-card.js")
    return True


async def async_unload_entry(
    hass: HomeAssistant, entry: CompanionPetConfigEntry
) -> bool:
    """Unload a pet."""
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    await entry.runtime_data.async_unload()
    # The frontend keeps a set of URLs, which the remaining pets still need.
    if not hass.config_entries.async_loaded_entries(DOMAIN):
        remove_extra_js_url(
            hass, f"{await _async_static_url(hass)}/companion-pet-card.js"
        )
    return True


async def async_remove_entry(
    hass: HomeAssistant, entry: CompanionPetConfigEntry
) -> None:
    """Forget a pet."""
    await async_remove_storage(hass, entry)
