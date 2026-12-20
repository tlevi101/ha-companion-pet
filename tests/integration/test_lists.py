"""Tests that every animation is listed wherever it has to be."""

import json
from pathlib import Path

import pytest

from custom_components.companion_pet.const import ANIMATIONS, DEFAULT_ANIMATION
from homeassistant.util.yaml import load_yaml_dict

INTEGRATION = Path("custom_components/companion_pet")


def test_action_offers_every_animation() -> None:
    """The action has the same options as the entity."""
    actions = load_yaml_dict(str(INTEGRATION / "services.yaml"))
    field = actions["play_animation"]["fields"]["animation"]
    assert field["selector"]["select"]["options"] == ANIMATIONS


@pytest.mark.parametrize("language", ["en", "hu"])
def test_every_animation_has_a_name(language: str) -> None:
    """The entity and the action use the same names."""
    path = INTEGRATION / "translations" / f"{language}.json"
    texts = json.loads(path.read_text())
    names = texts["entity"]["select"]["animation"]["state"]
    assert names.keys() == set(ANIMATIONS)
    assert len(set(names.values())) == len(names)
    assert texts["selector"]["animation"]["options"] == names


def test_every_animation_has_an_icon() -> None:
    """Except when idle, which shows the pet."""
    icons = json.loads((INTEGRATION / "icons.json").read_text())
    states = icons["entity"]["select"]["animation"]["state"]
    assert states.keys() == set(ANIMATIONS) - {DEFAULT_ANIMATION}


def test_readme_describes_every_animation() -> None:
    """In the order of the pictures."""
    rows = Path("README.md").read_text().split("## Animations")[1].split("\n## ")[0]
    names = [row.split("`")[1] for row in rows.splitlines() if row.startswith("| `")]
    assert names == ANIMATIONS
