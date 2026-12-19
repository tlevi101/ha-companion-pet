"""Fixtures for Companion Pet."""

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.companion_pet.const import DOMAIN
from homeassistant.core import HomeAssistant


@pytest.fixture(autouse=True)
def _custom_integrations(enable_custom_integrations: None) -> None:
    """Let Home Assistant find the integration."""


@pytest.fixture
async def pet(hass: HomeAssistant) -> MockConfigEntry:
    """Set up a pet called Pearl."""
    entry = MockConfigEntry(
        domain=DOMAIN, title="Pearl", data={"character": "barn_owl"}, entry_id="pearl"
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
