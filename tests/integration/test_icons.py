"""Tests for the icons of the entities and actions."""

import json
from pathlib import Path
import re

import hass_frontend

INTEGRATION = Path("custom_components/companion_pet")


def test_icons_exist() -> None:
    """An icon that does not exist is simply missing on the screen."""
    icons = json.loads((hass_frontend.where() / "static/mdi/iconList.json").read_text())
    known = {icon["name"] for icon in icons}
    for file in ("icons.json", "select.py"):
        used = set(re.findall(r"mdi:([\w-]+)", (INTEGRATION / file).read_text()))
        assert used
        assert used <= known, f"{file}: {used - known}"
