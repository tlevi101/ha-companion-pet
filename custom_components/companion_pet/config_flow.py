"""Config flow for Companion Pet."""

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_NAME
from homeassistant.helpers.selector import (
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)

from .const import CHARACTERS, CONF_CHARACTER, DEFAULT_CHARACTER, DOMAIN


class CompanionPetConfigFlow(ConfigFlow, domain=DOMAIN):
    """Adopt a pet."""

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask what the pet is and what it is called."""
        if user_input is not None:
            return self.async_create_entry(
                title=user_input[CONF_NAME],
                data={CONF_CHARACTER: user_input[CONF_CHARACTER]},
            )
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_CHARACTER, default=DEFAULT_CHARACTER
                    ): SelectSelector(
                        SelectSelectorConfig(
                            options=CHARACTERS,
                            mode=SelectSelectorMode.LIST,
                            translation_key=CONF_CHARACTER,
                        )
                    ),
                    vol.Required(CONF_NAME): TextSelector(),
                }
            ),
        )
