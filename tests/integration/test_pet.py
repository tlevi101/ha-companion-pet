"""Tests for the entities and actions of a pet."""

from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from custom_components.companion_pet.const import DOMAIN
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.config_entries import SOURCE_USER, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceNotSupported
from homeassistant.helpers import device_registry as dr
from homeassistant.loader import async_get_integration

ANIMATION = "select.pearl_animation"
ANIMATION_DURATION = "number.pearl_animation_duration"
MESSAGE = "text.pearl_message"
PERSONALITY = "text.pearl_personality"
MESSAGE_DURATION = "number.pearl_message_duration"
UMBRELLA = "switch.pearl_umbrella"


async def act(hass: HomeAssistant, action: str, entity_id: str, **data: Any) -> None:
    """Perform an action on an entity."""
    domain, service = action.split(".")
    await hass.services.async_call(
        domain, service, {"entity_id": entity_id, **data}, blocking=True
    )


async def wait(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, seconds: float
) -> None:
    """Let time pass."""
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def state(hass: HomeAssistant, entity_id: str) -> str:
    """Return the state of an entity."""
    return hass.states.get(entity_id).state


async def test_config_flow(hass: HomeAssistant) -> None:
    """Adopting works more than once, and an owl is suggested."""
    for name, choice, character in (
        ("Pearl", {}, "barn_owl"),
        ("Pearl", {"character": "barn_owl"}, "barn_owl"),
        ("Balto", {"character": "husky"}, "husky"),
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": SOURCE_USER}
        )
        assert result["type"] is FlowResultType.FORM
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {"name": name, **choice}
        )
        assert result["type"] is FlowResultType.CREATE_ENTRY
        assert result["title"] == name
        assert result["data"] == {"character": character}
    await hass.async_block_till_done()
    assert hass.states.get("select.balto_animation").attributes["character"] == "husky"


async def test_icon_shows_the_character(
    hass: HomeAssistant, pet: MockConfigEntry
) -> None:
    """A husky is not shown as an owl, and activities keep their own icon."""
    entry = MockConfigEntry(domain=DOMAIN, title="Balto", data={"character": "husky"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    husky = "select.balto_animation"
    assert hass.states.get(husky).attributes["icon"] == "mdi:dog"
    assert "icon" not in hass.states.get(ANIMATION).attributes
    await act(hass, "select.select_option", husky, option="wave")
    assert "icon" not in hass.states.get(husky).attributes


async def test_initial_state(hass: HomeAssistant, pet: MockConfigEntry) -> None:
    """A new pet idles and has nothing to say."""
    assert state(hass, ANIMATION) == "idle"
    assert hass.states.get(ANIMATION).attributes["character"] == "barn_owl"
    assert state(hass, MESSAGE) == ""
    assert state(hass, ANIMATION_DURATION) == "0"
    assert state(hass, MESSAGE_DURATION) == "0"
    for accessory in ("umbrella", "scarf", "sunglasses"):
        assert state(hass, f"switch.pearl_{accessory}") == "off"


async def test_stays_without_duration(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """With a duration of 0 things stay until they are changed."""
    await act(hass, "select.select_option", ANIMATION, option="sleep")
    await act(hass, "text.set_value", MESSAGE, value="Good night")
    await wait(hass, freezer, 100_000)
    assert state(hass, ANIMATION) == "sleep"
    assert state(hass, MESSAGE) == "Good night"

    await act(hass, "text.set_value", MESSAGE, value="")
    assert state(hass, MESSAGE) == ""


async def test_duration_entities(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """The duration entities limit what is set after them."""
    await act(hass, "select.select_option", ANIMATION, option="sleep")
    await act(hass, "number.set_value", ANIMATION_DURATION, value=5)
    await act(hass, "number.set_value", MESSAGE_DURATION, value=10)
    assert state(hass, ANIMATION) == "sleep"

    await act(hass, "select.select_option", ANIMATION, option="wave")
    await act(hass, "text.set_value", MESSAGE, value="Hello")
    await wait(hass, freezer, 4)
    assert state(hass, ANIMATION) == "wave"
    await wait(hass, freezer, 2)
    assert state(hass, ANIMATION) == "sleep"
    assert state(hass, MESSAGE) == "Hello"
    await wait(hass, freezer, 5)
    assert state(hass, MESSAGE) == ""


async def test_actions(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """The actions take their own duration and fall back to what was lasting."""
    await act(hass, "companion_pet.say", MESSAGE, message="7 degrees tomorrow")
    await act(hass, "companion_pet.say", MESSAGE, message="Hello", duration=5)
    await act(
        hass, "companion_pet.play_animation", ANIMATION, animation="wave", duration=5
    )
    assert state(hass, MESSAGE) == "Hello"
    assert state(hass, ANIMATION) == "wave"
    await wait(hass, freezer, 6)
    assert state(hass, MESSAGE) == "7 degrees tomorrow"
    assert state(hass, ANIMATION) == "idle"


async def test_actions_on_device(hass: HomeAssistant, pet: MockConfigEntry) -> None:
    """Both actions can target the device."""
    [device] = dr.async_entries_for_config_entry(dr.async_get(hass), pet.entry_id)
    for action, data in (
        ("say", {"message": "Hello"}),
        ("play_animation", {"animation": "wave"}),
    ):
        await hass.services.async_call(
            DOMAIN, action, {"device_id": device.id, **data}, blocking=True
        )
    assert state(hass, MESSAGE) == "Hello"
    assert state(hass, ANIMATION) == "wave"


async def test_repeating_restarts_timer(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Saying the same again extends it, and an older timer does not cut it off."""
    await act(hass, "companion_pet.say", MESSAGE, message="Hello", duration=10)
    await wait(hass, freezer, 8)
    await act(hass, "companion_pet.say", MESSAGE, message="Hello", duration=10)
    await wait(hass, freezer, 8)
    assert state(hass, MESSAGE) == "Hello"
    await wait(hass, freezer, 3)
    assert state(hass, MESSAGE) == ""


async def test_clearing_a_timed_message(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Clearing is final, the previous message does not come back."""
    await act(hass, "companion_pet.say", MESSAGE, message="Lasting", duration=0)
    await act(hass, "number.set_value", MESSAGE_DURATION, value=5)
    await act(hass, "text.set_value", MESSAGE, value="")
    await wait(hass, freezer, 10)
    assert state(hass, MESSAGE) == ""


async def test_long_message_is_shortened(
    hass: HomeAssistant, pet: MockConfigEntry
) -> None:
    """A state holds 255 characters, generated text may be longer."""
    await act(hass, "companion_pet.say", MESSAGE, message="árvíztűrő " * 40)
    assert len(state(hass, MESSAGE)) <= 255
    assert state(hass, MESSAGE).endswith("…")


async def test_personality(hass: HomeAssistant, pet: MockConfigEntry) -> None:
    """Every pet has its own, which survives a restart and is never spoken."""
    other = MockConfigEntry(domain=DOMAIN, title="Balto", data={"character": "husky"})
    other.add_to_hass(hass)
    assert await hass.config_entries.async_setup(other.entry_id)
    assert state(hass, PERSONALITY) == ""

    await act(hass, "text.set_value", PERSONALITY, value=" Wise and a bit sleepy. ")
    await act(hass, "text.set_value", "text.balto_personality", value="Playful.")
    assert await hass.config_entries.async_reload(pet.entry_id)
    await hass.async_block_till_done()
    assert state(hass, PERSONALITY) == "Wise and a bit sleepy."
    assert state(hass, "text.balto_personality") == "Playful."
    assert state(hass, MESSAGE) == ""

    with pytest.raises(ServiceNotSupported):
        await act(hass, "companion_pet.say", PERSONALITY, message="Hello")
    await act(hass, "companion_pet.say", "all", message="Hello")
    assert state(hass, MESSAGE) == state(hass, "text.balto_message") == "Hello"
    assert state(hass, PERSONALITY) == "Wise and a bit sleepy."


async def test_storage_from_before_personality(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """A pet from an older version is restored."""
    hass_storage["companion_pet.old"] = {
        "version": 1,
        "key": "companion_pet.old",
        "data": {
            "animation": "sleep",
            "message": "Hello",
            "durations": {"animation": 0, "message": 0},
            "accessories": ["scarf"],
        },
    }
    entry = MockConfigEntry(
        domain=DOMAIN, title="Pearl", data={"character": "barn_owl"}, entry_id="old"
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert state(hass, ANIMATION) == "sleep"
    assert state(hass, MESSAGE) == "Hello"
    assert state(hass, PERSONALITY) == ""


async def test_invalid_animation(hass: HomeAssistant, pet: MockConfigEntry) -> None:
    """Unknown animations are refused."""
    with pytest.raises(Exception, match="animation"):
        await act(hass, "companion_pet.play_animation", ANIMATION, animation="fly")


async def test_reload_restores_lasting_state(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """What had a time limit is gone after a restart, the rest is back."""
    await act(hass, "select.select_option", ANIMATION, option="sleep")
    await act(hass, "companion_pet.say", MESSAGE, message="Lasting")
    await act(hass, "number.set_value", MESSAGE_DURATION, value=30)
    await act(hass, "switch.turn_on", UMBRELLA)
    await act(hass, "companion_pet.say", MESSAGE, message="Hello", duration=5)
    await act(
        hass, "companion_pet.play_animation", ANIMATION, animation="wave", duration=5
    )

    assert await hass.config_entries.async_reload(pet.entry_id)
    await hass.async_block_till_done()
    assert state(hass, ANIMATION) == "sleep"
    assert state(hass, MESSAGE) == "Lasting"
    assert state(hass, MESSAGE_DURATION) == "30"
    assert state(hass, UMBRELLA) == "on"

    await act(hass, "switch.turn_off", UMBRELLA)
    assert state(hass, UMBRELLA) == "off"


async def test_card_is_served(
    hass: HomeAssistant, pet: MockConfigEntry, hass_client_no_auth: Any
) -> None:
    """The frontend loads the card for as long as there is a pet."""
    version = (await async_get_integration(hass, DOMAIN)).version
    url = f"/companion_pet/{version}/companion-pet-card.js"
    assert url in hass.data[DATA_EXTRA_MODULE_URL].urls

    client = await hass_client_no_auth()
    for module in ("companion-pet-card", "player", "stage", "sprite", "props"):
        response = await client.get(f"/companion_pet/{version}/{module}.js")
        assert response.status == 200
        assert "javascript" in response.headers["Content-Type"]

    other = MockConfigEntry(domain=DOMAIN, title="Dot", data={})
    other.add_to_hass(hass)
    assert await hass.config_entries.async_setup(other.entry_id)
    assert await hass.config_entries.async_unload(other.entry_id)
    assert url in hass.data[DATA_EXTRA_MODULE_URL].urls

    assert await hass.config_entries.async_unload(pet.entry_id)
    assert url not in hass.data[DATA_EXTRA_MODULE_URL].urls


@pytest.mark.parametrize(
    "name",
    ["alert", "idle+scarf+sunglasses+umbrella", "glow/alert+umbrella", "husky/wave"],
)
async def test_icons_are_served(
    hass: HomeAssistant,
    pet: MockConfigEntry,
    hass_client_no_auth: Any,
    name: str,
) -> None:
    """Automations rely on these URLs, whatever the version."""
    client = await hass_client_no_auth()
    response = await client.get(f"/companion_pet/icons/{name}.png")
    assert response.status == 200
    assert response.headers["Content-Type"] == "image/png"


async def test_remove_deletes_storage(
    hass: HomeAssistant, pet: MockConfigEntry, hass_storage: dict[str, Any]
) -> None:
    """Nothing stays behind."""
    await act(hass, "switch.turn_on", UMBRELLA)
    assert await hass.config_entries.async_unload(pet.entry_id)
    assert pet.state is ConfigEntryState.NOT_LOADED
    assert f"companion_pet.{pet.entry_id}" in hass_storage
    await hass.config_entries.async_remove(pet.entry_id)
    await hass.async_block_till_done()
    assert f"companion_pet.{pet.entry_id}" not in hass_storage
