"""Tests for the order in which a pet plays what it is asked for."""

from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
import voluptuous as vol

from custom_components.companion_pet.const import ANIMATIONS
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util

from .common import ANIMATION, act, state, wait

CO2 = "binary_sensor.high_co2"
BATTERY = "binary_sensor.phone_battery_low"
TURN = 300


async def play(hass: HomeAssistant, animation: str, **data: Any) -> None:
    """Play an animation at once."""
    await act(
        hass, "companion_pet.play_animation", ANIMATION, animation=animation, **data
    )


async def routine(hass: HomeAssistant, animation: str, **data: Any) -> None:
    """Play an animation as a routine."""
    await act(
        hass, "companion_pet.play_routine", ANIMATION, animation=animation, **data
    )


async def queue(hass: HomeAssistant, animation: str, **data: Any) -> None:
    """Put an animation in the queue."""
    await act(
        hass, "companion_pet.queue_animation", ANIMATION, animation=animation, **data
    )


async def turn_to(hass: HomeAssistant, entity_id: str, value: str) -> None:
    """Change a sensor."""
    hass.states.async_set(entity_id, value)
    await hass.async_block_till_done()


def queued(hass: HomeAssistant) -> list[str]:
    """Return the animations in the queue."""
    return [
        item["animation"] for item in hass.states.get(ANIMATION).attributes["queue"]
    ]


def playing(hass: HomeAssistant) -> tuple[str, str | None, str | None]:
    """Return how the animation is played, when it ends and what comes then."""
    attributes = hass.states.get(ANIMATION).attributes
    return attributes["played_as"], attributes["ends_at"], attributes["next_animation"]


def later(seconds: float) -> str:
    """Return a time from now, as the attributes show it."""
    moment = dt_util.utcnow() + timedelta(seconds=seconds)
    return dt_util.as_local(moment).isoformat(timespec="seconds")


async def turns(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, count: int
) -> list[str]:
    """Return what is played in the next turns, starting with the current one."""
    played = [state(hass, ANIMATION)]
    for _ in range(count - 1):
        await wait(hass, freezer, TURN + 1)
        played.append(state(hass, ANIMATION))
    return played


async def test_routine_is_over_after_a_while(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """A routine ends by itself, after the time of the pet if it has no other."""
    await routine(hass, "read")
    await wait(hass, freezer, 299)
    assert state(hass, ANIMATION) == "read"
    await wait(hass, freezer, 2)
    assert state(hass, ANIMATION) == "idle"

    await act(hass, "number.set_value", "number.pearl_routine_duration", value=20)
    await routine(hass, "read")
    await wait(hass, freezer, 21)
    assert state(hass, ANIMATION) == "idle"

    await routine(hass, "read", duration=60)
    await wait(hass, freezer, 59)
    assert state(hass, ANIMATION) == "read"
    await wait(hass, freezer, 2)
    assert state(hass, ANIMATION) == "idle"


@pytest.mark.parametrize("ask", [play, routine])
async def test_repeat(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory, ask: Any
) -> None:
    """A stretch is played once, then the pet goes back to sleep."""
    length = ANIMATIONS["stretch"] / 1000
    await routine(hass, "sleep", duration=0)
    for repeat in (1, 3):
        await ask(hass, "stretch", repeat=repeat)
        await wait(hass, freezer, repeat * length - 0.6)
        assert state(hass, ANIMATION) == "stretch"
        await wait(hass, freezer, 0.7)
        assert state(hass, ANIMATION) == "sleep"


async def test_duration_or_repeat(hass: HomeAssistant, pet: MockConfigEntry) -> None:
    """Both at once would be ambiguous."""
    with pytest.raises(vol.Invalid):
        await play(hass, "wave", duration=5, repeat=1)


async def test_turns(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Everything in the queue has its turn, and so does the routine."""
    await routine(hass, "coding", duration=0)
    await queue(hass, "open_window")
    assert state(hass, ANIMATION) == "open_window"  # interrupts the routine
    await queue(hass, "ice_pack")
    await queue(hass, "low_battery")
    assert state(hass, ANIMATION) == "open_window"  # but not another request
    assert await turns(hass, freezer, 9) == [
        "open_window",
        "low_battery",
        "ice_pack",
        "coding",
        "open_window",
        "low_battery",
        "ice_pack",
        "coding",
        "open_window",
    ]


async def test_one_request_does_not_keep_the_pet_busy(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Even a single request alternates with the routine, until its time is up."""
    await queue(hass, "open_window", max_duration=4 * TURN)
    assert await turns(hass, freezer, 6) == [
        "open_window",
        "idle",
        "open_window",
        "idle",
        "idle",
        "idle",
    ]
    assert queued(hass) == []


async def test_turn_duration(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """The length of a turn is up to the user."""
    await act(hass, "number.set_value", "number.pearl_queue_turn", value=10)
    await queue(hass, "open_window")
    await wait(hass, freezer, 9)
    assert state(hass, ANIMATION) == "open_window"
    await wait(hass, freezer, 2)
    assert state(hass, ANIMATION) == "idle"


async def test_leaves_when_the_entity_is_off(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Whether it has its turn or is still waiting."""
    await turn_to(hass, CO2, "on")
    await turn_to(hass, BATTERY, "on")
    await queue(hass, "open_window", while_on=CO2)
    await queue(hass, "low_battery", while_on=BATTERY)
    await turn_to(hass, BATTERY, "off")
    assert queued(hass) == ["open_window"]
    assert state(hass, ANIMATION) == "open_window"
    await turn_to(hass, CO2, "off")
    assert queued(hass) == []
    assert state(hass, ANIMATION) == "idle"
    await wait(hass, freezer, TURN + 1)
    assert state(hass, ANIMATION) == "idle"


async def test_next_one_has_a_whole_turn(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """The one after a request that left does not just get the rest of its turn."""
    await turn_to(hass, CO2, "on")
    await queue(hass, "open_window", while_on=CO2)
    await queue(hass, "low_battery")
    await wait(hass, freezer, TURN - 10)
    await turn_to(hass, CO2, "off")
    assert state(hass, ANIMATION) == "low_battery"
    await wait(hass, freezer, TURN - 10)
    assert state(hass, ANIMATION) == "low_battery"
    await wait(hass, freezer, 11)
    assert state(hass, ANIMATION) == "idle"


async def test_over_before_it_started(
    hass: HomeAssistant, pet: MockConfigEntry
) -> None:
    """A request for something that is over is not kept, a typo is reported."""
    await turn_to(hass, CO2, "off")
    await queue(hass, "open_window", while_on=CO2)
    assert queued(hass) == []
    with pytest.raises(ServiceValidationError) as error:
        await queue(hass, "open_window", while_on="binary_sensor.typo")
    assert error.value.translation_key == "entity_not_found"


async def test_unavailable_entity(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """A request waits for its entity to come back, without being shown."""
    await turn_to(hass, CO2, "on")
    await queue(hass, "open_window", while_on=CO2)
    await queue(hass, "low_battery")
    await turn_to(hass, CO2, "unavailable")
    assert await turns(hass, freezer, 3) == ["low_battery", "idle", "low_battery"]
    await turn_to(hass, CO2, "on")
    assert await turns(hass, freezer, 3) == ["low_battery", "open_window", "idle"]


async def test_default_time_limit(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Without its own limit a request has that of the pet, 0 being none."""
    await turn_to(hass, CO2, "on")
    await queue(hass, "open_window", while_on=CO2)
    await queue(hass, "low_battery", max_duration=0)
    await wait(hass, freezer, 7199)
    assert set(queued(hass)) == {"open_window", "low_battery"}
    await wait(hass, freezer, 2)
    assert queued(hass) == ["low_battery"]

    await act(hass, "number.set_value", "number.pearl_queue_time_limit", value=60)
    await queue(hass, "open_window", while_on=CO2)
    await wait(hass, freezer, 61)
    assert queued(hass) == ["low_battery"]


async def test_only_once_in_the_queue(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Asking again renews the request but does not change its turn."""
    await queue(hass, "open_window", max_duration=100)
    await queue(hass, "low_battery", max_duration=100)
    await wait(hass, freezer, 60)
    for _ in range(50):
        await queue(hass, "low_battery", max_duration=100)
        await queue(hass, "open_window", max_duration=100)
    assert queued(hass) == ["open_window", "low_battery"]
    await wait(hass, freezer, 60)
    assert queued(hass) == ["open_window", "low_battery"]
    await wait(hass, freezer, 41)
    assert queued(hass) == []


async def test_moment_comes_first(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Nothing interrupts a moment, and afterwards everything goes on."""
    await play(hass, "wave", duration=5)
    await queue(hass, "open_window")
    await routine(hass, "read")
    assert state(hass, ANIMATION) == "wave"
    await wait(hass, freezer, 6)
    assert state(hass, ANIMATION) == "open_window"
    await play(hass, "happy", duration=5)
    assert state(hass, ANIMATION) == "happy"
    await wait(hass, freezer, 6)
    assert state(hass, ANIMATION) == "open_window"


async def test_routine_does_not_replace_a_request(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """A routine waits for its turn, and its time runs from when it is seen."""
    await queue(hass, "open_window")
    await routine(hass, "bath", duration=60)
    assert state(hass, ANIMATION) == "open_window"
    await wait(hass, freezer, TURN + 1)
    assert state(hass, ANIMATION) == "bath"
    await wait(hass, freezer, 50)
    assert state(hass, ANIMATION) == "bath"
    await wait(hass, freezer, 11)
    assert state(hass, ANIMATION) == "idle"


async def test_chosen_by_hand(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """What is chosen on a dashboard is seen at once, then the queue goes on."""
    await queue(hass, "open_window")
    await play(hass, "wave", duration=100)
    await act(hass, "select.select_option", ANIMATION, option="music")
    assert await turns(hass, freezer, 3) == ["music", "open_window", "music"]


async def test_clear_queue(hass: HomeAssistant, pet: MockConfigEntry) -> None:
    """One animation can be taken out, or all of them."""
    for animation in ("open_window", "ice_pack", "low_battery"):
        await queue(hass, animation)
    await act(hass, "companion_pet.clear_queue", ANIMATION, animation="open_window")
    assert queued(hass) == ["low_battery", "ice_pack"]
    assert state(hass, ANIMATION) == "low_battery"
    await act(hass, "companion_pet.clear_queue", ANIMATION)
    assert queued(hass) == []
    assert state(hass, ANIMATION) == "idle"


async def test_queue_survives_a_restart(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Except for what is over by then."""
    await turn_to(hass, CO2, "on")
    await turn_to(hass, BATTERY, "on")
    await routine(hass, "coding", duration=0)
    await queue(hass, "repair", max_duration=1000)
    await queue(hass, "ice_pack", max_duration=50)
    await queue(hass, "low_battery", while_on=BATTERY)
    await queue(hass, "open_window", while_on=CO2)
    assert await hass.config_entries.async_unload(pet.entry_id)
    hass.states.async_set(BATTERY, "off")
    hass.states.async_remove(CO2)
    await wait(hass, freezer, 60)

    assert await hass.config_entries.async_setup(pet.entry_id)
    await hass.async_block_till_done()
    assert queued(hass) == ["repair", "open_window"]
    # The sensor may be set up later than the pet.
    assert await turns(hass, freezer, 2) == ["repair", "coding"]
    await turn_to(hass, CO2, "on")
    assert state(hass, ANIMATION) == "open_window"
    await wait(hass, freezer, 700)
    assert queued(hass) == ["open_window"]


async def test_nothing_runs_after_unloading(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """No timer or listener of a removed pet is left."""
    await turn_to(hass, CO2, "on")
    await queue(hass, "open_window", while_on=CO2)
    await play(hass, "wave", duration=5)
    assert await hass.config_entries.async_remove(pet.entry_id)
    await turn_to(hass, CO2, "off")
    await wait(hass, freezer, 10_000)
    assert hass.states.get(ANIMATION) is None


async def test_tells_what_it_is_doing(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """The pet tells why it plays an animation, until when, and what comes next."""
    assert playing(hass) == ("routine", None, None)
    await routine(hass, "read", duration=600)
    assert playing(hass) == ("routine", later(600), "idle")
    await turn_to(hass, CO2, "on")
    await queue(hass, "open_window", while_on=CO2)
    assert playing(hass) == ("queue", later(TURN), "read")
    await queue(hass, "low_battery", max_duration=400)
    assert playing(hass) == ("queue", later(TURN), "low_battery")
    await play(hass, "wave", duration=5)
    assert playing(hass) == ("moment", later(5), "open_window")
    await wait(hass, freezer, 6)
    assert playing(hass) == ("queue", later(TURN - 6), "low_battery")
    await wait(hass, freezer, TURN)
    assert playing(hass) == ("queue", later(94), "read")  # its time is up first
    await turn_to(hass, CO2, "off")
    assert playing(hass) == ("queue", later(94), "read")
    await wait(hass, freezer, 100)
    assert playing(hass) == ("routine", later(194), "idle")


async def test_tells_when_the_routine_has_a_turn(
    hass: HomeAssistant, pet: MockConfigEntry, freezer: FrozenDateTimeFactory
) -> None:
    """Whichever comes first: the next turn or the end of the routine."""
    await routine(hass, "coding", duration=0)
    await queue(hass, "open_window")
    await wait(hass, freezer, TURN + 1)
    assert playing(hass) == ("routine", later(TURN), "open_window")
    await routine(hass, "read", duration=60)
    assert playing(hass) == ("routine", later(60), "coding")
    await act(hass, "companion_pet.clear_queue", ANIMATION)
    assert playing(hass) == ("routine", later(60), "coding")
