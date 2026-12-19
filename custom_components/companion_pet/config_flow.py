"""Config flow for Companion Pet."""

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_NAME
from homeassistant.helpers.selector import TextSelector

from .const import CONF_CHARACTER, DEFAULT_CHARACTER, DOMAIN


class CompanionPetConfigFlow(ConfigFlow, domain=DOMAIN):
    """Adopt a pet."""

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the name of the pet."""
        if user_input is not None:
            return self.async_create_entry(
                title=user_input[CONF_NAME],
                # Stored from the start, so more characters need no migration.
                data={CONF_CHARACTER: DEFAULT_CHARACTER},
            )
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required(CONF_NAME): TextSelector()}),
        )
